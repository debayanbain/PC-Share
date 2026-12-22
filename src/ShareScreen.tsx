import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useShareIntent } from 'expo-share-intent';
import { cleanName, defaultTextName } from './names';
import { saveText } from './storage';
import { sendFiles } from './sendFiles';
import { ripple, styles } from './ui';
import { UsbBadge } from './UsbBadge';

type ShareIntentValue = ReturnType<typeof useShareIntent>['shareIntent'];

type Props = {
  shareIntent: ShareIntentValue;
  onDone: () => void;
};

/**
 * Shown when the user picks "PC-Share" in the Share menu.
 *  - Files: copied straight into Download/PC-Share, then a Done button.
 *  - Text:  shows the text and a file name; tap Save.
 */
export default function ShareScreen({ shareIntent, onDone }: Props) {
  const files = shareIntent.files ?? [];
  const sharedText = shareIntent.text ?? shareIntent.webUrl ?? '';
  const isFiles = files.length > 0;

  const [text, setText] = useState(sharedText);
  const [name, setName] = useState(() => {
    const title = shareIntent.meta?.title;
    return title ? cleanName(title, defaultTextName(), true) : defaultTextName();
  });
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);

  // Files: copy them as soon as this screen opens.
  useEffect(() => {
    if (!isFiles) return;
    let cancelled = false;
    (async () => {
      setBusy(true);
      const result = await sendFiles(files);
      if (cancelled) return;
      setStatus(result);
      setBusy(false);
      setFinished(true);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function close() {
    onDone();
    BackHandler.exitApp();
  }

  async function save() {
    if (!text.trim()) {
      setStatus({ ok: false, message: 'Nothing to save' });
      return;
    }
    const fileName = cleanName(name, defaultTextName(), true);
    setBusy(true);
    try {
      const saved = await saveText(fileName, text);
      setStatus({ ok: true, message: `Saved: ${saved}` });
      setFinished(true);
    } catch (e: any) {
      setStatus({ ok: false, message: `Could not save: ${e?.message ?? 'unknown error'}` });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.headerRow}>
        <Text style={styles.title}>Send to PC</Text>
        <UsbBadge />
      </View>

      {isFiles ? (
        <>
          <Text style={styles.hint}>
            {busy ? `Copying ${files.length} file(s) to PC-Share…` : 'Files go to Download › PC-Share'}
          </Text>
          {status && <Text style={status.ok ? styles.status : styles.statusError}>{status.message}</Text>}
          {finished && (
            <Pressable android_ripple={ripple.onPrimary} style={styles.button} onPress={close}>
              <Text style={styles.buttonText}>Done</Text>
            </Pressable>
          )}
        </>
      ) : (
        <>
          <Text style={styles.label}>Text</Text>
          <TextInput
            style={styles.textArea}
            multiline
            autoCorrect={false}
            autoCapitalize="none"
            value={text}
            onChangeText={setText}
          />

          <Text style={styles.label}>File name — use .txt to copy it, or .sh / .bat to run it</Text>
          <TextInput
            style={styles.input}
            autoCorrect={false}
            autoCapitalize="none"
            value={name}
            onChangeText={setName}
          />

          {status && <Text style={status.ok ? styles.status : styles.statusError}>{status.message}</Text>}

          <View style={styles.row}>
            <Pressable android_ripple={ripple.onSoft} style={[styles.buttonSecondary, styles.flex]} onPress={close}>
              <Text style={styles.buttonSecondaryText}>{finished ? 'Done' : 'Cancel'}</Text>
            </Pressable>
            {!finished && (
              <Pressable android_ripple={ripple.onPrimary} style={[styles.button, styles.flex, busy && { opacity: 0.6 }]} onPress={save} disabled={busy}>
                <Text style={styles.buttonText}>{busy ? 'Saving…' : 'Save'}</Text>
              </Pressable>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}
