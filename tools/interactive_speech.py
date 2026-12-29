"""Generate only missing, phonetically specified Japanese lines with the project's local Kokoro pipeline."""
from pathlib import Path
import base64, json, re, hashlib, subprocess, sys
root=Path(__file__).resolve().parents[1]
src=root/'src'
def load(name,default=None):
 p=src/('n5-'+name+'.json')
 return json.loads(p.read_text()) if p.exists() else default
def katakana(k):
 k=k.replace('[は]','わ').replace('[へ]','え').replace('[を]','お').replace(' ','').replace('を','お').replace('ヲ','オ')
 return ''.join(chr(ord(c)+96) if 'ぁ'<=c<='ゖ' else c for c in k).rstrip('。')
def inputs():
 for tag in ['room','motion','extra','extension']:
  for x in load(tag+'-lines',[]):yield x,'jf_alpha'
 for a in load('life',[]):
  for step in a['steps']:
   yield step,'jm_kumo'
   for x in step.get('answers',[]):yield x,'jf_alpha'
def prepare():
 refs={}
 for rows in load('content')['grammar'].values():
  for group in rows:
   for ja,kana,ru,_,key,*rest in group['examples']:
    refs[ja.rstrip('。'),katakana(kana)]=key
 for ja,(kana,key) in load('support')['readings'].items():
  refs.setdefault((ja.rstrip('。'),katakana(kana)),key)
 for text,kana,key in [
    ('行く','いく','n5-local-8aea6232afacc9ed4ef2'),('ケーキ','けーき','transfer-5'),
    ('食べます','たべます','n5-word-たべます'),('飲みませんでした','のみませんでした','n5-word-のみませんでした'),
    ('あいうえお','あいうえお','n5-local-3a3473d6d97f112d62de')]:
  refs[text,katakana(kana)]=key
 for text,a in load('interactive-human').items():
  refs[text,katakana(a['kana'])]=a['key']
 items={};jobs={}
 for row,voice in inputs():
  ja,k,ru=[row[t] for t in ('ja','kana','ru')]
  sound=katakana(k)
  if ja in items:
   if katakana(items[ja][0])!=sound:print('check reading',ja,k,items[ja][0])
   continue
  ref=refs.get((ja.rstrip('。'),sound))
  if not ref:
   if not re.fullmatch('[ァ-ヶー、。？！]+',sound):raise ValueError((ja,k,sound))
   ref='nx-'+hashlib.sha256((voice+sound).encode()).hexdigest()[:20]
   jobs[ref]=dict(key=ref,texts=[sound+'。'],voice=voice)
  items[ja]=[k,ru,ref]
 return items,jobs
if __name__=='__main__':
 items,jobs=prepare()
 path=src/'n5-interactive-audio.json'
 audio=load('interactive-audio',{})
 cache=Path(sys.argv[2]);cache.mkdir(parents=True,exist_ok=True)
 todo=[v for k,v in jobs.items() if k not in audio]
 print(len(items),len(jobs),len(todo),flush=True)
 if todo:
  (cache/'jobs.json').write_text(json.dumps(todo))
  proc=subprocess.Popen([sys.executable,str(root/'tools/kokoro_batch.py'),sys.argv[1],str(cache),str(cache/'jobs.json')],stdout=subprocess.PIPE,text=True)
  for line in proc.stdout:
   job=json.loads(line);audio[job['key']]=base64.b64encode(Path(job['path']).read_bytes()).decode()
  assert proc.wait()==0
 keys=[*jobs,*(r['key'] for r in load('interactive-human').values())]
 missing=set(keys)-set(audio)
 path.write_text(json.dumps({k:audio[k] for k in keys if k in audio},indent=1)+'\n')
 (src/'n5-interactive-lines.json').write_text(json.dumps(items,ensure_ascii=False,indent=1)+'\n')
 if missing:sys.exit(str([ja for ja,a in items.items() if a[-1] in missing]))
