"""가장자리 흰색을 flood-fill로 제거하고, 경계는 부드럽게 알파 처리."""
from __future__ import annotations

import sys
from collections import deque
from pathlib import Path

from PIL import Image


def _is_white_bg(r: int, g: int, b: int, tolerance: int) -> bool:
    t = 255 - tolerance
    return r >= t and g >= t and b >= t


def remove_white_natural(src: Path, dst: Path, *, tolerance: int = 28, feather: int = 18) -> None:
    img = Image.open(src).convert("RGBA")
    w, h = img.size
    pixels = img.load()

    # 1) 가장자리와 연결된 흰/밝은 배경 → 완전 투명
    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def try_seed(x: int, y: int) -> None:
        if visited[y][x]:
            return
        r, g, b, a = pixels[x, y]
        if a == 0 or not _is_white_bg(r, g, b, tolerance):
            return
        visited[y][x] = True
        q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while q:
        x, y = q.popleft()
        r, g, b, _ = pixels[x, y]
        pixels[x, y] = (r, g, b, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                try_seed(nx, ny)

    # 2) 남은 불투명 픽셀 중 밝은 경계 → 알파 페더 (안티앨리어싱)
    if feather > 0:
        for y in range(h):
            for x in range(w):
                r, g, b, a = pixels[x, y]
                if a == 0:
                    continue
                brightness = (r + g + b) / 3
                if brightness < 255 - feather:
                    continue
                # 인접 투명 픽셀이 있을 때만 페더 (실제 가장자리)
                has_transparent_neighbor = False
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and pixels[nx, ny][3] == 0:
                        has_transparent_neighbor = True
                        break
                if not has_transparent_neighbor:
                    continue
                # 밝을수록 더 투명
                t = 255 - feather
                if brightness >= t:
                    new_a = int(a * (255 - brightness) / feather)
                    new_a = max(0, min(255, new_a))
                    pixels[x, y] = (r, g, b, new_a)

    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, "PNG", optimize=True)


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: python remove-white-natural.py <input> <output> [tolerance]")
        sys.exit(1)
    tol = int(sys.argv[3]) if len(sys.argv) > 3 else 28
    remove_white_natural(Path(sys.argv[1]), Path(sys.argv[2]), tolerance=tol)


if __name__ == "__main__":
    main()
