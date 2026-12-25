# Essai de réentraînement de la voix du cours sur une voix simulée (résultats dans build/mesures.md). Point de départ pour une vraie voix.
#   python3 build/essai_voix.py DOSSIER NB_PHRASES SECONDES
# DOSSIER contient : tv.pt et code/ (huggingface.co/oddadmix/tiny-voca-neural-levantine-code-switching), src/ (github.com/n4ze3m/tiny-voca)
# Pour une vraie voix, il manque encore : l'alignement de chaque son sur l'enregistrement, puis l'export ONNX (code/tiny_voca_neural_export.py).
import os,sys,types,importlib
CLIPS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'clips.jsonl'); os.chdir(sys.argv.pop(1)); sys.path.insert(0,'code')
# le découpage du texte n'est pas utile ici : on part des sons déjà écrits
for n in ('dizione','dizione.g2p','dizione.sentence','dizione.align','dizione.symbols','dizione.engine','catt_tashkeel','espeakng_loader'):
    try: importlib.import_module(n)
    except Exception: sys.modules[n]=types.ModuleType(n)
import json,time,math,random,torch,numpy as np
import tiny_voca_neural as tvn; import importlib.util as iu
from tiny_voca.text import SYMBOL_TO_ID as ID
sp=iu.spec_from_file_location('pertes','src/src/tiny_voca/losses.py'); L=iu.module_from_spec(sp); sp.loader.exec_module(L)
torch.set_num_threads(2); random.seed(0); torch.manual_seed(0); K=1.14; NB=int(sys.argv[1]); DUR=float(sys.argv[2])
m=tvn.load('tv.pt',check_frontend=False); c=m.config; V=list(c.speakers).index('lv_female'); print('paramètres',sum(p.numel() for p in m.parameters()),'voix',c.speakers,'trame',c.hop)
C=[json.loads(l) for l in open(CLIPS)]; C=[x for x in C if all(s in ID for s in x['sym'])]; random.shuffle(C)
def ent(x): return torch.tensor([[ID[s] for s in x['sym']]]),torch.tensor([x['stress']]),torch.tensor([len(x['sym'])]),torch.tensor([V])
def cible(x):
    with torch.inference_mode():
        t,s,n,v=ent(x); w,_,i=m.synthesize(t,s,n,v,speed=1/K); d=i['durations']; w=torch.nn.functional.interpolate(w[:,None],scale_factor=1/K,mode='linear')[:,0]
        d2=(d.float()/K).round().long().clamp_min(0); d2=torch.where((d>0)&(d2<1),torch.ones_like(d2),d2); N=int(d2.sum())*c.hop; w=torch.nn.functional.pad(w,(0,max(0,N-w.shape[1])))[:,:N]
        r=(t,s,n,v,d2,w)
    return [q.clone() for q in r]
app=[cible(x) for x in C[:NB]]; test=[cible(x) for x in C[-40:]]; S=L.SpectralLoss(c.sample_rate); print('phrases',NB,'soit',round(sum(a[5].shape[1] for a in app)/24000),'s de voix')
def passe(b):
    t,s,n,v,d,w=b; h,k=m.encode(t,s,n,v); f,fm,fl=m.expand(h,d,k,v); ph,pr=m.predict_prosody(f,fm); a=m.decode(ph,m.hard_prosody(pr),fm); y=m.vocoder(a); st,me=S(y,w,torch.tensor([w.shape[1]])); return st,me
def mesure():
    m.eval()
    with torch.no_grad(): return round(float(np.mean([float(passe(b)[1]) for b in test])),3)
print('écart mel avant, 40 phrases jamais vues :',mesure()); O=torch.optim.AdamW(m.parameters(),2e-4,betas=(.8,.99)); t0=time.time(); k=0
while time.time()-t0<DUR:
    O.zero_grad(); 
    for _ in range(4): st,me=passe(random.choice(app)); ((st+5*me)/4).backward()
    torch.nn.utils.clip_grad_norm_(m.parameters(),1.); O.step(); k+=1
print('écart mel après',k,'pas en',round(time.time()-t0),'s :',mesure(),'| par pas',round((time.time()-t0)/k*1000),'ms')
