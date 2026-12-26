# Les questions posées dans la relecture -> site/sons/questions.json ; la clé de la comparaison à l'aveugle -> build/voix-essai.json
#   python3 build/questions.py        (après build/sons.py ; les identifiants déjà répondus ne sont plus posés)
import base64,io,json,os,random,sys,numpy as np
sys.path.insert(0,'build'); import choix
def q(i,t,ch,autre=True,**k): return dict(id='q:'+i,q=t,ch=ch,**({'autre':1} if autre else {}),**k)
def mot(t,v=None): c=choix.C[t]; return dict(tr=t,ar=c['ar'],fr=FR.get(t,''),**({'v':v} if v else {}))
def en_homme(a,h=.55,f=.85):
    """La voix de femme, plus nette, rendue grave : hauteur x h, résonances x f."""
    import pyworld as pw
    x=np.asarray(a,np.float64); f0,t=pw.harvest(x,24000,f0_floor=65,f0_ceil=400); f0=pw.stonemask(x,f0,t,24000); S=pw.cheaptrick(x,f0,t,24000,f0_floor=65); A=pw.d4c(x,f0,t,24000,fft_size=2*(S.shape[1]-1)); n=S.shape[1]; q_=np.minimum(np.arange(n)/f,n-1)
    g=lambda M:np.stack([np.interp(q_,np.arange(n),r) for r in M]).copy(order='C'); y=pw.synthesize(f0*h,np.exp(g(np.log(S))),g(A),24000); r=np.abs(y)>.02; return (y*min(.13/np.sqrt((y[r]**2).mean()),.97/np.abs(y).max())).astype(np.float32)
def mp3(a):
    import lameenc; e=lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(24000); e.set_channels(1); e.set_quality(2); e.silence(); return base64.b64encode(bytes(e.encode((a*32767).astype(np.int16).tobytes()))+bytes(e.flush())).decode()
FR={x['tr']:x['fr'] for x in json.load(open('site/data/mots.json'))}
for x in json.load(open('site/data/cours.json')):
    for y in x.get('ex') if isinstance(x.get('ex'),list) else [x['ex']] if x.get('ex') else []: FR.setdefault(y['tr'],y['fr'])
    for p in x.get('p') or []:
        for y in p: FR.setdefault(y['tr'],y['fr'])
    for y in (x.get('dial') or {}).get('l',[]): FR.setdefault(y['tr'],y['fr'])
Q=[ # ce que les retours du 25 décembre 2026 laissent ouvert
 q('ay','« Où », « nuit », « bien » (وين، ليل، خير) : comment les écrire pour qu\'un Français les lise bien ?',['wên, lêl, khêr','weyn, leyl, kheyr','wayn, layl, khayr']),
 q('roi','Comment dis-tu « roi » (ملك) ?',['malik','malak','melek']),
 q('proprietaire','Comment dis-tu « propriétaire » (مالك) ?',['mâlik','mêlik']),
 q('sucre','Comment dis-tu « sucre » (سكّر) ?',['sikkar','sukkar','sekkar']),
 q('enchante','Quelqu\'un te dit son prénom. Tu réponds quoi ?',['tcharrafna','tcharrafet','ahla w sahla']),
 q('france','Comment dis-tu « je viens de France » ?',['ana min faransa','ana min fransa']),
 q('transcription','marra, sabb, kassar, jabal : ces mots sont-ils bien écrits en lettres latines ?',['Oui, seule la voix clochait','Non, mal écrits'])]
for t in ['chou ismik ?','kîfik ?','lêl','khêr','ghêr','7ammêm','sabb','yalla bye','wên sêkin ?','2âl']: Q.append(q('refait:'+t,'Cette voix a été refaite. Elle est juste ?',['Oui','Mieux, mais pas encore','Non'],**mot(t,'f')))
random.seed(7); CLE={}
if __name__=='__main__':
    P=json.load(open('build/prises.json')); choix.ouvrir(); from stricte import note; N={'homme du modèle':[],'femme rendue grave':[]}
    for t in ['kîfak ?','mnî7','choukran','ghâlé','khêr','ṣabâ7 l-khêr','wên sêkin ?','7ammêm']:
        a=choix.dire(t,'m',*P['m|'+t]) if 'm|'+t in P else choix.dire(t,'m',choix.base(t),1,'ɪ','eː'); b=en_homme(choix.dire(t,'f',*P.get('f|'+t,(choix.base(t),1,'ɪ','eː')))); L=[('homme du modèle',a),('femme rendue grave',b)]; random.shuffle(L); i='homme:'+t
        for n,x in L: N[n].append(note(choix.C[t]['sym'],choix.entendre(x)))
        Q.append(q(i,'Quelle voix d\'homme est la meilleure ?',['Voix 1','Voix 2','Aucune des deux'],essai=[mp3(x) for _,x in L],**mot(t))); CLE['q:'+i]={f'Voix {k+1}':n for k,(n,_) in enumerate(L)}
    json.dump(Q,open('site/sons/questions.json','w'),ensure_ascii=False,separators=(',',':')); json.dump(CLE,open('build/voix-essai.json','w'),ensure_ascii=False,indent=1)
    print(len(Q),'questions',round(os.path.getsize('site/sons/questions.json')/1e3),'ko | note stricte',{k:round(float(np.mean(v)),3) for k,v in N.items()},'| sans sens :',[x['tr'] for x in Q if 'tr' in x and not x['fr']])
