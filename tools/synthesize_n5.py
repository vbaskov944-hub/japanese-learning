"""Generate offline MP3 assets from the editorial N5 speech manifest.

Requires local Kokoro-82M-v1.0-ONNX model, jf_alpha voice, tokenizer.json,
FFmpeg, numpy, onnxruntime, and Misaki with its Japanese frontend.
"""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import subprocess

from misaki.ja import JAG2P
from n5_headroom import adjust
import numpy as np
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[1]
RATE = 24000


def save_bank(path, records):
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model_directory", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--lab", action="store_true")
    mode.add_argument("--mock", action="store_true", help="Generate the N5 exam bank with jf_alpha and jm_kumo")
    mode.add_argument("--support", action="store_true", help="Generate the additional offline bank")
    args = parser.parse_args()
    directory = args.model_directory
    stem = "n5-support" if args.support else "n5-audio"
    if args.mock or args.lab:
        stem = "n5-mock"
    if args.lab:
        stem = "n5-lab"
    bank = ROOT / f"src/{stem}{'-audio' if args.support else ''}.json"
    manifest = json.loads((ROOT / f"src/{stem}-text.json").read_text(encoding="utf-8"))
    saved = json.loads(bank.read_text(encoding="utf-8")) if bank.exists() else {}
    hashes = {
        file: hashlib.sha256((directory / file).read_bytes()).hexdigest()
        for file in ("model.onnx", "voice.bin", "tokenizer.json")
    }
    if args.mock or args.lab:
        hashes["kumo.bin"] = hashlib.sha256((directory / "kumo.bin").read_bytes()).hexdigest()
        second = np.fromfile(directory / "kumo.bin", dtype="<f4").reshape(-1, 256)
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    model = ort.InferenceSession(str(directory / "model.onnx"), options, providers=["CPUExecutionProvider"])
    voice = np.fromfile(directory / "voice.bin", dtype="<f4").reshape(-1, 256)
    vocab = json.loads((directory / "tokenizer.json").read_text())["model"]["vocab"]
    g2p = JAG2P()
    ort.disable_telemetry_events()

    def speech(text, voice=voice):
        if args.support and (len(text)==1 and "ァ" <= text <= "ヶ" or text=="ー"):
            raise ValueError(f"{text}: use the reviewed mora or context recording")
        phonemes, _ = g2p(text)
        if args.support:
            phonemes = phonemes.translate(str.maketrans({"«": " ", "»": " "})).strip()
        unknown = set(phonemes) - vocab.keys()
        if unknown or not phonemes:
            raise ValueError(f"{text}: unsupported phonemes {unknown}")
        ids = [vocab[char] for char in phonemes]
        if len(ids) >= len(voice):
            raise ValueError(f"Utterance too long: {text}")
        wave = model.run(None, {
            "input_ids": np.array([[0, *ids, 0]], dtype=np.int64),
            "style": voice[len(ids):len(ids)+1],
            "speed": np.array([.89 if args.mock else 1], dtype=np.float32),
        })[0].reshape(-1)
        if not np.all(np.isfinite(wave)) or np.max(np.abs(wave)) < .001:
            raise ValueError(f"No valid signal for {text}")
        return wave

    result = {}
    generated = 0
    for key, text in manifest.items():
        checksum = hashlib.sha256(json.dumps([hashes, text], ensure_ascii=False).encode()).hexdigest()
        text_hash = hashlib.sha256(json.dumps(text, ensure_ascii=False).encode()).hexdigest()
        old = saved.get(key, {})
        if old.get('source','').startswith('audited:'):
            digest = hashlib.sha256(base64.b64decode(old['mp3'],validate=True)).hexdigest()
            if old['source'] != 'audited:'+digest or old['text_sha256'] != text_hash:
                raise ValueError(f'{key}: review changed speech before replacing audited clip')
            result[key] = old
            continue
        if old.get("source") == checksum:
            result[key] = {**saved[key], "text_sha256": text_hash}
            continue
        chunks = [text] if isinstance(text, str) else text
        pieces = []
        try:
            for i, chunk in enumerate(chunks):
                if pieces:
                    pieces.append(np.zeros(int(.65 * RATE), dtype=np.float32))
                alternate = args.lab and key.startswith(("line-", "followup-")) and int(key[-1]) % 2
                if args.mock:
                    # In dialogs, alternate speakers between the two narrations.
                    # In oral multiple choice, the second speaker reads all options.
                    alternate = (0 < i < len(chunks)-1 and i % 2) if int(key[5:]) < 39 else i > 0
                pieces.append(speech(chunk, second if alternate else voice))
        except ValueError as error:
            raise ValueError(f"{key}: {error}") from error
        audio = np.concatenate(pieces).astype("<f4")
        encoded = subprocess.run(
            ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
             "-i", "pipe:0", "-map_metadata", "-1", "-codec:a", "libmp3lame",
             "-b:a", "32k" if args.support or args.lab else "48k", "-f", "mp3", "pipe:1"],
            input=audio.tobytes(), capture_output=True, check=True,
        ).stdout
        result[key] = {"source": checksum, "text_sha256": text_hash, "mp3": base64.b64encode(encoded).decode()}
        adjust(result[key])
        generated += 1
        if (args.support or args.mock or args.lab) and generated % (10 if args.mock else 50) == 0:
            save_bank(bank, {**saved, **result})
            print(f"{generated} additional clips generated", flush=True)
    save_bank(bank, result)
    print(f"{generated} generated, {len(result)} total N5 clips")


if __name__ == "__main__":
    main()
