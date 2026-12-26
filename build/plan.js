// Contenu -> plan des sons (clips.jsonl) + données de la page (site/data)
const fs = require('fs'), P = require('../src/phon.js'), C = require('./contenu.js');
const clean = s => (s || '').trim();
const LBCOL = { raouche: [0, 1], hamra: [0], achrafieh: [1, 2], zahle: [0, 1], saida: [1], jounieh: [1], jbeil: [0], batroun: [0, 1], baalbek: [1], sour: [1], trablos: [0, 1, 2], arz: [0] };
const clips = new Map();
const add = (tr, pack, g, ar) => { tr = clean(tr); if (!tr) return; const c = clips.get(tr); if (c) { if (!g && c.g !== 'mf') c.g = 'mf'; else if (g && !c.g.includes(g)) c.g = 'mf'; return; } clips.set(tr, { tr, pack, g: g || 'mf', ar: ar || '' }); };
const idOf = tr => tr.toLowerCase().replace(/[?!.,…]/g, ' ').trim().replace(/\s+/g, '_').replace(/ṣ/g, 'S').replace(/ṭ/g, 'T').replace(/ḍ/g, 'D').replace(/ẓ/g, 'Z').replace(/â/g, 'aa').replace(/ê/g, 'ee').replace(/î/g, 'ii').replace(/ô/g, 'oo').replace(/é/g, 'e').replace(/[^A-Za-z0-9_-]/g, '');
const items = new Map(), dup = [];
const item = (line, src, pack) => {
  const [ar, tr, fr, note, g] = line.split('|').map(clean); const id = idOf(tr);
  if (items.has(id)) { dup.push(id + ' <- ' + src); return id; }
  items.set(id, Object.assign({ id, ar, tr, fr }, note && { note }, g && { g }, { src })); add(tr, pack, g, ar); return id;
};
const lines = b => b.trim().split('\n');
const unites = C.U.map(u => {
  const lecons = u.lecons.map(([t, b], i) => ({ id: u.id + '-' + (i + 1), t, items: lines(b).map(l => item(l, u.id, u.id)) }));
  const dial = { t: u.dial[0], l: lines(u.dial[1]).map(l => { const [g, qui, ar, tr, fr] = l.split('|').map(clean); add(tr, u.id, g, ar); return { g, qui, ar, tr, fr }; }) };
  const lb = LBCOL[u.id]; u.fiche.tab.slice(1).forEach(r => lb.forEach(c => { if (r[c] && r[c] !== 'rien') add(r[c], u.id); }));
  return { id: u.id, lieu: u.lieu, ville: u.ville, theme: u.theme, but: u.but, lecons, dial, fiche: Object.assign({ lb }, u.fiche) };
});
const lex = C.L.map(([t, b]) => ({ t, items: lines(b).map(l => item(l, 'lexique', 'lexique')) }));
const sub = p => p.split(' ').map((w, i) => i === 0 ? w.replace(/^b/, '') : i === 5 ? w.replace(/^mi?n/, 'n') : w.replace(/^bi?t/, 't').replace(/^biy/, 'y').replace(/^by/, 'y'));
const G8 = ['', 'm', 'f', 'm', 'f', '', '', ''];
const verbes = C.V.map(([fr, base, pa, pt, za, zt, imp]) => {
  const v = { fr, base, pres: pa.split(' ').map((a, i) => [a, pt.split(' ')[i]]), passe: za.split(' ').map((a, i) => [a, zt.split(' ')[i]]), subj: sub(pt), imp };
  v.pres.concat(v.passe).forEach(([a, t], i) => add(t, 'verbes', G8[i % 8] || 'f', a)); v.subj.forEach((t, i) => add(t, 'verbes', G8[i] || 'f')); return v;
});
const pseudo = C.P.map(([fr, base, a, t, note]) => { const v = { fr, base, pres: a.split(' ').map((x, i) => [x, t.split(' ')[i]]), note }; v.pres.forEach(([x, y], i) => add(y, 'verbes', G8[i] || 'f', x)); return v; });
const trio = s => { const [ar, tr, fr] = s.split('|').map(clean); add(tr, 'sons', '', ar); return { ar, tr, fr }; };
const sons = C.S.map(s => ({ k: s.k, ar: s.ar, t: s.t, d: s.d, ex: s.ex.split(';').map(trio), p: s.p.map(x => x.map(trio)) }));
const alpha = C.A.split('\n').map(l => { const [c, nom, son, astuce, ex] = l.split('|').map(clean); let e = null; if (ex) { const a = l.split('|'); e = { ar: clean(a[4]), tr: clean(a[5]), fr: clean(a[6]) }; add(e.tr, 'sons', '', e.ar); } return { c, nom, son, astuce, ex: e }; });
const depart = C.D.map((d, i) => ({ id: 'sons-' + (i + 1), t: d.t, but: d.but, sons: d.sons, lettres: [...d.lettres], mots: d.mots.split(';').map(trio), ...(d.note ? { note: { ...d.note, ex: d.note.ex.split(';').map(trio) } } : {}) }));
fs.mkdirSync('site/data', { recursive: true });
const arr = [...clips.values()].map((c, i) => Object.assign(c, { i }, P.phonemes(c.tr)));
fs.writeFileSync('build/clips.jsonl', arr.map(x => JSON.stringify(x)).join('\n'));
const SOLO = JSON.parse(fs.readFileSync('build/solo.json')); let ote = 0; arr.forEach(c => { if (c.g === 'mf' && SOLO[c.tr]) { c.g = SOLO[c.tr]; ote++; } }); console.log('voix retirées', ote);
fs.writeFileSync('build/clips.jsonl', arr.map(x => JSON.stringify(x)).join('\n'));
const meta = new Set(JSON.parse(fs.readFileSync('build/webtest/model.json')).symbols); const bad = new Set(); arr.forEach(c => c.sym.forEach(s => meta.has(s) || bad.add(s)));
fs.writeFileSync('site/data/mots.json', '[\n' + [...items.values()].map(x => JSON.stringify(x)).join(',\n') + '\n]');
const recs = [...unites.map(u => ({ type: 'unite', ...u })), ...lex.map(x => ({ type: 'lexique', ...x })), ...verbes.map(v => ({ type: 'verbe', ...v })), ...pseudo.map(v => ({ type: 'pseudo', ...v })), ...sons.map(v => ({ type: 'son', ...v })), ...alpha.map(v => ({ type: 'lettre', ...v })), ...depart.map(v => ({ type: 'depart', ...v }))];
fs.writeFileSync('site/data/cours.json', '[\n' + recs.map(x => JSON.stringify(x)).join(',\n') + '\n]');
console.log('mots', items.size, 'clips', arr.length, 'symboles inconnus', [...bad], 'doublons', dup);
console.log(verbes.slice(0, 4).map(v => v.subj.join(' ')).join('\n'));
const used = new Set(arr.map(c => c.tr)); const chars = new Set([...arr.map(c => c.tr).join('')]); console.log([...chars].join(''));
