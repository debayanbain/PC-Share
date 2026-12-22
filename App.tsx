import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useShareIntent } from 'expo-share-intent';
import MainScreen from './src/MainScreen';
import ShareScreen from './src/ShareScreen';
import FilesScreen from './src/FilesScreen';
import { styles } from './src/ui';

export default function App() {
  // hasShareIntent is true when the app was opened from the Share menu.
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntent({
    resetOnBackground: true,
  });
  const [showFiles, setShowFiles] = useState(false);
  const openFiles = useCallback(() => setShowFiles(true), []);
  const closeFiles = useCallback(() => setShowFiles(false), []);

  // The app is drawn edge-to-edge (behind the status bar and the gesture bar). SafeAreaView keeps
  // every screen inside the visible area, so scrolled text never runs under the clock or icons.
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        {hasShareIntent ? (
          <ShareScreen
            key={shareIntent.text ?? shareIntent.files?.length ?? 'share'}
            shareIntent={shareIntent}
            onDone={resetShareIntent}
          />
        ) : (
          <>
            {/* Hidden, not unmounted, while the file list is open: typed text survives. */}
            <View style={[styles.flex, showFiles && styles.hidden]}>
              <MainScreen onOpenFiles={openFiles} />
            </View>
            {showFiles && <FilesScreen onBack={closeFiles} />}
          </>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
