Visitors — six cut-out figures, lit for this room

visitors.json lists each file with its own trimmed aspect ratio, so the
placement code knows how much floor a figure actually takes up:

  [{ "file": "cp040.webp", "aspect": 0.3945 }, ...]

An empty list turns the feature off; the room then simply has no figures.

Six were chosen out of the forty in the Skiaform pack: cp004, cp005,
cp016, cp032, cp038, cp040. All of them have their backs to us, the way
people stand in a gallery, and none carries anything that belongs
outdoors — no bike, no dog, no umbrella, no pram.

They are not the pack's files as supplied. The pack is lit flat and cool,
like a studio, and a figure dropped into this room raw reads as a sticker
on a photograph. scripts/light-visitors.py warms them, dims them, lights
them from above the way the track lights do, and blurs them, because they
are people in the room and not the subject of it. The grade and the blur
are baked into the file rather than applied in CSS so that they scale with
the figure instead of with the viewport. Re-run the script to retune; the
untouched pack is not in the repository.

Figures are decorative only: no pointer events, hidden from screen readers,
placed on the floor positions defined in src/data/room-01.ts, and never
moved while someone is looking at the room.

Licence (Skiaform, read from the pack's own LICENSE.txt): free in personal
and commercial finished design work, including published renders; may be
cropped, resized and recoloured; attribution appreciated, not required.
NOT to be resold, repackaged or redistributed as isolated figures in a
stock asset pack or download library. They are AI-generated fictional
people, not photographs of anyone.
