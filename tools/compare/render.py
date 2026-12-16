"""Package an isolated, network-free comparison page without changing course audio."""
from pathlib import Path
import base64, hashlib, json
HERE=Path(__file__).parent

def render():
    rows=json.loads((HERE/'rows.json').read_text())
    samples=json.loads((HERE/'samples.json').read_text())
    approved=json.loads((HERE.parents[1]/'src/n5-approved.json').read_text())
    assert set(samples)==set('あいうえおくむ')|{'あお'}
    bank={}
    for name in ['audio-clips','n5-support-audio','n5-audio']:
        bank.update(json.loads((HERE.parents[1]/'src'/f'{name}.json').read_text()))
    people={}
    for entry in approved.values():
        data=bank[entry['keys'][0]]
        people[entry['jp']]=dict(audio=data if isinstance(data,str) else data['mp3'],url=entry['url'])
    items={}
    def add(data,label,voice,source=None,key=None):
        sha=hashlib.sha256(base64.b64decode(data,validate=True)).hexdigest()
        options=item['options']
        if sha in options:
            options[sha]['labels'].append(label)
            if key:options[sha]['keys'].append(key)
            return
        options[sha]=dict(id=sha,keys=[key] if key else item['keys'][:],labels=[label],voice=voice,audio=data,url=source)
    for r in rows:
        rec=bank[r['key']]
        mp3=r.get('previous') or (rec if isinstance(rec,str) else rec['mp3'])
        assert hashlib.sha256(base64.b64decode(mp3,validate=True)).hexdigest()==r['sha'],r['key']
        jp=r['jp']
        item=items.setdefault(jp,dict(jp=jp,latin=r['latin'],group=r['group'],control=r['control'],keys=[],options={}))
        item['keys'].append(r['key'])
        context={'example-1':' · по морам','n5-grammar-1-1-2':' · разбор','あお':' · слово'}.get(r['key'],'')
        add(mp3,'Сейчас'+context,r['source'],key=r['key'])
        add(r['old'] or mp3,'Git'+context,'Kokoro',key=r['key'])
        if r['control']:assert not r['old'] and jp not in samples
    assert len(rows)==37 and sum(r['control'] for r in rows)==15
    for jp,item in items.items():
        if jp in samples:add(samples[jp],'Проба','Kokoro')
        if jp in people:
            rec=people[jp]
            assert rec['url'].startswith('https://commons.wikimedia.org/wiki/File:')
            add(rec['audio'],'Живой голос','Fukujinzuke',rec['url'])
        if jp=='あお':
            rec=json.loads((HERE/'blue.json').read_text())
            add(rec['audio'],'Живой голос','Marsian',rec['url'])
        # Keep the current sound and natural alternatives together on narrow screens.
        choices=list(item['options'].values())
        item['options']=[choices[0]]+sorted(choices[1:],key=lambda o:not o['url'])
    assert set(people)<=set(items)
    ids=[o['id'] for item in items.values() for o in item['options']]
    assert len(set(ids))==len(ids)
    return (HERE/'template.html').read_text().replace('__DATA__',json.dumps(list(items.values()),ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
