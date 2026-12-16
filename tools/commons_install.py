"""Install screened whole utterances in existing N5 slots and report overlapping uses."""
import base64,hashlib,json,re,sys
from collections import Counter,defaultdict
from pathlib import Path
from commons_audio import reading
from commons_n5 import ROOT, norm

def load(path):return json.loads(path.read_text())
def save(path,data):path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')

def select(folder):
    groups=load(folder/'groups.json')
    plan=load(folder/'plan.json')
    if (folder/'terms').exists():
        for name,keys in load(folder/'terms').items():
            if name.split('-')[2] in ('Higa4','Fukujinzuke'):
                for k in keys:
                    if k in groups and not groups[k]['human']:plan.setdefault(k,[]).append(name)
    index={r['key']:r for r in map(json.loads,(ROOT/'docs/N5_AUDIO.jsonl').read_text().splitlines())}
    results={p.stem:load(p) for p in (folder/'checked').glob('*.json')}
    if (folder/'retry/checked').exists():
        results.update({p.stem:load(p) for p in (folder/'retry/checked').glob('*.json')})
    if (folder/'extra/checked').exists():
        results.update({p.stem:load(p) for p in (folder/'extra/checked').glob('*.json')})
    choices=defaultdict(list)
    for k,names in plan.items():
        for file in names:
            word=file.split('-',3)[-1][:-4]
            if word in results:choices[groups[k]['reading']].append(word)
    rejected={};chosen={}
    for k,names in plan.items():
        r=index[k];g=groups[k];expected=g['reading']
        assert not g['human'] and not k.startswith(('mock-','line-','followup-','stories-','example-','n5-full-','n5-parts-'))
        # No guessing which homograph, counter or grammatical ending is intended.
        if expected in ('はし','はな','きる','いる','れい','はる','ひく','かい','けい','んで','たい','いえで','がつ','しか','よって','ふん','いき','ふり','うつる','ます','から','まで','とき','こと'):
            rejected[k]='context';continue
        targets={norm(re.sub('（[ぁ-ん]+$','',x)) for x in [r['text'],*r['aliases']]}
        targets.add(expected)
        candidates=list(dict.fromkeys([n.split('-',3)[-1][:-4] for n in names]+choices[expected]))
        rejected[k]='absent'
        for jp in candidates:
            # Keep written homophones separate even if their normalized kana coincide.
            if expected in ('あめ','とし','ふく','つき','きた') and not re.search('[一-龯]',jp):continue
            result=results.get(jp)
            if not result or jp not in targets:continue
            if 'error' in result:
                rejected[k]=result['error'];continue
            assert result['file'] in names or jp in choices[expected]
            assert result['file'].endswith('-'+jp+'.wav')
            def pronounce(s):
                return reading({'こんばんは':'こんばんわ','四がつ':'しがつ','では':'でわ','それでは':'それでわ'}.get(s,s))
            if not result['asr'] or pronounce(result['asr'])!=pronounce(expected):
                rejected[k]='ASR';continue
            if not re.search('[一-龯]',jp) and pronounce(jp)!=pronounce(expected):
                rejected[k]='reading';continue
            if re.search('[一-龯]',jp) and result['asr']==jp and pronounce(jp)!=pronounce(expected):
                rejected[k]='kanji';continue
            chosen[k]=(jp,result);del rejected[k];break
    print(len(chosen),'slots',len({r['sha256'] for _,r in chosen.values()}),'clips',Counter(rejected.values()))
    save(folder/'skip.json',rejected)
    return index,groups,chosen

def install(folder,index,groups,chosen):
    banks={};approved=load(ROOT/'src/n5-approved.json')
    prior=load(ROOT/'tools/compare/ratings.json')
    for k,(jp,rec) in chosen.items():
        r=index[k]
        path=ROOT/r['file'].split('#')[0]
        if path not in banks:banks[path]=load(path)
        bank=banks[path];old=bank[k]
        data=old if isinstance(old,str) else old['mp3']
        assert hashlib.sha256(base64.b64decode(data)).hexdigest()==r['sha256']
        assert r['sha256'] not in prior
        assert hashlib.sha256(base64.b64decode(rec['audio'])).hexdigest()==rec['sha256']
        slot='catalog:'+rec['sha256'][:16]
        entry=approved.setdefault(slot,dict(jp=jp,basis='catalog',keys=[],**{a:b for a,b in rec.items() if a not in ('audio','asr')}))
        assert jp==entry['jp'] and k not in entry['keys']
        entry['keys'].append(k)
        entry.setdefault('readings',[]).append(r['reading'])
        if isinstance(old,str):bank[k]=rec['audio']
        else:old['mp3']=rec['audio']
        r['sha256']=rec['sha256']
    for path,bank in banks.items():save(path,bank)
    save(ROOT/'src/n5-approved.json',approved)
    (ROOT/'docs/N5_AUDIO.jsonl').write_text(''.join(json.dumps(r,ensure_ascii=False,separators=(',',':'))+'\n' for r in index.values()))
    return approved

def report(groups,chosen):
    lines=['# Покрытие озвучки N5','',
           'В таблице учтены ключи воспроизведения. Один ключ может использоваться в нескольких разделах. Например, диктант повторяет ответ из диалога. В итоговой строке каждый ключ учтён один раз. В словаре 829 написаний используют 805 ключей. В азбуке пара знаков двух систем письма использует общий сигнал.',
           '', 'Совпадение означает полное название, вариант написания либо чтение в категории Commons до проверки. Ранее включённые ち, ふ и こんにちは и найденное отдельно おはようございます отсутствуют в этой категории. Живая речь включает все проверенные источники.',
           '', '| Раздел | Всего | Совпадения | Заменено | Живой голос | Доля | Синтез |','|---|---:|---:|---:|---:|---:|---:|']
    for c in sorted({c for v in groups.values() for c in v['cats']})+['Итого']:
        keys=[k for k,g in groups.items() if c=='Итого' or c in g['cats']]
        n=len(keys);matches=sum(bool(groups[k]['matches']) for k in keys)
        new=sum(k in chosen for k in keys);live=new+sum(groups[k]['human'] for k in keys)
        lines.append(f'| {c} | {n} | {matches} | {new} | {live} | {100*live/n:.1f}% | {n-live} |')
    return '\n'.join(lines)+'\n'

if __name__=='__main__':
    directory=Path(sys.argv[1])
    index,groups,chosen=select(directory)
    table=report(groups,chosen)
    (directory/'table.md').write_text(table)
    if '--apply' in sys.argv:
        assert (directory/'done').exists()
        install(directory,index,groups,chosen)
        (ROOT/'docs/N5_AUDIO_COVERAGE.md').write_text(table)
