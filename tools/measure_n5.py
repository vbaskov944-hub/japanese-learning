"""Signal checks over all published slots. Requires numpy, soundfile with MP3 support."""
import io
import numpy as np
import soundfile as sf
from audio_registry import assets,check

def measure(key,data):
    x,hz=sf.read(io.BytesIO(data),dtype='float32')
    assert hz in ((48000,) if data.startswith(b'RIFF') else (24000,44100,48000)) and x.ndim==1 and np.isfinite(x).all(),key
    n=hz//100
    energy=np.sqrt(np.mean(x[:len(x)//n*n].reshape(-1,n)**2,axis=1))
    active=np.where(energy>energy.max()*.035)[0]
    level=20*np.log10(np.sqrt(np.mean(energy[energy>energy.max()*.05]**2)))
    start,end=active[0],len(energy)-active[-1]
    span=active[-1]-start+1
    gaps=np.diff(active)
    assert max(abs(x))<.999 and -25<=level<=-16,(key,level)
    assert 5<=start<=48 and 5<=end<=91 and span>=18,(key,start,end,span)
    assert gaps.max()<=(200 if key.startswith(('mock-','n5-parts-')) else 100),(key,gaps.max())
    if key.startswith('mock-') and int(key[5:])>=39:
        assert sum(gaps>42)>=6 and sum(gaps>85)>=3,key
    return [len(x)/hz,level,max(abs(x)),span/100,gaps.max()/100]

if __name__=='__main__':
    check()
    result=np.array([measure(key,data) for key,_,_,data in assets()])
    print('seconds / active dBFS / peak / active span / longest internal pause')
    print('min',result.min(0).round(3),'max',result.max(0).round(3))
