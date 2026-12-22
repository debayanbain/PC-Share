import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShareIntent } from 'expo-share-intent';
import { Icon } from './Icon';
import { Banner, Button, SaveAs, Status, useKeyboardHeight } from './kit';
import { cleanName, defaultTextName } from './names';
import { saveText } from './storage';
import { sendFiles } from './sendFiles';
import { UsbBadge } from './UsbBadge';
import { colors, styles } from './ui';

type ShareIntentValue = ReturnType<typeof useShareIntent>['shareIntent'];

type Props = {
  shareIntent: ShareIntentValue;
  onDone: () => void;
};

/**
 * Shown when the user picks "PC-Share" in another app's Share menu.
 *  - Files: copied straight into Download/PC-Share, then Done.
 *  - Text:  shows the text, "Save as" and a file name; Save to PC.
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
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const working = useRef(false); // no double save on a fast double tap
  const keyboard = useKeyboardHeight();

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
    if (!text.trim() || working.current) return;
    working.current = true;
    const fileName = cleanName(name, defaultTextName(), true);
    setBusy(true);
    try {
      const saved = await saveText(fileName, text);
      setStatus({ ok: true, message: `Saved ${saved}. On the PC, open Download › PC-Share.` });
      setFinished(true);
    } catch (e: any) {
      setStatus({ ok: false, message: `Could not save: ${e?.message ?? 'unknown error'}` });
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 40 + keyboard }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.row, { minHeight: 56 }]}>
          <Text style={[styles.h1, styles.flex]} accessibilityRole="header">
            Share to PC
          </Text>
          <UsbBadge />
        </View>

        {isFiles ? (
          <>
            <View style={[styles.card, styles.center, { gap: 8, paddingVertical: 32 }]}>
              <View
                style={[
                  styles.bigIcon,
                  { backgroundColor: finished && status?.ok ? colors.okSoft : colors.primarySoft },
                ]}
              >
                <Icon
                  name={finished ? (status?.ok ? 'check' : 'error') : 'upload_file'}
                  size={36}
                  color={finished ? (status?.ok ? colors.ok : colors.error) : colors.primary}
                />
              </View>
              <Text style={styles.h2}>
                {busy
                  ? `Copying ${files.length} file${files.length === 1 ? '' : 's'}…`
                  : finished && status?.ok
                    ? 'Done'
                    : ''}
              </Text>
              <Text style={[styles.sub, styles.textCenter]}>Into Download › PC-Share on this phone.</Text>
            </View>
            <Banner status={status} />
            {finished && <Button label="Done" onPress={close} />}
          </>
        ) : (
          <>
            <TextInput
              style={styles.textArea}
              multiline
              autoCorrect={false}
              autoCapitalize="none"
              value={text}
              onChangeText={setText}
              editable={!finished}
              accessibilityLabel="Shared text"
            />
            <Text style={styles.label}>Save as</Text>
            <SaveAs name={name} onChange={setName} />
            <TextInput
              style={styles.input}
              autoCorrect={false}
              autoCapitalize="none"
              value={name}
              onChangeText={setName}
              editable={!finished}
              accessibilityLabel="File name"
            />
            <Banner status={status} />
            {finished ? (
              <Button label="Done" onPress={close} />
            ) : (
              <View style={styles.row}>
                <Button label="Cancel" kind="tonal" flex onPress={close} />
                <Button
                  label={busy ? 'Saving…' : 'Save to PC'}
                  icon="send"
                  flex
                  onPress={save}
                  busy={busy}
                  disabled={!text.trim()}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
