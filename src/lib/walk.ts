/**
 * The camera move that takes a visitor from where they stand to a work on
 * the wall.
 *
 * It is a zoom. Footfalls were tried several ways — a dozen micro
 * keyframes, then two plain steps — and however the timing is cut, a
 * camera bobbing towards a flat wall reads as a stutter rather than as
 * walking.
 *
 * Two things make a zoom feel wrong, and both were wrong here. The first
 * is interpolating the scale itself: magnification is multiplicative, so
 * a straight ramp from 1x to 3x spends its first half barely moving and
 * its second half rushing. The scale is raised to the power of the
 * progress instead, which is a constant rate of magnification — what a
 * lens actually does.
 *
 * The second is the sideways travel. The work has to slide to the middle
 * of the screen while it grows, and the two do not keep step on their
 * own: shift it linearly against an exponential zoom and it hangs at the
 * edge, then snaps in at the end. So the shift is solved for, rather than
 * guessed — it is whatever keeps the work closing on the centre of the
 * screen at an even rate. The pair of them is one unhurried move in.
 */

export interface Approach {
  /** Final magnification. */
  step: number;
  /** Final offset, in percentages of the scene, that centres the work. */
  shiftX: number;
  shiftY: number;
}

/** How many samples the curve is cut into. Enough that it reads as smooth. */
const SAMPLES = 16;

/** Slow away, slow in, and no hesitation in the middle. */
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const frame = (t: number, approach: Approach) => {
  const p = ease(t);
  // Constant rate of magnification.
  const scale = Math.pow(approach.step, p);
  // And the shift that keeps the work closing on the centre evenly: the
  // work's distance from the middle of the screen is scale * (1 - travel)
  // times its distance at rest, so travel is set to make that fall as
  // (1 - p).
  const travel = scale === 0 ? 0 : 1 - (1 - p) / scale;
  const x = approach.shiftX * travel;
  const y = approach.shiftY * travel;
  return `scale(${scale.toFixed(4)}) translate(${x.toFixed(4)}%, ${y.toFixed(4)}%)`;
};

const curve = (approach: Approach, reverse: boolean): Keyframe[] =>
  Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const offset = i / SAMPLES;
    return {
      offset,
      transform: frame(reverse ? 1 - offset : offset, approach),
      easing: 'linear',
    };
  });

/** In. */
export function approachKeyframes(approach: Approach): Keyframe[] {
  return curve(approach, false);
}

/** And out, a little quicker: you have already seen it. */
export function retreatKeyframes(approach: Approach): Keyframe[] {
  return curve(approach, true);
}

export const APPROACH_MS = 1750;
export const RETREAT_MS = 1150;
