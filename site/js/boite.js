// La boîte aux lettres de la relecture : un dépôt GitHub privé où les avis partent tout seuls.
// La clé n'est jamais dans le code. Elle voyage dans le lien d'invitation (#relecture.CLE), n'ouvre que ce dépôt-là, et reste sur l'appareil.
const Boite = (() => {
  const RACINE = document.documentElement, DEPOT = RACINE.hasAttribute('data-web') ? RACINE.dataset.boite || '' : '', API = 'https://api.github.com/repos/', CLE = 'yalla.boite', HOTE = 'yalla.boite.hote', MOI = 'yalla.appareil';
  const lire = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, ecrire = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { } };
  const FORME = /^github_pat_\w{20,255}$/; let cle = lire(CLE), moi = lire(MOI);
  // le lien d'invitation : on range la clé, puis on l'efface de la barre d'adresse
  function arriver() { const k = location.hash.startsWith('#relecture.') ? location.hash.slice(11) : ''; if (!k) return; if (DEPOT && FORME.test(k)) { cle = k; ecrire(CLE, k); } history.replaceState(null, '', '#relecture'); }
  arriver(); addEventListener('hashchange', arriver);
  const b64 = t => { const u = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const appel = (chemin, k, o = {}) => fetch(API + chemin, { cache: 'no-store', ...o, headers: { authorization: 'Bearer ' + k, accept: 'application/vnd.github+json', ...(o.body ? { 'content-type': 'application/json' } : {}) } });
  const alea = () => [...crypto.getRandomValues(new Uint8Array(3))].map(x => x.toString(16).padStart(2, '0')).join('');
  // rend 'ok', 'attendre' (réseau, serveur occupé) ou 'refus' (clé expirée ou retirée)
  async function deposer(texte, message, k = cle) {
    if (!moi) { moi = alea(); ecrire(MOI, moi); } const nom = `retours/${moi}/${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}-${alea()}.txt`; let r;
    try { r = await appel(`${DEPOT}/contents/${nom}`, k, { method: 'PUT', body: JSON.stringify({ message, content: b64(texte) }) }); } catch (e) { return 'attendre'; }
    if (r.ok) return 'ok'; return r.status === 401 || r.status === 404 || (r.status === 403 && !r.headers.get('retry-after') && r.headers.get('x-ratelimit-remaining') !== '0') ? 'refus' : 'attendre';
  }
  // avant de faire un lien : la clé ouvre-t-elle la boîte, la boîte est-elle privée, et la clé n'ouvre-t-elle rien d'autre ?
  async function verifier(k) {
    if (!FORME.test(k)) return 'Ce n\'est pas la bonne sorte de clé. Elle commence par github_pat_.';
    try {
      const r = await appel(DEPOT, k); if (r.status === 401) return 'GitHub ne reconnaît pas cette clé. Recopie-la en entier.'; if (!r.ok) return `La clé ne voit pas le dépôt ${DEPOT}. Vérifie qu'il existe et que tu l'as choisi en créant la clé.`;
      if (!(await r.json()).private) return `Le dépôt ${DEPOT} est public : la voix de ta testeuse serait visible par tous. Rends-le privé d'abord.`;
      const site = RACINE.dataset.site.replace(/\/$/, '').split('/').pop(), t = await appel(`${DEPOT.split('/')[0]}/${site}/git/blobs`, k, { method: 'POST', body: '{"content":"essai"}' });
      if (t.ok) return 'Cette clé ouvre aussi tes autres dépôts : ne la partage pas. Supprime-la, puis refais-en une avec « Only select repositories ».';
      if (await deposer('Boîte prête.', 'La boîte est prête', k) !== 'ok') return 'La clé voit le dépôt mais ne peut pas y écrire. Il faut la permission « Contents : Read and write ».';
    } catch (e) { return 'GitHub ne répond pas. Vérifie ta connexion.'; }
    cle = k; ecrire(CLE, k); ecrire(HOTE, '1'); return '';
  }
  const lien = () => RACINE.dataset.site + '#relecture.' + cle;
  const page = () => {
    const nom = DEPOT.split('/')[1], neuve = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'Yalla, relecture', description: 'Laisse la relecture de Yalla arriver dans ' + nom, expires_in: '90', contents: 'write' });
    return `<section class="bande tete-page"><h1>Recevoir les relectures</h1><p>À faire une fois. Ensuite, tout ce que note ou enregistre la personne qui relit arrive tout seul dans ton dépôt privé.</p></section><section class="bande boite" id="boite">${!DEPOT ? '<p>Cette page ne marche que dans la version en ligne.</p>' : lire(HOTE) && cle ? `<h2>Ton lien est prêt</h2><p>Envoie-le seulement à la personne qui relit : ce lien permet de lire et d'écrire dans <b>${h(DEPOT)}</b>, et nulle part ailleurs.</p><p class="actions"><button class="go" data-b-lien>Envoyer le lien</button><button class="contour" data-b-refaire>Changer de clé</button></p><p class="aide">Pour couper l'accès, <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noopener">supprime la clé sur GitHub</a>.</p>`
      : `<ol><li><b>Le dépôt.</b> Il te faut un dépôt privé nommé <b>${h(nom)}</b>. <a href="https://github.com/new?name=${h(nom)}&visibility=private" target="_blank" rel="noopener">Le créer sur GitHub</a>, avec un fichier README.</li><li><b>La clé.</b> <a href="${h(neuve)}" target="_blank" rel="noopener">Ouvre cette page GitHub</a>, déjà remplie. Dans « Repository access », choisis <b>Only select repositories</b>, puis <b>${h(nom)}</b>. Vérifie que « Contents » est sur « Read and write », crée la clé et copie-la.</li><li><b>Le lien.</b> Colle la clé ici. Elle reste sur cet appareil et dans le lien.</li></ol>
      <form class="ecrire" data-b-form><label class="cache" for="b-cle">Clé GitHub</label><input id="b-cle" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"><button class="go">Créer le lien</button></form><p class="erreur" id="b-etat" role="status"></p>`}</section>`;
  };
  document.addEventListener('submit', async e => {
    if (!e.target.closest('[data-b-form]')) return; e.preventDefault(); const c = document.getElementById('b-cle'), b = e.target.querySelector('button'), t = document.getElementById('b-etat'); if (!c.value.trim() || b.disabled) return;
    b.disabled = true; t.textContent = 'Vérification…'; const pb = await verifier(c.value.trim()); b.disabled = false; if (pb) t.textContent = pb; else aller();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('#boite button'); if (!b) return;
    if ('bLien' in b.dataset) return Quotidien.inviter(); if ('bRefaire' in b.dataset) { ecrire(HOTE, ''); cle = ''; ecrire(CLE, ''); aller(); }
  });
  return { get prete() { return !!(DEPOT && cle); }, get hote() { return !!(cle && lire(HOTE)); }, deposer, lien, page };
})();
