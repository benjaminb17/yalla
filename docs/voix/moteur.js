// Voix en direct : transcription -> phonèmes -> son, sans serveur. Même modèle que les sons enregistrés.
// Modèle « tiny-voca neural levantine » (oddadmix, licence Apache 2.0), exécuté par onnxruntime-web 1.17.3 (MIT).
async function creerMoteur(base, progres) {
  const u = f => new URL(f, base).href;
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': u('ort-wasm-simd.wasm') };
  const M = await (await fetch(u('modele.json'))).json(); let n = 0;
  // les poids du modèle : quatre chaînes base64, chargées ensemble
  const bouts = await Promise.all([1, 2, 3, 4].map(async i => {
    const rep = await fetch(u('poids-' + i + '.json')); if (!rep.ok) throw new Error('voix ' + rep.status);
    const lit = rep.body.getReader(), d = new TextDecoder(); let t = '';
    for (; ;) { const { done, value } = await lit.read(); if (done) break; t += d.decode(value, { stream: true }); n += value.length; progres(n); }
    const b = atob(JSON.parse(t)), o = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) o[k] = b.charCodeAt(k); return o;
  }));
  const tout = new Uint8Array(bouts.reduce((a, b) => a + b.length, 0)); let k = 0; for (const b of bouts) { tout.set(b, k); k += b.length; }
  const S = await ort.InferenceSession.create(tout.buffer, { executionProviders: ['wasm'] });
  const ID = new Map(M.symboles.map((s, i) => [s, i])), I = a => new ort.Tensor('int64', BigInt64Array.from(a.map(BigInt)), [1, a.length]), F = v => new ort.Tensor('float32', [v], [1]);
  async function phrase(tr, v, vit) {
    const p = Phon.pourVoix(Phon.phonemes(tr)); if (p.sym.length < 4) return new Float32Array(0);
    const r = await S.run({ tokens: I(p.sym.map(x => ID.get(x) ?? 4)), stress: I(p.stress), voice: new ort.Tensor('int64', BigInt64Array.from([v === 'm' ? 0n : 1n]), [1]), speed: F(vit), pitch_range: F(1) });
    const a = r.audio.data; let i = 0, j = a.length - 1, e = 0, c = 0;
    while (i < j && Math.abs(a[i]) < .008) i++; while (j > i && Math.abs(a[j]) < .008) j--;
    const x = a.slice(Math.max(0, i - 1200), Math.min(a.length, j + 3600));
    for (const y of x) if (Math.abs(y) > .015) { e += y * y; c++; }
    const g = .13 / Math.sqrt(e / Math.max(1, c)); for (let q = 0; q < x.length; q++) { x[q] = Math.max(-.97, Math.min(.97, x[q] * g)); if (x.length - q < 480) x[q] *= (x.length - q) / 480; }
    return x;
  }
  return async (tr, v = 'f', vit = .95) => {
    const m = tr.match(/[^.?!]+[.?!]*/g) || [tr], s = []; for (const p of m) s.push(await phrase(p, v, vit));
    const vide = 24000 * .12 | 0, o = new Float32Array(s.reduce((t, x) => t + x.length + vide, 0)); let q = 0; for (const x of s) { o.set(x, q); q += x.length + vide; } return o;
  };
}
