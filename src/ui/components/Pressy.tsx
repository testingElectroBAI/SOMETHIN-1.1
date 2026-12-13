import React, { useRef } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { EASE_OUT } from '../animate';
import { isReduced, ms } from '../motion';

const APressable = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Scale while pressed. */
  scale?: number;
}

/** Pressable with the short scale feedback used across the supplied designs. */
export function Pressy({ style, scale = 0.95, onPressIn, onPressOut, disabled, ...rest }: Props) {
  const v = useRef(new Animated.Value(1)).current;
  const to = (toValue: number) =>
    Animated.timing(v, { toValue: isReduced() ? 1 : toValue, duration: ms(100), easing: EASE_OUT, useNativeDriver: true }).start();
  return (
    <APressable
      {...rest}
      disabled={disabled}
      onPressIn={(e) => {
        to(scale);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1);
        onPressOut?.(e);
      }}
      style={[style, { transform: [{ scale: v }] }]}
    />
  );
}
