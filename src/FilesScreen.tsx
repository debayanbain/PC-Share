import React, { useCallback, useEffect, useState } from 'react';
import { AppState, FlatList, Modal, Pressable, RefreshControl, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Icon, IconName } from './Icon';
import { Banner, Button, Status } from './kit';
import { extensionOf } from './names';
import { SavedFile, deleteAllSavedFiles, listSavedFiles, openSavedFile } from './storage';
import { colors, ripple, styles } from './ui';

/**
 * Everything PC-Share saved in Download/PC-Share: tap a file to open it, pull down to refresh,
 * "Delete all" asks first and then permanently empties the folder.
 */
export default function FilesScreen() {
  const router = useRouter();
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
    [],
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
    [load],
  );

  async function deleteAll() {
    setDeleting(true);
    try {
      const { deleted, failed } = await deleteAllSavedFiles();
      setStatus(
        failed === 0
          ? { ok: true, message: `Deleted ${plural(deleted, 'file')}.` }
          : {
              ok: false,
              message: `Deleted ${plural(deleted, 'file')}. ${plural(failed, 'file')} could not be deleted.`,
            },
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

  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      {count > 0 && (
        <View style={styles.summary}>
          <View style={styles.flex}>
            <Text style={styles.h2}>{plural(count, 'file')}</Text>
            <Text style={styles.sub}>{formatSize(totalSize)} in Download › PC-Share</Text>
          </View>
          <Button
            label="Delete all"
            icon="delete"
            kind="dangerTonal"
            small
            onPress={() => setConfirming(true)}
            disabled={deleting}
            hint="Asks before deleting every saved file"
          />
        </View>
      )}
      {status && (
        <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
          <Banner status={status} />
        </View>
      )}

      <FlatList
        data={files ?? []}
        keyExtractor={(f) => f.id}
        renderItem={({ item }) => <FileRow file={item} onOpen={open} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}
        ListEmptyComponent={files === null ? undefined : <EmptyList onShare={() => router.replace('/send')} />}
        ListFooterComponent={
          count > 0 ? (
            <Text style={styles.listNote}>
              Tap a file to open it. Pull down to refresh.{'\n'}Files the PC copied into the folder aren’t listed.
            </Text>
          ) : undefined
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
            <View style={[styles.iconCircle, { backgroundColor: colors.errorSoft }]}>
              <Icon name="delete" size={24} color={colors.error} />
            </View>
            <Text style={styles.h2} accessibilityRole="header">
              {count === 1 ? 'Delete 1 file?' : `Delete all ${count} files?`}
            </Text>
            <Text style={styles.body}>
              {count === 1 ? 'It' : 'They'} will be removed from this phone ({formatSize(totalSize)}) and the PC will no
              longer see {count === 1 ? 'it' : 'them'}. You can’t undo this.
            </Text>
            <View style={[styles.row, { marginTop: 8 }]}>
              <Button label="Cancel" kind="tonal" flex onPress={() => setConfirming(false)} disabled={deleting} />
              <Button
                label={deleting ? 'Deleting…' : 'Delete'}
                kind="danger"
                flex
                onPress={deleteAll}
                busy={deleting}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const IMAGE = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'heic', 'bmp']);
const SCRIPT = new Set(['sh', 'bat', 'cmd', 'ps1']);

function iconFor(name: string): IconName {
  const ext = extensionOf(name);
  if (IMAGE.has(ext)) return 'image';
  if (SCRIPT.has(ext)) return 'terminal';
  return 'description';
}

const FileRow = React.memo(function FileRow({ file, onOpen }: { file: SavedFile; onOpen: (f: SavedFile) => void }) {
  const meta = `${formatSize(file.size)} · ${formatWhen(file.modified)}`;
  return (
    <Pressable
      onPress={() => onOpen(file)}
      android_ripple={ripple.onSurface}
      style={styles.fileRow}
      accessibilityRole="button"
      accessibilityLabel={`${file.name}, ${meta}`}
      accessibilityHint="Opens the file"
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}>
        <Icon name={iconFor(file.name)} size={22} color={colors.primary} />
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

function EmptyList({ onShare }: { onShare: () => void }) {
  return (
    <View style={styles.empty}>
      <View style={[styles.bigIcon, { backgroundColor: colors.track }]}>
        <Icon name="folder_open" size={36} color={colors.muted} />
      </View>
      <Text style={styles.h2}>No files yet</Text>
      <Text style={[styles.sub, styles.textCenter]}>What you share to the PC shows up here.</Text>
      <View style={{ marginTop: 16, alignSelf: 'stretch' }}>
        <Button label="Share to PC" icon="send" onPress={onShare} />
      </View>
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
