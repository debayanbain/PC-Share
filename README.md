# PC-Share (React Native / Expo)

A small Android app. It puts the text you copy, and any file you share, into **one folder** on the phone:

```
Internal storage › Download › PC-Share
```

Then you plug the phone into a PC by USB, open that folder in File Explorer, and take the file. No app on the PC. No storage permission on the phone.

## What it does

| On the phone | Result |
|---|---|
| Open the app → **Paste from clipboard** → **Save** | The text becomes a file, e.g. `cmd-20261222-131530.txt` |
| Share text from any app → **PC-Share** | Same, from the Share menu |
| Share a photo / PDF / any file → **PC-Share** | A copy goes to `PC-Share` |
| Share many files at once | All of them go to `PC-Share` |
| Plug into a PC with File transfer on | A green **Active** badge shows next to the title |

You can change the file name before saving. Use `.txt` to copy the command on the PC, or `.sh` / `.bat` to run it.

Not in this version: the "Send to PC" item in the **text-selection** menu. That needs a small native module. Ask for it if you want it.

## On the PC

1. Plug in the phone by USB. On the phone, choose **File transfer** if it asks.
2. Open **This PC → (your phone) → Internal storage → Download → PC-Share**.
3. Open the `.txt`, press Ctrl+A, Ctrl+C, and paste the command where you need it.
   Or drag the `.sh` / `.bat` file out and run it.

## Set up the project (one time)

You need **Node.js 20 or newer** on your Mac or PC. Then, in a terminal:

```bash
# 1. make a fresh Expo project
npx create-expo-app@latest pc-share --template blank-typescript
cd pc-share

# 2. copy the files from this zip INTO the new folder, replacing when asked:
#    App.tsx, app.json, eas.json, README.md, and the whole src/ folder

# 3. add the libraries (this picks versions that match your Expo SDK)
npx expo install expo-clipboard expo-file-system expo-build-properties expo-share-intent expo-document-picker
```

Open the folder in **VS Code** to work on the code.

## Build the APK (in the cloud, no Android Studio)

```bash
npm install -g eas-cli
eas login            # free account at https://expo.dev
eas build:configure  # press Enter to accept the defaults
eas build -p android --profile preview
```

The build runs on Expo's servers and takes about 10–20 minutes. When it finishes, the terminal shows a link. Open it, download the `.apk`, copy it to the phone, and install it.

If you ever want to build on your own machine instead, install Android Studio and run `npx expo run:android`.

**Expo Go will not work** for this app, because it uses native libraries. Always use the APK.

## Change something and build again

Edit the files in VS Code, then run `eas build -p android --profile preview` again.

## Why the folder is `Download/PC-Share`

- Writing there needs **no storage permission** on Android 10+.
- The app saves through Android MediaStore as a *pending* file and publishes it once it is complete (the way
  screenshots are saved), so a PC that already has `PC-Share` open over USB shows the new file after a refresh (F5),
  without reconnecting. Files created under their final name and filled in afterwards can stay invisible in
  Windows Explorer until the phone is reconnected.
- `Download` is one click from the top.

## Files in this zip

| File | What it is |
|---|---|
| `App.tsx` | Picks the screen: main screen, or the Share screen when opened from the Share menu |
| `src/MainScreen.tsx` | Paste → name → save |
| `src/ShareScreen.tsx` | Handles shared text and shared files |
| `src/storage.ts` | Writes into Download/PC-Share |
| `src/names.ts` | File names and mime types |
| `modules/pc-share-saver/` | Small native module (Kotlin) that saves into Download through MediaStore |
| `src/ui.ts` | Styles |
| `app.json` | App name, package id, plugins |
| `eas.json` | Cloud build profiles (APK) |
| `plugins/withoutFileProviders.js` | Removes library FileProviders the app does not use (see Security) |

## Notes

- If a file with the same name exists, Android adds ` (1)`, ` (2)`, and so on. The app shows the name the file really got.
- Characters that Windows does not allow in file names (`\ / : * ? " < > |`) are replaced with `_`, and trailing dots and spaces are removed.
- Saved text keeps its extension only if it is `.txt`, `.sh`, `.bat`, `.cmd`, `.ps1`, `.md`, `.json`, `.csv` or `.log`. Any other ending gets `.txt` added, so `me@mail.com` is saved as `me@mail.com.txt` and Windows never runs it as a `.com` program. Shared files keep their own names.
- The app never reads the clipboard in the background. It reads it only when you tap **Paste from clipboard**.
- Works on **Android 10 and newer**.

## Security

PC-Share is a Share target, so other apps decide what it receives. The app treats every shared file as untrusted:

- The shared file name is cleaned and used only as the name in Download/PC-Share, never in a file path.
- A shared file is copied only from the copy that `expo-share-intent` makes in the app cache, or from another
  app's `content://` URI. A `file://` path into the app's private storage is refused.
- `plugins/withoutFileProviders.js` removes the FileProviders that `expo-file-system` and `expo-clipboard`
  add. Without it, another app could share `content://com.oxbow.pcshare.provider/...`
  and make PC-Share copy its own private files into the public Download folder.
- The cache copy is deleted after saving.
