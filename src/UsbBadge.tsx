import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { useEvent } from 'expo';
import PcShareSaver, { UsbState } from '../modules/pc-share-saver';
import { styles } from './ui';

const NOT_CONNECTED: UsbState = { connected: false, fileTransfer: false };

/**
 * Live USB state: `connected` = plugged into a computer, `fileTransfer` = and File transfer (MTP)
 * is on, so the PC can see the phone's files.
 */
export function useUsbState(): UsbState {
  const initial = useMemo<UsbState>(() => {
    try {
      return PcShareSaver.getUsbState();
    } catch {
      return NOT_CONNECTED;
    }
  }, []);
  const state = useEvent(PcShareSaver, 'onUsbStateChange', initial);
  return state ?? NOT_CONNECTED;
}

/** True while the phone is plugged into a computer with File transfer (MTP) on. Updates live. */
export function useUsbFileTransfer(): boolean {
  return useUsbState().fileTransfer === true;
}

/** Green "Active" pill, shown only while the PC can see the phone's files over USB. */
export function UsbBadge() {
  const active = useUsbFileTransfer();
  if (!active) return null;
  return (
    <View
      style={styles.badge}
      accessible
      accessibilityRole="text"
      accessibilityLabel="Active: connected to a PC by USB with file transfer on"
    >
      <View style={styles.badgeDot} />
      <Text style={styles.badgeText}>Active</Text>
    </View>
  );
}
