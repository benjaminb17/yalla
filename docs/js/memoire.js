// Mémoire de l'élève : cartes à réviser (FSRS-5), leçons faites, carnet, réglages.
// Copie immédiate dans le navigateur ; copie durable et privée dans data/users/<id>/ quand la page tourne dans Claude.
const Mem = (() => {
  const CLE = 'yalla.v1', JOUR = 864e5;
  const vide = () => ({ opt: { genre: '', ar: true, but: 20, voix: 'f', t: 0 }, lecons: {}, jours: {}, cartes: {}, carnet: {}, uid: '' });
  let S = vide(), ecoute = [], etat = 'local', docs = null;
  try { const x = JSON.parse(localStorage.getItem(CLE) || 'null'); if (x) S = { ...vide(), ...x, opt: { ...vide().opt, ...x.opt } }; } catch (e) { }
  const ancienne = () => { if (S.opt.voix === 'alterne') S.opt.voix = 'f'; }; ancienne();      // ancien réglage par défaut

  const jour = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const minuit = (n = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return +d; };

  // --- FSRS-5, paramètres par défaut publiés ---
  const W = [0.4072, 1.1829, 3.1262, 15.4722, 7.2102, 0.5316, 1.0651, 0.0234, 1.616, 0.1544, 1.0824, 1.9813, 0.0953, 0.2975, 2.2042, 0.2407, 2.9466, 0.5034, 0.6567];
  const borne = (x, a, b) => Math.min(b, Math.max(a, x));
  const d0 = g => W[4] - Math.exp(W[5] * (g - 1)) + 1;
  const souvenir = (c, t = Date.now()) => Math.pow(1 + (19 / 81) * Math.max(0, t - c.l) / JOUR / c.s, -0.5);
  function suivant(c, g, t = Date.now()) {
    if (!c || !c.l) { const s = W[g - 1]; return { s, d: borne(d0(g), 1, 10), l: t, n: 1, o: g === 1 ? 1 : 0, ...echeance(s, g, t) }; }
    const r = souvenir(c, t), memeJour = t - c.l < JOUR / 2;
    let s;
    if (memeJour) s = c.s * Math.exp(W[17] * (g - 3 + W[18]));
    else if (g === 1) s = Math.min(c.s, W[11] * Math.pow(c.d, -W[12]) * (Math.pow(c.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
    else s = c.s * (1 + Math.exp(W[8]) * (11 - c.d) * Math.pow(c.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
    s = borne(s, 0.1, 3650);
    const d = borne(W[7] * d0(4) + (1 - W[7]) * (c.d - W[6] * (g - 3) * (10 - c.d) / 9), 1, 10);
    return { s: +s.toFixed(3), d: +d.toFixed(3), l: t, n: c.n + 1, o: c.o + (g === 1 ? 1 : 0), ...echeance(s, g, t) };
  }
  const echeance = (s, g, t) => { const j = g === 1 ? 0 : Math.max(1, Math.round(s)); return { e: g === 1 ? t + 6e5 : minuit(j) }; };
  const delai = c => { const j = Math.round((c.e - minuit()) / JOUR); return c.e - Date.now() < 36e5 ? '10 min' : j < 31 ? j + ' j' : j < 365 ? Math.round(j / 30) + ' mois' : (j / 365).toFixed(1).replace('.', ',') + ' an' + (j >= 730 ? 's' : ''); };

  // --- fusion : on garde toujours la version la plus récente de chaque élément ---
  const plus = (a, b, k) => { const r = { ...a }; for (const i in b || {}) if (!r[i] || (b[i][k] || 0) > (r[i][k] || 0)) r[i] = b[i]; return r; };
  function fusion(b) {
    S.cartes = plus(S.cartes, b.cartes, 'l'); S.lecons = plus(S.lecons, b.lecons, 't'); const faites = [S.jours, b.jours || {}].flatMap(J => Object.keys(J).filter(j => J[j].s)); S.jours = plus(S.jours, b.jours, 'n'); faites.forEach(j => { S.jours[j] = { ...S.jours[j], s: 1 }; }); S.carnet = plus(S.carnet, b.carnet, 't');
    if (b.opt && (b.opt.t || 0) > (S.opt.t || 0)) { S.opt = { ...S.opt, ...b.opt }; ancienne(); }
  }
  const part = { profil: () => ({ opt: S.opt, lecons: S.lecons, jours: S.jours }), cartes: () => ({ cartes: S.cartes }), carnet: () => ({ carnet: S.carnet }) };
  const trie = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v);
  let minuterie = 0;
  function garder() {
    try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { }
    clearTimeout(minuterie); if (docs) minuterie = setTimeout(envoyer, 1200);
    ecoute.forEach(f => f());
  }
  async function envoyer() {
    for (const k in docs) {
      const D = docs[k]; if (!D.lu) continue;
      if (D.encours) { D.encore = true; continue; }
      const v = part[k](), t = trie(v); if (t === D.vu) continue;
      D.encours = true;
      try { await D.ref.set(JSON.parse(t)); D.vu = t; etat = 'compte'; } catch (e) { etat = e && e.code === 'unavailable' ? 'attente' : 'local'; }
      D.encours = false; if (D.encore) { D.encore = false; garder(); }
    }
  }
  async function brancher() {
    if (!window.claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]).catch(() => []);
    const uid = db && user ? await user.id() : null; if (!uid) return;
    if (S.uid && S.uid !== uid) S = vide();           // un autre compte a servi dans ce navigateur
    S.uid = uid; docs = {};
    for (const k of Object.keys(part)) {
      const D = docs[k] = { ref: db.doc('data/users/' + uid + '/' + k), lu: false, vu: '' };
      D.ref.onSnapshot(s => {
        if (s.metadata.hasPendingWrites) return;
        if (s.exists) { const x = JSON.parse(JSON.stringify(s.data())); D.vu = trie(x); fusion(x); }
        if (!s.metadata.fromCache) { D.lu = true; etat = 'compte'; }
        garder();
      }, () => { etat = 'local'; D.lu = false; ecoute.forEach(f => f()); });
    }
  }
  return {
    get S() { return S; }, get etat() { return etat; }, jour, minuit, delai, souvenir, suivant, garder, brancher,
    surChange: f => ecoute.push(f),
    option(k, v) { S.opt = { ...S.opt, [k]: v, t: Date.now() }; garder(); },
    carte: id => S.cartes[id],
    noter(id, g) { S.cartes[id] = suivant(S.cartes[id], g); garder(); },
    ajouter(id) { if (!S.cartes[id]) { S.cartes[id] = { s: 0, d: 0, l: 0, n: 0, o: 0, e: Date.now() }; garder(); } },
    compter(n = 1) { const j = jour(); S.jours[j] = { ...S.jours[j], n: ((S.jours[j] || {}).n || 0) + n }; garder(); },
    finir(id, juste) { S.lecons[id] = { t: Date.now(), n: ((S.lecons[id] || {}).n || 0) + 1, p: Math.max(juste, (S.lecons[id] || {}).p || 0) }; garder(); },
    fait: id => !!S.lecons[id],
    dues: (t = Date.now()) => Object.keys(S.cartes).filter(i => S.cartes[i].e <= t).sort((a, b) => S.cartes[a].e - S.cartes[b].e),
    // la séance du jour est faite ; on retient aussi le rythme de l'élève, en secondes par exercice, pour annoncer une durée juste
    seanceFaite(sec) { const j = jour(); S.jours[j] = { n: 0, ...S.jours[j], s: 1 }; if (sec) S.opt = { ...S.opt, rythme: +(((S.opt.rythme || 10) * 2 + Math.max(5, sec)) / 3).toFixed(1), t: Date.now() }; garder(); },
    seance: () => !!(S.jours[jour()] || {}).s,
    // sauvegarde dans un fichier, et reprise : un fichier vient de l'extérieur, on ne garde que ce qui a la bonne forme
    exporter: () => JSON.stringify({ yalla: 1, le: new Date().toISOString(), opt: S.opt, lecons: S.lecons, jours: S.jours, cartes: S.cartes, carnet: S.carnet }),
    importer(txt) {
      const x = JSON.parse(txt); if (!x || x.yalla !== 1) throw new Error('forme');
      const nb = v => typeof v === 'number' && isFinite(v), tx = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
      const tri = (o, re, f) => { const r = {}; for (const k of Object.keys(o || {}).slice(0, 5000)) { const v = re.test(k) && o[k] && typeof o[k] === 'object' && f(o[k], k); if (v) r[k] = v; } return r; }, ID = /^[\w-]{1,60}$/;
      const O = x.opt || {}, opt = {}; if (['m', 'f', 'x'].includes(O.genre)) opt.genre = O.genre; if (typeof O.ar === 'boolean') opt.ar = O.ar; if (O.sansSons === true) opt.sansSons = true; if ([10, 20, 40].includes(O.but)) opt.but = O.but; if (['deux', 'f', 'm'].includes(O.voix)) opt.voix = O.voix; if (nb(O.t)) opt.t = Math.min(O.t, Date.now());
      const b = {
        opt, cartes: tri(x.cartes, ID, c => ['s', 'd', 'l', 'n', 'o', 'e'].every(k => nb(c[k])) && { s: c.s, d: c.d, l: c.l, n: c.n, o: c.o, e: c.e }),
        lecons: tri(x.lecons, ID, l => nb(l.t) && { t: l.t, n: nb(l.n) ? l.n : 1, p: nb(l.p) ? l.p : 0 }),
        jours: tri(x.jours, /^\d{4}-\d\d-\d\d$/, j => nb(j.n) && { n: j.n, ...(j.s ? { s: 1 } : {}) }),
        carnet: tri(x.carnet, ID, (m, id) => nb(m.t) && (m.x ? { id, x: 1, t: m.t } : { id, tr: tx(m.tr, 200), ar: tx(m.ar, 200), fr: tx(m.fr, 200), t: m.t }))
      };
      fusion(b); garder(); return { cartes: Object.keys(b.cartes).length, lecons: Object.keys(b.lecons).length };
    },
    semaine: () => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { j: d.getDay(), ok: !!S.jours[jour(+d)], auj: i === 6 }; }),
    aujourdhui: () => (S.jours[jour()] || {}).n || 0,
    serie() { let n = 0, d = new Date(); if (!S.jours[jour(+d)]) d.setDate(d.getDate() - 1); while (S.jours[jour(+d)]) { n++; d.setDate(d.getDate() - 1); } return n; },
    carnetMettre(m) { S.carnet[m.id] = { ...m, t: Date.now() }; garder(); },
    carnetOter(id) { S.carnet[id] = { id, x: 1, t: Date.now() }; if (S.cartes[id]) delete S.cartes[id]; garder(); },
    carnet: () => Object.values(S.carnet).filter(m => !m.x).sort((a, b) => b.t - a.t)
  };
})();
