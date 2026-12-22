import { Paths } from 'expo-file-system';
import PcShareSaver, { SavedFile } from '../modules/pc-share-saver';
import { cleanName, mimeFor } from './names';

export type { SavedFile };

/**
 * Writes files into  Internal storage / Download / PC-Share.
 *
 * Saving goes through Android MediaStore (native code in modules/pc-share-saver):
 *  - no storage permission is needed on Android 10+,
 *  - each file is written as a pending item and published when complete, so a PC
 *    that has the folder open over USB (MTP) sees the new file without reconnecting.
 */
export const FOLDER = 'PC-Share';
export const SHOWN_PATH = 'Internal storage › Download › PC-Share';

/** Our own package: content:// URIs of our own providers are never accepted as a share source. */
const OWN_AUTHORITY_PREFIX = 'com.oxbow.pcshare';

/** Saves text as a file in Download/PC-Share. Returns the name the file really got. */
export async function saveText(name: string, text: string): Promise<string> {
  return PcShareSaver.saveText(text, name, mimeFor(name), FOLDER);
}

/**
 * Copies a shared or picked file into Download/PC-Share. Returns the name the file really got.
 *
 * `path` and `fileName` come from another app, so neither is trusted:
 *  - the name is cleaned and only ever used as the MediaStore display name, never in a path;
 *  - the source must be a file expo-share-intent copied into our cache, or another app's
 *    content:// URI. Anything else (e.g. a file:// path into our private storage) is refused,
 *    so a malicious sender cannot make us publish our own private files.
 *    The native side checks the same rules again.
 */
export async function copyFile(
  path: string,
  fileName: string | null | undefined,
  mimeType?: string | null,
): Promise<string> {
  const name = cleanName(fileName ?? '', `shared-${Date.now()}`, false);
  const source = checkedSource(path);
  // expo-share-intent leaves its copy in our cache; the native side removes it afterwards.
  return PcShareSaver.copyFile(source.path, name, mimeType || mimeFor(name), FOLDER, source.isCacheCopy);
}

/** Files PC-Share saved in Download/PC-Share, newest first. */
export function listSavedFiles(): Promise<SavedFile[]> {
  return PcShareSaver.listFiles(FOLDER);
}

/** Opens a listed file in another app (a viewer, editor, gallery…). */
export function openSavedFile(id: string): Promise<void> {
  return PcShareSaver.openFile(id, FOLDER);
}

/** Permanently deletes every file PC-Share saved in Download/PC-Share. */
export function deleteAllSavedFiles(): Promise<{ deleted: number; failed: number }> {
  return PcShareSaver.deleteAllFiles(FOLDER);
}

// ---- helpers ----

function checkedSource(path: string): { path: string; isCacheCopy: boolean } {
  if (path.startsWith('content://')) {
    const authority = path.slice('content://'.length).split('/')[0];
    // Android accepts a user prefix ("0@authority") and opens the provider after it: compare that part.
    const bare = authority.slice(authority.lastIndexOf('@') + 1);
    if (!bare || bare.startsWith(OWN_AUTHORITY_PREFIX)) {
      throw new Error('This file cannot be shared');
    }
    return { path, isCacheCopy: false };
  }

  // expo-share-intent gives "file://" + a raw (not URL-encoded) path: strip the scheme only.
  const local = path.startsWith('file://') ? path.slice('file://'.length) : path;
  const cacheDir = fileUriToPath(Paths.cache.uri).replace(/\/+$/, '');
  const inCache = local.startsWith(cacheDir + '/');
  const hasDotDot = local.split('/').some((part) => part === '..');
  if (!inCache || hasDotDot) {
    throw new Error('This file cannot be read');
  }
  return { path: local, isCacheCopy: true };
}

/** expo-file-system gives encoded file:// URIs; turn one into a plain path. */
function fileUriToPath(uri: string): string {
  const raw = uri.startsWith('file://') ? uri.slice('file://'.length) : uri;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
