// L'oreille : reconnaît les sons d'une phrase dite au micro, sur l'appareil, et la compare à ce qui était attendu.
// Modèle ZIPA (Zhu et al., ACL 2025), version compacte de Pronunciada, licence CC BY 4.0 ; exécuté par onnxruntime-web (MIT).
import * as ort from './ort.wasm.bundle.min.mjs';
import '../js/phon.js';
import '../js/juge.js';
const { JugeSon: J, Phon: P } = self, base = new URL('./', import.meta.url).href;
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = { wasm: base + 'ort-wasm-simd-threaded.wasm' };

// --- banc de filtres « kaldi » : 80 bandes, fenêtres de 25 ms toutes les 10 ms ---
const N = 512, L = 400, PAS = 160, FEN = Float32Array.from({ length: L }, (_, i) => Math.pow(.5 - .5 * Math.cos(2 * Math.PI * i / (L - 1)), .85)), mel = f => 1127 * Math.log(1 + f / 700);
const BANDES = (() => { const a = mel(20), b = mel(7600), d = (b - a) / 81; return Array.from({ length: 80 }, (_, k) => { const g = a + k * d, c = g + d, e = c + d, w = []; let i0 = -1; for (let i = 0; i < N / 2; i++) { const m = mel(i * 16000 / N); if (m > g && m < e) { if (i0 < 0) i0 = i; w.push(m <= c ? (m - g) / d : (e - m) / d); } } return [i0, w]; }); })();
const COS = new Float64Array(N / 2).map((_, i) => Math.cos(2 * Math.PI * i / N)), SIN = new Float64Array(N / 2).map((_, i) => Math.sin(2 * Math.PI * i / N)), RET = Uint16Array.from({ length: N }, (_, i) => { let r = 0; for (let b = 0; b < 9; b++) r |= (i >> b & 1) << (8 - b); return r; });
function traits(x) {
  const T = Math.floor((x.length + PAS / 2) / PAS), o = new Float32Array(T * 80), v = new Float64Array(L), re = new Float64Array(N), im = new Float64Array(N);
  for (let t = 0; t < T; t++) {
    let s = 0; for (let i = 0; i < L; i++) { let j = t * PAS + PAS / 2 - L / 2 + i; while (j < 0 || j >= x.length) j = j < 0 ? -j - 1 : 2 * x.length - 1 - j; s += v[i] = x[j]; }
    s /= L; for (let i = 0; i < L; i++) v[i] -= s; for (let i = L - 1; i > 0; i--) v[i] -= .97 * v[i - 1]; v[0] -= .97 * v[0];
    re.fill(0); im.fill(0); for (let i = 0; i < L; i++) re[RET[i]] = v[i] * FEN[i];
    for (let m = 2; m <= N; m <<= 1) for (let k = 0, q = N / m; k < N; k += m) for (let j = 0; j < m / 2; j++) { const c = COS[j * q], d = -SIN[j * q], a = k + j, b = a + m / 2, r = re[b] * c - im[b] * d, i = re[b] * d + im[b] * c; re[b] = re[a] - r; im[b] = im[a] - i; re[a] += r; im[a] += i; }
    for (let k = 0; k < 80; k++) { const [i0, w] = BANDES[k]; let e = 0; for (let i = 0; i < w.length; i++) e += w[i] * (re[i0 + i] ** 2 + im[i0 + i] ** 2); o[t * 80 + k] = Math.log(Math.max(e, 1.1920929e-7)); }
  }
  return [o, T];
}
// garde la parole, retire les silences des bords, met au même volume ; rend null si l'on n'a rien dit
function parole(x) {
  const h = 320, n = Math.floor(x.length / h), e = new Float32Array(n); for (let k = 0; k < n; k++) { let s = 0; for (let i = 0; i < h; i++) s += x[k * h + i] ** 2; e[k] = Math.sqrt(s / h); }
  const tri = [...e].sort((a, b) => a - b), fond = tri[n * .1 | 0] || 0, haut = tri[Math.max(0, n - 3)] || 0; if (n < 8 || haut < .004 || haut < fond * 2.5) return null;
  const s = Math.max(fond * 2.2, haut * .06); let a = 0, b = n - 1; while (a < n && !(e[a] > s && e[a + 1] > s)) a++; while (b > a && !(e[b] > s && e[b - 1] > s)) b--; if (b - a < 4) return null;
  a = Math.max(0, a - 6); b = Math.min(n, b + 9); const y = x.slice(a * h, b * h); let r = 0, c = 0; for (let k = a; k < Math.min(n, b); k++) if (e[k] > s) { r += e[k] ** 2; c++; }
  const g = .1 / Math.sqrt(r / Math.max(1, c)), o = new Float32Array(y.length + 9600); for (let i = 0; i < y.length; i++) o[4800 + i] = Math.max(-1, Math.min(1, y[i] * g)); return o;
}
let O, S, cours = [], pret = null;
async function preparer(liste) {
  const M = await (await fetch(base + 'oreille.json')).json(), tout = new Uint8Array(M.octets), bout = Math.ceil(M.octets / M.parts); let recu = 0;
  await Promise.all(Array.from({ length: M.parts }, async (_, i) => { const r = await fetch(base + `poids-${i + 1}.bin`); if (!r.ok) throw new Error('oreille ' + r.status); const b = new Uint8Array(await r.arrayBuffer()); tout.set(b, i * bout); postMessage({ recu: recu += b.length, total: M.octets }); }));
  S = await ort.InferenceSession.create(tout, { executionProviders: ['wasm'] }); O = J.creer(M.symboles); cours = liste.map(t => J.attendu(P, t));
}
const voisins = A => cours.filter(x => Math.abs(x.ph.length - A.ph.length) < 3 && x.ph.join() !== A.ph.join() && J.distance(x.ph, A.ph) <= 2);
onmessage = async ({ data: { id, liste, pcm, tr } }) => {
  try {
    await (pret = pret || preparer(liste)); if (!pcm) return postMessage({ id, r: { etat: 'prete' } });
    const x = parole(pcm); if (!x) return postMessage({ id, r: { etat: 'rien' } });
    const [f, T] = traits(x), out = await S.run({ x: new ort.Tensor('float32', f, [1, T, 80]), x_lens: new ort.Tensor('int64', BigInt64Array.from([BigInt(T)]), [1]) }), y = out[S.outputNames[0]], H = O.entendre(y.data, y.dims[1]);
    if (!Array.isArray(tr)) { const A = J.attendu(P, tr); return postMessage({ id, r: J.verdict(O, H, A, voisins(A)) }); }
    const L = tr.map(t => J.attendu(P, t)), e = L.map(A => O.ecart(H, A.ph)), i = e.indexOf(Math.min(...e)); postMessage({ id, r: { ...J.verdict(O, H, L[i]), i } });
  } catch (e) { if (!S) pret = null; postMessage({ id, erreur: String(e && e.message || e) }); }
};
