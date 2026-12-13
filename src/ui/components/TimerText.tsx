import React from 'react';
import { StyleProp, TextStyle } from 'react-native';
import { Txt } from './Txt';
import { CountdownTimer } from '../../domain/types';
import { remainingMs, timerLine } from '../../domain/timers';
import { fmtHMS } from '../../domain/time';
import { useNow } from '../hooks';
import { TypeVariant } from '../theme';

/** Live countdown text; only ticks while the timer is actually running. */
export function TimerText({ timer, variant, withStatus, style, color = 'text' }: {
  timer: CountdownTimer;
  variant: TypeVariant;
  withStatus?: boolean;
  color?: 'text' | 'secondary';
  style?: StyleProp<TextStyle>;
}) {
  const now = useNow(250, timer.status === 'running');
  return (
    <Txt variant={variant} color={color} style={style}>
      {withStatus ? timerLine(timer, now) : fmtHMS(remainingMs(timer, now))}
    </Txt>
  );
}
