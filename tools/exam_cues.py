"""Replace only the three standalone answer labels of the f6aec10 oral choice tracks."""
import base64,io,json,sys
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly
import soundfile as sf
from measure_n5 import measure

CUES=['いち','に','n5-local-6123d526869e5881be44']

def decode(item):
    return sf.read(io.BytesIO(base64.b64decode(item if isinstance(item,str) else item['mp3'])))

def activity(x):
    rms=np.sqrt(np.mean(x[:len(x)//240*240].reshape(-1,240)**2,axis=1))
    return np.flatnonzero(rms>rms.max()*.035)

def make(folder):
    folder.mkdir(exist_ok=True,parents=True)
    bank={k:v for name in ['audio-clips','n5-support-audio','n5-mock'] for k,v in json.load(open('src/'+name+'.json')).items()}
    approved={k:a for a in json.load(open('src/n5-approved.json')).values() for k in a['keys']}
    cues=[]
    for k,jp in zip(CUES,['いち','に','三']):
        assert approved[k]['jp']==jp and 'Fukujinzuke' in approved[k]['file']
        x,s=decode(bank[k])
        cues.append(resample_poly(x,24000,s))
    scripts=json.load(open('src/n5-mock-text.json'))
    for i in range(39,72):
        key='mock-'+str(i)
        assert [t[:2] for t in scripts[key][1:]]==['一。','二。','三。']
        x,s=decode(bank[key])
        assert s==24000
        a=activity(x)
        gaps=np.flatnonzero(np.diff(a)>85)
        assert len(gaps)==3
        parts=[]
        start=0
        for g,y in zip(gaps,cues):
            h=next(j for j in range(g+1,len(a)-1) if a[j+1]-a[j]>42)
            assert 22<=a[h]-a[g+1]<=36 and 53<=a[h+1]-a[h]<=80,(key,g,h)
            b=activity(y)
            left=a[g+1]-b[0]
            right=a[h]+1+len(y)//240-b[-1]
            assert left-a[g]>40 and a[h+1]-right>15
            parts.extend([x[start:left*240],y])
            start=right*240
        parts.append(x[start:])
        buf=io.BytesIO()
        sf.write(buf,np.concatenate(parts),s,format='MP3',compression_level=.29)
        data=buf.getvalue()
        measure(key,data)
        out,_=sf.read(io.BytesIO(data))
        pos=0
        for p in parts:
            clip=out[pos:pos+len(p)]
            assert np.corrcoef(clip,p)[0,1]>.99,key
            pos+=len(p)
        (folder/(key+'.mp3')).write_bytes(data)

if __name__=='__main__':make(Path(sys.argv[1]))
