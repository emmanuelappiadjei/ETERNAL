# eternal — project rules

eternal (always lowercase) is a personal creative universe of art, music, finds and
thoughts, released in chapters. It is not a portfolio. The experience is a
point-and-click museum, not a scrolling landing page.

## Current state

Page 01, the entrance room, is built, and all nine openings are hung. No
other room, no magazine, no Spotify. It is published to GitHub Pages off the
`gh-pages` branch; nothing else has been deployed.

## Hard rules

- **Never regenerate or substitute artwork.** The thirteen files in
  `public/assets/artwork/` are the real uploads. If a slot has no file, it stays
  empty. No AI art, no crops of another painting to fill a gap, no repeats.
- **`reference/page-01-mockup.png` is reference only.** It contains duplicated
  paintings and AI-rendered details. Never extract art, logo or layout from it,
  and never use it as the live background.
- **`public/assets/rooms/page-01-base.png` is the scene.** Preserve its
  composition and lighting. No hero headline, no gradient wash, no decorative UI
  and no global nav header laid over the image.
- **No chrome, anywhere.** No banners, bars, headers, footers or floating
  panels over the room. It is a place, not a page. The only things drawn on top
  of the render are wall labels, which look like wall labels. A control that
  exists purely for keyboard and screen reader access stays invisible until it
  is tabbed to.
- **No modal over a painting.** Looking at a work means moving towards it.
- **The logo is supplied, not drawn.** `public/assets/branding/original-logo.png`
  keeps its original handwriting and pinwheel. The base render already contains
  the framed mark; do not redraw either.
- **No artist or date is displayed until verified.** `verified: true` in
  `src/data/artworks.ts` means the credit was read off that work's own source
  page in a session, not recalled from memory. A work without it shows its
  title alone. Never fill a credit in from knowledge of art history.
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

The camera is clamped to the room. A work near the end of a wall cannot be
brought to the middle of the window — the room would have to slide so far
that you would see past its edge to the page behind — so the shift stops
just short of that and such a work settles off-centre. Do not widen the
render, mat the gap or generate wall to fill it.

## Looking at a work

Hovering a painting, or tabbing to it, shows its wall label: name, and the
credit if it is verified. Clicking zooms to it — the camera scales and shifts
the whole room so that work is in front of you, the rest of the room falling
out of focus behind it, the full-resolution original swapped in and a 2x copy
of the base render laid over the blurred one so the frame's own carving stays
sharp. It is one clean move, not a walk: footfalls on a flat wall read as a
stutter, and this was tried several ways before being dropped. Clicking away, pressing Escape, or
clicking the work again steps back. Standing close, the label is a link out to
the source; the destination is not named on the card.

Somebody standing across the work you have stepped up to does not move —
stepping closer does not move the room's people — so they go sheer instead
and you look through them at the work, solid again once you step back. The
opacity has to be set on the figure's parts, not on the figure: the arrive
and leave animations fill its own opacity and win over any declaration.

Figures standing at the wall throw a shadow back onto it, and so onto
whatever hangs there. It is drawn in the figures' own layer, which sits
above the hung work. Figures near the camera throw none: they are nowhere
near the wall.

The camera lives in `Room.tsx`. Anything drawn inside the scene is scaled by
it, so a label divides the scale back out through the `--step` custom property
to stay label-sized.

## Accessibility

Hotspots are real buttons with labels. Overlays trap focus, close on Escape and
on a backdrop click, and return focus to whatever opened them. Decorative
figures are `aria-hidden` with `pointer-events: none`. Motion respects
`prefers-reduced-motion`. The works index is the keyboard and screen-reader
route to every painting; its control is invisible until focused, because
nothing is printed on the wall.

## Visual identity

Warm deep faded burgundy/pink grunge, aged gold frames, black bench, warm track
lighting. Parchment `#E9DFC8`, ink `#252322`, signature hot pink `#F0367F` used
sparingly — hover and focus edges, one underline. Lowercase eternal throughout.
No glossy AI-like art, no generic template UI, no excessive effects.

Two faces, both set as variables at the top of `src/styles/app.css`. `--serif`
is the voice of the place, used for the notes. `--placard-font` is the printed
card on the wall: small, wide-tracked, uppercase. Both are placeholders chosen
to be swapped — the typography has not been settled.
