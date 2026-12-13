import React, { useEffect, useState } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Pressy } from './Pressy';
import { Txt } from './Txt';
import { colors, radius, space } from '../theme';

interface BtnProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = 'primary', disabled, style }: BtnProps) {
  const primary = variant === 'primary';
  return (
    <Pressy
      onPress={onPress}
      disabled={disabled}
      scale={primary ? 0.97 : 0.98}
      accessibilityRole="button"
      style={[styles.base, primary ? styles.primary : styles.secondary, disabled && { opacity: 0.4 }, style]}
    >
      <Txt variant="label" color={primary ? 'onPrimary' : 'text'}>{label}</Txt>
    </Pressy>
  );
}

/** Two taps to delete: the first arms the button for three seconds. */
export function DeleteButton({ onConfirm, style }: { onConfirm: () => void; style?: StyleProp<ViewStyle> }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(id);
  }, [armed]);
  return (
    <Pressy
      onPress={() => (armed ? onConfirm() : setArmed(true))}
      scale={0.98}
      accessibilityRole="button"
      style={[styles.base, styles.secondary, armed && { borderColor: colors.text }, style]}
    >
      <Txt variant="label" color={armed ? 'text' : 'secondary'}>{armed ? 'Tap to confirm' : 'Delete'}</Txt>
    </Pressy>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.base,
  },
  primary: { backgroundColor: colors.text },
  secondary: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
});
