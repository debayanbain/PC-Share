import React from 'react';
import { Redirect } from 'expo-router';

/** Unknown link (e.g. a stray pcshare:// URL): go to the menu instead of an error page. */
export default function NotFound() {
  return <Redirect href="/" />;
}
