# oreille stricte : distance entre les sons écrits par l'oreille et les sons attendus (un son ajouté coûte aussi)
# Sert à comparer des prises d'une même voix, pas à juger un élève (pour ça : site/js/juge.js).
import re,unicodedata
CL=[('a','aæɑɐ'),('e','eɛ'),('i','iɪɨ'),('o','oɔ'),('u','uʊʉyɯ'),('ə','əʌɜ'),('j','j'),('w','wʋ'),('b','b'),('p','p'),('t','tʈ'),('d','dɖɗ'),('k','k'),('q','q'),('g','gɡɢ'),('f','f'),('v','vβ'),('s','s'),('z','z'),('ʃ','ʃʂɕ'),('ʒ','ʒʐʑ'),('x','xχ'),('ɣ','ɣʁʀɰ'),('h','hħɦʜ'),('ʔ','ʔʕ'),('r','rɾɹɽ'),('l','lɫɭʎ'),('m','mɱ'),('n','nŋɲɳ'),('θ','θ'),('ð','ð')]
M={c:k for k,s in CL for c in s}
def norm(s):
    s=unicodedata.normalize('NFD',s); o=[]
    for c in s:
        if c in M and M[c]!='ʔ': 
            if not (o and o[-1]==M[c]): o.append(M[c])
    return o
def att(sym):
    o=[]
    for s in sym:
        if s[0]=='<' or s in '.,?!;:': continue
        s={'aɪ':'aj','tʃ':'tʃ','dʒ':'dʒ'}.get(s,s.replace('ˤ','').replace('ː',''))
        for c in s:
            if c in M and M[c]!='ʔ' and not (o and o[-1]==M[c]): o.append(M[c])
    return o
VO=set('aeiouə'); PR={frozenset('ei'):.35,frozenset('əi'):.4,frozenset('əe'):.3,frozenset('əa'):.4,frozenset('əu'):.4,frozenset('əo'):.4,frozenset('ou'):.35,frozenset('ae'):.7,frozenset('ao'):.7,frozenset('td'):.4,frozenset('pb'):.3,frozenset('sz'):.4,frozenset('fv'):.4,frozenset('kg'):.4,frozenset('xh'):.5,frozenset('ɣr'):.6,frozenset('xɣ'):.6,frozenset('zð'):.4,frozenset('sθ'):.4,frozenset('ʃʒ'):.5,frozenset('mn'):.6,frozenset('iu'):.6}
def cout(a,b): return 0 if a==b else PR.get(frozenset((a,b)),1.1 if (a in VO)==(b in VO) else 1.5)
def dist(e,x):
    """e attendu, x entendu"""
    p=[j*.8 for j in range(len(x)+1)]
    for i,a in enumerate(e,1):
        q=[i*(.35 if a=='h' else .9)]
        q=[p[0]+(.35 if a=='h' else .9)]
        for j,b in enumerate(x,1): q.append(min(p[j]+(.35 if a=='h' else .9),q[j-1]+(.7 if b in 'jəw' else .8),p[j-1]+cout(a,b)))
        p=q
    return p[-1]
def note(sym,ipa): e=att(sym); return dist(e,norm(ipa))/max(3,len(e))
if __name__=='__main__':
    for s,i in ((['k','iː','f','i','k'],'kifak'),(['k','iː','f','i','k'],'kifik'),(['k','iː','f','i','k'],'kifek'),(['l','eː','l'],'lejil'),(['l','eː','l'],'lel'),(['s','a','b','b'],'sæbyp'),(['x','eː','r'],'xejr')): print(s,i,round(note(s,i),2))
