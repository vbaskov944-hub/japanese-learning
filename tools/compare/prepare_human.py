"""Rebuild listening samples from downloaded WAVs and Commons imageinfo metadata."""
from pathlib import Path
import base64, hashlib, io, json, sys, wave
import numpy as np

HERE=Path(__file__).parent
def prepare(source,meta):
    output={}
    for jp in [*'あいうえおかきくけこまみむめもてで','あお','こんにちは','ありがとう','学校','切手','書く','読む','下','部屋']:
        p=source/(jp+'.wav')
        if not p.exists() or not p.stat().st_size:continue
        name='LL-Q5287 (jpn)-Fukujinzuke-'+p.name
        info=meta[name]
        data=p.read_bytes()
        m=info['extmetadata']
        assert 'Speaker: Fukujinzuke<' in m['Artist']['value']
        assert m['LicenseShortName']['value'].strip()=='CC BY 4.0'
        assert m['LicenseUrl']['value'].rstrip('/')=='https://creativecommons.org/licenses/by/4.0'
        assert info['descriptionurl'].startswith('https://commons.wikimedia.org/wiki/File:')
        assert hashlib.sha1(data).hexdigest()==info['sha1']
        # Some Commons originals have a RIFF length four bytes shorter than the data chunk.
        assert data[36:40]==b'data' and int.from_bytes(data[40:44],'little')==len(data)-44
        assert int.from_bytes(data[4:8],'little') in (len(data)-8,len(data)-12)
        data=data[:4]+(len(data)-8).to_bytes(4,'little')+data[8:]
        with wave.open(io.BytesIO(data)) as w:
            assert (w.getnchannels(),w.getsampwidth(),w.getframerate())==(1,2,48000)
            raw=w.readframes(w.getnframes())
            assert len(raw)==w.getnframes()*2,(jp,len(raw),w.getnframes())
        x=np.frombuffer(raw,'<i2')/32768
        levels=np.sqrt(np.mean(x[:len(x)//480*480].reshape(-1,480)**2,axis=1))
        active=np.where(levels>levels.max()*.055)[0]
        assert len(active)>=12 and min(active[0],len(levels)-active[-1])>=4
        gain=min(.1/np.sqrt(np.mean(levels[active]**2)),.85/np.max(np.abs(x)))
        y=np.rint(x*gain*32768).astype('<i2')
        assert np.max(np.abs(y))<29000
        out=io.BytesIO()
        with wave.open(out,'wb') as w:
            w.setparams((1,2,48000,len(y),'NONE','not compressed'))
            w.writeframes(y.tobytes())
        output[{'学校':'がっこう','切手':'きって'}.get(jp,jp)]=dict(
            file=name,url=info['descriptionurl'],sha1=info['sha1'],gain=round(float(20*np.log10(gain)),2),
            audio=base64.b64encode(out.getvalue()).decode())
    return output

if __name__=='__main__':
    source=Path(sys.argv[1])
    output=prepare(source,json.loads((source/'met').read_text()))
    print(len(output),'verified WAVs')
    (HERE/'human.json').write_text(json.dumps(output,ensure_ascii=False,indent=1)+'\n')
