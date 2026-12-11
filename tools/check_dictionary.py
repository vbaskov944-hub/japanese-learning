"""Check N5 spellings and readings against a local JMdict_e.gz snapshot."""
import argparse
from collections import Counter
import gzip
import json
from pathlib import Path
import re
import unicodedata
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
PHRASES = {
    "本当ですか", "ゆっくり話してください", "分かりません", "四時間",
    "…時半", "今何時ですか", "三時半", "二冊", "歩いて",
    "コピーする", "ゆっくりと",
}


def kana(text):
    return "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c
                   for c in unicodedata.normalize("NFKC", text))


def source_data(source, name):
    offset = re.search(rf"^const {name}\s*=\s*", source, re.M).end()
    return json.JSONDecoder().raw_decode(source[offset:])[0]


def jmdict_matches(path, wanted):
    found = set()
    with gzip.open(path) as xml:
        parser = ElementTree.iterparse(xml, events=("start", "end"))
        _, root = next(parser)
        for event, entry in parser:
            if event != "end" or entry.tag != "entry":
                continue
            spellings = {item.text for item in entry.iterfind("k_ele/keb")}
            for form in entry.iterfind("r_ele"):
                reading = form.findtext("reb")
                normalized = kana(reading)
                allowed = {item.text for item in form.iterfind("re_restr")}
                if not allowed and form.find("re_nokanji") is None:
                    allowed = spellings
                found.update((word, normalized) for word in allowed | {reading, normalized}
                             if (word, normalized) in wanted)
            root.clear()
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("jmdict", type=Path)
    args = parser.parse_args()
    source = (ROOT / "src/kana-start.template.html").read_text(encoding="utf-8")
    main_rows = source_data(source, "n5Lexicon")
    themed = source_data(source, "addedVocabulary")
    clips = json.loads((ROOT / "src/audio-clips.json").read_text(encoding="utf-8"))
    rows = {}
    topics = source_data(source, "n5Topics")
    lesson_rows = [row for topic in topics for row in topic["words"] + topic.get("readings", [])]
    for group in [main_rows, *themed.values()]:
        counts = Counter((word, kana(reading)) for word, reading, _ in group)
        assert all(count == 1 for count in counts.values()), "Duplicate within a dictionary group"
    for word, reading, meaning in [*main_rows, *sum(themed.values(), []), *lesson_rows]:
        assert word == word.strip() and meaning == meaning.strip() and meaning
        assert re.fullmatch(r"[ぁ-ゖー]+", kana(reading)), (word, reading)
        rows[word, kana(reading)] = meaning
    lessons = {(word, kana(reading)) for word, reading, _ in lesson_rows}
    assert lessons <= rows.keys(), sorted(lessons - rows.keys())
    assert all(reading in clips for _, reading in lessons)
    wanted = set(rows)
    found = jmdict_matches(args.jmdict, wanted)
    remaining = wanted - found
    assert {word for word, _ in remaining} <= PHRASES, sorted(remaining)
    print(f"{len(wanted)} entries, {len(found)} JMdict matches, {len(remaining)} checked phrases")
    print(f"{len(lessons)} lesson spelling/reading pairs with corresponding audio IDs")


if __name__ == "__main__":
    main()
