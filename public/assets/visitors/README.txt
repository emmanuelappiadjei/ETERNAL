Visitors — cut-out figures (the Skiaform pack, supplied by the owner)

visitors.json lists each file with its own trimmed aspect ratio, so the
placement code knows how much floor a figure actually takes up:

  [{ "file": "cp001.webp", "aspect": 0.3986 }, ...]

An empty list turns the feature off; the room then simply has no figures.

The sources are 800px-tall PNGs with alpha. They were trimmed to their own
bounding box, capped at 700px tall and written as WebP q88 — nothing is
drawn larger than about 45% of a 941px scene. The originals are not in the
repository.

Figures are decorative only: no pointer events, hidden from screen readers,
placed on the floor positions defined in src/data/room-01.ts, and never
moved while someone is looking at the room.

Licence (Skiaform, read from the pack's own LICENSE.txt): free in personal
and commercial finished design work, including published renders; may be
cropped, resized and recoloured; attribution appreciated, not required.
NOT to be resold, repackaged or redistributed as isolated figures in a
stock asset pack or download library. They are AI-generated fictional
people, not photographs of anyone.
