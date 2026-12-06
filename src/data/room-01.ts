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
    {
      // The welcome sign. It stands a little nearer the camera than the
      // bench, so somebody at the left wall is read behind it and the
      // board takes them from the waist down.
      id: 'sign',
      src: asset('assets/overlays/page-01-sign-occluder.png'),
      rect: { left: 6.2238, top: 62.4867, width: 15.6194, height: 33.475 },
      floorY: 95.6,
    },
    {
      // The plinth with the tablet on it, nearest the camera of the three.
      id: 'plinth',
      src: asset('assets/overlays/page-01-plinth-occluder.png'),
      rect: { left: 84.0814, top: 62.9118, width: 12.7469, height: 37.0882 },
      floorY: 99.5,
    },
  ],

  // The one thing nobody may stand in front of. The sign and the plinth
  // used to be listed here too; they are occluders now, so a figure at
  // the wall is simply cut by them, which is what standing behind a thing
  // looks like.
  keepOut: [
    { left: 37.3429, top: 39.4261, width: 24.5362, height: 31.3496 }, // eternal mark
  ],

  // Where people stand, and how big they are, both come from one bit of
  // perspective: the floor meets the wall at 90.7% of the render, the
  // render's own bottom edge is 100%, and the horizon — the camera's own
  // eye height on the wall — is at about 53.7%. A figure's size grows with
  // its distance from that horizon, so an adult of ordinary height is
  // 40.5% of the scene standing at the wall and about 47% of it standing
  // out by the plinth.
  //
  // Every spot below is somewhere there is a reason to stand: beside the
  // welcome sign, out from a frame, at the tablet. All of them sit back
  // on the floor rather than up against the camera, which puts them
  // behind the bench, the sign or the plinth, so the room cuts them off
  // at the shin or the waist the way a room does. Two people stand at a
  // time, never more.
  visitorPlacements: [
    // Beside the welcome sign, the board across their legs.
    { id: 'sign-side', footX: 18.5, footY: 94.5, height: 44.7 },
    // Out from the big left frame, behind the bench.
    { id: 'left-wall', footX: 29.5, footY: 93.2, height: 43.2, flip: true },
    // At the right end of the bench, clear of the mark.
    { id: 'mark-right', footX: 68, footY: 92.8, height: 42.7 },
    // In front of the fjord.
    { id: 'fjord', footX: 75.5, footY: 94, height: 44.2, flip: true },
    // At the tablet, the plinth across their waist.
    { id: 'plinth-side', footX: 81.5, footY: 96.5, height: 46.8 },
  ],

  // People crossing the room, rather than standing in it. They walk the
  // far side of the floor, at the wall's own depth — smaller, further
  // away, and passing behind the bench and the sign, which take their
  // shins as they go. A gallery crossing is an amble, so a full width
  // takes the better part of twenty seconds. Keep-out does not apply to
  // them: somebody walking past the mark is not somebody standing in
  // front of it.
  visitorWalks: [
    { id: 'cross-right', footY: 91, height: 41, fromX: -9, toX: 109, seconds: 19 },
    { id: 'cross-left', footY: 91.6, height: 42, fromX: 109, toX: -9, seconds: 20, flip: true },
    { id: 'cross-near', footY: 93.2, height: 44, fromX: -9, toX: 109, seconds: 16 },
  ],
};
