/**
 * The camera move that takes a visitor from where they stand to a work on
 * the wall.
 *
 * A single eased ramp reads as a slide transition, not as walking. Someone
 * crossing a gallery floor covers the first of it in footfalls: a push off
 * the back foot, a rise onto the ball of it, a landing that drops and
 * settles while the other leg swings through. So the approach is two real
 * steps — the body rising, swaying to the planted foot, and landing with
 * weight — and then, the last of the distance closed, a smooth glide in.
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

/** Ground covered by the end of each of the two steps. */
const STEPS = [0.44, 0.8];
/** Where the second step lands on the timeline; the glide has the rest. */
const WALK_PORTION = 0.78;
/** How far the body rises mid-step, as a share of scene height. */
const RISE = 0.85;
/** How far it drops as the foot takes the weight. */
const SETTLE = 0.3;
/**
 * The body sways over whichever foot is planted: left on the first step,
 * right on the second, and back to centre as you arrive. Two footfalls
 * and a settle is what walking up to something is; any less reads as a
 * slide.
 */
const SWAY = 0.95;

const frame = (progress: number, lift: number, sway: number, approach: Approach) => {
  const scale = 1 + (approach.step - 1) * progress;
  // Dividing the bob and the sway by the scale keeps them the same size on
  // screen however far into the room the camera has travelled.
  const x = approach.shiftX * progress + sway / scale;
  const y = approach.shiftY * progress - lift / scale;
  return `scale(${scale.toFixed(4)}) translate(${x.toFixed(4)}%, ${y.toFixed(4)}%)`;
};

/**
 * Two steps, then a glide. Each step pushes off, rises, lands heavily and
 * holds for the moment the other foot is in the air.
 */
export function approachKeyframes(approach: Approach): Keyframe[] {
  const frames: Keyframe[] = [
    { offset: 0, transform: frame(0, 0, 0, approach), easing: 'cubic-bezier(0.45, 0, 0.6, 1)' },
  ];

  let from = 0;
  STEPS.forEach((to, index) => {
    const start = (index / STEPS.length) * WALK_PORTION;
    const end = ((index + 1) / STEPS.length) * WALK_PORTION;
    const span = end - start;
    // Sway onto the left foot, then the right.
    const sway = index % 2 === 0 ? SWAY : -SWAY;

    // Pushing off: the body is still rising and has not covered much ground.
    frames.push({
      offset: start + span * 0.34,
      transform: frame(from + (to - from) * 0.3, RISE, sway * 0.55, approach),
      easing: 'cubic-bezier(0.2, 0, 0.35, 1)',
    });
    // Mid-air, at the top of the rise, covering ground fastest.
    frames.push({
      offset: start + span * 0.58,
      transform: frame(from + (to - from) * 0.72, RISE * 0.72, sway, approach),
      easing: 'cubic-bezier(0.55, 0, 0.6, 1)',
    });
    // The foot lands and the weight comes down through it.
    frames.push({
      offset: start + span * 0.78,
      transform: frame(to, -SETTLE, sway * 0.7, approach),
      easing: 'cubic-bezier(0.3, 0.9, 0.5, 1)',
    });
    // Level again, and held while the other leg swings through.
    frames.push({
      offset: end,
      transform: frame(to, 0, sway * 0.45, approach),
      easing: 'cubic-bezier(0.4, 0, 0.3, 1)',
    });

    from = to;
  });

  // The last of the distance, closed smoothly: you are not stepping any
  // more, you are arriving.
  frames.push({ offset: 1, transform: frame(1, 0, 0, approach) });

  return frames;
}

/** Withdrawing: one move, no footfalls. */
export function retreatKeyframes(approach: Approach): Keyframe[] {
  return [
    { offset: 0, transform: frame(1, 0, 0, approach), easing: 'cubic-bezier(0.4, 0, 0.25, 1)' },
    { offset: 1, transform: frame(0, 0, 0, approach) },
  ];
}

export const APPROACH_MS = 1850;
export const RETREAT_MS = 760;
