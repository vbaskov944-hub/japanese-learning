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
    for name in ['audio-clips','n5-support-audio','n5-audio','n5-lab','n5-mock']:
        bank.update(json.loads((HERE.parents[1]/'src'/f'{name}.json').read_text()))
    people={}
    for entry in approved.values():
        if entry.get('basis'):continue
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
        add(mp3,('До замены' if 'previous' in r else 'В курсе')+context,r['source'],key=r['key'])
        add(r['old'] or mp3,'Git'+context,'Kokoro',key=r['key'])
        if r['control']:assert not r['old'] and jp not in samples
    assert len(rows)==37 and sum(r['control'] for r in rows)==15
    for jp,item in items.items():
        if jp in samples:add(samples[jp],'Проба','Kokoro')
        if jp in people:
            rec=people[jp]
            assert rec['url'].startswith('https://commons.wikimedia.org/wiki/File:')
            add(rec['audio'],'В курсе · одобрено','Fukujinzuke',rec['url'])
        if jp=='あお':
            rec=json.loads((HERE/'blue.json').read_text())
            add(rec['audio'],'Живой голос','Marsian',rec['url'])
        # Keep the current sound and natural alternatives together on narrow screens.
        choices=list(item['options'].values())
        item['options']=[choices[0]]+sorted(choices[1:],key=lambda o:not o['url'])
    assert set(people)<=set(items)
    ratings=json.loads((HERE/'ratings.json').read_text())
    known={o['id']:jp for jp,item in items.items() for o in item['options']}
    assert set(known)==set(ratings)
    archived=json.loads((HERE/'preferred-baseline.json').read_text())
    candidates=json.loads((HERE/'candidates.json').read_text())
    index={r['key']:r for r in map(json.loads,(HERE.parents[1]/'docs/N5_AUDIO.jsonl').read_text().splitlines())}
    letters=[k for k in bank if len(k)==1]
    assert len(letters)==71 and set(letters)=={k for k in people|candidates if len(k)==1 and 'あ'<=k<='ん'}
    for jp in [k for k in letters if k in candidates]+[k for k in candidates if len(k)>1]:
        rec=candidates[jp]
        key='ばす' if jp=='バス' else jp
        assert jp not in items and rec['file']=='LL-Q5287 (jpn)-Fukujinzuke-'+jp+'.wav'
        assert rec['url'].startswith('https://commons.wikimedia.org/wiki/File:')
        item=items[jp]=dict(jp=jp,latin=index[key]['romaji'] if key in index else 'cha',
                            group=0 if len(jp)==1 or jp=='ちゃ' else 1,control=False,
                            keys=[key] if key in index else [],options={})
        installed=key in archived
        if installed:assert rec['audio']==bank[key],key
        add(rec['audio'],'В курсе' if installed else 'На проверку','Fukujinzuke',rec['url'])
        first=next(iter(item['options'].values()))
        first['candidate']=not installed
        if key in bank:
            previous=archived.get(key,bank[key])
            digest=hashlib.sha256(base64.b64decode(previous)).hexdigest()
            if digest in known:
                item['reference']=digest
            else:
                add(previous,'До замены' if installed else 'В курсе','Kokoro' if key in 'げごぜへれ' else 'Mei')
                known[digest]=jp
        item['options']=list(item['options'].values())
    seven=json.loads((HERE/'seven-baseline.json').read_text())
    key=seven['key']
    item=items['七']=dict(jp='七',reading='しち',latin='shichi',translation='семь',group=1,
                        control=False,keys=[key],options={})
    add(seven['audio'],'До замены','Kokoro')
    add(bank[key]['mp3'],'В курсе','Marsian',approved['commons:しち']['url'])
    item['options'][approved['commons:しち']['sha256']]['candidate']=True
    item['options']=list(item['options'].values())
    for trial in json.loads((HERE/'sentence-trial.json').read_text()):
        jp=trial['text']
        key=trial['key']
        assert jp not in items and index[key]['text']==jp
        item=items[jp]=dict(jp=jp,latin=index[key]['romaji'],reading=trial['reading'],
                            translation=trial['translation'],group=2,control=False,keys=[key],options={})
        voice='Kokoro jm_kumo' if key.startswith('followup-') and int(key.rsplit('-',1)[1]) % 2 else 'Kokoro'
        add(bank[key]['mp3'],'В курсе',voice)
        if key=='context-108':
            item['note']='В пробной записи Mei распознавание пропустило часть приветствия. Проверьте начало на слух.'
        add(trial['audio'],'На проверку','Mei')
        item['options'][trial['sha256']]['candidate']=True
        item['options']=list(item['options'].values())
    for item in items.values():
        for key in item['keys']:
            if key in index:
                item.setdefault('reading',index[key]['reading'])
                break
    for item in items.values():
        if item['group']==0:
            item['kata']=''.join(chr(ord(c)+96) for c in item['jp'])
        for o in item['options']:
            if o['id'] in ratings:o['review']=ratings[o['id']]
    queue=json.loads((HERE/'kokoro-review.json').read_text())
    assert 50<=len(queue)<=70
    for sample in queue:
        key=sample['key']
        rec=bank[key]
        active=rec if isinstance(rec,str) else rec['mp3']
        row=index[key]
        jp=sample['jp']
        assert jp not in items
        item=items[jp]=dict(jp=jp,reading=row['reading'],latin=row['romaji'],group=sample['group'],
                            control=False,keys=[key],options={},note=sample['note'])
        installed=sample['installed']
        add(active if installed else sample['audio'],'В курсе · новая' if installed else 'Проба · вне курса',sample['voice'])
        assert sample['sha256'] in item['options']
        item['options'][sample['sha256']]['batch']=True
        baseline=sample.get('archive',sample['audio'] if installed else active)
        label='Архив' if 'archive' in sample else ('До замены' if installed else 'В курсе')
        add(baseline,label,sample['before'])
        assert sample['previous'] in item['options'] and len(item['options'])==2
        item['options']=list(item['options'].values())
    ids=[o['id'] for item in items.values() for o in item['options']]
    assert len(set(ids))==len(ids)
    return (HERE/'template.html').read_text().replace('__DATA__',json.dumps(list(items.values()),ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
