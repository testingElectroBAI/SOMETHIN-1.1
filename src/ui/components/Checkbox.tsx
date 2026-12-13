import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Icon } from './Icon';
import { Pressy } from './Pressy';
import { colors, radius } from '../theme';
import { EASE_OUT } from '../animate';
import { ms } from '../motion';

export function Checkbox({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  const p = useRef(new Animated.Value(checked ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(p, { toValue: checked ? 1 : 0, duration: ms(120), easing: EASE_OUT, useNativeDriver: true }).start();
  }, [checked, p]);
  return (
    <Pressy
      onPress={onToggle}
      scale={0.9}
      hitSlop={12}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={[styles.box, checked && styles.checked]}
    >
      <Animated.View style={{ opacity: p, transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
        <Icon name="check" size={12} color={colors.onPrimary} />
      </Animated.View>
    </Pressy>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 16,
    height: 16,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.text, borderColor: colors.text },
});
