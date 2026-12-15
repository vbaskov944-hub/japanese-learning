"""Read the editorial Japanese sentence and particle banks."""
from pathlib import Path
import re


SRC = Path(__file__).resolve().parents[1] / "src"


def pair(value):
    written, separator, reading = value.partition("~")
    return [written, reading if separator else written]


def load_practice():
    sentences = []
    for line in (SRC / "n5-practice-lines.txt").read_text(encoding="utf-8").splitlines():
        unit, translation, parts, negative, time, form, particle = line.split("|")
        pieces = [[x[0], *pair(x[2:])] for x in re.split(r" (?=[a-z]:)", parts)]
        assert all(len(piece) == 3 and piece[0] in "tsnopavd" for piece in pieces)
        assert pieces[int(particle)][0] == "p"
        sentences.append({
            "time_first": {"今": ["その時", "そのとき"], "昨日": ["明日", "あした"],
                           "去年": ["来年", "らいねん"], "今日": ["昨日", "きのう"]}.get(pieces[0][1]),
            "unit": int(unit), "translation": translation, "parts": pieces, "particle": int(particle),
            "negative": pair(negative), "time": pair(time), "form": pair(form),
            "plain": pieces[-1][1].endswith(("泳ぐ", "作った")),
        })
    particles = []
    for line in (SRC / "n5-particle-lines.txt").read_text(encoding="utf-8").splitlines():
        unit, written, reading, particle, role, reason = line.split("|")
        particles.append([int(unit), written, reading, particle, role, reason])
    assert len(sentences) == len(particles) == 30
    assert len({tuple(piece[1] for piece in item["parts"]) for item in sentences}) == 30
    assert len({item[1] for item in particles}) == 30
    return {"sentences": sentences, "particles": particles}


def spoken_sentences(practice):
    for item in practice["sentences"]:
        parts = item["parts"]
        written = "".join(p[1] for p in parts)
        reading_parts = [f"[{p[2]}]" if p[0] == "p" and p[2] in "はへを" else p[2] for p in parts]
        reading = " ".join(reading_parts)
        yield written + "。", reading + "。"
        suffix = "" if item["plain"] else "か"
        end = "。" if suffix else "？"
        yield written + suffix + end, reading + (" か" if suffix else "") + end
        prefix = parts[:-2] if parts[-2][0] == "n" else parts[:-1]
        prefix_kana = reading_parts[:len(prefix)]
        for field in ("negative", "time"):
            form, kana = item[field]
            if field == "time" and item["time_first"]:
                prefix = [["a", *item["time_first"]], *prefix[1:]]
                prefix_kana = [item["time_first"][1], *prefix_kana[1:]]
            yield "".join(p[1] for p in prefix) + form + "。", " ".join(prefix_kana + [kana]) + "。"
        yield item["form"][0], item["form"][1]
    for _, written, reading, *_ in practice["particles"]:
        yield written, reading
