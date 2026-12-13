import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

/** divide-y list. `boxed` = bordered surface card; otherwise full-bleed top/bottom rules. */
export function List({ boxed, children }: { boxed?: boolean; children: React.ReactNode }) {
  return (
    <View style={boxed ? styles.boxed : styles.flat}>
      {React.Children.toArray(children).map((child, i) => (
        <View key={React.isValidElement(child) && child.key != null ? child.key : i} style={i > 0 && styles.divider}>
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  boxed: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  flat: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
});
