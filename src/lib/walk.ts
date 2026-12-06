/**
 * The camera move that takes a visitor from where they stand to a work on
 * the wall.
 *
 * It is a zoom. Earlier versions tried to put footfalls in it — a rise, a
 * sway onto the planted foot, a landing with weight — and however the
 * timing was cut, a camera bobbing on a flat wall reads as a stutter
 * rather than as walking. A room this still is better served by one clean
 * move in and one clean move out.
 */

export interface Approach {
  /** Final magnification. */
  step: number;
  /** Final offset, in percentages of the scene, that centres the work. */
  shiftX: number;
  shiftY: number;
}

const frame = (progress: number, approach: Approach) => {
  const scale = 1 + (approach.step - 1) * progress;
  const x = approach.shiftX * progress;
  const y = approach.shiftY * progress;
  return `scale(${scale.toFixed(4)}) translate(${x.toFixed(4)}%, ${y.toFixed(4)}%)`;
};

/** In: slow to leave, quick through the middle, easing onto the work. */
export function approachKeyframes(approach: Approach): Keyframe[] {
  return [
    { offset: 0, transform: frame(0, approach), easing: 'cubic-bezier(0.32, 0, 0.1, 1)' },
    { offset: 1, transform: frame(1, approach) },
  ];
}

/** And out, a little faster: you have already seen it. */
export function retreatKeyframes(approach: Approach): Keyframe[] {
  return [
    { offset: 0, transform: frame(1, approach), easing: 'cubic-bezier(0.4, 0, 0.25, 1)' },
    { offset: 1, transform: frame(0, approach) },
  ];
}

export const APPROACH_MS = 1150;
export const RETREAT_MS = 760;
