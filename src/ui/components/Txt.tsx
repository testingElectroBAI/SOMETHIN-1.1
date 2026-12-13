import React from 'react';
import { Text, TextProps } from 'react-native';
import { colors, ColorKey, type, TypeVariant } from '../theme';

interface Props extends TextProps {
  variant?: TypeVariant;
  color?: ColorKey;
}

export function Txt({ variant = 'body', color = 'text', style, ...rest }: Props) {
  return <Text maxFontSizeMultiplier={variant === 'monoXl' ? 1.15 : 1.3} {...rest} style={[type[variant], { color: colors[color] }, style]} />;
}
