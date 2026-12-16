"""Screen a local Commons shortlist. Never synthesize or concatenate recordings."""
import json, io, base64, hashlib, re, sys, time
from pathlib import Path
import numpy as np
import soundfile as sf
from commons_n5 import ROOT, PREFIX, norm
from measure_n5 import measure

def reading(text):
    import pyopenjtalk
    text=norm(text)
    if re.search('[一-龯々]',text):text=pyopenjtalk.g2p(text,kana=True)
    kana=''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in text)
    kana=kana.replace('づ','ず').replace('ぢ','じ').replace('を','お')
    for vowel,group in [('あ','あかがさざただなはばぱまやゃらわ'),('い','いきぎしじちにひびぴみり'),('う','うくぐすずつぬふぶぷむゆゅる'),('え','えけげせぜてでねへべぺめれ'),('お','おこごそぞとどのほぼぽもよょろ')]:
        kana=re.sub('(['+group+'])'+({'お':'[おう]','え':'[えい]'}.get(vowel,vowel)),r'\1ー',kana)
    return kana

def verified(path,name,info,speaker):
    data=path.read_bytes()
    meta=info['extmetadata']
    license=meta['LicenseShortName']['value'].strip()
    url=meta['LicenseUrl']['value'].rstrip('/')
    artist=re.sub('<[^>]*>','',meta['Artist']['value'])
    assert 'Speaker: '+speaker in artist and 'Recorder: '+speaker in artist,'speaker'
    if url=='http://creativecommons.org/publicdomain/zero/1.0/deed.en':
        url='https://creativecommons.org/publicdomain/zero/1.0'
    assert (license,url) in [('CC BY 4.0','https://creativecommons.org/licenses/by/4.0'),('CC0','https://creativecommons.org/publicdomain/zero/1.0')],'license'
    assert info['descriptionurl'].startswith('https://commons.wikimedia.org/wiki/File:'),'URL'
    assert hashlib.sha1(data).hexdigest()==info['sha1'],'checksum'
    if data[36:40]==b'data':
        assert int.from_bytes(data[40:44],'little')==len(data)-44,'pcm'
        assert int.from_bytes(data[4:8],'little') in (len(data)-8,len(data)-12),'riff'
        data=data[:4]+(len(data)-8).to_bytes(4,'little')+data[8:]
    x,s=sf.read(io.BytesIO(data))
    assert x.ndim==1 and s in (44100,48000) and max(abs(x))<.9999,'input'
    n=s//100
    rms=np.sqrt(np.mean(x[:len(x)//n*n].reshape(-1,n)**2,axis=1))
    active=np.where(rms>rms.max()*.035)[0]
    assert len(active)>=15 and active[0]>=5 and len(rms)-active[-1]>=5,'edge'
    gain=min(.1/np.sqrt(np.mean(rms[active]**2)),.83/np.max(np.abs(x)))
    f=io.BytesIO()
    sf.write(f,x*gain,s,format='MP3',compression_level=.25)
    mp3=f.getvalue()
    y,hz=sf.read(io.BytesIO(mp3))
    assert hz==s and len(y)==len(x) and np.corrcoef(x,y)[0,1]>.98,'codec'
    measure(name,mp3)
    return y.astype('float32'),s,dict(file=name,speaker=speaker,license=license,licenseUrl=url+'/',
        url=info['descriptionurl'],sha1=info['sha1'],gain=round(float(20*np.log10(gain)),2),
        sha256=hashlib.sha256(mp3).hexdigest(),audio=base64.b64encode(mp3).decode())

def screen(folder,model,watch=False):
    import sherpa_onnx as sh
    path=lambda k:str(next(model.glob(k+'*.int8.onnx')))
    asr=sh.OfflineRecognizer.from_transducer(tokens=str(model/'tokens.txt'),encoder=path('encoder'),
        decoder=path('decoder'),joiner=path('joiner'),num_threads=1)
    meta=json.loads((folder/'metadata').read_text())
    target=folder/'checked';target.mkdir(exist_ok=True)
    while True:
        for p in (folder/'audio').glob('*.wav'):
            out=target/(p.stem+'.json')
            if out.exists():continue
            name=PREFIX[5:]+p.name
            try:
                y,hz,result=verified(p,name,meta[name],'Fukujinzuke')
                st=asr.create_stream()
                st.accept_waveform(hz,np.pad(y,(hz//5,hz//3)))
                asr.decode_stream(st)
                result['asr']=st.result.text
            except (AssertionError,ValueError,RuntimeError,IndexError) as e:
                result={'error':str(e)}
            out.write_text(json.dumps(result,ensure_ascii=False))
        if not watch or (folder/'done').exists():break
        time.sleep(3)
if __name__=='__main__':screen(Path(sys.argv[1]),Path(sys.argv[2]),'--watch' in sys.argv)
