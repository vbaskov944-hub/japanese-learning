"""Decode and measure every embedded MP3 using FFmpeg."""
from array import array
import base64
from concurrent.futures import ThreadPoolExecutor
import json
import math
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SAMPLE_RATE = 16000


def measure(entry):
    key, payload = entry
    encoded = base64.b64decode(payload, validate=True)
    decoded = subprocess.run(
        ["ffmpeg", "-v", "error", "-xerror", "-i", "pipe:0", "-ac", "1",
         "-ar", str(SAMPLE_RATE), "-f", "s16le", "pipe:1"],
        input=encoded, capture_output=True, check=True,
    )
    samples = array("h", decoded.stdout)
    if sys.byteorder == "big":
        samples.byteswap()
    peak = max(map(abs, samples), default=0)
    if not peak:
        raise ValueError(f"{key}: no decoded audio signal")
    rms = math.sqrt(sum(x * x for x in samples) / len(samples))
    return key, len(samples) / SAMPLE_RATE, 20 * math.log10(rms / 32768), peak


def main():
    clips = json.loads((ROOT / "src/audio-clips.json").read_text(encoding="utf-8"))
    bank = ROOT / "src/n5-audio.json"
    if bank.exists():
        clips.update({key: record["mp3"] for key, record in json.loads(bank.read_text()).items()})
    supplemental = ROOT / "src/n5-support-audio.json"
    if supplemental.exists():
        manifest = json.loads((ROOT / "src/n5-support-text.json").read_text(encoding="utf-8"))
        bank = json.loads(supplemental.read_text(encoding="utf-8"))
        if manifest.keys() - bank.keys():
            raise ValueError("Offline study bank is incomplete")
        clips.update({key: bank[key]["mp3"] for key in manifest})
    for source in ('n5-lab', 'n5-mock'):
        bank = json.loads((ROOT / f'src/{source}.json').read_text())
        manifest = json.loads((ROOT / f'src/{source}-text.json').read_text())
        clips.update({key: bank[key]["mp3"] for key in manifest})
    with ThreadPoolExecutor(max_workers=4) as executor:
        results = list(executor.map(measure, clips.items()))
    shortest = min(results, key=lambda row: row[1])
    longest = max(results, key=lambda row: row[1])
    quietest = min(results, key=lambda row: row[2])
    loudest = max(results, key=lambda row: row[2])
    print(f"{len(results)} decoded, non-silent clips")
    print(f"Duration: {shortest[1]:.3f}s ({shortest[0]}) to {longest[1]:.3f}s ({longest[0]})")
    print(f"RMS: {quietest[2]:.1f} dBFS ({quietest[0]}) to {loudest[2]:.1f} dBFS ({loudest[0]})")
    print(f"Mono-resampled peak at full scale: {sum(row[3] >= 32767 for row in results)} clips")


if __name__ == "__main__":
    main()
