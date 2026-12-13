import { Easing, LayoutAnimation } from 'react-native';
import { isReduced } from './motion';

export const EASE_OUT = Easing.bezier(0.2, 0, 0, 1);
export const EASE_IN = Easing.bezier(0.3, 0, 1, 1);

/** Call right before a state change that adds, removes or reorders list rows. */
export function animateList(): void {
  if (isReduced()) return;
  LayoutAnimation.configureNext({
    duration: 160,
    create: { type: 'easeInEaseOut', property: 'opacity' },
    update: { type: 'easeInEaseOut' },
    delete: { type: 'easeInEaseOut', property: 'opacity' },
  });
}
