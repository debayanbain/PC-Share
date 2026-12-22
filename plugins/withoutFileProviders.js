/**
 * Removes the FileProviders that libraries add to the app, because PC-Share does not use them
 * and they let a malicious app abuse the Share target:
 *
 *   another app shares  content://com.oxbow.pcshare.provider/files-path/<private file>
 *   -> PC-Share can read its own provider, so it would copy its own private file
 *      into the public Download/PC-Share folder.
 *
 * Without these providers there is no content:// URI that points into PC-Share's private storage.
 *  - expo-file-system       : exposes files/ and cache/ (used only by getContentUriAsync)
 *  - expo-clipboard         : exposes cache/.clipboard (used only for image clipboard; we use text only)
 */
const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

const PROVIDERS_TO_REMOVE = [
  'expo.modules.filesystem.FileSystemFileProvider',
  'expo.modules.clipboard.ClipboardFileProvider',
];

module.exports = function withoutFileProviders(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest.$['xmlns:tools'] = manifest.$['xmlns:tools'] || 'http://schemas.android.com/tools';

    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    const others = (app.provider || []).filter((p) => !PROVIDERS_TO_REMOVE.includes(p.$['android:name']));
    app.provider = [
      ...others,
      ...PROVIDERS_TO_REMOVE.map((name) => ({ $: { 'android:name': name, 'tools:node': 'remove' } })),
    ];
    return cfg;
  });
};
