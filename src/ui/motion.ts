import { AccessibilityInfo } from 'react-native';

let reduce = false;

export const isReduced = (): boolean => reduce;

/** Duration that collapses to 0 when Android's "Remove animations" is on. */
export const ms = (n: number): number => (reduce ? 0 : n);

export function initMotion(): void {
  AccessibilityInfo.isReduceMotionEnabled()
    .then((v) => {
      reduce = v;
    })
    .catch(() => {});
  AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
    reduce = v;
  });
}
