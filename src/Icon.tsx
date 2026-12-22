import React from 'react';
import { StyleSheet, Text } from 'react-native';

/**
 * Icons from Google's Material Symbols (Apache License 2.0), cut down to the few this app uses:
 * assets/fonts/PCShareIcons.ttf, about 4 KB instead of the full 1 MB font. The expo-font config
 * plugin builds it into the app (app.json), so icons are there on the very first frame.
 * To add an icon: look up its code point in node_modules/expo-symbols/build/android/symbols.json, add it
 * here and re-cut the font with fontTools' pyftsubset (--unicodes=<all code points> --no-hinting).
 */
const GLYPHS = {
  smartphone: 0xe32c,
  computer: 0xe30a,
  check_circle: 0xe86c,
  check: 0xe5ca,
  warning: 0xe002,
  error: 0xe000,
  usb: 0xe1e0,
  usb_off: 0xe4fa,
  cable: 0xefe6,
  send: 0xe163,
  arrow_forward: 0xe5c8,
  chevron_right: 0xe5cc,
  folder_open: 0xe2c8,
  help: 0xe887,
  info: 0xe88e,
  content_paste: 0xe14f,
  close: 0xe5cd,
  notes: 0xe26c,
  upload_file: 0xe9fc,
  delete: 0xe872,
  description: 0xe873,
  image: 0xe3f4,
  terminal: 0xeb8e,
} as const;

export type IconName = keyof typeof GLYPHS;

type Props = { name: IconName; size?: number; color: string };

/** Decorative icon: screen readers skip it, so always pair it with text or a label. */
export function Icon({ name, size = 24, color }: Props) {
  return (
    <Text
      style={[iconStyles.icon, { fontSize: size, lineHeight: size, width: size, height: size, color }]}
      allowFontScaling={false}
      accessible={false}
      importantForAccessibility="no"
    >
      {String.fromCharCode(GLYPHS[name])}
    </Text>
  );
}

const iconStyles = StyleSheet.create({
  icon: {
    fontFamily: 'PCShareIcons',
    textAlign: 'center',
    includeFontPadding: false,
  },
});
