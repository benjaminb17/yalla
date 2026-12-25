// L'oreille : juge une phrase dite au micro, entièrement sur l'appareil. Le modèle (67 Mo) n'est chargé que si l'élève l'active.
const Oreille = (() => {
  const CLE = 'yalla.oreille', MUET = 'yalla.muet', dispo = document.documentElement.hasAttribute('data-web') && 'Worker' in window && typeof WebAssembly === 'object' && 'OfflineAudioContext' in window;
  let W = null, n = 0, etat = 'repos', part = 0; const attente = new Map(), suivi = [], dit = () => suivi.forEach(f => f());
  const lire = k => { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }, ecrire = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { } };
  function demander(m, transfert = []) {
    if (!W) {
      W = new Worker('oreille/ouvrier.js', { type: 'module' });
      W.onmessage = ({ data }) => { if (data.total) { part = data.recu / data.total; return dit(); } const a = attente.get(data.id); if (!a) return; attente.delete(data.id); data.erreur ? a.non(new Error(data.erreur)) : a.ok(data.r); };
      W.onerror = () => { for (const a of attente.values()) a.non(new Error('oreille')); attente.clear(); W = null; };
    }
    return new Promise((ok, non) => { const id = ++n; attente.set(id, { ok, non }); W.postMessage({ id, liste: Object.values(MOT).map(x => x.tr), ...m }, transfert); });
  }
  async function charger() {
    if (!dispo || etat === 'charge' || etat === 'prete') return; etat = 'charge'; part = 0; dit();
    try { await demander({}); etat = 'prete'; ecrire(CLE, 1); } catch (e) { etat = 'panne'; if (W) W.terminate(); W = null; } dit();
  }
  const pcm = async b => (await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await b.arrayBuffer())).getChannelData(0).slice();
  return {
    dispo, charger, suivre: f => suivi.push(f), get etat() { return etat; }, get part() { return part; }, get active() { return dispo && !!lire(CLE); },
    // l'élève est dans le bus : on range les exercices oraux pendant une heure
    get muet() { return lire(MUET) > Date.now(); }, taire() { ecrire(MUET, Date.now() + 36e5); }, parler() { ecrire(MUET, 0); },
    oublier() { ecrire(CLE, 0); if (W) W.terminate(); W = null; etat = 'repos'; dit(); },
    // tr : la phrase attendue, ou plusieurs ; rend le verdict, et l'indice de la phrase reconnue quand il y en a plusieurs
    async juger(blob, tr) { const x = await pcm(blob); return demander({ pcm: x, tr }, [x.buffer]); }
  };
})();
