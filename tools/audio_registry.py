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
        if key in grammar:r=spoken(grammar[key])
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
    print(len(entries),'bindings;',len(hashes),'unique MP3s')
if __name__=='__main__':
    if '--write' in sys.argv:build()
    check()
