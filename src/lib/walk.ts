/**
 * The camera move that takes a visitor from where they stand to a work on
 * the wall.
 *
 * A single eased ramp reads as a slide transition, not as walking. Someone
 * crossing a gallery floor covers ground in footfalls: a push off the back
 * foot, a rise, a landing that settles. So the approach is built from
 * discrete strides — each one gains ground quickly and then stops dead
 * while the other foot comes through — with a small vertical bob riding on
 * top, and a last stride that settles smoothly as they come to a stop in
 * front of the work.
 */

export interface Approach {
  /** Final magnification. */
  step: number;
  /** Final offset, in percentages of the scene, that centres the work. */
  shiftX: number;
  shiftY: number;
}

/** Fraction of the way there at the end of each stride. */
const STRIDES = [0.3, 0.57, 0.79, 1];
/** How high the body rises mid-stride, as a share of scene height. */
const BOB = 0.42;
/** A gallery floor is not a straight line; the body sways as it walks. */
const SWAY = 0.3;

const frame = (progress: number, bob: number, sway: number, approach: Approach) => {
  const scale = 1 + (approach.step - 1) * progress;
  const x = approach.shiftX * progress + sway / scale;
  const y = approach.shiftY * progress - bob / scale;
  return `scale(${scale.toFixed(4)}) translate(${x.toFixed(4)}%, ${y.toFixed(4)}%)`;
};

/**
 * Keyframes for walking up to a work. Each stride is a rise and a landing,
 * and the last one eases out instead of stopping short.
 */
export function approachKeyframes(approach: Approach): Keyframe[] {
  const frames: Keyframe[] = [
    { offset: 0, transform: frame(0, 0, 0, approach), easing: 'cubic-bezier(0.4, 0, 0.5, 1)' },
  ];

  let previous = 0;
  STRIDES.forEach((progress, index) => {
    const last = index === STRIDES.length - 1;
    const midway = previous + (progress - previous) * 0.55;
    // Weight sway left and right on alternate strides, and let both the
    // bob and the sway die away as the visitor arrives.
    const fade = 1 - index / STRIDES.length;
    const sway = (index % 2 === 0 ? SWAY : -SWAY) * fade;

    frames.push({
      offset: midway,
      transform: frame(midway, BOB * fade, sway, approach),
      easing: 'cubic-bezier(0.33, 0, 0.3, 1)',
    });
    frames.push({
      offset: progress,
      transform: frame(progress, 0, last ? 0 : sway * 0.3, approach),
      // The foot lands hard on every stride but the last, which is the
      // visitor coming to a stop rather than taking another step.
      easing: last ? 'cubic-bezier(0.2, 0.7, 0.3, 1)' : 'cubic-bezier(0.5, 0, 0.9, 0.6)',
    });
    previous = progress;
  });

  return frames;
}

/** Walking back is quicker and less deliberate than walking up. */
export function retreatKeyframes(approach: Approach): Keyframe[] {
  return [
    { offset: 0, transform: frame(1, 0, 0, approach) },
    {
      offset: 0.45,
      transform: frame(0.52, BOB * 0.5, -SWAY * 0.5, approach),
      easing: 'cubic-bezier(0.4, 0, 0.4, 1)',
    },
    { offset: 1, transform: frame(0, 0, 0, approach), easing: 'cubic-bezier(0.25, 0.6, 0.3, 1)' },
  ];
}

export const APPROACH_MS = 1750;
export const RETREAT_MS = 820;
