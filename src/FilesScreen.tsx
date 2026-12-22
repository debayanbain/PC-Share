import React, { useCallback, useEffect, useState } from 'react';
import { AppState, BackHandler, FlatList, Modal, Pressable, RefreshControl, Text, View } from 'react-native';
import { SHOWN_PATH, SavedFile, deleteAllSavedFiles, listSavedFiles, openSavedFile } from './storage';
import { colors, ripple, styles } from './ui';
import { UsbBadge } from './UsbBadge';

type Status = { ok: boolean; message: string };
type Props = { onBack: () => void };

/**
 * Everything PC-Share saved in Download/PC-Share: tap a file to open it, pull down to refresh,
 * "Delete all…" asks for confirmation and then permanently empties the folder.
 */
export default function FilesScreen({ onBack }: Props) {
  const [files, setFiles] = useState<SavedFile[] | null>(null); // null until the first load ends
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    () =>
      listSavedFiles().then(setFiles, (e: any) => {
        setFiles((prev) => prev ?? []);
        setStatus({ ok: false, message: `Could not read the folder: ${e?.message ?? 'unknown error'}` });
      }),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  // Back in the app (after opening a file elsewhere, or sharing into PC-Share): show the latest list.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') load();
    });
    return () => sub.remove();
  }, [load]);

  // The Android back button returns to the main screen. (While the dialog is open, the dialog gets it.)
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const open = useCallback(
    async (file: SavedFile) => {
      try {
        await openSavedFile(file.id);
      } catch (e: any) {
        setStatus({ ok: false, message: e?.message ?? 'Could not open the file' });
        load();
      }
    },
    [load]
  );

  async function deleteAll() {
    setDeleting(true);
    try {
      const { deleted, failed } = await deleteAllSavedFiles();
      setStatus(
        failed === 0
          ? { ok: true, message: `Deleted ${plural(deleted, 'file')}.` }
          : { ok: false, message: `Deleted ${plural(deleted, 'file')}. ${plural(failed, 'file')} could not be deleted.` }
      );
    } catch (e: any) {
      setStatus({ ok: false, message: `Could not delete: ${e?.message ?? 'unknown error'}` });
    } finally {
      setDeleting(false);
      setConfirming(false);
      load();
    }
  }

  const count = files?.length ?? 0;
  const totalSize = files?.reduce((sum, f) => sum + f.size, 0) ?? 0;
  const canDelete = count > 0 && !deleting;

  return (
    <View style={styles.screen}>
      <View style={styles.filesHeader}>
        <Pressable
          onPress={onBack}
          android_ripple={ripple.onSoft}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        <View style={styles.headerRow}>
          <Text style={styles.title} accessibilityRole="header">
            Saved files
          </Text>
          <UsbBadge />
        </View>

        <View style={styles.headerRow}>
          <Text style={[styles.hint, styles.flex]}>
            {files === null ? 'Loading…' : `${plural(count, 'file')} · ${formatSize(totalSize)}\nin ${SHOWN_PATH}`}
          </Text>
          <Pressable
            onPress={() => setConfirming(true)}
            disabled={!canDelete}
            android_ripple={ripple.onDanger}
            style={[styles.buttonDangerSoft, !canDelete && styles.buttonDisabled]}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canDelete }}
            accessibilityHint="Asks before deleting every saved file"
          >
            <Text style={styles.buttonDangerSoftText}>Delete all…</Text>
          </Pressable>
        </View>

        {status && <Text style={status.ok ? styles.status : styles.statusError}>{status.message}</Text>}
      </View>

      <FlatList
        data={files ?? []}
        keyExtractor={(f) => f.id}
        renderItem={({ item }) => <FileRow file={item} onOpen={open} />}
        ItemSeparatorComponent={ListGap}
        contentContainerStyle={styles.filesList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}
        ListEmptyComponent={files === null ? undefined : <EmptyList />}
        ListFooterComponent={
          <Text style={styles.footnote}>
            Tap a file to open it. Pull down to refresh.
            {'\n\n'}
            This list shows the files PC-Share saved. Files copied into the folder from the PC are not listed
            and are not deleted.
          </Text>
        }
      />

      <Modal
        visible={confirming}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (!deleting) setConfirming(false);
        }}
      >
        <View style={styles.scrim}>
          <View style={styles.dialog} accessibilityViewIsModal>
            <Text style={styles.dialogTitle} accessibilityRole="header">
              Delete all saved files?
            </Text>
            <Text style={styles.dialogBody}>
              {plural(count, 'file')} ({formatSize(totalSize)}) will be deleted from {SHOWN_PATH} on this phone, and
              the PC will not see them anymore.{'\n\n'}This cannot be undone.
            </Text>
            <View style={styles.row}>
              <Pressable
                onPress={() => setConfirming(false)}
                disabled={deleting}
                android_ripple={ripple.onSoft}
                style={[styles.buttonSecondary, styles.flex, deleting && styles.buttonDisabled]}
                accessibilityRole="button"
                accessibilityState={{ disabled: deleting }}
              >
                <Text style={styles.buttonSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={deleteAll}
                disabled={deleting}
                android_ripple={ripple.onPrimary}
                style={[styles.buttonDanger, styles.flex, deleting && styles.buttonDisabled]}
                accessibilityRole="button"
                accessibilityState={{ disabled: deleting, busy: deleting }}
              >
                <Text style={styles.buttonText}>{deleting ? 'Deleting…' : 'Delete all'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const FileRow = React.memo(function FileRow({ file, onOpen }: { file: SavedFile; onOpen: (f: SavedFile) => void }) {
  const meta = `${formatSize(file.size)} · ${formatWhen(file.modified)}`;
  return (
    <Pressable
      onPress={() => onOpen(file)}
      android_ripple={ripple.onSoft}
      style={styles.fileRow}
      accessibilityRole="button"
      accessibilityLabel={`${file.name}, ${meta}`}
      accessibilityHint="Opens the file"
    >
      <View style={styles.fileTag}>
        <Text style={styles.fileTagText}>{extensionOf(file.name)}</Text>
      </View>
      <View style={styles.flex}>
        <Text style={styles.fileName} numberOfLines={2}>
          {file.name}
        </Text>
        <Text style={styles.fileMeta}>{meta}</Text>
      </View>
    </Pressable>
  );
});

function ListGap() {
  return <View style={styles.listGap} />;
}

function EmptyList() {
  return (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyTitle}>No saved files</Text>
      <Text style={[styles.hint, styles.center]}>Text and files you save with PC-Share show up here.</Text>
    </View>
  );
}

// ---- formatting ----

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[i]}`;
}

function formatWhen(ms: number): string {
  if (!ms) return '';
  const d = new Date(ms);
  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return `Today, ${time}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;
  const sameYear = d.getFullYear() === now.getFullYear();
  const date = d.toLocaleDateString([], { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) });
  return `${date}, ${time}`;
}

/** "start-server.sh" -> "SH"; no extension -> "FILE". */
function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot + 1) : '';
  return ext && ext.length <= 4 ? ext.toUpperCase() : 'FILE';
}
