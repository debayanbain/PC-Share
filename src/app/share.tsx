import React from 'react';
import { Redirect } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import ShareScreen from '../ShareScreen';

/** Text or files shared from another app. Nothing shared (anymore): back to the menu. */
export default function ShareRoute() {
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext();
  if (!hasShareIntent) return <Redirect href="/" />;
  const key = shareIntent.text ?? shareIntent.files?.map((f) => f.path).join('|') ?? 'share';
  return <ShareScreen key={key} shareIntent={shareIntent} onDone={resetShareIntent} />;
}
