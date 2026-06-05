"""가장자리 배경색(흰/검) flood-fill 제거 + 경계 알파 페더."""
from __future__ import annotations

import sys
from collections import deque
from pathlib import Path

from PIL import Image


def _is_white_bg(r: int, g: int, b: int, tolerance: int) -> bool:
    t = 255 - tolerance
    return r >= t and g >= t and b >= t


def _is_black_bg(r: int, g: int, b: int, tolerance: int) -> bool:
    return r <= tolerance and g <= tolerance and b <= tolerance


def _remove_enclosed_dark(pixels, w: int, h: int, *, dark_tol: int = 48) -> None:
    """글자 구멍·머리카락 사이 등, 가장자리와 연결되지 않은 검정 영역 제거."""
    visited = [[False] * w for _ in range(h)]

    def is_dark(r: int, g: int, b: int, a: int) -> bool:
        return a > 0 and (r + g + b) / 3 <= dark_tol

    for sy in range(h):
        for sx in range(w):
            if visited[sy][sx]:
                continue
            r, g, b, a = pixels[sx, sy]
            if not is_dark(r, g, b, a):
                continue

            comp: list[tuple[int, int]] = []
            touches_edge = False
            dq: deque[tuple[int, int]] = deque([(sx, sy)])
            visited[sy][sx] = True

            while dq:
                x, y = dq.popleft()
                comp.append((x, y))
                if x == 0 or y == 0 or x == w - 1 or y == h - 1:
                    touches_edge = True
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                        nr, ng, nb, na = pixels[nx, ny]
                        if is_dark(nr, ng, nb, na):
                            visited[ny][nx] = True
                            dq.append((nx, ny))

            if not touches_edge:
                for x, y in comp:
                    pixels[x, y] = (0, 0, 0, 0)


def _peel_inner_dark(
    pixels,
    w: int,
    h: int,
    *,
    inner_tol: int,
    iterations: int,
    mode: str,
) -> None:
    """투명 영역 안쪽으로 남은 어두운 픽셀(검정 테두리·구멍)을 조금씩 제거."""
    for _ in range(iterations):
        changes: list[tuple[int, int, int]] = []
        for y in range(h):
            for x in range(w):
                r, g, b, a = pixels[x, y]
                if a == 0:
                    continue
                lum = (r + g + b) / 3
                if mode == "black":
                    if lum > inner_tol:
                        continue
                elif lum < 255 - inner_tol:
                    continue

                touches_transparent = False
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and pixels[nx, ny][3] == 0:
                        touches_transparent = True
                        break
                if not touches_transparent:
                    continue

                if mode == "black":
                    new_a = max(0, int(a * (lum / max(1, inner_tol))))
                else:
                    new_a = max(0, int(a * ((255 - lum) / max(1, inner_tol))))
                if new_a < 12:
                    new_a = 0
                changes.append((x, y, new_a))

        for x, y, new_a in changes:
            r, g, b, _ = pixels[x, y]
            pixels[x, y] = (r, g, b, new_a)


def remove_bg_natural(
    src: Path,
    dst: Path,
    *,
    mode: str = "white",
    tolerance: int = 28,
    feather: int = 20,
    inner_tol: int = 52,
    inner_iterations: int = 6,
    gentle: bool = False,
) -> None:
    is_white = mode == "white"
    is_bg = _is_white_bg if is_white else _is_black_bg

    img = Image.open(src).convert("RGBA")
    w, h = img.size
    pixels = img.load()

    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def try_seed(x: int, y: int) -> None:
        if visited[y][x]:
            return
        r, g, b, a = pixels[x, y]
        if a == 0 or not is_bg(r, g, b, tolerance):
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

    if feather > 0:
        for y in range(h):
            for x in range(w):
                r, g, b, a = pixels[x, y]
                if a == 0:
                    continue
                lum = (r + g + b) / 3
                has_transparent_neighbor = any(
                    0 <= nx < w
                    and 0 <= ny < h
                    and pixels[nx, ny][3] == 0
                    for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
                )
                if not has_transparent_neighbor:
                    continue

                if is_white:
                    if lum < 255 - feather:
                        continue
                    t = 255 - feather
                    if lum >= t:
                        new_a = int(a * (255 - lum) / feather)
                        pixels[x, y] = (r, g, b, max(0, min(255, new_a)))
                else:
                    if lum > feather:
                        continue
                    if lum <= feather:
                        new_a = int(a * lum / feather)
                        pixels[x, y] = (r, g, b, max(0, min(255, new_a)))

    if not is_white and not gentle:
        _remove_enclosed_dark(pixels, w, h, dark_tol=max(tolerance + 12, inner_tol))

    if not gentle:
        _peel_inner_dark(
            pixels,
            w,
            h,
            inner_tol=inner_tol,
            iterations=inner_iterations,
            mode="white" if is_white else "black",
        )

    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, "PNG", optimize=True)


def main() -> None:
    if len(sys.argv) < 3:
        print(
            "Usage: python remove-bg-natural.py <input> <output> "
            "[--black] [--gentle] [tolerance]"
        )
        sys.exit(1)
    args = sys.argv[3:]
    mode = "black" if "--black" in args else "white"
    gentle = "--gentle" in args
    nums = [int(a) for a in args if a.isdigit()]
    tol = nums[0] if nums else (32 if mode == "black" else 28)
    remove_bg_natural(
        Path(sys.argv[1]),
        Path(sys.argv[2]),
        mode=mode,
        tolerance=tol,
        gentle=gentle,
        feather=12 if gentle else 20,
    )


if __name__ == "__main__":
    main()
