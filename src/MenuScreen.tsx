import React, { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { Icon, IconName } from './Icon';
import { listSavedFiles } from './storage';
import { useUsbState } from './UsbBadge';
import { colors, ripple, styles } from './ui';

const VERSION = Constants.expoConfig?.version ?? '';

/**
 * Home: what the app does (phone → cable → PC) and its live state, one main action
 * ("Share to PC"), and two shortcuts (Saved files, How to connect).
 */
export default function MenuScreen() {
  const router = useRouter();
  const [savedCount, setSavedCount] = useState<number | null>(null);

  // Refresh the count each time home comes back into view (after saving or deleting).
  useFocusEffect(
    useCallback(() => {
      let active = true;
      listSavedFiles().then(
        (files) => active && setSavedCount(files.length),
        () => active && setSavedCount(null),
      );
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.home}>
        <View style={styles.brandRow}>
          <Image
            source={require('../assets/brand-icon.png')}
            style={styles.brandIcon}
            accessibilityIgnoresInvertColors
          />
          <Text style={styles.h1} accessibilityRole="header">
            PC-Share
          </Text>
        </View>

        <ConnectionCard onHelp={() => router.push('/help')} />

        <Pressable
          onPress={() => router.push('/send')}
          android_ripple={ripple.onPrimary}
          style={styles.cta}
          accessibilityRole="button"
          accessibilityLabel="Share to PC with USB cable. Text, photos or any file."
        >
          <Icon name="send" size={28} color={colors.onPrimary} />
          <View style={styles.flex}>
            <Text style={styles.ctaTitle}>Share to PC</Text>
            <Text style={styles.ctaSub}>Text, photos or any file</Text>
          </View>
          <Icon name="arrow_forward" size={24} color={colors.onPrimary} />
        </Pressable>

        <View style={styles.tiles}>
          <Tile
            icon="folder_open"
            label="Saved files"
            big={savedCount === null ? undefined : String(savedCount)}
            a11y={savedCount === null ? 'Saved files' : `Saved files, ${savedCount}`}
            onPress={() => router.push('/files')}
          />
          <Tile icon="help" label="How to connect" a11y="How to connect" onPress={() => router.push('/help')} />
        </View>

        {!!VERSION && <Text style={styles.version}>Version {VERSION}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

function Tile({
  icon,
  label,
  big,
  a11y,
  onPress,
}: {
  icon: IconName;
  label: string;
  big?: string;
  a11y: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={ripple.onSurface}
      style={styles.tile}
      accessibilityRole="button"
      accessibilityLabel={a11y}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}>
        <Icon name={icon} size={24} color={colors.primary} />
      </View>
      <View>
        {big !== undefined && <Text style={styles.tileCount}>{big}</Text>}
        <Text style={styles.title}>{label}</Text>
      </View>
    </Pressable>
  );
}

const LOOKS = {
  ready: {
    tint: colors.ok,
    soft: colors.okSoft,
    title: 'Ready',
    text: 'The PC can see PC-Share now. On the PC, open Download › PC-Share.',
  },
  noTransfer: {
    tint: colors.warn,
    soft: colors.warnSoft,
    title: 'Turn on File transfer',
    text: 'Swipe down from the top, tap the USB notification and pick File transfer.',
  },
  unplugged: {
    tint: colors.muted,
    soft: colors.bg,
    title: 'Plug in the cable',
    text: 'Connect this phone to your PC with a USB cable.',
  },
};

/** Phone ── cable ── PC, coloured by the live USB state, with what to do next. */
function ConnectionCard({ onHelp }: { onHelp: () => void }) {
  const usb = useUsbState();
  const state = usb.fileTransfer ? 'ready' : usb.connected ? 'noTransfer' : 'unplugged';
  const look = LOOKS[state];

  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <View style={styles.diagram} accessible accessibilityLabel={`${look.title}. ${look.text}`}>
        <View style={[styles.device, { backgroundColor: look.soft }]}>
          <Icon name="smartphone" size={28} color={look.tint} />
        </View>
        <View style={styles.wire}>
          {state === 'ready' ? (
            <View style={[styles.wireSolid, { backgroundColor: look.tint }]} />
          ) : (
            Array.from({ length: 6 }, (_, i) => (
              <View
                key={i}
                style={[styles.wireDash, { backgroundColor: state === 'noTransfer' ? look.tint : colors.line }]}
              />
            ))
          )}
        </View>
        <View style={[styles.device, { backgroundColor: look.soft }]}>
          <Icon name="computer" size={28} color={look.tint} />
        </View>
      </View>

      <View style={[styles.row, { gap: 8 }]} importantForAccessibility="no-hide-descendants">
        {state === 'ready' && <Icon name="check_circle" size={22} color={colors.ok} />}
        {state === 'noTransfer' && <Icon name="warning" size={22} color={colors.warn} />}
        <Text style={styles.h2}>{look.title}</Text>
      </View>
      <Text style={[styles.sub, { marginTop: 4 }]} importantForAccessibility="no">
        {look.text}
      </Text>

      {state !== 'ready' && (
        <Pressable onPress={onHelp} style={styles.link} accessibilityRole="link" hitSlop={8}>
          <Text style={styles.linkText}>How to connect</Text>
          <Icon name="chevron_right" size={20} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}
