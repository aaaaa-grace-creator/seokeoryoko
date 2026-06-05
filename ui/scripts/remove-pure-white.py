"""완전한 흰색(#FFFFFF) 또는 검은색(#000000) 픽셀만 투명 처리한 PNG 저장."""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image


def remove_key_colors(src: Path, dst: Path, *, white: bool = True, black: bool = False) -> None:
    img = Image.open(src).convert("RGBA")
    pixels = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if white and r == 255 and g == 255 and b == 255:
                pixels[x, y] = (255, 255, 255, 0)
            elif black and r == 0 and g == 0 and b == 0:
                pixels[x, y] = (0, 0, 0, 0)
    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, "PNG", optimize=True)


def remove_pure_white(src: Path, dst: Path) -> None:
    remove_key_colors(src, dst, white=True, black=False)


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: python remove-pure-white.py <input> <output> [--black]")
        sys.exit(1)
    use_black = "--black" in sys.argv[3:]
    remove_key_colors(
        Path(sys.argv[1]),
        Path(sys.argv[2]),
        white=not use_black or "--keep-white" in sys.argv,
        black=use_black,
    )


if __name__ == "__main__":
    main()
