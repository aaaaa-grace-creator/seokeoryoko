"""회화 문장 일본어(japanese) TTS MP3 생성 → ui/public/audio/conversation/{id}.mp3"""
from __future__ import annotations

import asyncio
import re
import sys
from pathlib import Path

try:
    import edge_tts
except ImportError:
    print("pip install edge-tts", file=sys.stderr)
    raise

ROOT = Path(__file__).resolve().parents[1]
CONVERSATIONS_TS = ROOT / "ui" / "data" / "conversations.ts"
OUT_DIR = ROOT / "ui" / "public" / "audio" / "conversation"
VOICE = "ja-JP-NanamiNeural"


def parse_phrases() -> list[tuple[str, str]]:
    text = CONVERSATIONS_TS.read_text(encoding="utf-8")
    ids = re.findall(r'\bid:\s*"([^"]+)"', text)
    japanese = re.findall(r'\bjapanese:\s*"([^"]*)"', text)
    if len(ids) != len(japanese):
        raise RuntimeError(f"id({len(ids)}) vs japanese({len(japanese)}) count mismatch")
    return list(zip(ids, japanese))


async def generate_one(phrase_id: str, japanese: str) -> None:
    out = OUT_DIR / f"{phrase_id}.mp3"
    if out.exists():
        return
    communicate = edge_tts.Communicate(japanese, VOICE)
    await communicate.save(str(out))


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    phrases = parse_phrases()
    print(f"Generating {len(phrases)} files → {OUT_DIR}")
    for i, (pid, jp) in enumerate(phrases, 1):
        await generate_one(pid, jp)
        print(f"  [{i}/{len(phrases)}] {pid}.mp3")
    print("Done.")


if __name__ == "__main__":
    asyncio.run(main())
