# clips.jsonl -> sons/<pack>.mp3 (clips MP3 mis bout à bout) + data/sons.json (position de chaque clip)
import json,os,numpy as np,soundfile as sf,lameenc,sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'build')
clips=[json.loads(l) for l in open('build/clips.jsonl')]
PRISES=json.load(open('build/prises.json')) if os.path.exists('build/prises.json') else {}
def work(c):
    os.environ['OMP_NUM_THREADS']='1'
    import tts
    out={}
    for g in c['g']:
        # un mot isolé est dit un peu plus lentement
        n=len(c['tr'].split()); sp=0.88 if n==1 else 0.93 if n<=3 else 0.97
        sp,pr=PRISES.get(g+'|'+c['tr'],(sp,1)); S0,T0=tts.adoucir(c['sym'],c['stress']) if pr>1 else (c['sym'],c['stress']); a,_=tts.synth(S0,T0,{'m':'lv_male','f':'lv_female'}[g],sp,pr)
        act=a[np.abs(a)>0.02]; rms=np.sqrt((act**2).mean()) if act.size else .1
        a=a*min(0.13/rms,0.97/np.abs(a).max()); a=a.astype(np.float32)
        sf.write(f"build/wav/{c['i']:04d}_{g}.wav",a,24000)
        e=lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(24000); e.set_channels(1); e.set_quality(2); e.silence()
        out[g]=(bytes(e.encode((a*32767).astype(np.int16).tobytes())+e.flush()),len(a)/24000)
    return c['i'],out
if __name__=='__main__':
    os.makedirs('build/wav',exist_ok=True); os.makedirs('site/sons',exist_ok=True)
    for f in os.listdir('build/wav'): os.remove('build/wav/'+f)
    with ProcessPoolExecutor(4) as ex: res=dict(ex.map(work,clips,chunksize=20))
    packs={}; idx={}
    for c in clips:
        b=packs.setdefault(c['pack'],bytearray()); r=[c['pack']]
        for g in 'mf':
            d=res[c['i']].get(g)
            if d: r+=[len(b),len(d[0])]; b+=d[0]
            else: r+=[0,0]
        idx[c['tr']]=r
    for p,b in packs.items(): open(f'site/sons/{p}.mp3','wb').write(b)
    json.dump(idx,open('site/data/sons.json','w'),ensure_ascii=False,separators=(',',':'))
    dur=[d[1] for o in res.values() for d in o.values()]
    print(len(dur),'clips',round(sum(dur)),'s', {p:round(len(b)/1e3) for p,b in packs.items()},'durée min/max',round(min(dur),2),round(max(dur),2))
