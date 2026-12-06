#!/usr/bin/env python3
"""
Make the wall-sized copy of every painting.

Drop originals into public/assets/artwork/ and run this. It writes a
smaller copy of each into public/assets/artwork/wall/, which is what the
wall uses; the original is loaded only when a visitor walks up to a work.
Existing copies are left alone unless the original is newer.

    python3 scripts/prepare-art.py

Needs Pillow:  pip install pillow
"""

from pathlib import Path
import sys

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow is not installed. Run: pip install pillow")

ART = Path(__file__).resolve().parent.parent / "public" / "assets" / "artwork"
WALL = ART / "wall"
LONGEST_EDGE = 1000

def main() -> None:
    if not ART.is_dir():
        sys.exit(f"No artwork folder at {ART}")
    WALL.mkdir(exist_ok=True)

    originals = sorted(
        path
        for path in ART.iterdir()
        if path.is_file() and path.suffix.lower() in {".webp", ".jpg", ".jpeg", ".png"}
    )
    if not originals:
        sys.exit(f"No paintings found in {ART}")

    for original in originals:
        copy = WALL / f"{original.stem}.webp"
        if copy.exists() and copy.stat().st_mtime >= original.stat().st_mtime:
            print(f"  up to date  {original.name}")
            continue
        image = Image.open(original).convert("RGB")
        width, height = image.size
        image.thumbnail((LONGEST_EDGE, LONGEST_EDGE), Image.LANCZOS)
        image.save(copy, "WEBP", quality=88, method=6)
        print(
            f"  wrote       {copy.name}  "
            f"{width}x{height} -> {image.width}x{image.height}  "
            f"({copy.stat().st_size // 1024} KB), aspect {image.width / image.height:.3f}"
        )

    print(
        "\nAspect ratios above decide which opening each work suits."
        "\nNext: add it to ARTWORKS in src/data/artworks.ts, and put its slug"
        "\non a slot in src/data/room-01.ts."
    )

if __name__ == "__main__":
    main()
