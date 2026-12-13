import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from './Icon';
import { Pressy } from './Pressy';
import { Txt } from './Txt';
import { go, uiStore } from '../../data/uiStore';
import { useStore } from '../../data/createStore';
import { Tab } from '../../domain/types';
import { BAR_HEIGHT, colors, space } from '../theme';

const ITEMS: { tab: Tab; label: string; on: IconName; off: IconName }[] = [
  { tab: 'home', label: 'Home', on: 'home', off: 'home-outline' },
  { tab: 'memories', label: 'Memories', on: 'archive', off: 'archive-outline' },
  { tab: 'tasks', label: 'Tasks', on: 'checkbox-marked', off: 'checkbox-marked-outline' },
  { tab: 'timers', label: 'Timers', on: 'timer', off: 'timer-outline' },
];

export function BottomNav() {
  const insets = useSafeAreaInsets();
  const active = useStore(uiStore, (s) => s.tab);
  return (
    <View style={[styles.bar, { height: BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]} accessibilityRole="tablist">
      {ITEMS.map((it) => {
        const on = it.tab === active;
        const color = on ? colors.text : colors.secondary;
        return (
          <Pressy
            key={it.tab}
            scale={0.96}
            style={styles.item}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={it.label}
            onPress={() => {
              if (!on) go(it.tab);
            }}
          >
            <Icon name={on ? it.on : it.off} size={20} color={color} />
            <Txt variant="labelSm" style={{ color }}>{it.label}</Txt>
          </Pressy>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs },
});
