package expo.modules.pcsharesaver

import android.content.ActivityNotFoundException
import android.content.BroadcastReceiver
import android.content.ContentResolver
import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileInputStream
import java.io.InputStream

/**
 * Saves files into Internal storage / Download / <folder> through MediaStore.
 *
 * Each file is first created as a *pending* item and published once it is fully
 * written. Android writes a pending item under a hidden ".pending-…" name and renames
 * it on publish, so a PC browsing the phone over USB (MTP) is told about the file once,
 * complete, under its real name. Creating the file under its real name first and then
 * filling it (what react-native-blob-util does) leaves Windows Explorer stuck on the
 * empty file until the phone is reconnected. Screenshots and camera photos are saved
 * the same pending-then-publish way.
 */
class PcShareSaverModule : Module() {
  private val context: Context
    get() = requireNotNull(appContext.reactContext) { "React context is not available" }

  private var usbReceiver: BroadcastReceiver? = null

  override fun definition() = ModuleDefinition {
    Name("PcShareSaver")

    Events(USB_EVENT)

    /** Current USB state: is the phone plugged into a computer with File transfer (MTP) on? */
    Function("getUsbState") {
      usbStateOf(registerUsbReceiver(null))
    }

    // While JS listens, forward every USB state change. The broadcast is sticky, so the
    // current state also arrives right after registering.
    OnStartObserving(USB_EVENT) {
      if (usbReceiver == null) {
        val receiver = object : BroadcastReceiver() {
          override fun onReceive(ctx: Context, intent: Intent) {
            sendEvent(USB_EVENT, usbStateOf(intent))
          }
        }
        usbReceiver = receiver
        registerUsbReceiver(receiver)
      }
    }

    OnStopObserving(USB_EVENT) { unregisterUsbReceiver() }

    OnDestroy { unregisterUsbReceiver() }

    /** Writes `text` (UTF-8) as a new file. Resolves with the name the file really got. */
    AsyncFunction("saveText") { text: String, name: String, mimeType: String, folder: String ->
      save(name, mimeType, folder) { text.byteInputStream(Charsets.UTF_8) }
    }

    /**
     * Copies `source` into a new file. `source` is another app's content:// URI or a file
     * inside this app's cache (where expo-share-intent puts its copies); nothing else is read.
     * When `deleteSource` is true and the source is a cache file, that file is removed afterwards.
     * Resolves with the name the file really got.
     */
    AsyncFunction("copyFile") { source: String, name: String, mimeType: String, folder: String, deleteSource: Boolean ->
      val cacheFile = cacheFileOrNull(source)
      try {
        save(name, mimeType, folder) { openSource(source, cacheFile) }
      } finally {
        if (deleteSource && cacheFile != null) cacheFile.delete()
      }
    }

    /**
     * The finished files in Download/<folder>, newest first. Without any storage permission
     * MediaStore only returns files this app created, so files copied in from a PC are not listed.
     */
    AsyncFunction("listFiles") { folder: String ->
      queryFolder(folder, includePending = false).map { row ->
        mapOf(
          "id" to row.id.toString(),
          "name" to row.name,
          "size" to row.size,
          "modified" to row.modifiedMs,
          "mimeType" to row.mimeType,
        )
      }
    }

    /**
     * Opens one listed file in another app. Only an id is accepted: the URI is built here and
     * must still be one of this app's files in Download/<folder>, so JS cannot make us grant
     * another app read access to anything else.
     */
    AsyncFunction("openFile") { id: String, folder: String ->
      val row = queryFolder(folder, includePending = false).firstOrNull { it.id.toString() == id }
        ?: throw SaveException("This file is no longer there")
      val activity = appContext.currentActivity ?: throw SaveException("PC-Share is not open")
      val uri = ContentUris.withAppendedId(downloadsCollection(), row.id)
      val types = buildList {
        add(row.mimeType)
        // Scripts and other text often have no viewer of their own: offer text viewers then.
        if (row.mimeType != "text/plain" && isTextLike(row.mimeType)) add("text/plain")
      }
      val opened = types.any { type ->
        val intent = Intent(Intent.ACTION_VIEW)
          .setDataAndType(uri, type)
          .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        try {
          activity.startActivity(intent)
          true
        } catch (_: ActivityNotFoundException) {
          false // try the next type
        }
      }
      if (!opened) throw SaveException("No app on this phone can open this file")
    }.runOnQueue(Queues.MAIN)

    /**
     * Deletes every file this app saved in Download/<folder>, unfinished (pending) ones included.
     * Files of other apps cannot be seen without permissions, so they are never touched.
     * Resolves with how many were deleted and how many could not be.
     */
    AsyncFunction("deleteAllFiles") { folder: String ->
      val resolver = context.contentResolver
      val rows = queryFolder(folder, includePending = true)
      var deleted = 0
      for (row in rows) {
        try {
          if (resolver.delete(ContentUris.withAppendedId(downloadsCollection(), row.id), null, null) > 0) deleted++
        } catch (_: Exception) {
          // counted as failed below; keep going with the others
        }
      }
      mapOf("deleted" to deleted, "failed" to rows.size - deleted)
    }
  }

  private class Row(val id: Long, val name: String, val size: Long, val modifiedMs: Long, val mimeType: String)

  private fun downloadsCollection(): Uri = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)

  /** This app's files directly inside Download/<folder>, newest first. */
  private fun queryFolder(folder: String, includePending: Boolean): List<Row> {
    if (!isSafeSegment(folder)) throw SaveException("Bad folder name")
    val resolver = context.contentResolver
    val projection = arrayOf(
      MediaStore.MediaColumns._ID,
      MediaStore.MediaColumns.DISPLAY_NAME,
      MediaStore.MediaColumns.SIZE,
      MediaStore.MediaColumns.DATE_MODIFIED,
      MediaStore.MediaColumns.MIME_TYPE,
    )
    // MediaStore keeps the folder with a trailing slash: "Download/PC-Share/". Bound as an argument.
    val selection = "${MediaStore.MediaColumns.RELATIVE_PATH} = ?"
    val args = arrayOf("${Environment.DIRECTORY_DOWNLOADS}/$folder/")
    val order = "${MediaStore.MediaColumns.DATE_MODIFIED} DESC"

    val cursor = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      val query = Bundle().apply {
        putString(ContentResolver.QUERY_ARG_SQL_SELECTION, selection)
        putStringArray(ContentResolver.QUERY_ARG_SQL_SELECTION_ARGS, args)
        putString(ContentResolver.QUERY_ARG_SQL_SORT_ORDER, order)
        if (includePending) putInt(MediaStore.QUERY_ARG_MATCH_PENDING, MediaStore.MATCH_INCLUDE)
      }
      resolver.query(downloadsCollection(), projection, query, null)
    } else {
      @Suppress("DEPRECATION")
      val uri = if (includePending) MediaStore.setIncludePending(downloadsCollection()) else downloadsCollection()
      resolver.query(uri, projection, selection, args, order)
    }

    val rows = mutableListOf<Row>()
    cursor?.use { c ->
      while (c.moveToNext()) {
        rows += Row(
          id = c.getLong(0),
          name = c.getString(1) ?: "",
          size = if (c.isNull(2)) 0L else c.getLong(2),
          modifiedMs = if (c.isNull(3)) 0L else c.getLong(3) * 1000L,
          mimeType = c.getString(4)?.ifBlank { null } ?: "application/octet-stream",
        )
      }
    }
    return rows
  }

  private fun isTextLike(mimeType: String): Boolean =
    mimeType.startsWith("text/") ||
      mimeType in setOf("application/x-sh", "application/json", "application/xml", "application/javascript")

  private fun save(name: String, mimeType: String, folder: String, openInput: () -> InputStream): String {
    if (!isSafeSegment(name)) throw SaveException("Bad file name")
    if (!isSafeSegment(folder)) throw SaveException("Bad folder name")

    // Open the source before creating anything, so an unreadable source leaves no empty entry behind.
    val input = openInput()
    val resolver = context.contentResolver
    val values = ContentValues().apply {
      put(MediaStore.MediaColumns.DISPLAY_NAME, name)
      put(MediaStore.MediaColumns.MIME_TYPE, mimeType.ifBlank { "application/octet-stream" })
      put(MediaStore.MediaColumns.RELATIVE_PATH, "${Environment.DIRECTORY_DOWNLOADS}/$folder")
      put(MediaStore.MediaColumns.IS_PENDING, 1)
    }

    val uri: Uri
    try {
      uri = resolver.insert(MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), values)
        ?: throw SaveException("Could not create the file")
    } catch (e: Exception) {
      input.close()
      throw e
    }

    try {
      input.use { src ->
        val out = resolver.openOutputStream(uri, "w") ?: throw SaveException("Could not open the file for writing")
        out.use { dst -> src.copyTo(dst) }
      }
      val publish = ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }
      if (resolver.update(uri, publish, null, null) < 1) throw SaveException("Could not publish the file")
    } catch (e: Exception) {
      // Never leave a half-written or pending entry behind.
      try { resolver.delete(uri, null, null) } catch (_: Exception) { }
      throw e
    }

    // Android adds " (1)" when the name is taken; report the name it really used.
    return try {
      resolver.query(uri, arrayOf(MediaStore.MediaColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
        if (cursor.moveToFirst()) cursor.getString(0) else null
      } ?: name
    } catch (_: Exception) {
      name
    }
  }

  /** Opens the source; the content:// and cache rules are checked here as well as in JS. */
  private fun openSource(source: String, cacheFile: File?): InputStream {
    if (source.startsWith("content://")) {
      val uri = Uri.parse(source)
      if (isOwnProvider(uri.authority)) throw SaveException("This file cannot be shared")
      return context.contentResolver.openInputStream(uri) ?: throw SaveException("This file cannot be read")
    }
    if (cacheFile == null || !cacheFile.isFile) throw SaveException("This file cannot be read")
    return FileInputStream(cacheFile)
  }

  /**
   * True when a content:// authority belongs to this app (or is missing). Our own providers
   * would expose our private files, so they are never a share source. Android accepts a user
   * prefix ("0@authority", "10@authority") and still opens the provider after it, so the
   * comparison uses the part after the last '@', and also asks Android who owns the provider.
   */
  private fun isOwnProvider(authority: String?): Boolean {
    if (authority.isNullOrEmpty()) return true
    val bare = authority.substringAfterLast('@')
    if (bare.isEmpty() || bare.startsWith(context.packageName)) return true
    val owner = try {
      context.packageManager.resolveContentProvider(bare, 0)?.packageName
    } catch (_: Exception) {
      null
    }
    return owner == context.packageName
  }

  /** The file a file path / file:// source points at, only if it is inside our cache directory. */
  private fun cacheFileOrNull(source: String): File? {
    if (source.startsWith("content://")) return null
    val path = source.removePrefix("file://")
    if (path.isEmpty() || !path.startsWith("/")) return null
    return try {
      val file = File(path).canonicalFile
      val cache = context.cacheDir.canonicalFile
      if (file.path.startsWith(cache.path + File.separator)) file else null
    } catch (_: Exception) {
      null
    }
  }

  /**
   * Registers for the system's USB state broadcast. Not exported: only the system can deliver it,
   * so no other app can fake the "Active" state. With a null receiver this just returns the
   * current (sticky) state.
   */
  private fun registerUsbReceiver(receiver: BroadcastReceiver?): Intent? {
    val filter = IntentFilter(ACTION_USB_STATE)
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      context.registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
    } else {
      context.registerReceiver(receiver, filter)
    }
  }

  private fun unregisterUsbReceiver() {
    val receiver = usbReceiver ?: return
    usbReceiver = null
    try { context.unregisterReceiver(receiver) } catch (_: Exception) { }
  }

  /**
   * "fileTransfer" is true only when the phone is plugged into a computer that set it up
   * (connected + configured), File transfer / MTP is the chosen USB mode, and data access is
   * unlocked. Charging only, a wall charger, or another USB mode gives false.
   */
  private fun usbStateOf(intent: Intent?): Map<String, Boolean> {
    val connected = intent?.getBooleanExtra("connected", false) == true
    val configured = intent?.getBooleanExtra("configured", false) == true
    val mtp = intent?.getBooleanExtra("mtp", false) == true
    // Older devices may not send "unlocked"; treat a missing value as unlocked.
    val unlocked = intent == null || !intent.hasExtra("unlocked") || intent.getBooleanExtra("unlocked", false)
    return mapOf(
      "connected" to connected,
      "fileTransfer" to (connected && configured && mtp && unlocked),
    )
  }

  private fun isSafeSegment(value: String): Boolean =
    value.isNotBlank() && value != "." && value != ".." &&
      value.none { it == '/' || it == '\\' || it == '\u0000' }
}

/** UsbManager.ACTION_USB_STATE (a hidden constant, so it is spelled out). */
private const val ACTION_USB_STATE = "android.hardware.usb.action.USB_STATE"
private const val USB_EVENT = "onUsbStateChange"

private class SaveException(message: String) : CodedException("ERR_PCSHARE_SAVE", message, null)
