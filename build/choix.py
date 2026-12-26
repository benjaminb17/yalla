# Pour chaque son du cours, cherche la prise que l'oreille stricte entend le mieux -> build/prises.json {"m|mot": [vitesse, amplitude, code du i, code du ê]}
#   python3 build/choix.py            (environ 5 minutes sur 4 cœurs)
# Raison d'être : en fin de mot, le modèle dit « a » au lieu de « i » (kîfik devenait kîfak) : corrigé partout. Voir build/mesures.md.
# Le « ê » des mots de ESSAI, signalés par la relecture, reçoit un autre code, à confirmer avec elle avant de l'étendre.
# Les mots déjà validés à l'oreille (build/valides.json) gardent leur prise, au « i » près.
# Ailleurs dans le mot, les mêmes codes abîment la phrase (bi7ké devient bî7ké) : on n'y touche pas.
import json,os,sys,time,numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'build'); os.environ['OMP_NUM_THREADS']='1'
VOY={'a','i','u','e','o','aː','iː','uː','ɑ','ɑː','eː','oː','ɪ','ɛ'}; CLIPS=[json.loads(l) for l in open('build/clips.jsonl')]; C={c['tr']:c for c in CLIPS}; VOIX={'m':'lv_male','f':'lv_female'}
ESSAI={'lêl','khêr','ghêr','7amêm','7ammêm','wên'}; VALIDES=set(json.load(open('build/valides.json')))
base=lambda t:(lambda n:.88 if n==1 else .93 if n<=3 else .97)(len(t.split()))
def coder(sym,st,ci='ɪ',ce='eː'):
    """ci, ce : codes de i et de ê dans la dernière syllabe, si elle est fermée (et, pour i, si le mot a une autre voyelle)"""
    S,T=[],[]; cons=lambda z:z not in VOY and z[0]!='<' and z not in '.,?!;:'
    for k,(s,x) in enumerate(zip(sym,st)):
        a=sym[k+1] if k+1<len(sym) else '.'; b=sym[k+2] if k+2<len(sym) else '.'; q=k+1
        while q<len(sym) and cons(sym[q]): q+=1
        fin=q>k+1 and (q>=len(sym) or sym[q] not in VOY); p=k-1
        while p>=0 and cons(sym[p]): p-=1
        if s=='i' and fin and p>=0 and sym[p] in VOY: s=ci
        elif s=='eː' and fin: s=ce
        elif s=='a' and sym[k-1]=='b' and a=='j' and not (b in VOY or cons(b)): s='aː'
        S.append(s); T.append(x)
    return S,T
def dire(t,v,sp,pr,ci,ce):
    import tts
    c=C[t]; S,T=tts.adoucir(c['sym'],c['stress']) if pr>1 else (c['sym'],c['stress']); a,_=tts.synth(*coder(S,T,ci,ce),VOIX[v],sp,pr); r=np.abs(a)>.02; return (a*min(.13/np.sqrt((a[r]**2).mean() if r.any() else .01),.97/np.abs(a).max())).astype(np.float32)
def ouvrir():
    global O,SY
    import onnxruntime as ort; I=json.load(open('web/oreille/oreille.json')); SY=I['symboles']; o=ort.SessionOptions(); o.intra_op_num_threads=1
    O=ort.InferenceSession(b''.join(open(f'web/oreille/poids-{i+1}.bin','rb').read() for i in range(I['parts'])),o,providers=['CPUExecutionProvider'])
def entendre(a):
    import kaldi_native_fbank as knf; from scipy.signal import resample_poly
    a=resample_poly(a,2,3).astype(np.float32); p=knf.FbankOptions(); p.frame_opts.dither=0; p.frame_opts.samp_freq=16000; p.frame_opts.snip_edges=False; p.mel_opts.num_bins=80; p.mel_opts.high_freq=-400
    z=np.zeros(4800,np.float32); f=knf.OnlineFbank(p); f.accept_waveform(16000,np.concatenate([z,a,z]).tolist()); f.input_finished(); x=np.stack([f.get_frame(i) for i in range(f.num_frames_ready)]).astype(np.float32)
    k=O.run(None,{'x':x[None],'x_lens':np.array([len(x)],np.int64)})[0][0].argmax(1); g=lambda i:SY[i] if isinstance(SY,list) else SY[str(i)]; return ''.join(g(i) for j,i in enumerate(k) if i and (not j or k[j-1]!=i)).replace('▁',' ').strip()
def chercher(a):
    from stricte import note
    t,v=a; c=C[t]; b=base(t); E=t in ESSAI; e0='e' if E else 'eː'; P=[(b,1,'ɪ',e0)]
    def n(p): x=entendre(dire(t,v,*p)); return note(c['sym'],x),x
    R=[(*n(P[0]),P[0])]
    if R[0][0]>.08 and t not in VALIDES:
        for p in [(b+.08,1,'ɪ',e0),(b-.08,1,'ɪ',e0),(b,1.2,'ɪ',e0)]+[(s,1,'ɪ','ɛ') for s in (b,b+.08) if E]:
            R.append((*n(p),p))
            if R[-1][0]<.03: break
    m=min(R,key=lambda r:r[0]); m=m if m[0]<R[0][0]-.1 else R[0]; return v+'|'+t,m[2],round(R[0][0],3),round(m[0],3),m[1]
if __name__=='__main__':
    t0=time.time(); J=[(c['tr'],v) for c in CLIPS for v in c['g']]
    with ProcessPoolExecutor(4,initializer=ouvrir) as ex: R=list(ex.map(chercher,J,chunksize=8))
    F=json.load(open('build/prises_fixes.json'))      # vitesse et amplitude déjà vérifiées avec une transcription libanaise : elles priment
    json.dump({k:[*F[k],'ɪ',p[3]] if k in F else list(p) for k,p,*_ in R},open('build/prises.json','w'),ensure_ascii=False,indent=0); json.dump(R,open('build/choix.json','w'),ensure_ascii=False)
    for v in 'mf': r=[x for x in R if x[0][0]==v]; print(v,len(r),'réglage par défaut',round(np.mean([x[2] for x in r]),3),'-> meilleure prise',round(np.mean([x[3] for x in r]),3),'| >0,25 :',sum(x[3]>.25 for x in r))
    print('fini en',round(time.time()-t0),'s')
