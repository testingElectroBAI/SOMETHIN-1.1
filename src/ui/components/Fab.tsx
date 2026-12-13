import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { Pressy } from './Pressy';
import { closeSheet, openSheet, uiStore } from '../../data/uiStore';
import { useStore } from '../../data/createStore';
import { colors, radius, space } from '../theme';
import { ms } from '../motion';

export function Fab() {
  const insets = useSafeAreaInsets();
  const open = useStore(uiStore, (s) => s.sheet?.kind === 'quick');
  const r = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(r, { toValue: open ? 1 : 0, duration: ms(100), useNativeDriver: true }).start();
  }, [open, r]);
  return (
    <Pressy
      onPress={() => (open ? closeSheet() : openSheet({ kind: 'quick' }))}
      accessibilityRole="button"
      accessibilityLabel="Quick add note, task, or reminder"
      style={[styles.fab, { bottom: 80 + insets.bottom }]}
    >
      <Animated.View style={{ transform: [{ rotate: r.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }] }}>
        <Icon name="plus" size={20} color={colors.onPrimary} />
      </Animated.View>
    </Pressy>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: space.page,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.text,
    borderWidth: 1,
    borderColor: colors.text,
    borderRadius: radius.md,
  },
});
