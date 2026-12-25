import json,sys,re,numpy as np,soundfile as sf
sys.path.insert(0,'build'); import tts,asr
C={c['tr']:c for c in map(json.loads,open('build/clips.jsonl'))}
B=['bta3mol','bta3mlé','bta3mlo','bta3rif','bta3rfé','bta3rfo','btêkol','btêklé','btêklo','bta3ṭé','bta3ṭo','btijé','btijo','btichtighil','btifham','bti7ké']
def var(c,k):
    S,T=c['sym'][:],c['stress'][:]
    if k: S[2:2]=[{1:'ə',2:'i',3:'e'}[k]]; T[2:2]=[0]
    return S,T
f={}
def put(n,S,T,v,sp=.92):
    a,_=tts.synth(S,T,v,sp); act=a[np.abs(a)>.02]; a=a*min(.13/np.sqrt((act**2).mean()),.97/np.abs(a).max()); p=f'build/essai/z{len(f):03d}.wav'; sf.write(p,a.astype(np.float32),24000); f[p]=n
for k in range(4):
    for v in ('lv_female','lv_male'):
        for w in B: put((k,v[3],w),*var(C[w],k),v)
N=['ṣêf','ḍall','ṣabb','3alam','ṭna3ch','sêf','dall','sabb','2alam','khamsṭa3ch','malik','mêlik','mara','marra','kasar','kassar','7awa','hawa']
for v in ('lv_female','lv_male'):
    for w in N: put(('N',v[3],w),C[w]['sym'],C[w]['stress'],v,.88)
r=asr.run(list(f),threads=4); out={}
for p,x in r.items(): out.setdefault((f[p][0],f[p][1]),[]).append(f[p][2]+'='+x.strip(' .،؟!'))
for k,x in out.items(): print(k,sum(re.sub('[^\u0621-\u064a]','',y.split('=')[1])[:1]=='ب' for y in x),' '.join(x))
# F2 au milieu de la voyelle : une emphatique doit l'abaisser nettement
def f2(p):
    a,sr=sf.read(p); import scipy.signal as s; a=s.resample_poly(a,10,24); e=np.convolve(a**2,np.ones(200)/200,'same'); m=int(np.argmax(e)); w=a[max(0,m-200):m+200]*np.hamming(len(a[max(0,m-200):m+200])); w=np.append(w[0],w[1:]-.95*w[:-1])
    R=np.correlate(w,w,'full')[len(w)-1:]; from scipy.linalg import solve_toeplitz; A=solve_toeplitz(R[:12],R[1:13]); z=np.roots(np.r_[1,-A]); z=z[z.imag>0]; fr=sorted(g for g,b in zip(np.angle(z)*10000/2/np.pi,-np.log(abs(z))*10000/np.pi) if g>200 and b<500); return [int(q) for q in fr[:3]]
for p,n in f.items():
    if n[0]=='N' and n[2] in ('ṣêf','sêf','ḍall','dall','ṣabb','sabb'): print(n[1:],f2(p))
