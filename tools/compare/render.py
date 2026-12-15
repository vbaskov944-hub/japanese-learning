"""Package an isolated, network-free comparison page without changing course audio."""
from pathlib import Path
import base64, hashlib, json
HERE=Path(__file__).parent
def render():
    rows=json.loads((HERE/'rows.json').read_text())
    samples=json.loads((HERE/'samples.json').read_text())
    assert set(samples)==set('あいうえおくむ')|{'あお'}
    bank={}
    for name in ['audio-clips','n5-support-audio','n5-audio']:
        bank.update(json.loads((HERE.parents[1]/'src'/f'{name}.json').read_text()))
    for r in rows:
        rec=bank[r['key']]
        mp3=rec if isinstance(rec,str) else rec['mp3']
        assert hashlib.sha256(base64.b64decode(mp3,validate=True)).hexdigest()==r['sha'],r['key']
        r['audio']=mp3
        if r['control']:assert not r['old'] and r['jp'] not in samples
    assert len(rows)==37 and sum(r['control'] for r in rows)==15
    return (HERE/'template.html').read_text().replace('__DATA__',json.dumps([rows,samples],ensure_ascii=False,separators=(',',':')))
