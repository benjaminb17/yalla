importScripts('../js/phon.js', 'ort.wasm.min.js', 'moteur.js');
let dire = null;
onmessage = async e => {
  const { id, base, tr, v, vit } = e.data;
  try {
    dire = dire || creerMoteur(base, n => postMessage({ recu: n })); const pcm = await (await dire)(tr, v, vit);
    postMessage({ id, pcm }, [pcm.buffer]);
  } catch (x) { dire = null; postMessage({ id, erreur: String(x && x.message || x) }); }
};
