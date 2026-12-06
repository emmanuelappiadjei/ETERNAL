# eternal

A point-and-click museum. Page 01 — the entrance — is the only room built.

## Running it

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173.

```bash
npm run build
```

Builds to `dist/`. `npm run preview` serves that build.

## What is in the room

Nine openings sit around the central eternal mark. Seven hold the supplied
originals; two are left as bare paper until their files arrive.

| Opening | Work | Fit |
| --- | --- | --- |
| large left | Portrait of Emperor Napoleon I | cover |
| upper left | Lilium Auratum | cover |
| middle left | Odysseus and Polyphemus | matted — it is a 2.3:1 panorama |
| lower left | *awaiting a file* | — |
| upper right, small | The Last Supper | cover |
| right, narrow | *awaiting a file* | — |
| right, large | Die Sieben Schwestern am Geirangerfjord | cover |
| upper right, large | Bal Masqué | cover |
| far right, small | Christ in the Garden of Gethsemane | cover |

Works were matched to openings by actual aspect ratio, so the crops stay light.
The panorama is matted rather than cropped to a third of itself.

Hover a painting, or tab to it, and its wall label appears: the work's name and
who painted it. Click and you walk up to it — the room scales and shifts around
that work, the rest falling out of focus, and the full original is swapped in so
it stays sharp. Click away or press Escape to step back. Up close the label is a
link out to the source.

The welcome sign opens the note; the eternal mark opens a short panel about what
this is. The tablet is deliberately blank and inactive — no music in this pass.

The room fills the window and carries no interface: no bars, no header, no
buttons laid over it. On a phone the room is wider than the screen, so you drag
to look around.

Credits were read off each work's own source page. A work whose credit has not
been checked shows its title alone — see `verified` in `src/data/artworks.ts`.

## Adding the two missing paintings

1. Download the originals and put them in `public/assets/artwork/` as
   `<slug>.webp`, using the slugs already in `artwork-manifest.json`.
2. Make the wall-sized derivative for each (the viewer uses the original, the
   wall uses a smaller copy):

```bash
python3 -c "from PIL import Image; im=Image.open('public/assets/artwork/SLUG.webp').convert('RGB'); im.thumbnail((1000,1000)); im.save('public/assets/artwork/wall/SLUG.webp','WEBP',quality=88,method=6)"
```

3. Add an entry to `ARTWORKS` in `src/data/artworks.ts`.
4. Set `verified: true` only if you read the artist off the source page.
5. Put its slug on the `left-lower` and `right-narrow` slots in
   `src/data/room-01.ts`. Pick by aspect: `left-lower` is close to square
   (0.90), `right-narrow` is an upright 0.83.

## Adding the visitor figures

The Skiaform pack is not included. When you have it:

1. Put the transparent PNGs in `public/assets/visitors/`.
2. List the file names in `public/assets/visitors/visitors.json`.

Two or three figures are then placed on the floor at plausible standing spots,
scaled against the bench, with contact shadows and a light grade towards the
room's warm lamps. They never stand in front of the eternal mark, the welcome
sign or the tablet, never overlap each other, and do not move while the room is
open. They are decorative: no pointer events, hidden from screen readers.
An empty list turns the feature off cleanly.

Check the licence covers use on a public website before publishing.

## Assets

```
public/assets/
  rooms/page-01-base.png     archival base render, 1671 x 941
  rooms/page-01-base.webp    display copy (400 KB vs 2.6 MB)
  artwork/<slug>.webp        originals, used in the viewer
  artwork/wall/<slug>.webp   downscaled copies, used on the wall
  branding/original-logo.png supplied mark, unmodified
  overlays/                  palm fronds lifted from the base render so they
                             stay in front of the painting below them
  visitors/                  your PNG pack plus visitors.json
reference/page-01-mockup.png reference only — never a source of art or layout
```

## Deploying

`netlify.toml` is set up for `npm run build` into `dist`, with an SPA redirect.
No backend, no credentials. Nothing has been deployed, and nothing should be
until the artwork and visitor reuse rights are verified.

## Still outstanding

- Two openings are empty; six candidate sources are listed in
  `artwork-manifest.json`.
- The Skiaform visitor pack.
- Artist and date for every painting, checked against the source page. Until
  then the viewer shows the title and the source link only.
- Reuse rights for the paintings and the visitor pack.
