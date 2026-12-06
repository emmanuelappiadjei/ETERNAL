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
      // Near-square opening; the panorama is matted rather than cropped.
      id: 'left-middle',
      rect: { left: 23.8181, top: 44.2083, width: 7.301, height: 12.4336 },
      artwork: 'odysseus-and-polyphemus',
      fit: 'mat',
    },
    {
      id: 'left-lower',
      rect: { left: 25.4937, top: 63.2306, width: 5.8647, height: 11.4772 },
      artwork: null,
    },
    {
      id: 'right-upper-small',
      rect: { left: 61.9389, top: 18.3847, width: 8.9168, height: 9.8831 },
      artwork: 'vicente-juan-macip-the-last-supper',
      fit: 'cover',
      focusY: 0.45,
    },
    {
      id: 'right-narrow',
      rect: { left: 67.9234, top: 33.8995, width: 5.0867, height: 10.8395 },
      artwork: null,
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

  // Things a decorative figure must never stand in front of.
  keepOut: [
    { left: 7.1215, top: 64.5058, width: 13.1059, height: 23.0606 }, // welcome sign
    { left: 37.3429, top: 39.4261, width: 24.5362, height: 31.3496 }, // eternal mark
    { left: 84.5, top: 64.0, width: 10.5, height: 17.0 }, // tablet and plinth
  ],

  // Plausible standing positions on the visible floor, sized against the
  // bench: its seat sits at roughly 0.45 m, which is 112 px here, so an
  // adult reads at about 420 px — 45% of the scene height.
  // People stand at the wall, where the floor meets it, not out by the
  // camera: that is where the heights below are drawn from, and it is what
  // puts the bench in front of them rather than through them. footY 90.8 is
  // the line where the floor meets the wall. A spot a little forward of it
  // stands a little taller.
  // Nobody stands with their nose to the wall. These spots are out on the
  // floor in front of the bench, where somebody looking at a wall actually
  // stands, which also puts them nearer the camera and so larger: the
  // floor meets the wall at 90.7% and the render's own bottom edge is
  // 100%, and a figure grows with its distance from the horizon, which
  // sits at about 53.7%. Heights below are worked from that: 40.5% of the
  // scene would be a person of ordinary height standing at the wall.
  //
  // Each has to clear the keep-out zones, so there is room for one person
  // either side of the mark. The two spots on a side are alternatives and
  // never both appear.
  visitorPlacements: [
    { id: 'a', footX: 27.5, footY: 97.6, height: 48 },
    { id: 'd', footX: 30.5, footY: 98.3, height: 49, flip: true },
    { id: 'b', footX: 69.0, footY: 97.5, height: 48 },
    { id: 'c', footX: 72.0, footY: 98.2, height: 49, flip: true },
  ],
};
