# Le retour de la personne qui relit -> liste des corrections, sons propres, et voix humaine dans l'appli.
# FICHIER : un yalla-relecture-….txt, ou le dossier retours/ de la boîte aux lettres (dépôt privé yalla-retours) : tout y est réuni, le plus récent gagne.
#   python3 build/relecture.py FICHIER                      liste, extraction dans build/relecture/ (jamais dans git), contrôle de chaque son
#   python3 build/relecture.py FICHIER --poser f            met ses enregistrements à la place de la voix f (ou m), si elle l'a accepté
#   (--de APPAREIL si plusieurs personnes ont relu)
#   python3 build/relecture.py --retirer [f|m]              remet la voix artificielle partout où la sienne a été posée
# Les corrections de texte se font à la main dans build/contenu.js : c'est une relecture, pas un ordre aveugle.
import base64, json, os, re, subprocess, sys
import numpy as np, soundfile as sf

ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(ICI); DOS = os.path.join(ICI, 'relecture'); POSES = os.path.join(ICI, 'voix-posees.json')
QUOI = ['la voix', 'la transcription', "l'arabe", 'le français', 'ça ne se dit pas comme ça']
chemin = lambda *p: os.path.join(RACINE, *p)
nom = lambda s: re.sub(r'[^\w-]+', '_', s).strip('_')


def lire(f):
    t = open(f, encoding='utf-8').read(); d = json.loads(t[t.index('\n{"yallaRelecture"') + 1:])
    assert d['yallaRelecture'] == 1, 'format inconnu'; return d


def reunir(chemin_, de=None):
    """Un fichier ou un dossier d'envois successifs -> un seul retour. Un avis plus récent remplace l'ancien ; un son effacé disparaît."""
    if os.path.isfile(chemin_): return lire(chemin_)
    G = {}
    for d, _, fs in os.walk(chemin_):
        for f in fs:
            p = os.path.join(d, f)
            if f.endswith('.txt') and '\n{"yallaRelecture"' in open(p, encoding='utf-8').read(): G.setdefault(os.path.basename(d), []).append(lire(p))
    if not G: sys.exit('Aucun retour dans ' + chemin_)
    print('Appareils :', ', '.join(f"{k} ({len(v)} envois, dernier le {max(x['le'] for x in v)[:16].replace('T', ' à ')} UTC)" for k, v in G.items()))
    if de is None and len(G) > 1: sys.exit('Plusieurs personnes : préciser --de APPAREIL.')
    L = sorted(G[de or next(iter(G))], key=lambda x: x['le']); A, S = {}, {}
    for d in L:
        for a in d['avis']:
            if a['id'] not in A or a['t'] >= A[a['id']]['t']: A[a['id']] = a
        S.update(d['sons'])
    return {**L[-1], 'avis': list(A.values()), 'sons': {k: v for k, v in S.items() if A.get(k.rsplit('|', 1)[0], {}).get(k.rsplit('|', 1)[1])}}


def decoder(octets, sr):
    """Tout format d'enregistrement de téléphone (webm, mp4, ogg) -> mono float32."""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', str(sr), '-f', 'f32le', 'pipe:1'], input=octets, capture_output=True)
    if r.returncode or not r.stdout:      # le mp4 de l'iPhone a parfois besoin d'un vrai fichier
        p = os.path.join(DOS, '_tmp'); open(p, 'wb').write(octets); r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', 'pipe:1'], capture_output=True); os.remove(p)
    return np.frombuffer(r.stdout, np.float32).copy()


def propre(a, sr=24000):
    """Coupe les silences, enlève le grondement, met au même niveau que le cours. Rend (son, écart voix/bruit en dB)."""
    from scipy.signal import butter, sosfiltfilt
    a = sosfiltfilt(butter(4, 70, 'high', fs=sr, output='sos'), a).astype(np.float32); h = sr // 100; n = len(a) // h
    if n < 12: return None, 0
    e = np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1)); fond = np.percentile(e, 10) + 1e-7; haut = np.percentile(e, 95); k = np.flatnonzero(e > max(fond * 3, haut * .06))
    if not k.size: return None, 0
    a = a[max(0, k[0] * h - int(.04 * sr)):min(len(a), (k[-1] + 1) * h + int(.09 * sr))].copy(); act = a[np.abs(a) > .02 * np.abs(a).max()]
    a *= min(.13 / (np.sqrt((act ** 2).mean()) + 1e-9), .97 / (np.abs(a).max() + 1e-9)); m = int(.008 * sr); a[:m] *= np.linspace(0, 1, m); a[-m:] *= np.linspace(1, 0, m)
    return a.astype(np.float32), float(20 * np.log10(haut / fond))


def controler(sons):
    """Chaque son passe devant l'oreille de l'appli : dit-il bien la phrase écrite ? {transcription: {etat, e, lettres}}"""
    import onnxruntime as ort, kaldi_native_fbank as knf
    from scipy.signal import resample_poly
    I = json.load(open(chemin('web', 'oreille', 'oreille.json'))); b = b''.join(open(chemin('web', 'oreille', f'poids-{i + 1}.bin'), 'rb').read() for i in range(I['parts'])); S = ort.InferenceSession(b, providers=['CPUExecutionProvider'])
    def lp(a):
        p = knf.FbankOptions(); p.frame_opts.dither = 0; p.frame_opts.samp_freq = 16000; p.frame_opts.snip_edges = False; p.mel_opts.num_bins = 80; p.mel_opts.high_freq = -400
        z = np.zeros(4800, np.float32); f = knf.OnlineFbank(p); f.accept_waveform(16000, np.concatenate([z, a, z]).tolist()); f.input_finished(); x = np.stack([f.get_frame(i) for i in range(f.num_frames_ready)]).astype(np.float32)
        return S.run(None, {'x': x[None], 'x_lens': np.array([len(x)], np.int64)})[0][0].astype(np.float32)
    L = [(tr, lp(resample_poly(a, 2, 3).astype(np.float32))) for tr, a in sons.items()]; f = os.path.join(DOS, '_lp'); np.concatenate([x.ravel() for _, x in L]).tofile(f); json.dump([[t, len(x)] for t, x in L], open(f + '.json', 'w'))
    js = "const fs=require('fs'),J=require('%s'),P=require('%s'),O=J.creer(JSON.parse(fs.readFileSync('%s')).symboles),B=new Float32Array(new Uint8Array(fs.readFileSync('%s')).buffer),R={};let o=0;for(const[t,n]of JSON.parse(fs.readFileSync('%s.json'))){R[t]=J.verdict(O,O.entendre(B.subarray(o,o+n*O.N),n),J.attendu(P,t),[]);o+=n*O.N}console.log(JSON.stringify(R))" % (chemin('site/js/juge.js'), chemin('site/js/phon.js'), chemin('web/oreille/oreille.json'), f, f)
    r = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout); os.remove(f); os.remove(f + '.json'); return r


def mp3(a):
    import lameenc
    e = lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(24000); e.set_channels(1); e.set_quality(2); e.silence(); return bytes(e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush())


def remplacer(neufs):
    """neufs : {(transcription, 'm'|'f'): octets mp3}. Réécrit les paquets concernés ; rend les anciens octets."""
    idx = json.load(open(chemin('site/data/sons.json'))); anciens = {}
    for p in {idx[t][0] for t, _ in neufs}:
        b = open(chemin('site/sons', p + '.mp3'), 'rb').read(); out = bytearray()
        for t, r in idx.items():
            if r[0] != p: continue
            q = [p]
            for i, v in enumerate('mf'):
                o, n = r[1 + 2 * i], r[2 + 2 * i]; x = b[o:o + n] if n else b''
                if (t, v) in neufs: anciens[(t, v)] = x; x = neufs[(t, v)]
                q += [len(out), len(x)] if x else [0, 0]; out += x
            idx[t] = q
        open(chemin('site/sons', p + '.mp3'), 'wb').write(out)
    json.dump(idx, open(chemin('site/data/sons.json'), 'w'), ensure_ascii=False, separators=(',', ':')); return anciens


def retirer(voix):
    P = json.load(open(POSES)) if os.path.exists(POSES) else {}; k = [x for x in P if x[0] in voix]; remplacer({(x[2:], x[0]): base64.b64decode(P[x]) for x in k})
    json.dump({x: y for x, y in P.items() if x not in k}, open(POSES, 'w'), ensure_ascii=False, indent=0); print(len(k), 'sons rendus à la voix artificielle')


def main():
    if sys.argv[1] == '--retirer': return retirer(sys.argv[2] if len(sys.argv) > 2 else 'mf')
    d = reunir(sys.argv[1], sys.argv[sys.argv.index('--de') + 1] if '--de' in sys.argv else None); os.makedirs(DOS, exist_ok=True); ac = d['accord']; print('Reçu le', d['le'][:10], '| accord :', ', '.join(k for k in ('appli', 'voix', 'juge') if ac[k]) or 'seulement pour aider à corriger')
    faux = [a for a in d['avis'] if a['id'] != '_general' and a['id'][:2] != 'q:' and (a.get('ok') is False or a.get('vocal'))]; print('Avis :', sum('ok' in a for a in d['avis'])); print('\nÀ corriger :', len(faux))
    for a in faux: print(f"- [{a['id']}] {a.get('tr', '')} | {a.get('ar', '')} | {a.get('fr', '')} -> {', '.join(QUOI[i] for i in a.get('quoi', [])) or 'à revoir'}. {a.get('note', '')}{' [note vocale]' if a.get('vocal') else ''}")
    for a in d['avis']:
        if a['id'] == '_general' and (a.get('note') or a.get('vocal')): print('\nRemarque générale :', a.get('note', ''), '[note vocale]' if a.get('vocal') else '')
    A = {a['id']: a for a in d['avis']}; sons, bruit = {}, {}; rep = [a for a in d['avis'] if a.get('rep')]
    if rep:
        QS = {q['id']: q for q in json.load(open(chemin('site/sons/questions.json')))}; CL = json.load(open(chemin('build/voix-essai.json'))); pts = {}
        print('\nRéponses :', len(rep))
        for a in rep:
            q = QS.get(a['id'], {}); c = CL.get(a['id'], {}).get(a['rep']); pts[c or a['rep']] = pts.get(c or a['rep'], 0) + (1 if a['id'] in CL else 0)
            print(f"- [{a['id']}] {q.get('q', '')} {q.get('tr', '')} -> {a['rep']}{f' = {c}' if c else ''}{' : ' + a['note'] if a.get('note') else ''}{' [note vocale]' if a.get('vocal') else ''}")
        if any(pts.values()): print('Comparaison des voix :', {k: v for k, v in pts.items() if v})
    for k, s in d['sons'].items():
        i, genre = k.rsplit('|', 1); octets = base64.b64decode(s['b64']); tr = A.get(i, {}).get('tr', i)
        if genre == 'vocal': sf.write(os.path.join(DOS, 'note_' + nom(tr) + '.wav'), decoder(octets, 16000), 16000); continue
        a, db = propre(decoder(octets, 24000))
        if a is None: print('! rien entendu :', tr); continue
        sons[tr], bruit[tr] = a, db; sf.write(os.path.join(DOS, nom(tr) + '.wav'), a, 24000)
    print('\nEnregistrements :', len(sons), '| durée', round(sum(map(len, sons.values())) / 24000, 1), 's | dans', os.path.relpath(DOS, os.getcwd()))
    if not sons: return
    R = controler(sons); bons = {t for t in sons if R[t]['etat'] in ('bon', 'presque') and bruit[t] > 18}
    for t in sons:
        if t not in bons: print(f"! à réécouter : {t} (reconnu : {R[t]['etat']}, écart {R[t]['e']}, voix/bruit {bruit[t]:.0f} dB)")
    json.dump({'accord': ac, 'sons': {t: {'fichier': nom(t) + '.wav', 'reconnu': R[t], 'db': round(bruit[t], 1)} for t in sons}}, open(os.path.join(DOS, 'sons.json'), 'w'), ensure_ascii=False, indent=1)
    if '--poser' not in sys.argv: return
    v = sys.argv[sys.argv.index('--poser') + 1]; assert v in 'mf'
    if not ac['appli']: sys.exit("Refusé : elle n'a pas accepté que sa voix soit dans l'appli.")
    idx = json.load(open(chemin('site/data/sons.json'))); neufs = {(t, v): mp3(sons[t]) for t in bons if t in idx}; anciens = remplacer(neufs); P = json.load(open(POSES)) if os.path.exists(POSES) else {}
    for (t, w), x in anciens.items(): P.setdefault(w + '|' + t, base64.b64encode(x).decode())
    json.dump(P, open(POSES, 'w'), ensure_ascii=False, indent=0); print(len(neufs), 'sons posés, voix', v, '| laissés de côté :', len(sons) - len(neufs))


if __name__ == '__main__': main()
