"""Light the cut-outs for the eternal entrance room and soften them.

The pack is lit flat and cool, like a studio. The room is a warm track-lit
burgundy box, so a figure dropped in raw reads as a sticker. Each chosen
figure is warmed, dimmed, lit from above, and blurred — they are people in
the room, not the subject of it.
"""
from PIL import Image, ImageFilter, ImageEnhance, ImageChops
import numpy as np, sys, os, json

SRC = sys.argv[7] if len(sys.argv) > 7 else 'reference/visitor-pack'
OUT = 'public/assets/visitors'

# slug -> 'standing' | 'walking'
POSES = json.loads(sys.argv[1])
KEEP = list(POSES)
BLUR = float(sys.argv[2])          # px at 700-tall
EXPOSURE = float(sys.argv[3])      # overall dim
TOP, BOTTOM = float(sys.argv[4]), float(sys.argv[5])   # track light falloff
WARM = (1.00, 0.885, 0.775)
DESAT = float(sys.argv[6])

entries = []
for slug in KEEP:
    im = Image.open(f'{SRC}/{slug}.webp').convert('RGBA')
    rgb, a = im.convert('RGB'), im.getchannel('A')

    rgb = ImageEnhance.Color(rgb).enhance(1 - DESAT)

    arr = np.asarray(rgb).astype(np.float32) / 255.0
    h, w, _ = arr.shape

    # the track lights are above and in front: brightest on the head and
    # shoulders, falling away towards the floor
    ramp = np.linspace(TOP, BOTTOM, h, dtype=np.float32)[:, None, None]
    arr *= ramp * EXPOSURE
    arr *= np.array(WARM, dtype=np.float32)

    # pull the darks up a touch towards the room's own warm black, so the
    # figures are not cut-out silhouettes against a lit wall
    floor = np.array([0.052, 0.036, 0.040], dtype=np.float32)
    arr = floor + arr * (1.0 - floor)

    rgb = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), 'RGB')

    scale = im.height / 700.0
    r = BLUR * scale
    rgb = rgb.filter(ImageFilter.GaussianBlur(r))
    # blur the alpha a little less, and bite it back in, so the edge goes
    # soft without growing a halo of wall-coloured fringe
    a = a.filter(ImageFilter.GaussianBlur(r * 0.8))
    a = ImageChops.multiply(a, a.point(lambda v: min(255, int(v * 1.6))))

    out = Image.merge('RGBA', (*rgb.split(), a))
    bbox = out.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    out = out.crop(bbox)
    out.save(f'{OUT}/{slug}.webp', 'WEBP', quality=90, method=4)
    entries.append({'file': f'{slug}.webp', 'aspect': round(out.width / out.height, 4), 'pose': POSES[slug]})

for f in os.listdir(OUT):
    if f.startswith('cp') and f[:5] not in KEEP:
        os.remove(os.path.join(OUT, f))

json.dump(entries, open(f'{OUT}/visitors.json', 'w'), indent=2)
print(json.dumps(entries))

# Used for the entrance room:
#   python3 scripts/light-visitors.py \
#     '["cp004","cp005","cp016","cp032","cp038","cp040"]' \
#     3.4 0.70 0.96 0.56 0.42 <folder of trimmed pack webps>

# Used for the entrance room:
#   python3 scripts/light-visitors.py '["cp016","cp026"]' \
#     4.2 0.20 0.98 0.30 0.85 <folder of trimmed pack webps>
