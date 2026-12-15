"""Small editorial bank shared by the listening lab, references and spaced reviews."""
from pathlib import Path
import json,re
SRC=Path(__file__).resolve().parents[1]/'src'
def rows(name):
    for line in (SRC/f'n5-{name}.txt').read_text().splitlines():
        if line.strip():
            yield line.split('|')

def lab():
    scenes=[]
    for row in rows('lab'):
        if row[0].startswith('# '):
            name,n,q,answers,options,rule=row
            scenes.append(dict(title=name[2:],unit=int(n),question=q,answers=answers.split('/'),options=options.split(','),rule=rule,lines=[]))
        else:
            scenes[-1]['lines'].append(row)
    assert all(len(s['lines'])==4 and set(s['answers'])<=set(s['options']) for s in scenes)
    result=dict(scenes=scenes,transfer=list(rows('transfer')))
    assert len(result['transfer'])==24
    for name in ('bridge','stories','context','followup'):
        if (SRC/f'n5-{name}.txt').exists():
            result[name]=list(rows(name))
    return result

def clips(data):
    for i,scene in enumerate(data['scenes']):
        for j,row in enumerate(scene['lines']):
            yield f'line-{i}-{j}',row[1]
    for name in ('transfer','bridge','stories','context','followup'):
        for i,row in enumerate(data.get(name,[])):
            yield f'{name}-{i}',row[1]
def script():
    return {key:re.sub(r'\s+','',text.replace('こんにちは','こんにちワ').replace('こんばんは','こんばんワ').replace('[は]','ワ').replace('[へ]','エ').replace('[を]','オ')) for key,text in clips(lab())}

if __name__=='__main__':
    (SRC/'n5-lab-text.json').write_text(json.dumps(script(),ensure_ascii=False,indent=2)+'\n')
