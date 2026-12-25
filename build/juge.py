# Fait relire chaque son par le modèle libanais et compare à l'arabe attendu.
import json,sys,re,glob
sys.path.insert(0,'build'); import asr
v=sys.argv[1]
clips=[json.loads(l) for l in open('build/clips.jsonl')]; clips=[c for c in clips if v in c['g'] and c['ar']]
def norm(s):
    s=re.sub('[\u064b-\u0652\u0670ـ]','',s); s=re.sub('[^\u0621-\u064a ]','',s)
    for a,b in ((r'[أإآا]','ا'),('ى','ي'),('ة','ه'),('ؤ','و'),('ئ','ي'),('ق','ء'),('أ','ا')): s=re.sub(a,b,s)
    return s.replace(' ','').replace('ه','')
def lev(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
# les phrases d'abord : le contexte aide le juge ; mots isolés ensuite
clips.sort(key=lambda c:-len(c['tr']))
f2c={f"build/wav/{c['i']:04d}_{v}.wav":c for c in clips}
r=asr.run(list(f2c),threads=2,log=open(f'build/juge_{v}.log','w'))
out=[]
for f,x in r.items():
    c=f2c[f]; a,b=norm(c['ar']),norm(x); out.append(dict(tr=c['tr'],ar=c['ar'],asr=x,cer=round(lev(a,b)/max(1,len(a)),2),pack=c['pack']))
json.dump(out,open(f'build/juge_{v}.json','w'),ensure_ascii=False,indent=0)
print(v,len(out),'exact',sum(o['cer']==0 for o in out),'<=.2',sum(o['cer']<=.2 for o in out),'CER moyen',sum(o['cer'] for o in out)/len(out))
