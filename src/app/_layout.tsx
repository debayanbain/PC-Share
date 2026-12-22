import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ShareIntentProvider } from 'expo-share-intent';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UsbBadge } from '../UsbBadge';
import { colors } from '../ui';

/** Header right side on every screen with a header: the green "Active" pill while USB file transfer is on. */
function HeaderBadge() {
  return <UsbBadge />;
}

/**
 * Root of the app. ShareIntentProvider must wrap everything (expo-share-intent docs); text and files
 * shared from other apps are picked up by the menu (index) and shown on /share.
 */
export default function RootLayout() {
  return (
    <ShareIntentProvider options={{ resetOnBackground: true }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            headerTintColor: colors.text,
            headerTitleStyle: { color: colors.text, fontWeight: '700' },
            headerRight: HeaderBadge,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false, title: 'PC-Share' }} />
          <Stack.Screen name="send" options={{ title: 'Share to PC' }} />
          <Stack.Screen name="files" options={{ title: 'Saved files' }} />
          <Stack.Screen name="help" options={{ title: 'How to connect' }} />
          <Stack.Screen name="share" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" options={{ headerShown: false }} />
        </Stack>
      </SafeAreaProvider>
    </ShareIntentProvider>
  );
}
