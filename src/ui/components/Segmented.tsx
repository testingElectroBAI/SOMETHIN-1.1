import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Pressy } from './Pressy';
import { Txt } from './Txt';
import { colors, radius, space } from '../theme';

interface Props<K extends string> {
  options: { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
  /** Container fill: sheets use background, page-level tabs use surface. */
  fill?: 'background' | 'surface';
  padding?: number;
}

export function Segmented<K extends string>({ options, value, onChange, fill = 'background', padding = space.xs }: Props<K>) {
  return (
    <View style={[styles.wrap, { backgroundColor: colors[fill] }]} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressy
            key={o.key}
            onPress={() => onChange(o.key)}
            scale={0.97}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[styles.item, { paddingVertical: padding }, on && styles.on]}
          >
            <Txt variant="label" color={on ? 'onPrimary' : 'secondary'}>{o.label}</Txt>
          </Pressy>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: space.xs,
    padding: space.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
  },
  item: { flex: 1, alignItems: 'center', paddingHorizontal: space.sm, borderRadius: radius.sm },
  on: { backgroundColor: colors.text },
});
