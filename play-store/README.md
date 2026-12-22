# Releasing PC-Share on Google Play

Package name: `com.oxbow.pcshare` (permanent once uploaded) · Expo project: `@db-2000/pc-share`
Account: new personal Play Console account → **closed test with 12+ testers for 14 days in a row is required before production**.

## Files in this folder

| File | Use in Play Console |
|------|---------------------|
| `graphics/icon-512.png` | Store listing → App icon (512 × 512, 32-bit PNG) |
| `graphics/feature-graphic.jpg` | Store listing → Feature graphic (1024 × 500) |
| `graphics/screenshots/*.png` | Store listing → Phone screenshots (2–8 needed) |
| `privacy-site/index.html` | Your privacy policy page (host it with GitHub Pages, see below) |

## 1. Build the app bundle (.aab)

```bash
npx eas-cli@latest build -p android --profile production
```

The `production` profile makes an `.aab`, signs it with the upload key EAS keeps for `@db-2000/pc-share`, and
raises `versionCode` by itself on every build (`cli.appVersionSource: remote`). Download the `.aab` from the
build page on expo.dev. The `preview` profile still makes a plain `.apk` for sideloading.

## 2. Host the privacy policy (GitHub Pages)

1. In `privacy-site/index.html` replace both `CONTACT_EMAIL` with the email you want to show publicly.
2. On GitHub create a **public** repository, e.g. `pc-share-privacy`, and upload `index.html` to it.
3. Repository → Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/ (root)` → Save.
4. After a minute the page is at `https://<your-github-name>.github.io/pc-share-privacy/` — that is the privacy policy URL.

## 3. Create the app in Play Console

Play Console → **Create app**: name `PC-Share`, default language English, **App**, **Free**, accept the declarations.
(New personal accounts must also finish identity verification and verify a phone with the Play Console app.)

### Dashboard → "Set up your app"

| Task | Answer |
|------|--------|
| Privacy policy | the GitHub Pages URL from step 2 |
| App access | All functionality is available without special access |
| Ads | No, my app does not contain ads |
| Content rating | Category: *All other app types*. Answer **No** to every question (no violence, no user interaction or content sharing between users, no location sharing, no purchases, no gambling). Expected result: Everyone / PEGI 3 |
| Target audience | 13 and over (do not pick under 13 — that brings in the Families policy) |
| News app | No |
| Data safety | Does your app collect or share any of the required user data types? **No**. (The app has no server, analytics, ads or accounts; text and files stay on the phone.) |
| Government app | No |
| Financial features | My app doesn't provide any financial features |
| Health | No health features |

### Store listing

- **App name** (max 30): `PC-Share: Phone to PC by USB`
- **Short description** (max 80):
  `Save text and files into one folder your PC opens over a USB cable. No cloud.`
- **Full description** (max 4000):

```
PC-Share is the quickest way to get a link, a command, some text or a few files from your phone onto your computer — with nothing but a USB cable.

Everything you send lands in one folder on your phone:
Internal storage › Download › PC-Share
Plug the phone into your PC, open that folder in File Explorer, and it is all there. New files show up when you refresh the folder — no need to unplug.

WHAT YOU CAN SEND
• Text — type it, paste it from the clipboard, or share it from any app. It is saved as a .txt file.
• Commands — save as .sh or .bat and run them on the PC, or open the .txt and copy them.
• Files — photos, videos, PDFs, documents, anything: share them to PC-Share from any app, or tap "Choose files" in PC-Share.
• Many at once — share or pick several files and they all go to the same folder.
• Active badge — a green "Active" badge shows while the phone is plugged into a PC with File transfer on, so you know the PC can see the folder.

WHY PC-SHARE
• No cloud, no account, no sign-in. Nothing is uploaded anywhere.
• Works offline. The app does not use the internet.
• No storage permission needed. Files are saved the standard Android way.
• File names are kept, with clashes saved as "name (1)" instead of overwriting.
• No ads, no tracking.

HOW TO USE
1. In any app, tap Share › PC-Share (or open PC-Share and type, paste or choose files).
2. Connect your phone to the PC with a USB cable and choose "File transfer" on the phone.
3. On the PC open the phone › Internal storage › Download › PC-Share.
```

- **App category**: Tools · **Contact email**: the same public email · Upload icon, feature graphic, screenshots.

## 4. Closed test (required: 12 testers, 14 days)

1. Testing → **Closed testing** → *Create track* (or use *Alpha*).
2. **Testers**: add an email list with at least 12 Google accounts (friends, colleagues; a Google Group also works).
3. **Create new release** → upload the `.aab`. When asked, keep **Google Play App Signing** on (Google keeps the
   app signing key; the EAS key is only your upload key).
4. Release name `1.0.0`, release notes:
   `First release: save text or files from any app into Download/PC-Share and open them on your PC over USB.`
5. Review → *Start rollout to Closed testing*. Send the testers the **opt-in link** from the Testers tab. Each tester
   must open the link, accept, and install the app from Play.
6. Keep all 12 opted in for **14 days in a row**. Ask them to actually use it and send feedback — Google asks about it.

## 5. Production

After 14 days: Dashboard → **Apply for production** and answer the questions about your test (how many testers,
what feedback, what you changed). Review can take up to about a week. When approved: Production → *Create new release*
→ add the same `.aab` from the library (or a newer build) → roll out.

## Later updates

```bash
npx eas-cli@latest build -p android --profile production   # new .aab, versionCode goes up by itself
```

Upload it in Play Console, or set up a Google service account key and use `npx eas-cli@latest submit -p android`
(the `submit.production` profile in `eas.json` sends to the internal track as a draft).
