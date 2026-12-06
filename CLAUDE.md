# eternal — project rules

eternal (always lowercase) is a personal creative universe of art, music, finds and
thoughts, released in chapters. It is not a portfolio. The experience is a
point-and-click museum, not a scrolling landing page.

## Current state

Page 01, the entrance room, is built. No other room, no magazine, no Spotify.
Nothing has been deployed.

## Hard rules

- **Never regenerate or substitute artwork.** The seven files in
  `public/assets/artwork/` are the real uploads. If a slot has no file, it stays
  empty. No AI art, no crops of another painting to fill a gap, no repeats.
- **`reference/page-01-mockup.png` is reference only.** It contains duplicated
  paintings and AI-rendered details. Never extract art, logo or layout from it,
  and never use it as the live background.
- **`public/assets/rooms/page-01-base.png` is the scene.** Preserve its
  composition and lighting. No hero headline, no gradient wash, no decorative UI
  and no global nav header laid over the image.
- **The logo is supplied, not drawn.** `public/assets/branding/original-logo.png`
  keeps its original handwriting and pinwheel. The base render already contains
  the framed mark; do not redraw either.
- **No artist or date is displayed until verified.** Every artwork carries
  `verified: false` in `src/data/artworks.ts`; the viewer shows the title and the
  source link only. Set `verified: true` and fill `artist` / `date` after
  checking the source page.
- **Rights are unverified.** Both the paintings and any visitor pack must be
  checked for reuse rights before public release.
- **Do not commit, push or deploy without being asked.**

## Coordinate system

Everything in a room shares one space: percentages of the base render, which is
1671 x 941. The scene is a single aspect-locked box; artwork, hotspots,
occluders and figures are positioned inside it, so nothing can drift out of
alignment at any viewport size.

Frame openings in `src/data/room-01.ts` were measured off the base render by
segmenting the parchment inside each frame, then expanded by two pixels so a
hung work tucks under the gold lip instead of leaving a rim of bare paper. If
the base render is ever re-exported, these numbers must be measured again.

## Adding a room

Rooms are data. Add a `src/data/room-NN.ts` exporting a `Room`, and reuse
`<Room>`, `<ArtSlotView>`, `<Overlay>`, `<ArtworkViewer>`, `<NotePanel>` and
`<Visitors>` unchanged. A room needs:

- the base render's intrinsic size and paths,
- `slots`: measured inner openings, each with an artwork slug or `null`,
- `panels`: keyboard-focusable hotspots for anything that opens a note,
- `occluders`: pieces of the base render that must sit in front of hung work,
- `keepOut`: objects a decorative figure must never stand in front of,
- `visitorPlacements`: plausible standing spots on the visible floor.

## Fitting artwork

Choose the opening by actual aspect ratio. `fit: 'cover'` crops the long edge;
`fit: 'mat'` shows the whole work against the frame's own paper and is for
panoramas that would otherwise be butchered. Never stretch. `focusX` / `focusY`
bias the crop.

## Accessibility

Hotspots are real buttons with labels. Every overlay traps focus, closes on
Escape and on a backdrop click, and returns focus to whatever opened it.
Decorative figures are `aria-hidden` with `pointer-events: none`. Motion
respects `prefers-reduced-motion`. The works index is the keyboard and
small-screen route to every painting on the wall.

## Visual identity

Warm deep faded burgundy/pink grunge, aged gold frames, black bench, warm track
lighting. Parchment `#E9DFC8`, ink `#252322`, signature hot pink `#F0367F` used
sparingly — hover and focus edges, one underline. Lowercase eternal throughout.
No glossy AI-like art, no generic template UI, no excessive effects.
