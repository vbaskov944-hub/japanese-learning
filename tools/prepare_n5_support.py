"""Prepare the N5 reading and speech index from the editorial banks."""
import hashlib
import json
import re

from spoken_n5 import spoken, READINGS, EXAMPLES
from check_dictionary import ROOT, kana, source_data
from n5_practice_data import load_practice, spoken_sentences

SRC = ROOT / "src"
JAPANESE = r"\u3041-\u3096\u30a1-\u30fa\u3400-\u9fffー々"
RUN = re.compile(rf"[{JAPANESE}]+(?:[ \u3000、。・（）]+[{JAPANESE}]+)*[。？！]?")
OVERRIDES = {
    "は": ("は", "ハ"), "へ": ("へ", "ヘ"), "を": ("を", "オ"),
    "が": ("が", "ガ"), "に": ("に", "ニ"), "で": ("で", "デ"),
    "と": ("と", "ト"), "も": ("も", "モ"), "の": ("の", "ノ"),
    "から": ("から", "カラ"), "まで": ("まで", "マデ"), "か": ("か", "カ"),
    "ね": ("ね", "ネ"), "よ": ("よ", "ヨ"),
}
OFFLINE_TEXT = SRC / "n5-support-text.json"


def clean(text):
    return re.sub(r"[\s・]+", "", text).rstrip("。")


def key_for(text):
    return "n5-local-" + hashlib.sha256(text.encode()).hexdigest()[:20]


def katakana(text):
    return "".join(chr(ord(c) + 96) if "ぁ" <= c <= "ゖ" else c for c in text)


def dump(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    source = (SRC / "kana-start.template.html").read_text(encoding="utf-8")
    topics = source_data(source, "n5Topics")
    content = json.loads((SRC / "n5-content.json").read_text(encoding="utf-8"))
    clips = json.loads((SRC / "audio-clips.json").read_text(encoding="utf-8"))
    supplemental = {}
    lookup = {}
    lexicon = {}
    known = {}
    lesson_rows = [row for topic in topics for row in topic["words"] + topic.get("readings", [])]
    words = [row for group in source_data(source, "addedVocabulary").values() for row in group]
    entries = {(word, kana(reading)): (word, reading) for word, reading, _ in
               words + lesson_rows + source_data(source, "n5Lexicon")}
    lessons = {(word, kana(reading)) for word, reading, _ in lesson_rows}

    def add_audio(text):
        identifier = key_for(text)
        supplemental[identifier] = text
        return identifier

    def index(text, reading, audio):
        reading = READINGS.get(clean(text), reading)
        lookup[clean(text)] = [reading, audio]
        known.setdefault(clean(text), reading)

    import sys
    dictionary_only = "--dictionary" in sys.argv
    if not dictionary_only:
        from fugashi import Tagger
        from misaki.ja import JAG2P
        tagger, g2p = Tagger(), JAG2P()

    def literal_reading(word, reading):
        fallback = spoken(reading)
        if word in READINGS:
            return spoken(READINGS[word])
        if dictionary_only:
            return fallback
        dictionary_reading = "".join(token.feature.kana or token.surface for token in tagger(word))
        if kana(dictionary_reading) != kana(reading):
            return fallback
        written_voice, _ = g2p(word)
        alternate, _ = g2p(fallback)
        # Keep the dictionary's natural vowel length whenever kana drops a long vowel.
        if written_voice.count("ː") > alternate.count("ː"):
            return word
        return fallback

    for (word, normalized), (_, reading) in entries.items():
        key = normalized if (word, normalized) in lessons and normalized in clips else add_audio(literal_reading(word, reading))
        lexicon[f"{word}|{normalized}"] = key
        index(word, reading, key)
        # A kana spelling is also an independent grapheme sequence in the instructional text.
        if word == reading or clean(reading) not in lookup:
            index(reading, reading, key)

    for word, (reading, audio_text) in OVERRIDES.items():
        index(word, reading, reading if reading in clips else add_audio(audio_text))

    # Build just the dictionary before preparing further material while synthesis runs.
    if dictionary_only:
        dump(SRC / "n5-support.json", {"words": lexicon, "readings": lookup})
        dump(OFFLINE_TEXT, supplemental)
        print(f"{len(lexicon)} words, {len(supplemental)} new utterances")
        return

    def contextual_reading(text):
        result = []
        for token in tagger(text):
            word = token.surface
            if token.feature.pos1 == "助詞" and word in ("は", "へ", "を"):
                result.append("[" + word + "]")
            else:
                result.append(token.feature.kana or known.get(clean(word), word))
        return " ".join(result)

    def register(text, reading=None, audio=None):
        spelling = clean(text)
        if not spelling or not RUN.search(spelling):
            return
        if spelling in lookup and reading is None and audio is None:
            return
        if reading is None:
            reading = contextual_reading(text)
        reading = READINGS.get(spelling,reading)
        if '（' in spelling and '）' not in spelling:
            reading = spelling.split('（')[-1]
        if audio is None:
            if '[' in reading or spelling in READINGS or '（' in spelling or katakana(spelling) in EXAMPLES:
                fallback = spoken(reading)
            elif re.fullmatch(r"[ぁ-ゖァ-ヶー]+", spelling):
                fallback = katakana(spelling)
            else:
                fallback = re.sub(r"\s+", "", reading.translate(str.maketrans({"[": "", "]": ""})))
                if "[" in reading:
                    fallback = re.sub(r"\[([はへを])\]", lambda m: {"は": "ワ", "へ": "エ", "を": "オ"}[m[1]], reading)
                    fallback = re.sub(r"\s+", "", fallback)
                fallback = katakana(fallback)
            audio = spelling if spelling in clips and not re.search(r"[一-龯]", spelling) else add_audio(fallback)
        index(text, reading, audio)

    def fragments(value):
        if isinstance(value, str):
            for match in RUN.finditer(value):
                register(match[0])
        elif isinstance(value, list):
            for item in value:
                fragments(item)
        elif isinstance(value, dict):
            for item in value.values():
                fragments(item)

    for group in content["grammar"].values():
        for card in group:
            for written, reading, _, _, audio in card["examples"]:
                register(written, reading, audio)
                register(reading.replace("[", "").replace("]", ""), reading, audio)
    readings = json.loads(re.search(r"^const n5ExampleReadings=(\[[\s\S]+?\]);", source, re.M)[1].replace("'", '"'))
    for i, topic in enumerate(topics, 1):
        register(topic["example"][0], readings[i - 1], f"example-{i}")
        register(topic["example"][1], readings[i - 1], f"example-{i}")
    for number, group in content["wordExamples"].items():
        for word, (reading, _, *details) in group.items():
            text = reading.replace("[", "").replace("]", "")
            register(text, reading, details[1] if len(details) > 1 else None)

    for item in (topics, content, source_data(source, "examBank"), source_data(source, "applicationQuestions")):
        fragments(item)

    practice = load_practice()
    for written, reading in spoken_sentences(practice):
        register(written, reading)
    fragments(practice)
    # Runtime-captured legacy tables and exercise fragments.
    capture = SRC / "n5-exposed-ja.json"
    if capture.exists():
        fragments(json.loads(capture.read_text(encoding="utf-8")))

    dump(SRC / "n5-support.json", {"words": lexicon, "readings": lookup})
    dump(OFFLINE_TEXT, supplemental)
    print(f"{len(lexicon)} words, {len(lookup)} display entries, {len(supplemental)} new utterances")


if __name__ == "__main__":
    main()
