// Transcription (façon « arabizi français ») -> phonèmes du modèle vocal.
// Sert à la fois à la fabrication des sons (node) et à la voix en direct dans la page.
(function (root) {
  const DI = { ch: 'ʃ', kh: 'x', gh: 'ɣ', ou: 'uː' };
  const ONE = { b: 'b', t: 't', j: 'ʒ', 7: 'ħ', d: 'd', r: 'r', z: 'z', s: 's', 'ṣ': 'sˤ', 'ḍ': 'dˤ', 'ṭ': 'tˤ', 'ẓ': 'zˤ', 3: 'ʕ', f: 'f', 2: 'ʔ', q: 'q', k: 'k', l: 'l', m: 'm', n: 'n', h: 'h', w: 'w', y: 'j', p: 'p', v: 'v', g: 'ɡ', a: 'a', e: 'e', 'é': 'e', i: 'i', o: 'o', u: 'u', 'â': 'aː', 'ê': 'eː', 'î': 'iː', 'ô': 'oː', 'û': 'uː' };
  const V = new Set(['a', 'i', 'u', 'e', 'o', 'aː', 'iː', 'uː', 'eː', 'oː', 'ɑ', 'ɑː']);
  const LONG = new Set(['aː', 'iː', 'uː', 'eː', 'oː', 'ɑː']);
  const EMPH = new Set(['sˤ', 'dˤ', 'tˤ', 'zˤ', 'q', 'lˤ']);
  const BACK = new Set(['x', 'ɣ', 'r']);

  function word(w) {
    const out = [];
    const s = w.toLowerCase().normalize('NFC').replace(/[-'’]/g, '');
    if (s === 'bye') return ['b', 'a', 'j'];                          // comme en anglais
    if (s === 'alla') return ['ʔ', 'ɑ', 'lˤ', 'lˤ', 'ɑ'];             // Dieu : l sombre
    for (let i = 0; i < s.length;) {
      const two = s.slice(i, i + 2);
      if (DI[two]) { out.push(DI[two]); i += 2; continue; }
      const p = ONE[s[i]];
      if (p) out.push(p);
      i++;
    }
    // « ou » devant deux consonnes : bref (choukran, houwwé)
    for (let k = 0; k < out.length - 2; k++) if (out[k] === 'uː' && !V.has(out[k + 1]) && !V.has(out[k + 2])) out[k] = 'u';
    // « ou » final non accentué : bref
    if (out.length > 3 && out[out.length - 1] === 'uː' && out.slice(0, -1).some(p => V.has(p))) out[out.length - 1] = 'u';
    // un mot qui commence par une voyelle prend une attaque
    if (V.has(out[0])) out.unshift('ʔ');
    for (let k = 0; k < out.length; k++) {
      if (out[k] !== 'a' && out[k] !== 'aː') continue;
      if (EMPH.has(out[k - 1]) || BACK.has(out[k - 1]) || EMPH.has(out[k + 1])) out[k] = out[k] === 'a' ? 'ɑ' : 'ɑː';
    }
    return out;
  }
  function stressAt(ph) {
    const v = ph.map((p, k) => V.has(p) ? k : -1).filter(k => k >= 0);
    if (!v.length) return -1;
    const syl = v.map((k, j) => {
      const coda = Math.max(0, j + 1 < v.length ? v[j + 1] - k - 2 : ph.length - k - 1);
      const long = LONG.has(ph[k]);
      return [k, !long && !coda ? 1 : (long ? 1 : 0) + coda === 1 ? 2 : 3];
    });
    const n = syl.length;
    if (n === 1) return syl[0][0];
    if (syl[n - 1][1] === 3) return syl[n - 1][0];
    if (syl[n - 2][1] >= 2 || n === 2) return syl[n - 2][0];
    return syl[n - 3][0];
  }
  // -> { sym: [...], stress: [...] }
  function phonemes(tr) {
    const sym = ['<bos>'], stress = [0];
    const push = (p, s) => { sym.push(p); stress.push(s || 0); };
    const toks = tr.replace(/…|\.\.\./g, '.').replace(/[«»"()]/g, ' ').match(/[^\s,.?!;:]+|[,.?!;:]/g) || [];
    let first = true, prev = null;
    for (const t of toks) {
      if (/^[,.?!;:]$/.test(t)) { if (!first || prev) { push(t); } first = true; prev = null; continue; }
      let ph = word(t);
      if (!ph.length) continue;
      const clitic = /^(l|ch|t|d|n|r|s|z|ṣ|ṭ|ḍ|ẓ)-/i.test(t);          // article (assimilé ou non)
      if (clitic && ph.length > 1 && !V.has(ph[1])) {
        if (first) ph = ['ʔ', 'e', ...ph];
        else if (prev && !V.has(prev)) ph = ['e', ...ph];
      }
      // groupes « bt- », « tn- », « tch- » sans voyelle avant : une voyelle brève les rend audibles
      if (!clitic && (first || (prev && !V.has(prev))) && ((ph[0] === 'b' && ph[1] === 't') || (/^tˤ?$/.test(ph[0]) && ph[1] === 'n'))) ph = [ph[0], 'e', ...ph.slice(1)];
      if (!clitic && first && ph[0] === 't' && ph[1] === 'ʃ') ph = ['ʔ', 'e', ...ph];
      if (!first) push('<sp>');
      const st = stressAt(ph);
      ph.forEach((p, k) => push(p, k === st ? 1 : 0));
      prev = ph[ph.length - 1]; first = false;
    }
    if (!/[,.?!;:]/.test(sym[sym.length - 1])) push('.');
    push('<eos>');
    return { sym, stress };
  }
  // En fin de mot, le modèle dit « a » au lieu de i court : kîfik devenait kîfak. Ce code-ci donne le bon son.
  // À n'utiliser que pour faire parler le modèle : le correcteur, lui, attend les vrais phonèmes. Même règle que coder() dans build/choix.py.
  const consonne = s => s !== undefined && !V.has(s) && s[0] !== '<' && !/^[.,?!;:]$/.test(s);
  function pourVoix(p) {
    const S = p.sym; return { stress: p.stress, sym: S.map((s, k) => {
      if (s === 'a' && S[k - 1] === 'b' && S[k + 1] === 'j' && !consonne(S[k + 2]) && !V.has(S[k + 2])) return 'aː';
      if (s !== 'i') return s; let q = k + 1, a = k - 1; while (consonne(S[q])) q++; while (consonne(S[a])) a--;
      return q > k + 1 && !V.has(S[q]) && V.has(S[a]) ? 'ɪ' : s;
    }) };
  }
  const api = { phonemes, word, stressAt, pourVoix };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Phon = api;
})(typeof self !== 'undefined' ? self : this);
