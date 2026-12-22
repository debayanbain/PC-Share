import React, { useEffect, useState } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';
import { Icon, IconName } from './Icon';
import { extensionOf, withExtension } from './names';
import { colors, ripple, styles } from './ui';

export type Status = { ok: boolean; message: string };

/**
 * Height of the on-screen keyboard (0 when hidden). Android 15+ draws apps edge-to-edge and no
 * longer shrinks the screen for the keyboard, so screens with inputs add this as bottom padding
 * to let the user scroll the Save button above the keyboard.
 */
export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => setHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'tonal' | 'danger' | 'dangerTonal' | 'plain';
  icon?: IconName;
  small?: boolean;
  disabled?: boolean;
  busy?: boolean;
  flex?: boolean;
  hint?: string;
};

const KIND = {
  primary: { box: styles.buttonPrimary, text: colors.onPrimary, ripple: ripple.onPrimary },
  tonal: { box: styles.buttonTonal, text: colors.primary, ripple: ripple.onSurface },
  danger: { box: styles.buttonDanger, text: colors.onPrimary, ripple: ripple.onPrimary },
  dangerTonal: { box: styles.buttonDangerTonal, text: colors.error, ripple: ripple.onDanger },
  plain: { box: styles.buttonPlain, text: colors.primary, ripple: ripple.onSurface },
};

/** One button for the whole app: 56dp (48dp small), ripple, icon optional, disabled at 40% opacity. */
export function Button({ label, onPress, kind = 'primary', icon, small, disabled, busy, flex, hint }: ButtonProps) {
  const k = KIND[kind];
  const off = disabled || busy;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      android_ripple={k.ripple}
      style={[styles.button, small && styles.buttonSmall, k.box, flex && styles.flex, off && styles.buttonDisabled]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
    >
      {icon && <Icon name={icon} size={small ? 20 : 22} color={k.text} />}
      <Text style={[styles.buttonText, { color: k.text }]}>{label}</Text>
    </Pressable>
  );
}

/** Result of an action, next to where it happened. Announced by screen readers. */
export function Banner({ status }: { status: Status | null }) {
  if (!status) return null;
  return (
    <View
      style={[styles.banner, status.ok ? styles.bannerOk : styles.bannerError]}
      accessibilityLiveRegion="polite"
      accessible
    >
      <Icon name={status.ok ? 'check_circle' : 'error'} size={20} color={status.ok ? colors.ok : colors.error} />
      <Text style={[styles.bannerText, { color: status.ok ? colors.okStrong : colors.error }]}>{status.message}</Text>
    </View>
  );
}

type Segment<T extends string> = { value: T; label: string; icon: IconName };

/** Two or three mutually exclusive views of one screen (Text / Files). */
export function Segmented<T extends string>({
  segments,
  value,
  onChange,
}: {
  segments: Segment<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {segments.map((s) => {
        const on = s.value === value;
        return (
          <Pressable
            key={s.value}
            onPress={() => onChange(s.value)}
            android_ripple={ripple.onSurface}
            style={[styles.segment, on && styles.segmentOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
          >
            <Icon name={s.icon} size={20} color={on ? colors.primary : colors.muted} />
            <Text style={[styles.segmentText, { color: on ? colors.text : colors.muted }]}>{s.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const TYPES = [
  { ext: 'txt', sub: 'Copy text' },
  { ext: 'bat', sub: 'Windows' },
  { ext: 'sh', sub: 'Mac, Linux' },
];

/**
 * "Save as" choice for text: picks the file name's extension, so nobody has to know what
 * .txt / .bat / .sh mean. The name field still accepts any other allowed extension.
 */
export function SaveAs({ name, onChange }: { name: string; onChange: (name: string) => void }) {
  const current = extensionOf(name);
  return (
    <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel="Save as">
      {TYPES.map((t) => {
        const on = current === t.ext;
        return (
          <Pressable
            key={t.ext}
            onPress={() => onChange(withExtension(name, t.ext))}
            android_ripple={ripple.onSurface}
            style={[styles.option, on && styles.optionOn]}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={`.${t.ext}, ${t.sub}`}
          >
            <Text style={[styles.optionExt, on && { color: colors.primary }]}>.{t.ext}</Text>
            <Text style={styles.optionSub}>{t.sub}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
