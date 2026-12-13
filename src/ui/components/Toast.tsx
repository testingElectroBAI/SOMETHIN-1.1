import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Txt } from './Txt';
import { toastStore } from '../../data/toast';
import { useStore } from '../../data/createStore';
import { uiStore } from '../../data/uiStore';
import { ms } from '../motion';
import { colors, radius, space } from '../theme';

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const message = useStore(toastStore, (s) => s.message);
  const n = useStore(toastStore, (s) => s.n);
  const [shown, setShown] = useState('');
  const [atTop, setAtTop] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (message) {
      setShown(message);
      // While a sheet is open the bottom of the screen is covered, so errors show at the top.
      setAtTop(uiStore.get().sheet !== null);
    }
    Animated.timing(opacity, { toValue: message ? 1 : 0, duration: ms(140), useNativeDriver: true }).start();
  }, [message, n, opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, atTop ? { top: insets.top + 8 } : { bottom: 80 + insets.bottom }, { opacity }]}
      accessibilityLiveRegion="polite"
    >
      <Txt variant="mono">{shown.toUpperCase()}</Txt>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: space.page,
    maxWidth: '70%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
});
