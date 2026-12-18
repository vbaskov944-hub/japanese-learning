"""Generate the N5 playback inventory. Requires Node and pyopenjtalk-plus for --write only."""
import ast,base64,hashlib,json,re,subprocess,sys
from pathlib import Path
from n5_lab import lab,script
from mock_audio import papers
from check_dictionary import kana
from spoken_n5 import spoken

ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'src'
INDEX=ROOT/'docs/N5_AUDIO.jsonl'
def read(name):return json.loads((SRC/(name+'.json')).read_text())
def sha(data):return hashlib.sha256(data).hexdigest()

def assets():
    manifest=read('n5-audio-text')
    legacy=read('audio-clips')
    texts={k:manifest.get('n5-full-'+k[8:] if k.startswith('example-') else 'n5-word-'+k,
                          'あ・お' if k=='example-1' else k) for k in legacy}
    assert read('n5-lab-text')==script() and read('n5-mock-text')==papers()[1]
    seen=set()
    for name,items in [('audio-clips',texts),('n5-audio',manifest),('n5-support-audio',read('n5-support-text')),
                       ('n5-lab',script()),('n5-mock',papers()[1])]:
        bank=read(name)
        assert bank.keys()==items.keys() and not seen.intersection(items),name
        seen.update(items)
        for key,text in items.items():
            value=bank[key]
            if isinstance(value,dict):
                assert value['text_sha256']==sha(json.dumps(text,ensure_ascii=False).encode()),key
                value=value['mp3']
            data=base64.b64decode(value,validate=True)
            assert data and base64.b64encode(data).decode()==value,key
            yield key,name,text,data

def links():
    names={}
    support=read('n5-support')
    for word,key in support['words'].items():
        names.setdefault(key,[]).append(word.split('|')[0])
    for text,(_,key) in support['readings'].items():
        names.setdefault(key,[]).append(text)
    for symbol,target in zip('はへを','わえお'):
        names.setdefault(target,[]).append('助詞「'+symbol+'」')
    return {k:sorted(set(v)) for k,v in names.items()}

def build():
    import pyopenjtalk as j
    import mock_audio
    html=(SRC/'kana-start.template.html').read_text()
    study=(SRC/'n5-study.js').read_text()
    examples=ast.literal_eval(html.split('const n5ExampleReadings=')[1].split(';')[0])
    grammar={key:r for cards in read('n5-content')['grammar'].values() for card in cards
             for _,r,_,_,key in card['examples']}
    display={}
    for group,rows in lab().items():
        if group=='scenes':
            for i,scene in enumerate(rows):
                for n,row in enumerate(scene['lines']):display[f'line-{i}-{n}']=row[0]
        else:
            for i,row in enumerate(rows):display[f'{group}-{i}']=row[0]
    display.update(mock_audio.papers(verbatim=True)[1])
    aliases=links()
    records=[]
    for key,name,t,data in assets():
        text=display.get(key,t)
        if name=='n5-support-audio':
            text=next(iter(aliases.get(key,[])),t)
        if name=='audio-clips' and len(key)==1:text=key
        # The isolated spelling 丈夫 has another reading. This dictionary card means sturdy.
        if key=='n5-local-142646ce3064eee65042':
            assert t=='丈夫' and 'じょうぶ' in aliases[key]
            r='じょうぶ'
        elif key in grammar:r=spoken(grammar[key])
        elif key.startswith(('example-','n5-full-','n5-parts-')):
            r=spoken(examples[int(key.split('-')[-1])-1])
        elif key.startswith('n5-word-') or name=='audio-clips':
            r=spoken(key.removeprefix('n5-word-')).replace('コレハ','コレワ').replace('テハイケ','テワイケ')
        else:
            chunks=t if isinstance(t,list) else [t]
            r=' ／ '.join(j.g2p(c,kana=True) if re.search('[一-龯]',c) else c for c in chunks)
        r=kana(r).replace('を','お').replace('ぢ','じ').replace('づ','ず')
        records.append(dict(key=key,text=text,aliases=aliases.get(key,[]),reading=r,
                            file='src/'+name+'.json#'+key,source=t,sha256=sha(data)))
    # Reuse the app's two transcribers, including contracted sounds and long vowels.
    code='\n'.join([re.search('^function normalizeKana.*',html,re.M)[0],
                    html[html.index('const ruMora'):html.index('function transcriptionLine')],
                    study[:study.index('const romajiKey')],
                    study[study.index('function romanizeN5'):study.index('function hepburnLine')],
                    "console.log(JSON.stringify(JSON.parse(require('fs').readFileSync(0,'utf8')).map(r=>[romanizeN5(r),transcribeKana(r)])))"])
    labels=json.loads(subprocess.check_output(['node','-e',code],input=json.dumps([e['reading'] for e in records]).encode()))
    for row,(latin,ru) in zip(records,labels):
        row.update(romaji=latin,ru=ru)
    INDEX.write_text(''.join(json.dumps(row,ensure_ascii=False,separators=(',',':'))+'\n' for row in records))

def check():
    entries=[json.loads(line) for line in INDEX.read_text().splitlines()]
    index={r['key']:r for r in entries}
    refs=links()
    assert len(entries)==len(index) and refs.keys()<=index.keys()
    hashes=set()
    for key,name,text,data in assets():
        row=index.pop(key)
        assert (row['file'],row['source'],row['sha256'],row['aliases'])==(
            'src/'+name+'.json#'+key,text,sha(data),refs.get(key,[])),key
        assert all(row[field] for field in ('text','reading','romaji','ru')),key
        hashes.add(row['sha256'])
    assert not index
    bykey={r['key']:r for r in entries}
    assert len({bykey[k]['sha256'] for k in 'あいうえおはへわ'})==8
    for glyph in 'あいうえおはへをしちつふじん':
        key=read('n5-support')['readings'][chr(ord(glyph)+96)][1]
        assert bykey[key]['sha256']==bykey[glyph]['sha256'],glyph
    for key,expected in {'n5-word-くじはん':'くじはん','n5-grammar-7-2-2':'しがつです。',
                         'n5-grammar-13-1-1':'きのうほんおよみました。'}.items():
        assert bykey[key]['reading']==expected,key
    reviews=json.loads((ROOT/'tools/compare/ratings.json').read_text())
    approved=read('n5-approved')
    # A kana's spelling matters even where two syllables sound alike.
    def token(row):
        glyph=row['text']
        if isinstance(glyph,str) and glyph in ('を','ヲ','ぢ','ヂ','づ','ヅ'):
            return {'ヲ':'を','ヂ':'ぢ','ヅ':'づ'}.get(glyph,glyph)
        return row['reading'].rstrip('。')
    letters=[k for k in read('audio-clips') if len(k)==1]
    assert len(letters)==71 and set(letters)<=approved.keys()
    assert sum('basis' not in a for a in approved.values())==26
    katakana=read('n5-support')['readings']
    for k in letters:
        alias=katakana[chr(ord(k)+96)][1]
        assert approved[k]['sha256']==bykey[k]['sha256']==bykey[alias]['sha256'],k
    for reading,record in approved.items():
        digest=record['sha256']
        if record.get('basis')=='commons-native':
            assert (record['speaker'],record['file'],record['license'])==('Marsian','Ja-7-shichi.ogg','Public domain')
            assert record['keys']==['n5-local-9d111b3240723cf5eecf']
            row=bykey[record['keys'][0]]
            assert row['reading']=='しち' and '七' in row['aliases'] and row['sha256']==digest
            continue
        if record.get('basis')=='catalog':
            speaker=record['speaker']
            assert record['file']==f"LL-Q5287 (jpn)-{speaker}-{record['jp']}.wav"
            assert record['url'].startswith('https://commons.wikimedia.org/wiki/File:')
            assert (speaker,record['license'],record['licenseUrl']) in {
                ('Fukujinzuke','CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'),
                ('Higa4','CC0','https://creativecommons.org/publicdomain/zero/1.0/')}
            assert record['keys'] and len(record['keys'])==len(record['readings'])
            for k,expected in zip(record['keys'],record['readings']):
                assert bykey[k]['sha256']==digest and bykey[k]['reading']==expected,k
                assert not k.startswith(('mock-','line-','followup-','n5-parts-','n5-full-','example-','stories-'))
            continue
        if record.get('basis')=='source':
            assert record['file']=='LL-Q5287 (jpn)-Fukujinzuke-'+record['jp']+'.wav'
        else:
            assert reviews[digest]==['Хорошо',True] or (reading=='く' and reviews[digest][0]=='Хорошо')
        assert record['file'].startswith('LL-Q5287 (jpn)-Fukujinzuke-')
        assert record['url'].startswith('https://commons.wikimedia.org/wiki/File:')
        keys={r['key'] for r in entries if token(r)==reading}
        assert keys==set(record['keys']) and all(bykey[k]['sha256']==digest for k in keys),reading
    batch=json.loads((ROOT/'docs/N5_KOKORO.json').read_text())
    protected={k for rec in approved.values() for k in rec['keys']}
    assert protected.isdisjoint(batch['changes'])
    for k,rec in batch['changes'].items():
        row=bykey[k]
        assert row['sha256']==rec['sha256']!=rec['previous'] and row['reading']==rec['reading'],k
        if 'cues' in rec:
            assert k.startswith('mock-') and int(k[5:])>=39
            assert [bykey[c]['reading'] for c in rec['cues']]==['いち','に','さん']
            assert protected.issuperset(rec['cues'])
        else:
            assert len(rec['texts'])==len(rec['phones']) and rec['voice'] in ('jf_alpha','jm_kumo')
            assert all(re.fullmatch('[ァ-ヶー、。？！ ]+',t) for t in rec['texts']),k
    final=json.loads((ROOT/'docs/N5_FINAL_AUDIO.json').read_text())
    assert set(final)==set(batch['legacy'])
    assert hashes.isdisjoint(rec['previous'] for rec in final.values())
    for k,rec in final.items():
        assert rec['sha256']==bykey[k]['sha256'] and rec['reading']==bykey[k]['reading'],k
        if 'drill' in rec:
            assert ''.join(rec['drill'])==rec['reading'] and protected.issuperset(rec['drill'])
        elif k not in protected:
            assert rec['speaker']=='jf_alpha' and rec['phones'] and rec['texts']
    for k,rec in batch['trial'].items():
        assert rec['previous']==(final[k]['previous'] if k in final else bykey[k]['sha256']),k
    for k in read('audio-clips'):
        linked='n5-full-'+k[8:] if k.startswith('example-') else 'n5-word-'+k
        if linked in bykey:assert bykey[k]['sha256']==bykey[linked]['sha256'],k
    assert not hashes.intersection(k for k,v in reviews.items() if v[0] in ('Неестественно','Неправильно'))
    print(len(entries),'bindings;',len(hashes),'unique recordings')
if __name__=='__main__':
    if '--write' in sys.argv:build()
    check()
