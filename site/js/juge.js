// Le jugement de la prononciation : compare ce que l'oreille a entendu (probabilité de chaque son, toutes les 20 ms) à la phrase attendue.
// Même fichier dans la page, dans le fil de calcul et dans les mesures (node).
(function (root) {
  // Pour chaque son attendu : les symboles de l'oreille qui le valent, et leur poids. Un poids sous 1 marque un à-peu-près accepté.
  const A = {
    'ʔ': { 'ʔ': 1, 'q': .3, 'ʕ': .3, 'k': .1 }, 'b': { b: 1, p: .7, β: .8, ɓ: .8, v: .3, m: .1 }, 't': { t: 1, ʈ: 1, d: .6, θ: .3, ɾ: .1 }, 'ʒ': { ʒ: 1, ʑ: 1, ʐ: .9, z: .3, ʃ: .6, ɟ: .5, ʝ: .5, j: .2 },
    'ħ': { ħ: 1, h: 1, χ: .8, x: .7, ʜ: 1, ɦ: .9, ʕ: .3, ʁ: .2 }, 'x': { x: 1, χ: 1, ʁ: .5, ɣ: .5, ħ: .6, h: .4, ç: .6, k: .25, ʜ: .8, ʀ: .4 }, 'd': { d: 1, ɖ: 1, ð: .8, t: .6, ɾ: .3, ɗ: .9 },
    'r': { r: 1, ɾ: 1, ɹ: .9, ɽ: .9, ʀ: .5, ʁ: .45, ɻ: .7, l: .15 }, 'z': { z: 1, ʑ: .7, ʐ: .7, ð: .5, s: .6 }, 's': { s: 1, ʂ: .7, ɕ: .6, z: .6, θ: .5, ʃ: .15 }, 'ʃ': { ʃ: 1, ʂ: 1, ɕ: 1, ʒ: .6, s: .25, ç: .5 },
    'ʕ': { ʕ: 1, ʔ: .7, ʢ: 1, ħ: .6, ɦ: .5, h: .4, ʁ: .4, ɣ: .4, ɑ: .3 }, 'ɣ': { ɣ: 1, ʁ: 1, ʀ: .9, x: .6, χ: .6, ɡ: .5, g: .5, ʕ: .5, ɰ: .7, ɟ: .3, r: .25 },
    'f': { f: 1, v: .7, ɸ: 1, θ: .3 }, 'q': { q: 1, k: .8, ɢ: .8, ʔ: .5, g: .4 }, 'k': { k: 1, q: .8, g: .6, c: .9, x: .2, ɡ: .6 }, 'l': { l: 1, ɫ: 1, ɭ: 1, ʎ: .7, ɬ: .7, ɾ: .2, n: .15 },
    'm': { m: 1, ɱ: 1, n: .3, b: .2 }, 'n': { n: 1, ŋ: .8, ɲ: .8, ɳ: 1, m: .4, ɴ: .8 }, 'h': { h: 1, ɦ: 1, ħ: 1, x: .4, χ: .4, ç: .4, ʔ: .2 }, 'w': { w: 1, ʋ: .7, u: .8, ʊ: .8, v: .4, ʍ: 1, β: .5, ɥ: .5, o: .4 },
    'j': { j: 1, i: .8, ɪ: .8, ʝ: .8, ɟ: .5, e: .3, ʎ: .3 }, 'p': { p: 1, b: .8, ɸ: .5, f: .2 }, 'v': { v: 1, f: .8, ʋ: 1, β: .8, w: .4, b: .3 }, 'g': { g: 1, k: .7, ɣ: .5, ɢ: .9, q: .5 },
    'a': { a: 1, æ: 1, ɐ: 1, ɑ: 1, ə: .8, ɛ: .7, ʌ: 1, ɒ: .8, e: .4, ɔ: .4, ɜ: .8 }, 'ɑ': { ɑ: 1, a: 1, ɐ: 1, ɒ: 1, ʌ: 1, ɔ: .8, æ: .8, ə: .7, o: .5, ɛ: .4 },
    'e': { e: 1, ɛ: 1, ɪ: .9, i: .7, æ: .6, ə: .8, a: .4, ɐ: .4, ɨ: .6, ø: .5, y: .3, ɘ: .9, œ: .5 }, 'i': { i: 1, ɪ: 1, e: .9, ɨ: .9, ɛ: .7, ə: .7, y: .5, j: .5, ɘ: .8, ʏ: .5 },
    'u': { u: 1, ʊ: 1, o: .9, ɔ: .7, ʉ: .9, ɯ: .8, w: .5, ə: .5, y: .3, ɵ: .7 }, 'o': { o: 1, ɔ: 1, ʊ: .9, u: .8, ɒ: .7, ə: .4, ɑ: .3, ɵ: .7 },
    'ɑː': null, 'aː': { a: 1, æ: 1, ɐ: 1, ɑ: 1, ɛ: .9, e: .6, ə: .6, ʌ: .9, ɒ: .7, ɔ: .3 }, 'eː': { e: 1, ɛ: 1, æ: .9, a: .6, i: .5, ɪ: .8, ə: .5, ɐ: .5, ø: .4 }, 'iː': { i: 1, ɪ: 1, e: .7, ɨ: .8, y: .6, j: .5, ɛ: .3 },
    'uː': { u: 1, ʊ: 1, o: .8, ʉ: .9, ɯ: .8, ɔ: .5, w: .5, y: .3 }, 'oː': { o: 1, ɔ: 1, ʊ: .9, u: .8, ɒ: .6, ɑ: .2 }
  };
  A['ɑː'] = A['ɑ']; A['lˤ'] = A.l; A['ɡ'] = A.g; for (const [e, s] of [['sˤ', 's'], ['dˤ', 'd'], ['tˤ', 't'], ['zˤ', 'z']]) A[e] = A[s];
  A['zˤ'] = { ...A.z, ð: .8, d: .4 };
  const VOY = new Set(['a', 'ɑ', 'e', 'i', 'u', 'o', 'aː', 'ɑː', 'eː', 'iː', 'uː', 'oː']);
  // Des sons que même un Libanais avale souvent, ou que l'oreille manque : les sauter coûte peu.
  const SAUT = { 'ʔ': -.7, 'ʕ': -1.4, 'h': -2, 'ħ': -2.6, 'e': -2.2, 'i': -2.6, 'a': -3, 'ɑ': -3, 'u': -2.8, 'o': -3 };
  const MUET = ['<blk>', '▁', 'ː', 'ʰ', 'ʲ', 'ʷ', 'ʼ', '˞', 'ˠ', 'ˤ', '̃', '̚', '̥', '̩', '̪', '̴', '̺', '<unk>', '<sos/eos>'];
  const DUR = -14;

  function creer(symboles) {           // symboles : la liste ordonnée des symboles de l'oreille
    const ix = new Map(symboles.map((s, i) => [s, i])), N = symboles.length, muet = MUET.map(s => ix.get(s)).filter(x => x !== undefined);
    const table = {}; for (const p in A) table[p] = Object.entries(A[p]).map(([s, w]) => [ix.get(s === 'ɡ' ? 'g' : s), w]).filter(x => x[0] !== undefined);
    // probas : Float32Array T×N de log-probabilités. Rend un objet prêt à comparer à plusieurs phrases.
    function entendre(lp, T) {
      const m = new Float32Array(T), haut = new Float32Array(T), cache = {}; let libre = 0;
      for (let t = 0; t < T; t++) { let s = 0, h = -99; for (const k of muet) s += Math.exp(lp[t * N + k]); for (let k = 0; k < N; k++) if (lp[t * N + k] > h) h = lp[t * N + k]; m[t] = Math.max(DUR, Math.log(s + 1e-12)); haut[t] = Math.max(h, m[t]); libre += haut[t]; }
      const son = p => cache[p] || (cache[p] = (() => { const o = new Float32Array(T), q = table[p] || []; for (let t = 0; t < T; t++) { let s = 0; for (const [k, w] of q) s += w * Math.exp(lp[t * N + k]); o[t] = Math.max(DUR, Math.log(s + 1e-12)); } return o; })());
      const parole = (() => { let a = -1, b = -1; for (let t = 0; t < T; t++) if (m[t] < Math.log(.5)) { if (a < 0) a = t; b = t; } return [a, b]; })();
      // Le rapport entre deux familles de sons, au plus fort, autour de l'endroit où le son attendu est tombé.
      const famille = g => cache['+' + g] || (cache['+' + g] = (() => { const o = new Float32Array(T), q = g.split(' ').map(s => ix.get(s)).filter(x => x !== undefined); for (let t = 0; t < T; t++) { let s = 1e-9; for (const k of q) s += Math.exp(lp[t * N + k]); o[t] = Math.log(s); } return o; })());
      const contre = (o, g, d) => { const x = famille(g), y = famille(d); let a = -99, b = -99; for (let t = Math.max(0, o.a - 1); t <= Math.min(T - 1, o.b + 1); t++) { a = Math.max(a, x[t]); b = Math.max(b, y[t]); } return a - b; };
      return { T, m, haut, son, libre, parole, contre };
    }
    // Meilleur chemin : chaque son dure au moins une trame, avec du « muet » autorisé entre deux sons.
    function aligner(H, ph) {
      const n = ph.length, T = H.T, S = 2 * n + 1, D = new Float32Array(S).fill(-1e9), P = Array.from({ length: T }, () => new Int16Array(S)), em = ph.map(H.son);
      const saut = ph.map(p => p in SAUT ? SAUT[p] : -1e9); let A0 = D;
      const depart = new Float32Array(S).fill(-1e9); depart[0] = 0; if (n) depart[1] = 0; let c = 0; for (let k = 0; k < n && saut[k] > -1e8; k++) { c += saut[k]; if (k + 1 < n) depart[2 * k + 3] = c; }
      for (let t = 0; t < T; t++) {
        const B = new Float32Array(S);
        for (let s = 0; s < S; s++) {
          const e = s & 1 ? em[s >> 1][t] : H.m[t]; let v, q;
          if (!t) { v = depart[s]; q = s; }
          else {
            v = A0[s]; q = s; if (s && A0[s - 1] > v) { v = A0[s - 1]; q = s - 1; }
            if (s & 1) {                                            // deux sons différents peuvent se toucher ; un son facultatif peut être sauté
              if (s > 1 && ph[s >> 1] !== ph[(s >> 1) - 1] && A0[s - 2] > v) { v = A0[s - 2]; q = s - 2; }
              let c = 0; for (let k = (s >> 1) - 1; k >= 0 && k > (s >> 1) - 3 && saut[k] > -1e8; k--) { c += saut[k]; for (const z of [2 * k, 2 * k - 1]) if (z >= 0 && A0[z] + c > v) { v = A0[z] + c; q = z; } }
            }
          }
          B[s] = v + e; P[t][s] = q;
        }
        A0 = B;
      }
      let fin = S - 1, v = A0[S - 1], c2 = 0; if (n && A0[S - 2] > v) { v = A0[S - 2]; fin = S - 2; }
      for (let k = n - 1; k >= 0 && saut[k] > -1e8; k--) { c2 += saut[k]; for (const z of [2 * k, 2 * k - 1]) if (z >= 0 && A0[z] + c2 > v) { v = A0[z] + c2; fin = z; } }
      const vu = ph.map(() => ({ a: -1, b: -1, q: -DUR, t: 0 })); for (let t = T - 1, s = fin; t >= 0; s = P[t][s], t--) if (s & 1) { const k = s >> 1, o = vu[k]; if (o.b < 0) o.b = t; o.a = t; o.t++; o.q = Math.min(o.q, H.haut[t] - em[k][t]); }
      return { v, vu };
    }
    // Écart à ce que l'oreille aurait écrit librement, par son attendu : 0 = parfait.
    const ecart = (H, ph) => ph.length ? (H.libre - aligner(H, ph).v) / Math.max(2, ph.length) : 99;
    return { entendre, aligner, ecart, N };
  }
  // La phrase attendue, son par son, avec le mot et les lettres de la transcription auxquels chaque son appartient.
  function attendu(Phon, tr) {
    const p = Phon.phonemes(tr).sym, ph = [], mot = [], txt = tr.normalize('NFC').split(/(\s+)/), jetons = txt.filter(x => /[^\s,.?!;:…«»"()]/.test(x)); let m = 0;
    for (const x of p) { if (x === '<sp>' || /^[,.?!;:]$/.test(x)) { if (ph.length && mot[mot.length - 1] === m) m++; continue; } if (x[0] === '<') continue; ph.push(x); mot.push(m); }
    // les lettres : on les range depuis la fin du mot, car seuls des sons d'attaque sont ajoutés, au début
    const lettres = [], de = ph.map(() => -1);
    txt.forEach((bloc, b) => {
      const w = jetons.indexOf(bloc) < 0 ? -1 : txt.slice(0, b).filter(x => jetons.includes(x)).length, g = bloc.match(/ch|kh|gh|ou|\s+|./gi) || [], base = lettres.length; g.forEach(t => lettres.push({ t, mot: w }));
      if (w < 0) return; const sons = ph.map((x, i) => mot[i] === w ? i : -1).filter(i => i >= 0), lus = g.map((t, i) => /[a-zâêîôûéṣṭḍẓ237]/i.test(t) ? base + i : -1).filter(i => i >= 0);
      if (sons.length > lus.length && ph[sons[1]] === 'e' && !/^[aeiouâêîôûéAEIOU]/i.test(g[0]) && !VOY.has(ph[sons[0]]) && ph[sons[0]] !== 'ʔ') sons.splice(1, 1);
      for (let i = 1; i <= Math.min(sons.length, lus.length); i++) de[sons[sons.length - i]] = lus[lus.length - i];
    });
    return { tr, ph, mot, lettres, de };
  }
  const distance = (a, b) => { let p = b.map((_, i) => i + 1); p.unshift(0); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
  // Seuils mesurés sur 785 sons du cours, 315 mots isolés dits par 20 personnes et 50 répliques palestiniennes (voir build/mesures.md).
  const SEUIL = { bon: 1.2, presque: 2, son: 2.6, gain: 1.5, plutot: 2, r: .6 };
  // Le r à la française, au fond de la gorge, au lieu du r roulé : trop toléré par l'alignement, donc mesuré à part.
  const FOND = 'ʁ ɣ ʀ χ x ɰ', ROULE = 'r ɾ ɹ ɽ';
  // Ces sons-là, l'oreille les confond avec leurs voisins : on ne les compte jamais comme ratés.
  const FLOU = new Set(['ʕ', 'ħ', 'h', 'ʔ']);
  // Pour chaque son, ceux qu'un francophone dit à la place, ou qui changent le mot. Les paires que l'oreille sépare mal (t/d, s/z…) n'y sont pas.
  const RIVAUX = { 'x': ['k', 'r', 'ʃ', 's'], 'ɣ': ['k', 'l', 's'], 'r': ['ɣ', 'l', 'w', 'n'], 'ʃ': ['s', 'k'], 'ʒ': ['z', 'd', 'k'], 's': ['ʃ', 't', 'f'], 'z': ['ʒ', 'd'], 'b': ['m', 'f', 'd'], 't': ['k', 's', 'n'], 'd': ['n', 'b', 'k'], 'f': ['s', 'b', 'ʃ'], 'k': ['t', 'x', 'ʃ'], 'q': ['t', 's'], 'l': ['r', 'n', 'd'], 'm': ['n', 'b', 'l'], 'n': ['m', 'l', 'd'], 'w': ['v', 'l', 'b'], 'j': ['ʒ', 'l', 'n'], 'aː': ['uː', 'iː'], 'ɑː': ['uː', 'iː'], 'eː': ['uː', 'oː'], 'iː': ['aː', 'uː'], 'uː': ['iː', 'aː'], 'oː': ['aː', 'iː'], 'a': ['i', 'u'], 'ɑ': ['i', 'u'], 'i': ['a', 'u'], 'e': ['u'], 'u': ['i', 'a'], 'o': ['i', 'a'] };
  for (const [e, x] of [['sˤ', 's'], ['dˤ', 'd'], ['tˤ', 't'], ['zˤ', 'z'], ['lˤ', 'l']]) RIVAUX[e] = RIVAUX[x];
  const ECRIT = { 'x': 'kh', 'ɣ': 'gh', 'ʃ': 'ch', 'ʒ': 'j', 'j': 'y', 'aː': 'â', 'ɑː': 'â', 'eː': 'ê', 'iː': 'î', 'uː': 'ou', 'oː': 'ô', 'u': 'ou' };
  function verdict(O, H, A, voisins = []) {
    const n = Math.max(2, A.ph.length), { v, vu } = O.aligner(H, A.ph), e = (H.libre - v) / n; let plutot = null;
    for (const r of voisins) { const x = O.ecart(H, r.ph); if (x < SEUIL.bon && e * n - x * Math.max(2, r.ph.length) > SEUIL.plutot && (!plutot || x < plutot.x)) plutot = { tr: r.tr, x }; }
    const etat = plutot ? 'autre' : e < SEUIL.bon ? 'bon' : e < SEUIL.presque ? 'presque' : 'non';
    const rate = new Map(); if (etat === 'bon' || etat === 'presque') vu.forEach((o, i) => {
      const p = A.ph[i]; if (A.de[i] < 0 || FLOU.has(p)) return; let g = SEUIL.gain + (/^[aɑie]$/.test(p) ? .7 : 0), x = '';
      for (const r of RIVAUX[p] || []) { if (r === A.ph[i - 1] || r === A.ph[i + 1]) continue; const Z = A.ph.slice(); Z[i] = r; const d = O.aligner(H, Z).v - v; if (d > g) { g = d; x = r; } }
      if (p === 'r' && !x && o.b >= 0 && ![A.ph[i - 1], A.ph[i + 1]].some(q => q === 'x' || q === 'ɣ') && H.contre(o, FOND, ROULE) > SEUIL.r) x = 'ɣ';
      if (x || (o.b < 0 ? !(p in SAUT) : o.q > SEUIL.son)) rate.set(A.de[i], x ? ECRIT[x] || x : '');
    });
    return { etat, e: +e.toFixed(2), plutot: plutot && plutot.tr, lettres: A.lettres.map((l, i) => rate.has(i) ? [l.t, 1, rate.get(i)] : [l.t, 0]), flou: ['7', '3', 'ṣ', 'ṭ', 'ḍ', 'ẓ'].filter(c => A.tr.includes(c)) };
  }
  const api = { creer, attendu, verdict, distance, SEUIL, VOY, A };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.JugeSon = api;
})(typeof self !== 'undefined' ? self : this);
