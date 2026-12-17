"""Generate review-only Mei samples for existing N5 utterances."""
import base64
import hashlib
import io
import json
from pathlib import Path
import sys
import numpy as np
from scipy.signal import resample_poly
import soundfile as sf
import pyopenjtalk
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from n5_lab import lab
from measure_n5 import measure

def main():
    directory=Path(__file__).resolve().parent
    practice=lab()
    samples=[]
    selected=[('context',i) for i in [0,1,2,5,12,24,52,84,108,129,161,190,224,274,303,354]]
    selected += [('bridge',i) for i in [0,1,2,10]]+ [('followup',i) for i in [0,1,4,8]]
    for dataset,i in selected:
        text,reading,translation,*_=practice[dataset][i]
        speech,hz=pyopenjtalk.tts(text)
        signal=resample_poly(speech / 32768,24000,hz)
        frames=signal[:len(signal)//240*240].reshape(-1,240)
        level=np.sqrt(np.mean(frames**2,axis=1))
        active=level>level.max()*.05
        gain=min(.1/np.sqrt(np.mean(level[active]**2)),.8/max(abs(signal)))
        stream=io.BytesIO()
        sf.write(stream,np.pad(signal*gain,(3600,4800)),24000,format='MP3')
        data=stream.getvalue()
        key=f'{dataset}-{i}'
        try:measure(key,data)
        except AssertionError:continue
        samples.append(dict(key=key,text=text,reading=reading,translation=translation,
                            voice='Mei',audio=base64.b64encode(data).decode(),
                            sha256=hashlib.sha256(data).hexdigest()))
    assert 20<=len(samples)<=30
    (directory/'sentence-trial.json').write_text(json.dumps(samples,ensure_ascii=False,indent=2)+'\n')
    print(len(samples))
if __name__=='__main__':main()
