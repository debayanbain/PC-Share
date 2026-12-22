import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import MenuScreen from '../MenuScreen';

/** Home: the menu. When the app is opened from another app's Share menu, go to /share. */
export default function Index() {
  const router = useRouter();
  const { hasShareIntent } = useShareIntentContext();

  useEffect(() => {
    if (hasShareIntent) router.replace('/share');
  }, [hasShareIntent, router]);

  return <MenuScreen />;
}
