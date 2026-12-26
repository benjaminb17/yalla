# clips.jsonl -> sons/<pack>.mp3 (clips MP3 mis bout à bout) + data/sons.json (position de chaque clip)
import json,os,numpy as np,soundfile as sf,lameenc,sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'build')
clips=[json.loads(l) for l in open('build/clips.jsonl')]
PRISES=json.load(open('build/prises.json')) if os.path.exists('build/prises.json') else {}
def work(c):
    os.environ['OMP_NUM_THREADS']='1'
    import choix
    out={}
    for g in c['g']:
        a=choix.dire(c['tr'],g,*PRISES.get(g+'|'+c['tr'],(choix.base(c['tr']),1,'ɪ','eː')))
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
