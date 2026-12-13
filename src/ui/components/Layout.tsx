import React, { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Txt } from './Txt';
import { Pressy } from './Pressy';
import { FAB_CLEARANCE, colors, space } from '../theme';

export function Screen({ title, right, gap = space.lg, children }: {
  title: ReactNode;
  right: ReactNode;
  gap?: number;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.flex}>
      <View style={[styles.header, { paddingTop: space.xl + insets.top }]}>
        <Txt variant="headline">{title}</Txt>
        {right}
      </View>
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          gap,
          paddingHorizontal: space.page,
          paddingTop: space.lg,
          // clears the bottom bar and the floating add button
          paddingBottom: FAB_CLEARANCE + insets.bottom,
        }}
      >
        {children}
      </ScrollView>
    </View>
  );
}

/** Small uppercase mono section header with an optional right-hand slot. */
export function Section({ label, right, onRightPress, children }: {
  label: string;
  right?: string;
  onRightPress?: () => void;
  children: ReactNode;
}) {
  return (
    <View style={{ gap: space.sm }}>
      <View style={styles.sectionRow}>
        <Txt variant="section" color="secondary">{label}</Txt>
        {right !== undefined &&
          (onRightPress ? (
            <Pressy onPress={onRightPress} scale={0.97} hitSlop={10}>
              <Txt variant="mono" color="secondary">{right}</Txt>
            </Pressy>
          ) : (
            <Txt variant="mono" color="secondary">{right}</Txt>
          ))}
      </View>
      {children}
    </View>
  );
}

export function EmptyRow({ text }: { text: string }) {
  return (
    <View style={styles.empty}>
      <Txt variant="mono" color="secondary">{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    paddingHorizontal: space.page,
    paddingBottom: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  empty: { paddingVertical: space.lg, alignItems: 'center' },
});
