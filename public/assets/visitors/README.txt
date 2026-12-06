Visitors — two standing figures, graded to near-silhouette

visitors.json lists each file with its own trimmed aspect ratio, so the
placement code knows how much floor a figure actually takes up:

  [{ "file": "cp016.webp", "aspect": 0.37 }, ...]

An empty list turns the feature off; the room then simply has no figures.

Two were chosen out of the forty in the Skiaform pack: cp016 and cp026.
They are the only two in it that have their backs to us AND are standing
still — everyone else in the pack is mid-stride, and a room of people
walking reads as a diagram of a room. More cut-outs would mean more of
the cast rotating; as it is, the two swap places rather than change.

They are not the pack's files as supplied. The pack is lit flat and cool,
like a studio, and a figure dropped into this room raw reads as a sticker
on a photograph. scripts/light-visitors.py warms them, takes them down to
a fifth of their brightness, lights them from above the way the track
lights do, and blurs them: they are a detail of the room and not its
subject, so they are shapes you can read rather than people you look at.
The grade and the blur are baked into the file rather than applied in CSS
so that they scale with the figure instead of with the viewport. Re-run
the script to retune; the untouched pack is not in the repository.

Figures are decorative only: no pointer events, hidden from screen
readers. They stand out on the floor in front of the bench, where someone
looking at a wall actually stands, not with their nose against it — the
floor meets the wall at 90.7% of the render and the bottom edge is 100%,
and a figure grows with its distance from the horizon at about 53.7%.
src/data/room-01.ts holds the spots; the bench carries a floorY, so
whether it hides a figure's shins or is walked in front of is decided by
depth.

Licence (Skiaform, read from the pack's own LICENSE.txt): free in personal
and commercial finished design work, including published renders; may be
cropped, resized and recoloured; attribution appreciated, not required.
NOT to be resold, repackaged or redistributed as isolated figures in a
stock asset pack or download library. They are AI-generated fictional
people, not photographs of anyone.
