"""Index Commons titles first, then shortlist exact N5 readings. No media in the catalog."""
import json,sys,subprocess,time,urllib.parse,unicodedata,re
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
CATEGORY='Category:Lingua Libre pronunciation by Fukujinzuke'
PREFIX='File:LL-Q5287 (jpn)-Fukujinzuke-'
AGENT='JapaneseLearningN5/1.0 (https://github.com/vbaskov944-hub/japanese-learning)'
def query(**params):
    url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',**params))
    for delay in (1,3,10):
        p=subprocess.run(['curl','-fsSL','--max-time','55','-A',AGENT,url],capture_output=True)
        if p.returncode==0:
            response=json.loads(p.stdout)
            if 'query' in response:return response
        time.sleep(delay)
    raise RuntimeError(url[:145])
def catalog(out):
    files={};cursor={};pages=0
    while True:
        response=query(list='categorymembers',cmtitle=CATEGORY,cmtype='file',cmlimit=500,
                       prop='categoryinfo',titles=CATEGORY,**cursor)
        pages+=1
        data=response['query']
        if 'pages' in data:expected=next(iter(data['pages'].values()))['categoryinfo']['files']
        for f in data['categorymembers']:files[f['pageid']]=f['title']
        cursor=response.get('continue')
        if not cursor:break
        time.sleep(.4)
    print(pages,len(files),expected)
    assert len(files)==expected
    out.write_text(json.dumps(files,ensure_ascii=False,indent=1))
if __name__=='__main__' and sys.argv[1]=='catalog':catalog(Path(sys.argv[2]))

def norm(s):
    return re.sub(r'[\s　]+','',unicodedata.normalize('NFC',s)).rstrip('。')
def lookup(folder):
    files=json.loads((folder/'catalog.json').read_text())
    titles={name[len(PREFIX):-4]:name[5:] for name in files.values()
            if name.startswith(PREFIX) and name.endswith('.wav')}
    index=[json.loads(line) for line in (ROOT/'docs/N5_AUDIO.jsonl').read_text().splitlines()]
    words=json.loads((ROOT/'src/n5-support.json').read_text())['words']
    dictionary=set(words.values())
    approved=json.loads((ROOT/'src/n5-approved.json').read_text())
    human={key:v['file'] for v in approved.values() for key in v['keys']}
    ratings=json.loads((ROOT/'tools/compare/ratings.json').read_text())
    script=(ROOT/'src/n5-reference.js').read_text()
    verbs=script[script.index('const ichidan='):script.index('function lexExtras')]
    forms=set(json.loads(subprocess.check_output(['node','-e',verbs+
        'console.log(JSON.stringify('+json.dumps([w.split('|')[0] for w in words],ensure_ascii=False)+
        '.flatMap(w=>(verbForms(w)||[]).slice(1).map(s=>s.split("（")[0]))))'])))
    aliases=json.loads((ROOT/'src/n5-support.json').read_text())['readings']
    letters={k for k in approved if len(k)==1 and 'あ'<=k<='ん'}
    alphabet=letters|{aliases[chr(ord(k)+96)][1] for k in letters}
    from check_dictionary import source_data
    from n5_practice_data import load_practice,spoken_sentences
    template=(ROOT/'src/kana-start.template.html').read_text()
    kanji=set('いえ うえ あお かお こえ いけ みず やま ひと'.split())
    kanji.update(r for topic in source_data(template,'n5Topics') for w,r,_ in topic.get('readings',[]))
    practice=load_practice()
    tasks={norm(s) for s,_ in spoken_sentences(practice)}
    forms.update(item[k][0] for item in practice['sentences'] for k in ('negative','time','form'))
    examples={norm(item[0]) for group in json.loads((ROOT/'src/n5-content.json').read_text())['wordExamples'].values() for item in group.values()}
    other_levels=set('きんじょ かりて たべた しめきり えんき ように そち だきょう はじめて しゅっぱつ のりかえます ついたら ゆうがた もどします かっておきました'.split())
    groups={};plan={}
    for row in index:
        key=row['key'];text=row['text'];reading=norm(row['reading'])
        if key in other_levels:continue
        choices=[] if isinstance(text,list) else [norm(re.sub('（[ぁ-ん]+$','',t)) for t in [text,*row['aliases']]]
        choices=[v for v in choices if v and not v.startswith('助詞')]
        if not isinstance(text,list) and not re.search(r'[、。/／]',reading):choices.append(reading)
        matches=list(dict.fromkeys(titles[t] for t in choices if t in titles))
        cats=[]
        if key in alphabet:cats.append('Азбука')
        if key in dictionary:cats.append('Словарь')
        if key in kanji:cats.append('Кандзи')
        if forms.intersection(choices) or any(re.fullmatch('[一-龯ぁ-ん]+(?:ました|ません|ます)',s) and len(s)<8 for s in choices):cats.append('Формы глаголов')
        if key.startswith(('n5-grammar-','bridge-','tense-')):cats.append('Грамматика')
        if key.startswith(('context-','n5-full-','example-','n5-parts-')) or examples.intersection(choices) or (isinstance(text,str) and ('。' in text or len(reading)>9) and key.startswith('n5-local-')):cats.append('Примеры и предложения')
        if key.startswith(('line-','followup-')):cats.append('Диалоги')
        if key.startswith('line-') and int(key.split('-')[-1])%2:cats.append('Диктанты')
        if key.startswith(('n5-listen-','stories-','transfer-')):cats.append('Аудирование')
        if key.startswith('mock-'):cats.append('Экзамены')
        if key.startswith('transfer-') or tasks.intersection(choices):cats.append('Упражнения')
        if not cats:cats.append('Другие фрагменты')
        if key in human and human[key] in titles.values() and human[key] not in matches:matches.append(human[key])
        groups[key]=dict(cats=cats,matches=matches,human=key in human,reading=reading)
        if not matches or key in human or row['sha256'] in ratings:continue
        if key.startswith(('mock-','line-','followup-','n5-parts-','n5-full-','example-','stories-')):continue
        if len(reading)<2 or reading in ('くち','すき','ちゃ'):continue
        if '(' in reading:continue
        plan[key]=matches
    (folder/'groups.json').write_text(json.dumps(groups,ensure_ascii=False))
    (folder/'plan.json').write_text(json.dumps(plan,ensure_ascii=False))
    for cat in sorted({c for v in groups.values() for c in v['cats']}):
        subset=[v for v in groups.values() if cat in v['cats']]
        print(cat,len(subset),sum(bool(v['matches']) for v in subset),sum(v['human'] for v in subset))
    print(len(titles),len(plan),len(set(m[0] for m in plan.values())))
if __name__=='__main__' and sys.argv[1]=='match':lookup(Path(sys.argv[2]))

def other_speakers(folder):
    cursor={};names=[]
    while True:
        response=query(list='allimages',aiprefix='LL-Q5287 (jpn)-',aiprop='sha1',ailimit=500,**cursor)
        names.extend(a['title'][5:] for a in response['query']['allimages'])
        cursor=response.get('continue')
        if not cursor:break
        time.sleep(.65)
    (folder/'japanese.json').write_text(json.dumps(names,ensure_ascii=False))
    print(len(names),Counter(x.split('-')[2] for x in names).most_common(10))
if __name__=='__main__' and sys.argv[1]=='other':other_speakers(Path(sys.argv[2]))

def fetch(folder):
    """Fetch only exact titles selected in plan.json, with checksum and licence checks."""
    import hashlib
    raw=folder/'audio';raw.mkdir(exist_ok=True)
    names=list(dict.fromkeys(v[0] for v in json.loads((folder/'plan.json').read_text()).values()))
    cache=folder/'metadata'
    meta=json.loads(cache.read_text()) if cache.exists() else {}
    for i in range(0,len(names),35):
        batch=[n for n in names[i:i+35] if n not in meta]
        if batch:
            d=query(prop='imageinfo',iiprop='url|sha1|extmetadata',titles='|'.join('File:'+n for n in batch))
            for page in d['query']['pages'].values():
                if 'imageinfo' in page:meta[page['title'][5:]]=page['imageinfo'][0]
            time.sleep(.8)
    cache.write_text(json.dumps(meta))
    for n in names:
        if n not in meta:continue
        info=meta[n];m=info['extmetadata']
        if 'Speaker: Fukujinzuke<' not in m['Artist']['value'] or m['LicenseShortName']['value'].strip()!='CC BY 4.0':continue
        assert n.startswith(PREFIX[5:]) and '/' not in n
        out=raw/n[len(PREFIX)-5:]
        if out.exists() and hashlib.sha1(out.read_bytes()).hexdigest()==info['sha1']:continue
        url=info['url'].split('?')[0]
        assert url.startswith('https://upload.wikimedia.org/')
        for retry in range(3):
            headers=folder/'headers'
            data=subprocess.run(['curl','-Ls','--max-time','35','-A',AGENT,'-D',str(headers),url],capture_output=True).stdout
            if hashlib.sha1(data).hexdigest()==info['sha1']:
                out.write_bytes(data);break
            wait=re.search(r'(?im)^retry-after: *(\d+)',headers.read_text())
            time.sleep(int(wait[1])+2 if wait else 5)
        time.sleep(2)
if __name__=='__main__' and sys.argv[1]=='fetch':fetch(Path(sys.argv[2]))
