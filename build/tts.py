import json,sys,numpy as np,onnxruntime as ort,soundfile as sf,os
M='/tmp/claude-0/s/344353106961/scratchpad/tv/onnx/model'
meta=json.load(open(M+'.json')); ID={s:i for i,s in enumerate(meta['symbols'])}
o=ort.SessionOptions(); o.intra_op_num_threads=1
S=ort.InferenceSession(M+'.onnx',o,providers=['CPUExecutionProvider']); IN={i.name for i in S.get_inputs()}
def synth(sym,stress,voice,speed=1.0,prange=1.0):
    f=lambda v:np.array([v],np.float32)
    feed=dict(tokens=np.array([[ID[s] for s in sym]],np.int64),stress=np.array([stress],np.int64),voice=np.array([meta['voices'].index(voice)],np.int64),speed=f(speed),pitch_shift=f(0),pitch_range=f(prange))
    a,d=S.run(None,{k:v for k,v in feed.items() if k in IN}); a=a[0]*meta['voice_gain'][voice]
    # coupe le silence de fin et de début
    e=np.abs(a)>0.01; k=np.flatnonzero(e)
    if k.size: a=a[max(0,k[0]-1200):min(a.size,k[-1]+3600)]
    n=min(480,a.size); a=a.copy(); a[-n:]*=np.linspace(1,0,n); a[:120]*=np.linspace(0,1,120)
    return np.clip(a,-.99,.99).astype(np.float32),d[0]
def adoucir(sym,stress):
    # groupe « bt- » en début de mot : une voyelle très brève rend le b audible
    a,b=[],[]
    for i,(x,y) in enumerate(zip(sym,stress)):
        a.append(x); b.append(y)
        if x=='b' and sym[i-1] in ('<bos>','<sp>') and sym[i+1] in ('t','j','s'): a.append('ə'); b.append(0)
    return a,b
if __name__=='__main__':
    os.makedirs('build/pilot',exist_ok=True)
    for i,l in enumerate(open(sys.argv[1])):
        r=json.loads(l)
        for v in meta['voices']:
            a,_=synth(r['sym'],r['stress'],v); sf.write(f'build/pilot/{i:02d}_{v[3]}.wav',a,24000)
    print('ok',i+1, 'inputs',IN)
