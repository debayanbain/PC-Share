import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import { cleanName, defaultTextName } from './names';
import { SHOWN_PATH, saveText } from './storage';
import { sendFiles } from './sendFiles';
import { ripple, styles } from './ui';
import { UsbBadge } from './UsbBadge';

/**
 * Main screen.
 *  Text: paste the command, change the file name if you want (.txt, .sh, .bat ...), Save.
 *  Files: Choose files opens the Android file picker; the picked files are copied.
 *  Everything lands in Download/PC-Share.
 */
type Status = { ok: boolean; message: string };

type Props = { onOpenFiles: () => void };

export default function MainScreen({ onOpenFiles }: Props) {
  const [text, setText] = useState('');
  const [name, setName] = useState(defaultTextName());
  // Separate messages for the text part and the files part, so one never hides the other.
  const [textStatus, setTextStatus] = useState<Status | null>(null);
  const [fileStatus, setFileStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const hasText = text.trim().length > 0;

  async function pasteFromClipboard() {
    const clip = await Clipboard.getStringAsync();
    if (!clip.trim()) {
      setTextStatus({ ok: false, message: 'Clipboard is empty' });
      return;
    }
    setText(clip);
    setTextStatus(null);
  }

  async function save() {
    if (!hasText) {
      setTextStatus({ ok: false, message: 'Type or paste some text first' });
      return;
    }
    const fileName = cleanName(name, defaultTextName(), true);
    setBusy(true);
    try {
      const saved = await saveText(fileName, text);
      setTextStatus({ ok: true, message: `Saved as ${saved}\nin ${SHOWN_PATH}` });
      setName(defaultTextName());
    } catch (e: any) {
      setTextStatus({ ok: false, message: `Could not save: ${e?.message ?? 'unknown error'}` });
    } finally {
      setBusy(false);
    }
  }

  async function chooseFiles() {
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
    setBusy(true);
    setFileStatus({ ok: true, message: `Copying ${count} file${count === 1 ? '' : 's'}…` });
    try {
      const result = await sendFiles(
        picked.assets.map((a) => ({ path: a.uri, fileName: a.name, mimeType: a.mimeType }))
      );
      setFileStatus(result.ok ? { ok: true, message: `${result.message}\nin ${SHOWN_PATH}` } : result);
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    setText('');
    setName(defaultTextName());
    setTextStatus(null);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.headerRow}>
        <Text style={styles.title}>Send to the PC</Text>
        <UsbBadge />
      </View>
      <Text style={styles.hint}>Files are saved to {SHOWN_PATH}</Text>

      <Text style={styles.label}>Command or text</Text>
      <TextInput
        style={styles.textArea}
        multiline
        autoCorrect={false}
        autoCapitalize="none"
        value={text}
        onChangeText={setText}
        placeholder="Paste or type here"
      />

      <Pressable android_ripple={ripple.onSoft} style={styles.buttonSecondary} onPress={pasteFromClipboard}>
        <Text style={styles.buttonSecondaryText}>Paste from clipboard</Text>
      </Pressable>

      <Text style={styles.label}>File name — use .txt to copy it, or .sh / .bat to run it</Text>
      <TextInput
        style={styles.input}
        autoCorrect={false}
        autoCapitalize="none"
        value={name}
        onChangeText={setName}
      />

      <Pressable
        android_ripple={ripple.onPrimary}
        style={[styles.button, (busy || !hasText) && styles.buttonDisabled]}
        onPress={save}
        disabled={busy || !hasText}
        accessibilityRole="button"
        accessibilityState={{ disabled: busy || !hasText }}
      >
        <Text style={styles.buttonText}>{busy ? 'Saving…' : 'Save text to PC-Share'}</Text>
      </Pressable>
      {textStatus && <Text style={textStatus.ok ? styles.status : styles.statusError}>{textStatus.message}</Text>}

      <Pressable android_ripple={ripple.onSoft} style={styles.buttonGhost} onPress={clear}>
        <Text style={styles.buttonGhostText}>Clear</Text>
      </Pressable>

      <View style={styles.divider} />

      <Text style={styles.label}>Files — photos, PDFs, anything. They are saved as soon as you pick them.</Text>
      <Pressable
        android_ripple={ripple.onSoft}
        style={[styles.buttonSecondary, busy && styles.buttonDisabled]}
        onPress={chooseFiles}
        disabled={busy}
        accessibilityRole="button"
        accessibilityState={{ disabled: busy }}
      >
        <Text style={styles.buttonSecondaryText}>Choose files…</Text>
      </Pressable>
      {fileStatus && <Text style={fileStatus.ok ? styles.status : styles.statusError}>{fileStatus.message}</Text>}

      <View style={styles.divider} />

      <Text style={styles.label}>Saved files — see, open or delete what PC-Share saved</Text>
      <Pressable
        android_ripple={ripple.onSoft}
        style={styles.buttonSecondary}
        onPress={onOpenFiles}
        accessibilityRole="button"
      >
        <Text style={styles.buttonSecondaryText}>View saved files</Text>
      </Pressable>

      <View>
        <Text style={styles.footnote}>
          On the PC: plug in the phone by USB, open the phone in File Explorer, then Internal storage ›
          Download › PC-Share. Open the .txt and copy the command, or run the .sh / .bat file.
          {'\n\n'}
          Tip: in any app, use Share › PC-Share to send text or files here.
        </Text>
      </View>
    </ScrollView>
  );
}
