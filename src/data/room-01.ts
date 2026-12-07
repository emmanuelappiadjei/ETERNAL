import type { Room } from './types';
import { asset } from '../assetUrl';

/**
 * Room 01 — the entrance.
 *
 * Every coordinate below is a percentage of the base render
 * (public/assets/rooms/page-01-base.png, 1671 x 941). The openings were
 * measured off that file by segmenting the parchment inside each frame,
 * then expanded by two pixels so the hung work tucks under the gold lip
 * instead of leaving a rim of bare paper.
 */
export const ROOM_01: Room = {
  id: 'room-01',
  name: 'the entrance',
  width: 1671,
  height: 941,
  background: asset('assets/rooms/page-01-base.webp'),
  backgroundFallback: asset('assets/rooms/page-01-base.png'),
  backgroundSharp: asset('assets/rooms/page-01-base@2x.webp'),

  slots: [
    {
      // Large left frame. Tallest opening in the room; the palm crosses it.
      id: 'left-large',
      rect: { left: 8.4381, top: 25.6111, width: 11.0113, height: 31.5622 },
      artwork: 'portrait-of-emperor-napoleon-i',
      fit: 'cover',
      focusY: 0.38,
    },
    {
      id: 'left-upper',
      rect: { left: 23.7582, top: 21.254, width: 7.0017, height: 15.1966 },
      artwork: 'lilium-auratum',
      fit: 'cover',
      focusY: 0.42,
    },
    {
      // 1.043:1. The Last Supper is 1.583:1, so the crop takes the outer
      // third of a frieze — not ideal, but it keeps the room's one
      // panorama out of an opening that turns it into a postcard.
      id: 'left-middle',
      rect: { left: 23.8181, top: 44.2083, width: 7.301, height: 12.4336 },
      artwork: 'vicente-juan-macip-the-last-supper',
      fit: 'cover',
      focusX: 0.5,
      focusY: 0.46,
    },
    {
      // 0.907:1. An Eloquent Silence is 0.790:1, so the crop takes 13% of
      // the height; biased up, which keeps the two heads and loses floor.
      id: 'left-lower',
      rect: { left: 25.4937, top: 63.2306, width: 5.8647, height: 11.4772 },
      artwork: 'an-eloquent-silence',
      fit: 'cover',
      focusY: 0.4,
    },
    {
      // The widest opening in the room at 1.602:1. The finding of Moses is
      // 1.565:1, which is as near a match as anything in the pack — 2% off
      // the height and nothing matted, so it fills the frame edge to edge.
      id: 'right-upper-small',
      rect: { left: 61.9389, top: 18.3847, width: 8.9168, height: 9.8831 },
      artwork: 'the-finding-of-moses',
      fit: 'cover',
      focusY: 0.5,
    },
    {
      // The narrowest opening at 0.833:1, so it takes the tallest work in
      // the pack: Musa at 0.699:1, a single stem on cream paper. 16% off
      // the height, centred, which takes paper and not fruit.
      id: 'right-narrow',
      rect: { left: 67.9234, top: 33.8995, width: 5.0867, height: 10.8395 },
      artwork: 'musa',
      fit: 'cover',
      focusY: 0.5,
    },
    {
      id: 'right-large',
      rect: { left: 67.8637, top: 51.4347, width: 12.4476, height: 19.1286 },
      artwork: 'die-sieben-schwestern-am-geirangerfjord',
      fit: 'cover',
      focusX: 0.5,
    },
    {
      id: 'right-upper-large',
      rect: { left: 76.7205, top: 27.4176, width: 10.8917, height: 15.5154 },
      artwork: 'bal-masque',
      fit: 'cover',
    },
    {
      id: 'right-far-small',
      rect: { left: 84.3208, top: 51.2221, width: 4.249, height: 10.5207 },
      artwork: 'christ-in-the-garden-of-gethsemane',
      fit: 'cover',
      focusY: 0.42,
    },
  ],

  panels: [
    {
      id: 'welcome',
      // The standing sign, which leans a little away from the camera.
      rect: { left: 7.1215, top: 64.5058, width: 13.1059, height: 23.0606 },
      label: 'Read the welcome note',
      rotate: -1.2,
    },
    {
      id: 'philosophy',
      // The framed eternal mark at the centre of the wall.
      rect: { left: 37.3429, top: 39.4261, width: 24.5362, height: 31.3496 },
      label: 'about eternal',
    },
  ],

  occluders: [
    {
      // Palm fronds lifted from the base render so they stay in front of
      // the painting in the large left frame.
      id: 'plant',
      src: asset('assets/overlays/page-01-plant-occluder.png'),
      rect: { left: 7.1813, top: 38.2572, width: 6.5829, height: 21.254 },
    },
    {
      // The bench, cut from the base render along the cushion and its two
      // legs. Its own feet meet the floor at 94.7%, so anyone standing
      // further back is cut off at the shin by it and anyone nearer the
      // camera passes in front of it.
      id: 'bench',
      src: asset('assets/overlays/page-01-bench-occluder.png'),
      rect: { left: 29.0844, top: 85.8661, width: 42.9683, height: 14.1339 },
      floorY: 94.7,
    },
  ],

  // Things a decorative figure must never stand in front of — or behind.
  // The bench is the one piece of furniture people are placed around,
  // because it is a long solid slab and a figure cut off at the shin by
  // it reads exactly right. The sign and the plinth do not: the sign is
  // a board on two thin legs, so anyone behind it shows through the gap
  // underneath, and the plinth is small enough that a figure tucked
  // behind it is mostly a dark lump with a tablet in front of it. Both
  // read as a bug rather than as a person standing behind a thing, so
  // nobody stands near either.
  keepOut: [
    { left: 7.1215, top: 64.5058, width: 13.1059, height: 23.0606 }, // welcome sign
    { left: 37.3429, top: 39.4261, width: 24.5362, height: 31.3496 }, // eternal mark
    { left: 84.0814, top: 62.9118, width: 12.7469, height: 37.0882 }, // tablet and plinth
  ],

  // Where people stand, and how big they are, both come from one bit of
  // perspective: the floor meets the wall at 90.7% of the render, the
  // render's own bottom edge is 100%, and the horizon — the camera's own
  // eye height on the wall — is at about 53.7%. A figure's size grows
  // with its distance from that horizon, so an adult of ordinary height
  // is 40.5% of the scene standing at the wall and about 57% of it
  // standing a few feet in front of you.
  //
  // Two distances, deliberately. Back at the wall somebody is looking at
  // a work, small, with the bench or the plinth across their shins.
  // Near the camera they are a shape you would walk around, big enough
  // that the bottom edge of the render cuts them off below the knee.
  // Having both is what gives the room depth; having only one makes it a
  // frieze.
  visitorPlacements: [
    // At the wall, looking at something.
    { id: 'napoleon', footX: 26, footY: 95, height: 45.3 },
    { id: 'left-wall', footX: 30.5, footY: 93.2, height: 43.2, flip: true },
    { id: 'mark-right', footX: 68, footY: 92.8, height: 42.7 },
    { id: 'fjord', footX: 74, footY: 94, height: 44.2, flip: true },
    // Near the camera, cut off by the bottom of the frame.
    { id: 'near-left', footX: 26, footY: 106, height: 57 },
    { id: 'near-middle', footX: 34, footY: 108, height: 59, flip: true },
    { id: 'near-right', footX: 72, footY: 105, height: 56 },
    { id: 'near-far-right', footX: 78, footY: 107.5, height: 58.5, flip: true },
  ],
};
