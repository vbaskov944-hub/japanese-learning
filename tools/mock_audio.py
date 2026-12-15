"""Compile the three N5 papers and their offline listening manifest."""
import hashlib
import json
from pathlib import Path
from random import Random

SRC = Path(__file__).resolve().parents[1] / "src"
COUNTS = [7, 5, 6, 3, 9, 4, 3, 3, 2, 1, 7, 6, 5, 6]
SCENES = "🚪🏠 ✏️🤲 🌙🛏️ 🎂🎉 🧍➡️🚉 👂❓ 🏠🚶 🎬👥 🛍️💴 📖↩️ 🍚🥢 🏫⏰ 📷❓ 📦🤲 🌅🏫".split()


# Override ambiguous readings in the synthesizer only, keeping the transcript intact.
def spoken(text):
    for word, kana in {
        "何を":"ナニを", "何が":"ナニが", "何人":"ナンニン", "何色":"ナニイロ",
        "何で":"ナニで", "何時":"ナンジ", "何曜日":"ナンヨウビ",
        "日曜日":"ニチヨウビ", "月曜日":"ゲツヨウビ", "火曜日":"カヨウビ",
        "水曜日":"スイヨウビ", "木曜日":"モクヨウビ", "金曜日":"キンヨウビ",
        "一階":"イッカイ", "四日":"ヨッカ", "二十歳":"ハタチ", "一週間":"イッシュウカン",
        "三十分":"サンジュップン", "二十分":"ニジュップン", "十分":"ジュップン",
        "九時":"クジ", "七時":"シチジ", "お父さん":"オトウサン", "お母さん":"オカアサン",
        "お姉さん":"オネエサン", "机の下":"つくえのシタ", "誕生日":"タンジョウビ",
        "日本語":"ニホンゴ", "日本人":"ニホンジン", "日付":"ヒヅケ",
    }.items():
        text = text.replace(word, kana)
    return text


def papers(verbatim=False):
    forms = [[], [], []]
    speech = {}
    groups = []
    for name in ("written", "listening"):
        for line in (SRC / f"n5-{name}.txt").read_text().splitlines():
            if line.startswith("#"):
                groups.append([])
                passage = ""
            elif line.startswith(">"):
                passage = line[1:].replace("\\n", "\n")
            elif line:
                groups[-1].append((passage, line.split("|")))
    if [len(g) for g in groups] != [3*n for n in COUNTS]:
        raise ValueError("Unexpected N5 paper size")
    for kind, group in enumerate(groups):
        for i, (passage, fields) in enumerate(group):
            form, number = divmod(i, COUNTS[kind])
            prompt, *script, choices, reason = fields
            options = choices.split(" ")
            q = dict(kind=kind, passage=passage, prompt=prompt, reason=reason)
            target = 0
            if kind == 5:
                target = (2, 1, 2, 1)[number]
                q["solution"] = prompt.replace("★", "　".join(options))
                prompt_slots = ["＿＿"] * 4
                prompt_slots[target] = "★"
                q["prompt"] = prompt.replace("★", "　".join(prompt_slots))
            if kind < 12:
                order = list(range(4))
                Random(5100 + kind*100 + i).shuffle(order)
            else:
                order = list(map(int, script[0]))
            if len(set(options)) != len(order) or sorted(order) != list(range(len(options))):
                raise ValueError(fields)
            q.update(options=[options[j] for j in order], answer=order.index(target))
            if script:
                key = "mock-" + str(len(speech))
                if kind < 12:
                    chunks = [prompt, *script[0].split("/"), prompt.split("。")[-2]+"。"]
                else:
                    chunks = [prompt]+[n+"。"+options[j] for n, j in zip("一二三", order)]
                    if kind == 12:
                        q["scene"] = SCENES[i]
                speech[key] = chunks if verbatim else [spoken(t) for t in chunks]
                q.update(sound=key, prompt="\n".join(chunks[:-1] if kind < 12 else chunks[:1]))
            forms[form].append(q)
    return forms, speech


def load_mock():
    forms, speech = papers()
    audio = json.loads((SRC / "n5-mock.json").read_text())
    for key, text in speech.items():
        expected = hashlib.sha256(json.dumps(text, ensure_ascii=False).encode()).hexdigest()
        if audio[key]["text_sha256"] != expected:
            raise ValueError(f"Stale mock audio {key}")
    return forms, {key: audio[key]["mp3"] for key in speech}


if __name__ == "__main__":
    (SRC / "n5-mock-text.json").write_text(json.dumps(papers()[1], ensure_ascii=False, indent=2)+"\n")
