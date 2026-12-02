#!/usr/bin/env python3
"""
Generate the About Me voice narration as MP3 files with Edge TTS (free, no API key).

    pip install edge-tts
    python3 scripts/generate-narration.py            # all three languages
    python3 scripts/generate-narration.py km         # just one (en | km | zh-CN)
    python3 scripts/generate-narration.py --dry-run  # only print the text that would be read

It reads your bio from src/i18n/locales/*.json (content.about.paragraphs), skips any
[BRACKETED PLACEHOLDER] paragraphs, writes public/audio/about-<lang>.mp3 and updates that
language in public/audio/narration.json (a fresh file is no longer marked as outdated).
Re-run it whenever you change your bio. To change a voice, edit VOICES below
(list all voices with:  edge-tts --list-voices).
"""
import asyncio
import json
import re
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOCALES = ROOT / "src" / "i18n" / "locales"
OUT = ROOT / "public" / "audio"
MANIFEST = OUT / "narration.json"

VOICES = {
    "en": "en-US-AriaNeural",  # or en-US-AndrewNeural (male)
    "km": "km-KH-SreymomNeural",  # or km-KH-PisethNeural (male)
    "zh-CN": "zh-CN-XiaoxiaoNeural",  # or zh-CN-YunxiNeural (male)
}
RATE = "-3%"  # a touch slower than default sounds more natural for a bio
MIN_BYTES = 10_000  # a spoken biography is far larger than this


def bio_text(lang: str) -> str:
    data = json.loads((LOCALES / f"{lang}.json").read_text(encoding="utf-8"))
    paragraphs = data["content"]["about"]["paragraphs"]
    cleaned = [re.sub(r"\[[^\]]*\]", "", p).strip() for p in paragraphs]  # same rule as the website player
    return "\n\n".join(p for p in cleaned if p)  # the blank line gives a natural pause between paragraphs


async def generate(lang: str) -> None:
    import edge_tts

    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / f"about-{lang}.mp3"
    # write beside the target first: a failed download must never destroy the recording you already have
    partial = target.with_name(target.name + ".part")
    try:
        await edge_tts.Communicate(bio_text(lang), VOICES[lang], rate=RATE).save(str(partial))
        if partial.stat().st_size < MIN_BYTES:
            raise RuntimeError("the voice service returned no usable audio")
        partial.replace(target)
    finally:
        partial.unlink(missing_ok=True)
    mark_current(lang)
    print(f"  ✓ {target.relative_to(ROOT)}  ({target.stat().st_size // 1024} KB, {VOICES[lang]})")


def mark_current(lang: str) -> None:
    """The new file matches the text: drop old flags and timings, and bump the cache-busting version."""
    data = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    data[lang] = {"version": int(time.time())}
    MANIFEST.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    langs = args or list(VOICES)
    unknown = [l for l in langs if l not in VOICES]
    if unknown:
        sys.exit(f"Unknown language {unknown}. Use: {', '.join(VOICES)}")

    if "--dry-run" in sys.argv:
        for lang in langs:
            print(f"[{lang}] {VOICES[lang]}\n{bio_text(lang)}\n")
        return

    try:
        import edge_tts  # noqa: F401
    except ImportError:
        sys.exit("edge-tts is not installed. Run:  pip install edge-tts")

    print("Generating narration…")
    failed = []
    for lang in langs:
        try:
            asyncio.run(generate(lang))
        except Exception as error:  # network, service or disk: report it and carry on with the next language
            failed.append(lang)
            print(f"  ✗ {lang}: {type(error).__name__}: {error}", file=sys.stderr)
    if failed:
        sys.exit(f"Not generated: {', '.join(failed)}. Existing recordings and narration.json were left unchanged for these.")
    print("Done. Restart `npm run dev` if it is running.")


if __name__ == "__main__":
    main()
