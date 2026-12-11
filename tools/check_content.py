"""Check the editorial N5 bank against the lesson and speech data."""
import json

from check_dictionary import ROOT, source_data


def main():
    source = (ROOT / "src/kana-start.template.html").read_text()
    course = json.loads((ROOT / "src/n5-content.json").read_text())
    manifest = json.loads((ROOT / "src/n5-audio-text.json").read_text())
    speech = json.loads((ROOT / "src/n5-audio.json").read_text())
    topics = source_data(source, "n5Topics")
    lessons = {str(n) for n in range(1, len(topics) + 1)}
    assert set(course["grammar"]) == set(course["wordExamples"]) == lessons
    assert manifest.keys() == speech.keys()
    cards, examples, words = 0, 0, 0
    for n, topic in enumerate(topics, 1):
        word_examples = course["wordExamples"][str(n)]
        assert set(word_examples) == {word for word, _, _ in topic["words"]}, n
        for reading, translation, *extras in word_examples.values():
            assert reading and translation, n
            if len(extras) == 2:
                key = extras[-1]
                assert key in manifest or key.startswith("example-"), (n, key)
            words += 1
        for card in course["grammar"][str(n)]:
            assert all(card[key] for key in ("title", "use", "formula", "analysis", "mistake")), n
            assert len(card["examples"]) >= 2, n
            for japanese, reading, translation, note, key in card["examples"]:
                assert japanese and reading and translation and note, n
                assert manifest[key] == japanese and speech[key]["mp3"], (n, key)
                examples += 1
            quiz = card["quiz"]
            assert quiz["kind"] in {"choice", "order", "listen"}, n
            assert quiz["prompt"] and quiz["reason"] and len(quiz["choices"]) >= 3, n
            if quiz["kind"] != "order":
                assert len(set(quiz["choices"])) == len(quiz["choices"]), n
            if quiz["kind"] == "listen":
                assert quiz["retry"] and all(quiz["transcript"]), n
                assert manifest[quiz["sound"]] == quiz["transcript"][0], n
            cards += 1
    print(f"{len(topics)} lessons, {cards} grammar/pronunciation blocks, {examples} spoken examples, {words} word cards")


if __name__ == "__main__":
    main()
