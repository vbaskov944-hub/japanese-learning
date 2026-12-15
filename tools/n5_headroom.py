"""Leave peak headroom on the local 24 kHz mono TTS banks without re-encoding."""
import base64
import json
from pathlib import Path
import subprocess
from concurrent.futures import ThreadPoolExecutor

import numpy as np


def decode(mp3, rate):
    wave = subprocess.run(
        ['ffmpeg', '-v', 'error', '-xerror', '-i', 'pipe:0', '-ar', str(rate),
         '-f', 'f32le', 'pipe:1'], input=mp3, capture_output=True, check=True)
    return np.frombuffer(wave.stdout, dtype='<f4')


def attenuate(data, steps):
    # MPEG-2 Layer III mono without CRC. Each global_gain unit is 2**(1/4).
    # Skip ID3v2, then main_data_begin, private bit, part2_3_length and big_values.
    frames = bytearray(data)
    pos = 0
    if data.startswith(b'ID3'):
        pos = 10 + sum(v << (7 * i) for i, v in enumerate(reversed(data[6:10])))
    while pos < len(data):
        head = data[pos:pos+4]
        if head[:2] != b'\xff\xf3' or head[2] not in (0x44, 0x64) or head[3] >> 6 != 3:
            raise ValueError(f'Unsupported MPEG header at {pos}')
        offset = pos + 7
        bits = int.from_bytes(data[offset:offset+2], 'big')
        gain = (bits >> 2) & 255
        frames[offset:offset+2] = (bits - (min(gain, steps) << 2)).to_bytes(2, 'big')
        pos += 96 if head[2] == 0x44 else 144
    if pos != len(data):
        raise ValueError('Truncated MPEG frame')
    return bytes(frames)


def adjust(record):
    data = base64.b64decode(record['mp3'])
    wave = decode(data, 24000)
    peak = max(np.abs(wave).max(), np.abs(decode(data, 16000)).max())
    if not np.isfinite(peak) or peak < .001:
        raise ValueError('Invalid audio')
    steps = max(0, int(np.ceil(4 * np.log2(peak / .90))))
    if steps:
        result = attenuate(data, steps)
        # Verify duration, waveform and peak with an independent decoder.
        np.testing.assert_allclose(decode(result, 24000), wave * 2**(-steps / 4), atol=2e-6)
        if np.abs(decode(result, 16000)).max() > .901:
            raise ValueError('Resampled level out of range')
        record['mp3'] = base64.b64encode(result).decode()
    return steps


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as pool:
        for name in ('mock', 'lab'):
            path = Path(__file__).resolve().parents[1] / 'src' / f'n5-{name}.json'
            bank = json.loads(path.read_text())
            changes = list(pool.map(adjust, bank.values()))
            print(name, len(changes), 'checked,', sum(bool(n) for n in changes), 'attenuated', flush=True)
            if any(changes):
                path.write_text(json.dumps(bank, ensure_ascii=False, indent=2) + '\n')
