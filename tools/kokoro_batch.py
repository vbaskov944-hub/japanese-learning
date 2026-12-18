"""Render cached Japanese Kokoro candidates only. No writes to the course."""
from pathlib import Path
import hashlib, io, json, re, sys
import numpy as np
import onnxruntime as ort
import soundfile as sf
from misaki.ja import JAG2P
from measure_n5 import measure

def sha(data):
    return hashlib.sha256(data).hexdigest()

def batch(model, folder, jobs):
    folder.mkdir(exist_ok=True,parents=True)
    ort.disable_telemetry_events()
    cfg=ort.SessionOptions()
    cfg.intra_op_num_threads=2
    cfg.inter_op_num_threads=1
    net=ort.InferenceSession(str(model/'model.onnx'),cfg,providers=['CPUExecutionProvider'])
    files={f:sha((model/f).read_bytes()) for f in ('model.onnx','voice.bin','tokenizer.json','kumo.bin')}
    vocab=json.loads((model/'tokenizer.json').read_text())['model']['vocab']
    voices={n:np.fromfile(model/f,dtype='<f4').reshape(-1,256) for n,f in [('jf_alpha','voice.bin'),('jm_kumo','kumo.bin')]}
    frontend=JAG2P()
    for job in jobs:
        key=job['key']
        texts=job['texts']
        assert all(re.fullmatch('[ァ-ヶー、。？！ ]+',s) for s in texts),job
        context=job.get('context','')
        assert context in ('','。モウイチド。')
        lead=job.get('lead','')
        assert lead in ('','ɲihoŋɡoo jomʲimasɨ. ') and not (lead and context)
        phones=[lead+frontend(t+context)[0].strip() for t in texts]
        recipe=dict(files=files,phones=phones,voice=job.get('voice','jf_alpha'),speed=job.get('speed',1),gap=job.get('gap',.65),version=6 if lead else 1)
        path=folder/(sha(json.dumps(recipe,sort_keys=True).encode())+'.mp3')
        if not path.exists():
            parts=[]
            voice=voices[recipe['voice']]
            for ph in phones:
                ids=[vocab[c] for c in ph]
                assert 0<len(ids)<len(voice)
                w=net.run(None,dict(input_ids=np.array([[0,*ids,0]],dtype='int64'),style=voice[len(ids):len(ids)+1],speed=np.array([recipe['speed']],dtype='float32')))[0].flatten()
                assert np.isfinite(w).all() and abs(w).max()>.01
                if lead:
                    # Remove the spoken introduction at the longest silence.
                    rms=np.sqrt(np.mean(w[:len(w)//240*240].reshape(-1,240)**2,axis=1))
                    a=np.flatnonzero(rms>rms.max()*.05)
                    g=np.argmax(np.diff(a))
                    if a[g+1]-a[g]<=15:
                        parts=[]
                        break
                    w=w[(a[g]+a[g+1])*120:]
                if context:
                    # Keep the whole first utterance only across a clear silent boundary.
                    rms=np.sqrt(np.mean(w[:len(w)//240*240].reshape(-1,240)**2,axis=1))
                    a=np.flatnonzero(rms>rms.max()*.018)
                    gaps=np.flatnonzero(np.diff(a)>31)
                    if len(gaps)!=1:
                        parts=[]
                        break
                    g=gaps[0]
                    w=w[:(a[g]+a[g+1])*120]
                active=np.flatnonzero(abs(w)>abs(w).max()*.001)
                w=w[max(0,active[0]-720):active[-1]+721]
                if parts:parts.append(np.zeros(round(recipe['gap']*24000)))
                parts.append(w)
            if not parts:continue
            w=np.concatenate(parts)
            rms=np.sqrt(np.mean(w[w*w>abs(w).max()**2*.001]**2))
            y=np.pad(w*min(.11/rms,.82/abs(w).max()),(2400,3600))
            out=io.BytesIO()
            sf.write(out,y,24000,format='MP3',compression_level=.55)
            path.write_bytes(out.getvalue())
        data=path.read_bytes()
        try:measure(key,data)
        except AssertionError as e:
            print(key,e,file=sys.stderr)
            continue
        print(json.dumps(dict(**job,recipe=recipe,path=str(path),sha256=sha(data)),ensure_ascii=False),flush=True)

if __name__=='__main__':
    batch(Path(sys.argv[1]),Path(sys.argv[2]),json.load(open(sys.argv[3])))
