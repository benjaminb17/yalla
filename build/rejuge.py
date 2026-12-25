# Relit seulement les sons nouveaux ou modifiés depuis build/avant.jsonl, dans les deux voix
import json,sys; sys.path.insert(0,'build'); import asr
sys.argv=['x','f']; exec(open('build/retouche.py').read().split('bad=[]')[0])
av={c['tr']:c['sym'] for c in map(json.loads,open('build/avant.jsonl'))}; P=json.load(open('build/prises.json'))
f={}
for c in clips.values():
    for v in c['g']:
        if c['ar'] and (av.get(c['tr'])!=c['sym'] or v+'|'+c['tr'] in P or 'alla' in c['tr'].split()): f[f"build/wav/{c['i']:04d}_{v}.wav"]=(c,v)
r=asr.run(sorted(f,key=lambda n:n[-5]+n),threads=4); ko=[(f[n][0]['tr'],f[n][1],x) for n,x in r.items() if sq(x)!=sq(f[n][0]['ar'])]
print(len(f),'relus,',len(ko),'consonnes différentes'); [print(*k,sep=' | ') for k in ko]
