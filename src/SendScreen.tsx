import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import { Icon } from './Icon';
import { Banner, Button, SaveAs, Segmented, Status, useKeyboardHeight } from './kit';
import { cleanName, defaultTextName } from './names';
import { saveText } from './storage';
import { sendFiles } from './sendFiles';
import { colors, ripple, styles } from './ui';

type Mode = 'text' | 'files';

/**
 * "Share to PC" (home › /send). Two modes:
 *  Text:  paste or type, choose how to save it (.txt / .bat / .sh), Save to PC.
 *  Files: the Android file picker; picked files are copied right away.
 * Everything lands in Download/PC-Share. Title and back arrow come from the stack header.
 */
export default function SendScreen() {
  const [mode, setMode] = useState<Mode>('text');
  const [text, setText] = useState('');
  const [name, setName] = useState(defaultTextName());
  // Separate results for text and files, so switching modes never hides one.
  const [textStatus, setTextStatus] = useState<Status | null>(null);
  const [fileStatus, setFileStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  // Blocks a second save while one is running: `busy` disables the button only after the next render,
  // so a fast double tap could otherwise save the same text twice.
  const working = useRef(false);
  const keyboard = useKeyboardHeight();
  const hasText = text.trim().length > 0;

  async function paste() {
    const clip = await Clipboard.getStringAsync();
    if (!clip.trim()) {
      setTextStatus({ ok: false, message: 'The clipboard is empty. Copy something first.' });
      return;
    }
    setText(clip);
    setTextStatus(null);
  }

  function clear() {
    setText('');
    setName(defaultTextName());
    setTextStatus(null);
  }

  async function save() {
    if (!hasText || working.current) return;
    working.current = true;
    const fileName = cleanName(name, defaultTextName(), true);
    setBusy(true);
    try {
      const saved = await saveText(fileName, text);
      setTextStatus({ ok: true, message: `Saved ${saved}. On the PC, open Download › PC-Share.` });
      setName(defaultTextName());
    } catch (e: any) {
      setTextStatus({ ok: false, message: `Could not save: ${e?.message ?? 'unknown error'}` });
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  async function chooseFiles() {
    if (working.current) return;
    let picked: DocumentPicker.DocumentPickerResult;
    try {
      // copyToCacheDirectory: false -> we get the content:// URI and copy it once, straight into PC-Share.
      picked = await DocumentPicker.getDocumentAsync({ type: '*/*', multiple: true, copyToCacheDirectory: false });
    } catch (e: any) {
      setFileStatus({ ok: false, message: `Could not open the file picker: ${e?.message ?? 'unknown error'}` });
      return;
    }
    if (picked.canceled || picked.assets.length === 0) return;

    const count = picked.assets.length;
    working.current = true;
    setBusy(true);
    setFileStatus(null);
    try {
      const result = await sendFiles(
        picked.assets.map((a) => ({ path: a.uri, fileName: a.name, mimeType: a.mimeType })),
      );
      setFileStatus(
        result.ok ? { ok: true, message: `${result.message} On the PC, open Download › PC-Share.` } : result,
      );
    } catch (e: any) {
      setFileStatus({
        ok: false,
        message: `Could not copy ${count === 1 ? 'the file' : 'the files'}: ${e?.message ?? 'unknown error'}`,
      });
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 40 + keyboard }]}
        keyboardShouldPersistTaps="handled"
      >
        <Segmented
          value={mode}
          onChange={setMode}
          segments={[
            { value: 'text', label: 'Text', icon: 'notes' },
            { value: 'files', label: 'Files', icon: 'upload_file' },
          ]}
        />

        {mode === 'text' ? (
          <>
            <TextInput
              style={styles.textArea}
              multiline
              autoCorrect={false}
              autoCapitalize="none"
              value={text}
              onChangeText={setText}
              placeholder="Paste or type a command, a link, a note…"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Text to send"
            />
            <View style={styles.row}>
              <Button label="Paste" icon="content_paste" kind="tonal" small flex onPress={paste} />
              <Button
                label="Clear"
                icon="close"
                kind="plain"
                small
                flex
                onPress={clear}
                disabled={!text && !textStatus}
              />
            </View>

            <Text style={styles.label}>Save as</Text>
            <SaveAs name={name} onChange={setName} />
            <TextInput
              style={styles.input}
              autoCorrect={false}
              autoCapitalize="none"
              value={name}
              onChangeText={setName}
              accessibilityLabel="File name"
            />

            <Button
              label={busy ? 'Saving…' : 'Save to PC'}
              icon="send"
              onPress={save}
              disabled={!hasText}
              busy={busy}
              hint="Saves the text as a file the PC can open"
            />
            <Banner status={textStatus} />
          </>
        ) : (
          <>
            <Pressable
              onPress={chooseFiles}
              disabled={busy}
              android_ripple={ripple.onSurface}
              style={[styles.pickTile, busy && styles.buttonDisabled]}
              accessibilityRole="button"
              accessibilityLabel="Choose files"
              accessibilityHint="Opens the file picker. Picked files are saved right away."
              accessibilityState={{ disabled: busy, busy }}
            >
              <View style={[styles.bigIcon, { backgroundColor: colors.primarySoft }]}>
                <Icon name="upload_file" size={36} color={colors.primary} />
              </View>
              <Text style={styles.h2}>{busy ? 'Copying…' : 'Choose files'}</Text>
              <Text style={[styles.sub, styles.textCenter]}>
                Photos, PDFs, anything.{'\n'}They are saved right away.
              </Text>
            </Pressable>
            <Banner status={fileStatus} />
          </>
        )}

        <Text style={[styles.sub, styles.textCenter]}>Tip: in any app, tap Share › PC-Share.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
