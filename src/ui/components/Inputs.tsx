import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { Icon, IconName } from './Icon';
import { Pressy } from './Pressy';
import { Txt } from './Txt';
import { colors, radius, space, type } from '../theme';

export function TextField({ style, onFocus, onBlur, ...rest }: TextInputProps) {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput
      placeholderTextColor={colors.secondary}
      maxFontSizeMultiplier={1.3}
      selectionColor={colors.text}
      cursorColor={colors.text}
      {...rest}
      onFocus={(e) => {
        setFocus(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocus(false);
        onBlur?.(e);
      }}
      style={[styles.field, focus && { borderColor: colors.borderStrong }, style]}
    />
  );
}

/** Bordered tap target that looks like an input (date / time choosers). */
export function PickField({ icon, value, onPress, onClear, label }: {
  icon: IconName;
  value: string;
  onPress: () => void;
  onClear?: () => void;
  label: string;
}) {
  return (
    <View style={styles.pickRow}>
      <Pressy onPress={onPress} scale={0.98} accessibilityLabel={label} style={[styles.field, styles.pick]}>
        <Icon name={icon} size={16} color={colors.secondary} />
        <Txt variant="monoMd">{value}</Txt>
      </Pressy>
      {onClear && (
        <Pressy onPress={onClear} accessibilityLabel={`Clear ${label}`} style={styles.clear}>
          <Icon name="close" size={16} color={colors.secondary} />
        </Pressy>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    ...type.body,
    color: colors.text,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  pickRow: { flex: 1, flexDirection: 'row', gap: space.xs },
  pick: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  clear: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
  },
});
