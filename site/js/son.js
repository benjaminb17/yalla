// Tout ce qui s'entend : sons enregistrés (paquets MP3), voix en direct, micro.
const Son = (() => {
  const el = new Audio(); el.preload = 'auto'; el.preservesPitch = true;
  let idx = {}, url = '', tour = 0, fin = null, pret = false;
  const paquets = {}, wav = pcm => {
    const b = new DataView(new ArrayBuffer(44 + pcm.length * 2)), t = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    t(0, 'RIFF'); b.setUint32(4, 36 + pcm.length * 2, true); t(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 24000, true); b.setUint32(28, 48000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); t(36, 'data'); b.setUint32(40, pcm.length * 2, true);
    pcm.forEach((x, i) => b.setInt16(44 + i * 2, x * 32767, true)); return new Blob([b.buffer], { type: 'audio/wav' });
  };
  // le premier toucher débloque la lecture sur téléphone
  // (sur un écran tactile, c'est le doigt qui se lève qui compte comme un geste, pas le doigt qui se pose)
  const debloquer = () => { if (pret) return; pret = true; if (el.src) return; el.src = URL.createObjectURL(wav(new Float32Array(240))); el.play().catch(e => { if (e.name === 'NotAllowedError') { pret = false; el.removeAttribute('src'); } }); };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(t => addEventListener(t, debloquer, true));
  const arret = () => { if (fin) { const f = fin; fin = null; f(); } };
  el.onended = arret; el.onerror = arret;

  const paquet = p => paquets[p] = paquets[p] || fetch('sons/' + p + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete paquets[p]; throw e; });
  // sans choix de l'élève : la voix de femme, plus nette et plus juste que celle d'homme (retour de la relecture, build/mesures.md)
  const tirer = l => { const o = Mem.S.opt.voix; return o === 'deux' ? l[Math.random() * l.length | 0] : l.includes(o) ? o : l.includes('f') ? 'f' : l[0]; };
  const voixDe = (r, v) => { const dispo = [r[2] && 'm', r[4] && 'f'].filter(Boolean); if (dispo.includes(v)) return v; return tirer(dispo); };
  async function blob(tr, v) {
    const r = idx[tr]; if (!r) return wav(await Direct.dire(tr, v || (Mem.S.opt.voix === 'm' ? 'm' : 'f')));
    const x = voixDe(r, v), [o, n] = x === 'm' ? [r[1], r[2]] : [r[3], r[4]];
    return new Blob([(await paquet(r[0])).slice(o, o + n)], { type: 'audio/mpeg' });
  }
  function jouerBlob(b, lent) {
    arret(); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b);
    el.src = url; el.playbackRate = lent ? .68 : 1; el.preservesPitch = true;
    return new Promise(ok => { fin = ok; el.play().catch(() => arret()); });
  }
  return {
    async charger() { idx = await (await fetch('data/sons.json')).json(); },
    a: tr => !!idx[tr], blob, tirer, voix: tr => idx[tr] ? ['m', 'f'].filter((_, i) => idx[tr][2 + 2 * i]) : ['m', 'f'], jouerBlob, wav,
    preparer: p => paquet(p).catch(() => { }),
    async jouer(tr, { v, lent } = {}) { const t = ++tour; const b = await blob(tr, v); if (t === tour) await jouerBlob(b, lent); return t === tour; },
    stop() { tour++; el.pause(); arret(); }
  };
})();

// La voix en direct pèse environ 25 à 30 Mo : elle n'est chargée qu'à la première demande.
const Direct = (() => {
  let W = null, n = 0, local = null, etat = 'repos', recu = 0; const attente = new Map(), suivi = [];
  const TOTAL = 18638908, dit = () => suivi.forEach(f => f());
  const script = s => new Promise((ok, non) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = non; document.head.append(e); });
  const progres = x => { recu = x; etat = 'charge'; dit(); };
  function ouvrier() {
    if (W) return W; W = new Worker('voix/ouvrier.js');
    W.onmessage = ({ data }) => { if (data.recu) return progres(data.recu); const a = attente.get(data.id); if (!a) return; attente.delete(data.id); data.erreur ? a.non(new Error(data.erreur)) : a.ok(data.pcm); };
    W.onerror = () => { for (const a of attente.values()) a.non(new Error('ouvrier')); attente.clear(); };
    return W;
  }
  const base = new URL('voix/', document.baseURI).href;
  async function direLocal(tr, v, vit) { if (!local) local = (async () => { await script('voix/ort.wasm.min.js'); await script('voix/moteur.js'); return creerMoteur(base, progres); })(); return (await local)(tr, v, vit); }
  return {
    get etat() { return etat; }, get part() { return Math.min(1, recu / TOTAL); }, suivre: f => suivi.push(f),
    async dire(tr, v = 'f', vit = .95) {
      if (etat === 'repos' || etat === 'panne') { etat = 'charge'; recu = 0; dit(); }
      try {
        let pcm;
        if (local) pcm = await direLocal(tr, v, vit);
        else try { pcm = await new Promise((ok, non) => { const id = ++n; attente.set(id, { ok, non }); ouvrier().postMessage({ id, base, tr, v, vit }); }); }
        catch (e) { pcm = await direLocal(tr, v, vit); }
        if (etat !== 'prete') { etat = 'prete'; dit(); } return pcm;
      } catch (e) { etat = 'panne'; local = null; dit(); throw e; }
    }
  };
})();

// Micro : enregistre une phrase et s'arrête tout seul quand la personne se tait. Rien n'est envoyé.
const Micro = (() => {
  let rec = null, flux = null, absent = !(navigator.mediaDevices && window.MediaRecorder), C = null, veille = 0;
  const ranger = () => { clearInterval(veille); if (flux) flux.getTracks().forEach(t => t.stop()); if (C) C.close().catch(() => { }); C = flux = null; };
  return {
    get absent() { return absent; }, get actif() { return !!rec; },
    // auto : fin après 0,9 s de silence ; niveau(x) : volume entre 0 et 1, pour l'affichage ; brut : sans retouche du téléphone, pour garder une voix
    async debut(auFin, { max = 7000, auto = true, niveau, brut } = {}) {
      try { flux = await navigator.mediaDevices.getUserMedia({ audio: brut ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false } : true }); } catch (e) { absent = true; throw e; }
      const bouts = [], r = rec = new MediaRecorder(flux, brut ? { audioBitsPerSecond: 96000 } : {}), t0 = Date.now(); let parle = 0, dernier = 0, fond = 1, vivant = false;
      r.ondataavailable = e => bouts.push(e.data);
      r.onstop = () => { ranger(); rec = null; auFin(new Blob(bouts, { type: r.mimeType }), vivant ? parle > 2 : null); };
      r.start();
      try {
        C = new (window.AudioContext || window.webkitAudioContext)(); C.resume && C.resume().catch(() => { }); const an = C.createAnalyser(), v = new Float32Array(an.fftSize = 1024); C.createMediaStreamSource(flux).connect(an);
        veille = setInterval(() => {
          an.getFloatTimeDomainData(v); let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s / v.length); const t = Date.now(); if (s > 0) vivant = true; if (!vivant) return;
          if (t - t0 > 120) fond = Math.min(fond, Math.max(s, .0015)); if (niveau) niveau(Math.min(1, s * 7));
          if (s > Math.max(brut ? .005 : .012, fond * 3.5)) { parle += 1; dernier = t; }
          if (auto && r.state === 'recording' && ((parle > 2 && t - dernier > 900) || (parle <= 2 && t - t0 > 5000))) r.stop();
        }, 50);
      } catch (e) { }
      setTimeout(() => { if (rec === r && r.state !== 'inactive') r.stop(); }, max);
    },
    fin() { if (rec && rec.state !== 'inactive') rec.stop(); },
    // silhouette du son : 48 barres, silences coupés
    async forme(b) {
      const C = window.AudioContext || window.webkitAudioContext, c = new C();
      try {
        const a = await c.decodeAudioData(await b.arrayBuffer()), d = a.getChannelData(0), pas = 256, e = [];
        for (let i = 0; i + pas < d.length; i += pas) { let s = 0; for (let j = 0; j < pas; j++) s += d[i + j] ** 2; e.push(Math.sqrt(s / pas)); }
        const m = Math.max(...e, 1e-6), f = e.map(x => x / m); let i = 0, j = f.length - 1; while (i < j && f[i] < .12) i++; while (j > i && f[j] < .12) j--;
        const g = f.slice(i, j + 1), n = 48; return { barres: Array.from({ length: n }, (_, k) => Math.max(...g.slice(k * g.length / n | 0, Math.max((k * g.length / n | 0) + 1, (k + 1) * g.length / n | 0)))), duree: (j - i + 1) * pas / a.sampleRate };
      } finally { c.close(); }
    }
  };
})();
