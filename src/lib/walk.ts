/**
 * The camera move that takes a visitor from where they stand to a work on
 * the wall.
 *
 * A single eased ramp reads as a slide transition, not as walking. And a
 * ramp cut into a dozen little keyframes reads as a stutter — which was
 * the last attempt. So this is two steps and nothing else.
 *
 * One step is one thing: the body rises onto the ball of the back foot,
 * covers ground while it is in the air, and comes down as the front foot
 * takes the weight. Two of those, swaying onto each planted foot in turn
 * and squared up on arrival, is walking up to something. Each step is a
 * single smooth ease, so there is nothing in between to stutter on.
 *
 * Walking back is not walking at all: you have already seen the work and
 * you simply withdraw, so the retreat is one unbroken move with no steps
 * in it.
 */

export interface Approach {
  /** Final magnification. */
  step: number;
  /** Final offset, in percentages of the scene, that centres the work. */
  shiftX: number;
  shiftY: number;
}

/** Ground covered by the end of the first step; the second covers the rest. */
const FIRST = 0.56;
/** How far through each step the body is at the top of its rise. */
const MID = 0.34;
/** How far the body lifts mid-step, as a share of scene height. */
const RISE = 0.78;
/** The body sways over whichever foot is planted. */
const SWAY = 0.9;

const frame = (progress: number, lift: number, sway: number, approach: Approach) => {
  const scale = 1 + (approach.step - 1) * progress;
  // Dividing the lift and the sway by the scale keeps them the same size
  // on screen however far into the room the camera has travelled.
  const x = approach.shiftX * progress + sway / scale;
  const y = approach.shiftY * progress - lift / scale;
  return `scale(${scale.toFixed(4)}) translate(${x.toFixed(4)}%, ${y.toFixed(4)}%)`;
};

/**
 * Two steps. You lead with the foot away from the work, so the first sway
 * is against the direction of travel and the second carries you onto it,
 * which is what makes the walk feel aimed at that painting rather than at
 * the middle of the wall.
 */
export function approachKeyframes(approach: Approach): Keyframe[] {
  const lead = approach.shiftX > 0 ? 1 : -1;
  const rise = 'cubic-bezier(0.33, 0, 0.5, 1)';
  const fall = 'cubic-bezier(0.4, 0, 0.2, 1)';

  return [
    // Standing.
    { offset: 0, transform: frame(0, 0, 0, approach), easing: rise },
    // First step: up on the back foot, swaying away from the work.
    { offset: 0.25, transform: frame(FIRST * MID, RISE, SWAY * lead, approach), easing: fall },
    // And down, the weight through the front foot, square again.
    { offset: 0.5, transform: frame(FIRST, 0, SWAY * lead * 0.3, approach), easing: rise },
    // Second step: up again, swaying the other way, onto the work.
    {
      offset: 0.76,
      transform: frame(FIRST + (1 - FIRST) * MID, RISE, -SWAY * lead, approach),
      easing: fall,
    },
    // Arrived, level, standing in front of it.
    { offset: 1, transform: frame(1, 0, 0, approach) },
  ];
}

/** Withdrawing: one move, no footfalls. */
export function retreatKeyframes(approach: Approach): Keyframe[] {
  return [
    { offset: 0, transform: frame(1, 0, 0, approach), easing: 'cubic-bezier(0.4, 0, 0.25, 1)' },
    { offset: 1, transform: frame(0, 0, 0, approach) },
  ];
}

export const APPROACH_MS = 1700;
export const RETREAT_MS = 760;
