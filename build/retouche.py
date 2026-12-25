# Pour chaque son dont les consonnes ont été mal reconnues : 5 prises différentes, on garde celle que le juge comprend.
import json,re,sys,os,numpy as np,soundfile as sf
sys.path.insert(0,'build')
import tts,asr
clips={c['tr']:c for c in map(json.loads,open('build/clips.jsonl'))}
def sq(s):
    s=re.sub('على|عل ','ع ',s).replace('صغير','زغير').replace('طعش','تعش').replace('يناة','ينا')
    s=re.sub('[^\u0621-\u064a]','',re.sub('[\u064b-\u0652\u0670ـ]','',s))
    for a,b in (('[أإآاىيوهةؤئء]',''),('ق',''),('ظ','ض')): s=re.sub(a,b,s)
    return re.sub(r'(.)\1+',r'\1',s)
bad=[]
V=sys.argv[1] if len(sys.argv)>1 else 'fm'
for v in V:
    for o in json.load(open(f'build/juge_{v}.json')):
        if o['tr'] in clips and (sq(o['ar'])!=sq(o['asr']) or 'alla' in o['tr'].split()): bad.append((o['tr'],v,o['asr']))
print('consonnes mal reconnues',len(bad),'sur',1199)
if len(sys.argv)<2: [print(b,clips[b[0]]['ar']) for b in bad]; sys.exit()
os.makedirs('build/essai',exist_ok=True); P=[(.8,1),(.88,1),(.97,1),(.9,1.2)]; f={}
for i,(tr,v,_) in enumerate(bad):
    c=clips[tr]
    for k,(sp,pr) in enumerate(P):
        S0,T0=tts.adoucir(c['sym'],c['stress']) if pr>1 else (c['sym'],c['stress'])
        a,_=tts.synth(S0,T0,{'m':'lv_male','f':'lv_female'}[v],sp,pr); act=a[np.abs(a)>.02]; a=a*min(.13/np.sqrt((act**2).mean()),.97/np.abs(a).max())
        n=f'build/essai/{v}{i:03d}_{k}.wav'; sf.write(n,a.astype(np.float32),24000); f[n]=(tr,v,k)
r=asr.run(list(f),threads=2); best={}
for n,x in r.items():
    tr,v,k=f[n]
    if sq(x)==sq(clips[tr]['ar']): best.setdefault((tr,v),[]).append(k)
prises={}
for (tr,v),ks in best.items(): k=1 if 1 in ks else 2 if 2 in ks else ks[0]; prises[f'{v}|{tr}']=P[k]
json.dump(prises,open(f'build/prises_{V}.json','w'),ensure_ascii=False,indent=0)
print('corrigés',len(prises),'restent',[(t,v,[r[n] for n in f if f[n][:2]==(t,v)]) for t,v,_ in bad if (t,v) not in best])
