# Relit les sons : regroupe les clips en fenêtres de 28 s, puis réattribue chaque mot à son clip grâce aux temps.
import sys,glob,numpy as np,soundfile as sf,time
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
def run(files,threads=4,gap=1.0,win=28.0,log=None):
    m=WhisperModel('/tmp/claude-0/s/344353106961/scratchpad/asr/lb',device='cpu',compute_type='int8',cpu_threads=threads)
    clips=[]
    for f in files:
        a,sr=sf.read(f,dtype='float32'); clips.append((f,resample_poly(a,2,3).astype(np.float32)))
    res={}; i=0
    while i<len(clips):
        buf=[np.zeros(int(.4*16000),np.float32)]; t=.4; spans=[]
        while i<len(clips) and t+len(clips[i][1])/16000+gap<=win:
            f,a=clips[i]; spans.append((f,t,t+len(a)/16000)); buf+=[a,np.zeros(int(gap*16000),np.float32)]; t+=len(a)/16000+gap; i+=1
        s,_=m.transcribe(np.concatenate(buf),language='ar',task='transcribe',beam_size=1,word_timestamps=True,condition_on_previous_text=False,vad_filter=False)
        for f,_,_ in spans: res[f]=[]
        for seg in s:
            for w in seg.words:
                c=(w.start+w.end)/2; f=min(spans,key=lambda x:0 if x[1]-.3<=c<=x[2]+.3 else min(abs(c-x[1]),abs(c-x[2])))[0]; res[f].append(w.word.strip())
        if log: print(i,'/',len(clips),file=log,flush=True)
    return {f:' '.join(w) for f,w in res.items()}
if __name__=='__main__':
    t=time.time(); r=run(sorted(glob.glob(sys.argv[1])))
    for f,x in r.items(): print(f.split('/')[-1],x)
    print('#',round(time.time()-t),'s')
