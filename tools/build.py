"""Build the standalone HTML and deterministic HTTPS/PWA archive."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
TOKEN = b"/*__AUDIO_CLIPS__*/"
WEB_FILES = ("kana-start.html", "kana-sw.js", "kana.webmanifest", "kana-icon.png")
SUPPORT_FILES = (
    "README.md", "AGENTS.md", "N5_MASTER_PROMPT.md", "PROJECT_STATUS.md",
    "ROADMAP_N5.md", "CHANGELOG.md", "AUDIT_AFTER_FIXES.md", "N5_FINAL_AUDIT.md",
    "tests/n5_regression.cjs", "tests/test_offline.py", "tests/test_https.cjs",
    "docs/N5_COVERAGE.md", "docs/N5_LESSONS.md", "docs/N5_DICTIONARY.md",
    "docs/N5_WRITING.md", "docs/N5_SOURCES.md", "docs/N5_EXAM.md",
    "docs/N5_VALIDATION.md",
)


def make_html():
    template = (ROOT / "src/kana-start.template.html").read_bytes()
    if template.count(TOKEN) != 1:
        raise ValueError("Expected exactly one audio placeholder")
    clips = json.loads((ROOT / "src/audio-clips.json").read_text(encoding="utf-8"))
    embedded = json.dumps(clips, ensure_ascii=False, separators=(",", ":")).encode()
    speech_token = b"/*__N5_AUDIO__*/"
    if template.count(speech_token) != 1:
        raise ValueError("Expected exactly one N5 audio placeholder")
    manifest = json.loads((ROOT / "src/n5-audio-text.json").read_text(encoding="utf-8"))
    bank = json.loads((ROOT / "src/n5-audio.json").read_text(encoding="utf-8"))
    if bank.keys() != manifest.keys():
        raise ValueError("N5 speech bank and editorial manifest differ")
    for key, text in manifest.items():
        expected = hashlib.sha256(json.dumps(text, ensure_ascii=False).encode()).hexdigest()
        if bank[key].get("text_sha256") != expected:
            raise ValueError(f"N5 speech asset is out of date: {key}")
    speech = json.dumps({key: record["mp3"] for key, record in bank.items()},
                        ensure_ascii=False, separators=(",", ":")).encode()
    course_token = b"/*__N5_CONTENT__*/"
    if template.count(course_token) != 1:
        raise ValueError("Expected exactly one N5 content placeholder")
    course = json.loads((ROOT / "src/n5-content.json").read_text(encoding="utf-8"))
    course_data = json.dumps(course, ensure_ascii=False, separators=(",", ":")).encode()
    return template.replace(TOKEN, embedded).replace(speech_token, speech).replace(course_token, course_data)


def make_zip(html):
    output = io.BytesIO()
    with ZipFile(output, "w") as archive:
        for name in (*WEB_FILES, *SUPPORT_FILES):
            path = ROOT / name
            info = ZipInfo(name, date_time=(2026, 12, 11, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            data = html if name == WEB_FILES[0] else path.read_bytes()
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    return output.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify existing output")
    args = parser.parse_args()
    html = make_html()
    for name, data in ((WEB_FILES[0], html), ("kana-n5-web.zip", make_zip(html))):
        path = ROOT / name
        if args.check:
            if not path.exists() or path.read_bytes() != data:
                parser.exit(1, f"Stale or missing build: {name}\n")
        else:
            path.write_bytes(data)
        print(f"{name}: {len(data):,} bytes")


if __name__ == "__main__":
    main()
