"""Build the standalone HTML and deterministic HTTPS/PWA archive."""
import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from mock_audio import load_mock
from n5_lab import lab, script
from n5_practice_data import load_practice

ROOT = Path(__file__).resolve().parents[1]
TOKEN = b"/*__AUDIO_CLIPS__*/"
WEB_FILES = ("kana-start.html", "kana-sw.js", "kana.webmanifest", "kana-icon.png", "kana-icon-192.png")
SUPPORT_FILES = (
    "README.md", "PROJECT_STATUS.md",
    "ROADMAP_N5.md", "CHANGELOG.md", "AUDIT_AFTER_FIXES.md", "N5_FINAL_AUDIT.md", "FINAL_AUDIT.md", "FINAL_AUDIT_AFTER.md", "FINAL_RELEASE_REPORT.md",
    "tests/n5_regression.cjs", "tests/test_offline.py", "tests/test_https.cjs",
    "tests/n5_daily.cjs", "tests/n5_study.cjs", "tests/n5_mock.cjs", "TASK_PROGRESS.md",
    "docs/N5_COVERAGE.md", "docs/N5_LESSONS.md", "docs/N5_DICTIONARY.md",
    "docs/N5_WRITING.md", "docs/N5_SOURCES.md", "docs/N5_EXAM.md",
    "docs/N5_VALIDATION.md", "AUDIO_CREDITS.md", "docs/N5_INTERACTIVE_AUDIO.jsonl",
    "src/n5-interactive-human.json", "INTERACTIVE_FEATURES.md", "N5_INTERACTIVE_COVERAGE.md",
    "REAL_LIFE_SCENARIOS.md", "LINGUISTIC_REVIEW.md", "UX_IMPROVEMENTS.md", "REGRESSION_RESULTS.md",
    "REAUDIT.md", "docs/interactive/cafe.jpg", "docs/interactive/ink.jpg", "docs/interactive/interview.jpg",
    "docs/interactive/motion.jpg", "docs/interactive/practice.jpg", "docs/interactive/room.jpg",
)


def make_html(require_complete=False, audio_folder=None):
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
    forms, audio = load_mock()
    speech_bank = {key: record["mp3"] for key, record in bank.items()} | audio
    course_token = b"/*__N5_CONTENT__*/"
    if template.count(course_token) != 1:
        raise ValueError("Expected exactly one N5 content placeholder")
    course = json.loads((ROOT / "src/n5-content.json").read_text(encoding="utf-8"))
    course_data = json.dumps(course, ensure_ascii=False, separators=(",", ":")).encode()
    support = json.loads((ROOT / "src/n5-support.json").read_text(encoding="utf-8"))
    support_manifest = json.loads((ROOT / "src/n5-support-text.json").read_text(encoding="utf-8"))
    support_bank = json.loads((ROOT / "src/n5-support-audio.json").read_text(encoding="utf-8"))
    if require_complete:
        missing = support_manifest.keys() - support_bank.keys()
        if missing:
            raise ValueError(f"{len(missing)} offline study recordings are missing")
        for key, text in support_manifest.items():
            checksum = hashlib.sha256(json.dumps(text, ensure_ascii=False).encode()).hexdigest()
            if support_bank[key]["text_sha256"] != checksum:
                raise ValueError(f"Offline study recording out of date: {key}")
    support["audioText"] = {key: ("、".join(value) if isinstance(value, list) else value)
                            for key, value in (manifest | support_manifest).items()}
    for key, value in support["readings"].items():
        support["audioText"].setdefault(value[1], key)
    packed_support = {key: item["mp3"] for key, item in support_bank.items() if key in support_manifest}
    bank = json.loads((ROOT / "src/n5-lab.json").read_text())
    for key, text in script().items():
        if bank[key]['text_sha256'] != hashlib.sha256(json.dumps(text, ensure_ascii=False).encode()).hexdigest():
            raise ValueError(f'Lab audio out of date: {key}')
        packed_support[key] = bank[key]['mp3']
        support['audioText'][key] = text
    # Interactive speech shares the same offline and Pages packs.
    nx_audio = ROOT/'src/n5-interactive-audio.json'
    if nx_audio.exists():
        from interactive_speech import prepare, load
        expected, jobs = prepare()
        human = load('interactive-human')
        payloads = json.loads(nx_audio.read_text())
        if expected != load('interactive-lines') or set(payloads) != set(jobs) | {h['key'] for h in human.values()}:
            raise ValueError("Stale interactive speech registry")
        for text, credit in human.items():
            raw = base64.b64decode(payloads[credit['key']], validate=True)
            if hashlib.sha256(raw).hexdigest() != credit['sha256'] or expected[text][2] != credit['key']:
                raise ValueError(f"Incorrect interactive recording for {text}")
        packed_support.update(payloads)
    def packed(value):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/").encode()
    # Reuse an existing clip when embedding another bank. The existing JS maps still return the same base64 strings.
    shared = {data:key for key,data in clips.items()}
    def pack_audio(items):
        def value(data):
            return b'clips[' + packed(shared[data]) + b']' if data in shared else packed(data)
        return b'{' + b','.join(packed(k)+b':'+value(v) for k,v in items.items()) + b'}'
    if audio_folder is not None:
        # Keep the first lesson's vowels in the shell. Deduplicate all other clips.
        locations = {}
        batch = {}
        size = 0

        def flush():
            if not batch:
                return
            body = packed(list(batch))
            filename = 'speech-' + hashlib.sha256(body).hexdigest()[:16] + '.json'
            (audio_folder / filename).write_bytes(body)
            for index, data in enumerate(batch):
                locations[data] = [filename, index]
            batch.clear()

        for clips_by_key in (clips, speech_bank, packed_support):
            for data in clips_by_key.values():
                if data in locations or data in batch:
                    continue
                batch[data] = True
                size += len(data)
                if size >= 950000:
                    flush()
                    size = 0
        flush()
        def mapped(items):
            return {key: data if key in 'あいうえお' and len(key)==1 else locations[data]
                    for key,data in items.items()}
        # Intern repeated pack names in Pages only. Restore the original pairs before use.
        def compact(items):
            names = list(dict.fromkeys(v[0] for v in items.values() if isinstance(v, list)))
            data = {k: [names.index(v[0]), v[1]] if isinstance(v, list) else v for k,v in items.items()}
            return (b"((o,p)=>{for(const v of Object.values(o))if(Array.isArray(v))v[0]=p[v[0]];return o})("
                    + packed(data) + b"," + packed(names) + b")")
        embedded = compact(mapped(clips))
        speech_bank = mapped(speech_bank)
        packed_support = mapped(packed_support)
        pack_audio = compact
    speech = pack_audio(speech_bank)
    credits = json.loads((ROOT / "src/n5-approved.json").read_text())
    interactive_credits = json.loads((ROOT / "src/n5-interactive-human.json").read_text())
    credits.update({rec['key']: dict(rec,jp=jp) for jp,rec in interactive_credits.items()})
    credits = [{k:rec[k] for k in ('jp','url')} for rec in credits.values()]
    # Store the recurring Commons source prefix once, keeping the complete attribution in the UI.
    prefix='https://commons.wikimedia.org/wiki/File:LL-Q5287_(jpn)-Fukujinzuke-'
    pairs=[[r['jp'],r['url'][len(prefix):] if r['url'].startswith(prefix) else None,r['url']] for r in credits]
    pairs=[[jp,tail] if tail is not None else [jp,None,url] for jp,tail,url in pairs]
    credit_js=packed(pairs)+b'.map(([jp,tail,url])=>({jp,url:tail===null?url:'+packed(prefix)+b'+tail}))'
    template = template.replace(b"/*__N5_CREDITS__*/",credit_js)
    modules = b"\n".join((ROOT / f'src/n5-{name}.js').read_bytes() for name in ('daily','reference','storage','reader','ui','coach'))
    from interactive import interactive_script
    modules += b'\n'+interactive_script(ROOT,packed)
    annotations = (ROOT / 'src/n5-annotations.js').read_bytes().replace(b'/*__CONTEXT_READER__*/null', packed(json.loads((ROOT / 'src/n5-context-reader.json').read_text())))
    modules = modules.replace(b'/*__ANNOTATIONS__*/', annotations)
    modules = modules.replace(b"/*__ART__*/", (ROOT / "src/fuji.svg").read_bytes())
    template = template.replace(b"/*__DAILY__*/", modules.replace(b"/*__LAB__*/",packed(lab())))
    template = template.replace(b"/*__DAILY_CSS__*/",(ROOT/'src/n5-daily.css').read_bytes() + (ROOT/'src/n5-ui.css').read_bytes() + (ROOT/'src/n5-interactive.css').read_bytes() + (ROOT/'src/n5-lessons.css').read_bytes())
    return (template.replace(TOKEN, embedded).replace(speech_token, speech).replace(course_token, course_data)
            .replace(b"/*__N5_SUPPORT__*/", packed(support))
            .replace(b"/*__N5_SUPPORT_AUDIO__*/", pack_audio(packed_support))
            .replace(b"/*__N5_MOCK__*/", (ROOT / "src/n5-exam.js").read_bytes().replace(b"/*__N5_FORMS__*/", packed(forms)))
            .replace(b"/*__N5_PRACTICE__*/", packed(load_practice()))
            .replace(b"/*__N5_STUDY_JS__*/", (ROOT / "src/n5-study.js").read_bytes()+b"\n"+(ROOT / "src/n5-practice.js").read_bytes()+b"\n"+(ROOT / "src/n5-writing.js").read_bytes()+b"\n"+(ROOT / "src/n5-compose.js").read_bytes()))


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
    html = make_html(require_complete=args.check)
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
