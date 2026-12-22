import { getShareExtensionKey } from 'expo-share-intent';

/**
 * Links the system opens the app with. A share-extension link (expo-share-intent) goes to /share;
 * anything that fails to parse goes to the menu instead of crashing.
 * (Android share intents usually arrive without a link and are routed by the menu, src/app/index.tsx.)
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    if (path.includes(`dataUrl=${getShareExtensionKey()}`)) return '/share';
    return path;
  } catch {
    return '/';
  }
}
