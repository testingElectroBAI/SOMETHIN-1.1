import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, KeyboardAvoidingView, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { Pressy } from './Pressy';
import { Txt } from './Txt';
import { EASE_IN, EASE_OUT } from '../animate';
import { isReduced, ms } from '../motion';
import { colors, space } from '../theme';

/** Bottom sheet drawn inside the app root (no native Modal), so back handling and the keyboard stay in our control. */
export function Sheet({ visible, title, onClose, children }: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const [keyboard, setKeyboard] = useState(false);
  const p = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(p, { toValue: 1, duration: ms(180), easing: EASE_OUT, useNativeDriver: true }).start();
    } else {
      Animated.timing(p, { toValue: 0, duration: ms(120), easing: EASE_IN, useNativeDriver: true }).start(
        ({ finished }) => finished && setMounted(false),
      );
    }
  }, [visible, p]);

  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setKeyboard(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setKeyboard(false));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);

  if (!mounted) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={visible ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay, opacity: p }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" style={styles.avoid} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: space.lg + (keyboard ? 0 : insets.bottom),
              opacity: p,
              transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: isReduced() ? [0, 0] : [14, 0] }) }],
            },
          ]}
        >
          <View style={styles.head}>
            <Txt variant="mono" color="secondary">{title}</Txt>
            <Pressy onPress={onClose} hitSlop={16} accessibilityLabel={`Close ${title.toLowerCase()}`}>
              <Icon name="close" color={colors.secondary} />
            </Pressy>
          </View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  avoid: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: space.lg,
    gap: space.md,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
