// La relecture : une personne qui parle libanais passe le cours en revue, note ou dit ce qui cloche, enregistre les mots avec sa voix,
// puis tout part : tout seul si le lien d'invitation contient une boîte (boite.js), sinon en un fichier quand elle le décide.
const Relecture = (() => {
  const QUOI = ['La voix', 'La transcription', 'L\'arabe', 'Le français', 'Ça ne se dit pas comme ça'], ACC = '_accord', GEN = '_general';
  let A = new Map(), base = null, sect = null, pos = -1, libre = null, brouillon = {}, fichier = null, lu = null;

  // --- rangement : deux tiroirs, les avis et les enregistrements ---
  const ouvrir = () => base = base || new Promise((ok, non) => { const r = indexedDB.open('yalla-relecture', 1); r.onupgradeneeded = () => { r.result.createObjectStore('avis', { keyPath: 'id' }); r.result.createObjectStore('sons'); }; r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
  const faire = async (t, mode, f) => { const b = await ouvrir(); return new Promise((ok, non) => { const x = b.transaction(t, mode), q = f(x.objectStore(t)); x.oncomplete = () => ok(q && q.result); x.onerror = x.onabort = () => non(x.error); }); };
  const lire = () => lu = lu || (async () => { for (const a of await faire('avis', 'readonly', s => s.getAll())) A.set(a.id, a); await reprendreAnciennes(); })().catch(() => { });
  const garder = async a => { A.set(a.id, a); fichier = null; try { await faire('avis', 'readwrite', s => s.put(a)); if (a.t > (a.envoye || 0)) bientot(); } catch (e) { dire('Cet avis n\'a pas pu être enregistré : la mémoire du navigateur est pleine ou bloquée.'); throw e; } };
  const sonLire = k => faire('sons', 'readonly', s => s.get(k)), sonOter = k => faire('sons', 'readwrite', s => s.delete(k));
  const sonGarder = async (k, b) => faire('sons', 'readwrite', s => s.put({ type: b.type, t: Date.now(), octets: b.octets }, k)), enBlob = x => new Blob([x.octets], { type: x.type });
  // les erreurs notées avec l'ancienne version du drapeau
  async function reprendreAnciennes() { let l = []; try { l = JSON.parse(localStorage.getItem('yalla.corr') || '[]'); } catch (e) { } for (const c of l) if (MOT[c.id] && !A.has('m:' + c.id)) await garder({ id: 'm:' + c.id, sig: signe(un('m:' + c.id)), ok: false, quoi: [[4], [3], [1], [2], [0]][c.motif] || [], note: c.note || '', t: Date.now() }); try { localStorage.removeItem('yalla.corr'); } catch (e) { } }

  // --- ce qu'il y a à relire ---
  const signe = x => { let n = 7; for (const c of JSON.stringify([x.ar, x.tr, x.fr, x.note || '', x.formes || 0, x.textes || 0])) n = (n * 31 + c.codePointAt(0)) >>> 0; return n.toString(36); };
  let S = null, tous = null;
  function sections() {
    if (S) return S; const m = i => ({ ...MOT[i], id: 'm:' + i }), vus = new Set(Object.values(MOT).map(x => x.tr)), sons = [];
    for (const x of [...COURS.sons.flatMap(o => [...o.ex, ...o.p.flat()]), ...COURS.depart.flatMap(d => d.mots), ...COURS.lettres.filter(l => l.ex).map(l => l.ex)]) if (!vus.has(x.tr)) { vus.add(x.tr); sons.push({ ...x, id: 's:' + x.tr }); }
    S = COURS.unites.map(u => ({ id: u.id, t: `${u.theme}, ${u.lieu}`, l: [...u.lecons.flatMap(l => l.items.map(m)), ...u.dial.l.map((l, i) => ({ ...l, id: `d:${u.id}:${i}`, avant: i ? u.dial.l[i - 1] : null, dial: u.dial.t })), { id: 'f:' + u.id, tr: u.fiche.t, fr: 'Point de langue', textes: u.fiche.p, tableau: u.fiche.tab }] }));
    S.splice(1, 0, { id: 'sons', t: 'Mots des leçons de sons', l: sons });
    for (const l of COURS.lexique) S.push({ id: 'l-' + l.t, t: 'Lexique : ' + l.t, l: l.items.map(m) });
    S.push({ id: 'verbes', t: 'Verbes', l: [...COURS.verbes, ...COURS.pseudo].flatMap(v => [['pres', 'au présent'], ['passe', 'au passé']].filter(([k]) => v[k]).map(([k, t]) => ({ id: `v:${v.base}:${k}`, tr: v.base, fr: `${v.fr}, ${t}`, formes: v[k] }))) });
    tous = new Map(S.flatMap(s => s.l.map(x => [x.id, x]))); return S;
  }
  const un = id => (sections(), tous.get(id));
  const avis = x => { const a = A.get(x.id); return a && a.sig === signe(x) && a.ok !== undefined ? a : null; };      // un élément corrigé depuis redevient à relire
  const compte = l => ({ n: l.length, vus: l.filter(avis).length, non: l.filter(x => { const a = avis(x); return a && a.ok === false; }).length });
  // --- la voix : les phrases à enregistrer, les plus utiles d'abord (mots qui opposent deux sons, puis les dialogues, puis le reste) ---
  let voie = null;
  function liste() {
    sections(); const par = new Map(); for (const x of tous.values()) if (!x.formes && !x.textes && !par.has(x.tr)) par.set(x.tr, x);
    const ordre = [...COURS.sons.flatMap(o => [...o.p.flat(), ...o.ex]), ...COURS.depart.flatMap(d => d.mots)].map(x => x.tr), n = new Set(ordre).size;
    return { l: [...new Set([...ordre, ...COURS.unites.flatMap(u => u.dial.l.map(x => x.tr)), ...par.keys()])].map(t => par.get(t)).filter(Boolean), n };
  }
  const dite = x => (A.get(x.id) || {}).voix;
  const vrais = () => [...A.values()].filter(a => a.id[0] !== '_'), nouveaux = () => [...A.values()].filter(a => a.t > (a.envoye || 0));

  // --- écran ---
  const z = () => document.getElementById('relecture');
  // --- questions posées à la personne qui relit (sons/questions.json, fabriqué par build/questions.py) : un choix, ou « Autre » avec un mot ou une note vocale ---
  let Q = null, quest = null; const poserQ = async () => Q = Q || await fetch('sons/questions.json').then(r => r.ok ? r.json() : []).catch(() => []), reste = () => (Q || []).filter(q => !(A.get(q.id) || {}).rep);
  function question() {
    const q = quest.l[quest.i], a = A.get(q.id) || {}; entete(false);
    z().innerHTML = `<div class="tete"><button data-r-retour>${ic('retour')}Sommaire</button><h2>Questions</h2><small>${quest.i + 1} sur ${quest.l.length}</small></div><div class="relu"><h2>${h(q.q)}</h2>
      ${q.tr ? `<div class="mot"><p class="ar grand" lang="ar" dir="rtl">${h(q.ar)}</p><p class="lb" dir="ltr">${h(q.tr)}</p><p class="sens">${h(q.fr)}</p>${q.v ? `<p class="sons"><button class="ecouter" data-son="${h(q.tr)}" data-v="${q.v}">${ic('son')}Écouter</button></p>` : ''}</div>` : ''}
      ${q.essai ? `<p class="sons essais">${q.essai.map((_, i) => `<button class="ecouter" data-r-essai="${i}">${ic('son')}Voix ${i + 1}</button>`).join('')}</p>` : ''}
      <div class="reponses">${q.ch.map(c => `<button data-r-rep="${h(c)}" aria-pressed="${a.rep === c}">${h(c)}</button>`).join('')}${q.autre ? `<button data-r-autre aria-pressed="${a.rep === 'Autre'}">Autre chose</button>` : ''}</div>
      ${quest.autre || a.rep === 'Autre' ? `<div class="autre">${saisie(a, q.id)}<p class="actions"><button class="go" data-r-rep="Autre">Noter et continuer</button></p></div>` : ''}
      <p class="actions fin"><button class="passer" data-r-qva="-1" ${quest.i ? '' : 'disabled'}>Précédent</button><button class="passer" data-r-qva="1">Passer</button></p>${depart()}</div>`;
  }
  function suivante(d = 1) { quest.i += d; quest.autre = false; Son.stop(); if (quest.i >= quest.l.length) { quest = null; dire('C\'était la dernière question. Merci !'); scrollTo(0, 0); return peindre(); } question(); scrollTo(0, 0); }
  async function peindre() {
    await lire(); if (!z()) return; if (sect && !libre) return fiche(); if (voie && !libre) return studio(); if (quest && !libre) return question(); entete(true); await poserQ(); if (!z() || sect || voie || quest) return;
    const L = sections(), T = compte(L.flatMap(s => s.l)), V = liste(), dits = V.l.filter(dite).length, neufs = nouveaux().length;
    z().innerHTML = `<div class="avancement"><div><b>${T.vus}</b><span>relus sur ${T.n}</span></div><div><b>${T.non}</b><span>à corriger</span></div><div><b>${dits}</b><span>dits avec ta voix</span></div></div>
      <p class="actions"><button class="go grand" data-r-suite>${T.vus ? 'Continuer' : 'Commencer'}</button>${seule() ? '' : `<button class="contour" data-r-envoi ${neufs ? '' : 'disabled'}>${neufs ? `Envoyer mon retour (${neufs})` : 'Rien à envoyer'}</button>`}</p>${depart()}
      <p class="aide">Tu peux t'arrêter quand tu veux${seule() ? ' et reprendre plus tard sur cet appareil.' : ' : tout est gardé sur cet appareil. Envoie ton retour avant une longue pause : certains navigateurs effacent tout après une semaine sans visite.'} ${!seule() && vrais().some(a => a.envoye) && !neufs ? '<button class="lien" data-r-tout>Renvoyer tout</button>' : ''}</p>
      ${reste().length ? `<div class="preter"><h2>${reste().length > 1 ? `${reste().length} questions pour toi` : 'Une question pour toi'}</h2><p>Des mots et des voix ont changé après une première relecture. Dis si c'est mieux : une réponse à toucher à chaque fois.</p><p class="actions"><button class="go" data-r-questions>Répondre</button></p></div>` : ''}
      ${sansFichier() ? `<p class="aide">Ici, ton retour se copie en texte. Pour enregistrer ta voix et envoyer un fichier, passe par la <a href="${EN_LIGNE}" target="_blank" rel="noopener">version en ligne</a>.</p>` : Micro.absent ? '' : `<div class="preter"><h2>Prête ta voix</h2><p>La voix de l'appli est artificielle. En disant les phrases toi-même, tu peux la remplacer ou aider à l'améliorer. Les ${V.n} premiers mots sont les plus utiles : ils opposent les sons que l'appli distingue mal.</p><p class="actions"><button class="contour" data-r-studio>${dits ? `Continuer (${dits} sur ${V.l.length})` : 'Enregistrer des mots'}</button></p>${A.has(ACC) ? `<p class="aide">${accords()} <button class="lien" data-r-accord>Changer</button></p>` : ''}</div>`}
      <div class="sections">${L.map((s, i) => { const c = compte(s.l); return `<button data-r-sect="${i}"><b>${h(s.t)}</b><small>${c.vus} sur ${c.n}${c.non ? `, ${c.non} à corriger` : ''}</small><i><s style="width:${c.vus / c.n * 100}%"></s></i></button>`; }).join('')}</div>
      <h2>Une remarque générale ?</h2><div class="remarque">${saisie(A.get(GEN) || {}, GEN)}<button class="contour" data-r-general>Enregistrer la remarque</button></div>`;
    brouillon = {}; if (!seule()) preparer(neufs ? false : true);
  }
  const saisie = (a, id) => `<label class="cache" for="r-note">Ta remarque</label><textarea id="r-note" rows="3" maxlength="1500" placeholder="Écris en deux mots, en français, en arabe ou en arabizi">${h(a.note || '')}</textarea><div class="vocal" data-r-pour="${h(id)}" data-r-quoi="vocal">${etatSon(a.vocal, 'vocal')}</div>`;
  // dans Claude, la page ne peut pas créer de fichier : le retour se copie en texte, sans enregistrement
  const sansFichier = () => !Quotidien.WEB, EN_LIGNE = 'https://benjaminb17.github.io/yalla/#relecture';
  const etatSon = (a, k) => Micro.absent || sansFichier() ? '' : a ? `<button class="ecouter" data-r-ecoute>${ic('son')}${k === 'voix' ? 'Ta voix' : 'Ta note vocale'}</button><button class="lien" data-r-micro>Refaire</button><button class="lien" data-r-oter>Effacer</button>` : `<button class="micro" data-r-micro>${ic('micro')}<span>${k === 'voix' ? 'Le dire avec ma voix' : 'Laisser une note vocale'}</span></button>`;
  const voixs = x => x.formes || x.textes ? '' : Son.voix(x.tr).filter(v => !x.g || x.g === v).map(v => `<button class="ecouter" data-son="${h(x.tr)}" data-v="${v}">${ic('son')}${v === 'f' ? 'Femme' : 'Homme'}</button>`).join('');
  function corps(x) {
    if (x.formes) return `<h2 class="petit">${h(x.fr)}</h2><table class="conj"><tbody>${x.formes.map(([a, t], i) => `<tr><td>${PRON[i]}<small>${PRON_FR[i]}</small></td><td><b>${h(t)}</b><span lang="ar" dir="rtl">${h(a)}</span></td><td>${bouton(t, ['m', 'm', 'f', 'm', 'f', '', '', ''][i])}</td></tr>`).join('')}</tbody></table>`;
    if (x.textes) return `<h2>${h(x.tr)}</h2>${x.textes.map(t => `<p>${h(t)}</p>`).join('')}<div class="scroll"><table><tbody>${x.tableau.map(r => `<tr>${r.map(c => `<td>${h(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    return `${x.dial ? `<p class="aide">${h(x.dial)}. ${h(x.qui)} parle.${x.avant ? ` Juste avant : « ${h(x.avant.tr)} »` : ''}</p>` : ''}<div class="mot"><p class="ar grand" lang="ar" dir="rtl">${h(x.ar)}</p><p class="lb" dir="ltr">${h(x.tr)}</p><p class="sens">${h(x.fr)}</p>${x.note ? `<p class="aide">${h(x.note)}</p>` : ''}<p class="sons">${voixs(x)}</p></div><div class="vocal" data-r-pour="${h(x.id)}" data-r-quoi="voix">${etatSon((A.get(x.id) || {}).voix, 'voix')}</div>`;
  }
  const entete = o => { const t = document.querySelector('.tete-page'); if (t && z() && !z().closest('dialog')) t.hidden = !o; };
  function studio() {
    const { l } = voie, x = l[voie.i], a = dite(x); entete(false);
    z().innerHTML = `<div class="tete"><button data-r-retour>${ic('retour')}Sommaire</button><h2>Ta voix</h2><small>${l.filter(dite).length} sur ${l.length}</small></div><div class="relu studio"><div class="mot"><p class="ar grand" lang="ar" dir="rtl">${h(x.ar)}</p><p class="lb" dir="ltr">${h(x.tr)}</p><p class="sens">${h(x.fr)}</p></div>
      <div class="oral" data-r-pour="${h(x.id)}" data-r-quoi="voix"><button class="bouche" data-r-dire aria-label="Enregistrer">${ic('micro')}</button><p class="etat" role="status">${a ? 'Enregistré. Touche le micro pour refaire' : 'Touche le micro et dis-le comme dans la vraie vie'}</p></div>
      <p class="actions fin"><button class="passer" data-r-avant aria-label="Précédent" ${voie.i ? '' : 'disabled'}>${ic('retour')}</button>${a ? `<button class="contour" data-r-rejoue>${ic('son')}Réécouter</button><button class="go" data-r-apres>Suivant</button>` : '<button class="passer" data-r-apres="1">Passer</button>'}</p>${voie.i ? '' : '<p class="aide">Dans un endroit calme, le téléphone à une vingtaine de centimètres. « Suivant » lance tout de suite l\'enregistrement d\'après. Si la phrase écrite est fausse, passe-la : tu pourras la corriger dans la relecture.</p>'}${depart()}</div>`;
  }
  async function enregistrerVoie() {
    if (Micro.actif) return Micro.fin(); try { await accord(); } catch (e) { return; } if (!voie) return;
    const x = voie.l[voie.i], c = z().querySelector('.oral'), b = c.querySelector('button'), t = c.querySelector('.etat'); Son.stop();
    try {
      await Micro.debut(async (blob, entendu) => {
        b.classList.remove('vif'); if (entendu === false) { if (c.isConnected) t.textContent = 'Rien entendu. Touche le micro pour recommencer'; return; }
        if (!c.isConnected) return; if (await poser(x.id, 'voix', blob) && voie && c.isConnected) { studio(); Son.jouerBlob(blob); }
      }, { brut: true, max: 9000, niveau: v => b.style.setProperty('--n', v.toFixed(2)) }); b.classList.add('vif'); t.textContent = 'Parle maintenant';
    } catch (e) { t.textContent = 'Le micro n\'est pas disponible. Autorise-le dans les réglages du navigateur, puis recharge la page.'; }
  }
  function fiche() {
    entete(false);
    const x = libre || sect.l[pos], a = A.get(x.id) || {}, faux = brouillon.id === x.id ? brouillon.faux : a.ok === false && avis(x); if (brouillon.id !== x.id) brouillon = { id: x.id, faux, quoi: new Set(faux ? a.quoi : []) };
    z().innerHTML = `${libre ? '' : `<div class="tete"><button data-r-retour>${ic('retour')}Sommaire</button><h2>${h(sect.t)}</h2><small>${pos + 1} sur ${sect.l.length}</small></div>`}<div class="relu">${corps(x)}
      ${faux ? `<fieldset class="quoi"><legend>Qu'est-ce qui cloche ?</legend>${QUOI.map((t, i) => `<button type="button" data-r-q="${i}" aria-pressed="${brouillon.quoi.has(i)}">${t}</button>`).join('')}</fieldset>${saisie(a, x.id)}<p class="actions fin"><button class="passer" data-r-annule>Annuler</button><button class="go" data-r-faux>${libre ? 'Noter' : 'Noter et continuer'}</button></p>`
        : `<p class="actions fin"><button class="contour" data-r-cloche>À corriger</button><button class="go" data-r-juste>${ic('oui')}Tout est juste</button></p>${libre ? '' : `<p class="actions fin"><button class="passer" data-r-prec ${pos ? '' : 'disabled'}>Précédent</button><button class="passer" data-r-saute>Passer</button></p>`}`}${libre ? '' : depart()}</div>`;
  }
  const montrer = () => { fiche(); if (!libre) scrollTo(0, 0); const x = libre || sect.l[pos]; if (!x.formes && !x.textes) Son.jouer(x.tr, { v: x.g === 'm' ? 'm' : 'f' }).catch(() => { }); };
  function avancer(d = 1) {
    if (libre) return fermerLibre(); brouillon = {}; pos += d; if (pos >= sect.l.length) { dire(`« ${sect.t} » est terminé. Merci !`); sect = null; pos = -1; scrollTo(0, 0); return peindre(); } montrer();
  }
  function partir(s) { sect = s; const i = s.l.findIndex(x => !avis(x)); pos = i < 0 ? 0 : i; brouillon = {}; montrer(); }

  // --- le drapeau, pendant une leçon ou dans le lexique : la même fiche, dans une fenêtre ---
  let page = null;
  const fermerLibre = () => { const d = document.querySelector('dialog.relire'); if (d) d.close(); };
  async function signaler(id) {
    await lire(); const x = un('m:' + id) || un(id); if (!x) return; Son.stop(); const d = document.createElement('dialog'); d.className = 'signal relire'; page = z(); if (page) page.id = ''; d.innerHTML = '<div id="relecture"></div>';
    libre = x; brouillon = { id: x.id, faux: true, quoi: new Set((avis(x) || {}).quoi || []) }; d.addEventListener('keydown', e => e.stopPropagation());
    d.onclose = () => { Micro.fin(); libre = null; brouillon = {}; d.remove(); if (page) page.id = 'relecture'; page = null; }; document.body.append(d); fiche(); d.showModal();
  }

  // --- micro ---
  const accords = () => { const c = A.get(ACC) || {}, l = [c.appli && 'dans l\'appli', c.voix && 'pour améliorer la voix artificielle', c.juge && 'pour améliorer la correction'].filter(Boolean); return l.length ? `Ta voix peut servir ${l.join(', ')}.` : 'Ta voix sert seulement à montrer ce qui cloche.'; };
  // rien n'est coché d'avance ; chaque usage a son propre accord, et tout reste modifiable jusqu'à l'envoi et après
  async function accord(encore) {
    const c = A.get(ACC); if (c && !encore) return; const d = document.createElement('dialog'), v = c || {}; d.className = 'signal accord';
    d.innerHTML = `<form method="dialog"><h2>Que peut-on faire de ta voix ?</h2><p>L'appli est publique : toute personne qui a le lien peut l'utiliser. Coche ce que tu acceptes.</p>
      <label><input type="checkbox" name="appli" ${v.appli ? 'checked' : ''}><span><b>La mettre dans l'appli</b>Les élèves entendent tes enregistrements à la place de la voix artificielle.</span></label>
      <label><input type="checkbox" name="voix" ${v.voix ? 'checked' : ''}><span><b>Entraîner la voix artificielle</b>Elle peut finir par ressembler à la tienne et dire des phrases que tu n'as jamais dites.</span></label>
      <label><input type="checkbox" name="juge" ${v.juge ? 'checked' : ''}><span><b>Améliorer la correction des élèves</b>L'appli apprend à mieux reconnaître les sons. On n'y entend pas ta voix.</span></label>
      <p class="aide">Si tu ne coches rien, tes enregistrements servent seulement à montrer ce qui cloche. Tu peux changer d'avis : on les retire de la version suivante, mais ce que quelqu'un a déjà téléchargé ne se rattrape pas.</p><p class="actions"><button class="passer" value="">Annuler</button><button class="go" value="oui">Enregistrer mon choix</button></p></form>`;
    document.body.append(d); d.showModal(); await new Promise(ok => d.onclose = ok); const n = k => d.querySelector(`[name=${k}]`).checked; d.remove(); if (d.returnValue !== 'oui') throw new Error('sans réponse'); await garder({ id: ACC, appli: n('appli'), voix: n('voix'), juge: n('juge'), t: Date.now() });
  }
  async function poser(id, k, blob) {
    try { const octets = await blob.arrayBuffer(); if (octets.byteLength < 400) return false; await sonGarder(id + '|' + k, { type: blob.type, octets }); await garder({ ...(A.get(id) || { id, sig: un(id) ? signe(un(id)) : '' }), [k]: 1, t: Date.now() }); return true; } catch (e) { dire('L\'enregistrement n\'a pas pu être gardé.'); return false; }
  }
  async function enregistrer(b) {
    if (Micro.actif) return Micro.fin(); const c = b.closest('[data-r-pour]'), id = c.dataset.rPour, k = c.dataset.rQuoi, note = k === 'vocal'; if (!note) try { await accord(); } catch (e) { return; }
    Son.stop();
    try {
      await Micro.debut(async (blob, entendu) => {
        const ok = (note || entendu !== false) && await poser(id, k, blob); if (!ok && !note) dire('Rien entendu. Réessaie un peu plus près du micro.');
        if (c.isConnected) { c.innerHTML = etatSon((A.get(id) || {})[k], k); if (ok && !note) Son.jouerBlob(blob); }
      }, { brut: !note, max: note ? 90000 : 8000, auto: !note, niveau: x => c.style.setProperty('--n', x.toFixed(2)) });
      c.innerHTML = `<button class="micro vif" data-r-micro>${ic('stop')}<span>${note ? 'Je t\'écoute. Touche pour finir' : 'Dis-le maintenant'}</span></button>`;
    } catch (e) { c.innerHTML = '<p class="aide">Le micro n\'est pas disponible. Autorise-le dans les réglages du navigateur, puis recharge la page.</p>'; }
  }

  // --- envoi au fil de l'eau : 12 s après le dernier avis, une minute au plus tard, puis dès que le réseau le permet ---
  let minuteur = 0, premier = 0, enVol = false, etatVol = '', essais = 0; const seule = () => Boite.prete && etatVol !== 'refus', TAILLE = 5e6;
  const mots = () => { const n = nouveaux().length; return etatVol === 'refus' ? 'L\'envoi automatique ne marche plus. Envoie ton retour avec le bouton, et préviens la personne qui t\'a partagé Yalla.' : enVol ? 'Envoi en cours…' : !n ? (vrais().length ? 'Tout est bien arrivé. Tu peux fermer la page.' : 'Tes réponses partiront toutes seules.') : etatVol === 'attendre' ? `En attente : ${n}. Ça partira dès que le réseau revient.` : `En attente : ${n}. Ça part tout seul.`; };
  const depart = () => Boite.prete ? `<p class="aide envoi" data-r-etat>${mots()}</p>` : '', montrerEtat = () => document.querySelectorAll('[data-r-etat]').forEach(p => p.textContent = mots());
  function bientot(d = 12000) { if (!Boite.prete || etatVol === 'refus') return; const t = Date.now(); premier = premier || t; clearTimeout(minuteur); minuteur = setTimeout(partirSeul, Math.max(0, Math.min(d, premier + 60000 - t))); montrerEtat(); }
  async function partirSeul() {
    clearTimeout(minuteur); if (enVol || !Boite.prete || etatVol === 'refus') return; await lire(); if (!nouveaux().length) return montrerEtat();
    enVol = true; premier = 0; montrerEtat(); let r = 'attendre'; const P = await composer(nouveaux(), TAILLE).catch(() => null);
    if (P) r = await Boite.deposer(P.corps, P.message); if (r === 'ok') for (const a of P.l) if (A.get(a.id) === a) await garder({ ...a, envoye: P.t }).catch(() => { });
    enVol = false; const change = etatVol !== r && r === 'refus'; etatVol = r; montrerEtat(); if (change && z() && !sect && !voie) peindre();
    if (r === 'ok') { essais = 0; if (nouveaux().length) bientot(1500); } else if (r === 'attendre') { premier = Date.now(); clearTimeout(minuteur); minuteur = setTimeout(partirSeul, Math.min(6e5, 2e4 * 2 ** essais++)); }
  }
  addEventListener('online', () => { essais = 0; partirSeul(); }); document.addEventListener('visibilitychange', () => { if (Boite.prete && lu) partirSeul(); });

  // --- envoi : un seul fichier texte, lisible en haut, avec les enregistrements en bas ---
  const b64 = o => { const u = new Uint8Array(o); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const ligne = a => { const x = un(a.id); if (a.rep) return `- ${((Q || []).find(q => q.id === a.id) || {}).q || a.id} ${((Q || []).find(q => q.id === a.id) || {}).tr || ''} -> ${a.rep}${a.note ? ` : ${a.note}` : ''}${a.vocal ? ' [note vocale]' : ''}`; return x ? `- ${x.tr}${x.ar ? ` (${x.ar}, « ${x.fr} »)` : ` (${x.fr})`} : ${(a.quoi || []).map(i => QUOI[i].toLowerCase()).join(', ') || 'à revoir'}.${a.note ? ` ${a.note}` : ''}${a.vocal ? ' [note vocale]' : ''}` : `- ${a.id} : ${a.note || ''}`; };
  function resume(l) {
    const T = compte(sections().flatMap(s => s.l)), non = l.filter(a => a.ok === false), g = l.find(a => a.id === GEN), acc = A.get(ACC);
    return [`Relecture de Yalla, le ${new Date().toLocaleDateString('fr-FR')}`, `${T.vus} éléments relus sur ${T.n}, ${T.non} à corriger. Dans cet envoi, avis : ${l.filter(a => a.ok !== undefined).length}, phrases enregistrées : ${l.filter(a => a.id !== ACC && a.voix).length}.`, acc ? `Accord pour la voix : dans l'appli ${acc.appli ? 'oui' : 'non'}, entraîner la voix artificielle ${acc.voix ? 'oui' : 'non'}, améliorer la correction ${acc.juge ? 'oui' : 'non'}.` : '', g && (g.note || g.vocal) ? `Remarque générale : ${g.note || ''}${g.vocal ? ' [note vocale]' : ''}` : '', l.some(a => a.rep) ? '\nRéponses\n' + l.filter(a => a.rep).map(ligne).join('\n') : '', non.length ? '\nÀ corriger\n' + non.map(ligne).join('\n') : ''].filter(Boolean).join('\n');
  }
  async function preparer(tout) {
    const l = tout ? [...A.values()] : nouveaux(); fichier = null; if (!l.length) return; const P = await composer(l, Infinity);
    fichier = { ...P, f: new File([P.corps], `yalla-relecture-${Mem.jour()}.txt`, { type: 'text/plain' }) };
  }
  // max : au-delà de cette taille de sons, le reste attend l'envoi suivant
  async function composer(liste, max) {
    const l = [], sons = {}, t = Date.now(); let poids = 0;
    for (const a of liste) { if (poids > max) break; l.push(a); if (a.id !== ACC) for (const k of ['voix', 'vocal']) if (a[k]) { const s = await sonLire(a.id + '|' + k).catch(() => null); if (s) { sons[a.id + '|' + k] = { type: s.type, b64: b64(s.octets) }; poids += s.octets.byteLength; } } }
    const texte = resume(l), D = { yallaRelecture: 1, le: new Date().toISOString(), accord: (({ appli = false, voix = false, juge = false }) => ({ appli, voix, juge }))(A.get(ACC) || {}), avis: l.filter(a => a.id !== ACC).map(a => { const x = un(a.id); return { ...a, ...(x ? { tr: x.tr, ar: x.ar, fr: x.fr } : {}) }; }), sons };
    return { l, t, texte, corps: texte + '\n\n=== Données pour la mise à jour, à laisser telles quelles ===\n' + JSON.stringify(D), message: `Avis : ${l.filter(a => a.ok !== undefined).length}, phrases dites : ${l.filter(a => a.id !== ACC && a.voix).length}${l.some(a => a.rep) ? `, réponses : ${l.filter(a => a.rep).length}` : ''}` };
  }
  async function envoyer() {
    if (!fichier) await preparer(!nouveaux().length); const F = fichier; if (!F) return; let mode = 'fichier';
    if (sansFichier()) {
      try { await navigator.clipboard.writeText(F.texte); mode = 'texte'; }
      catch (e) { const d = document.createElement('dialog'); d.className = 'signal'; d.innerHTML = `<form method="dialog"><h2>Copie ce texte</h2><textarea rows="10" readonly>${h(F.texte)}</textarea><p class="actions"><button class="passer" value="">Annuler</button><button class="go" value="oui">C'est copié</button></p></form>`; document.body.append(d); d.showModal(); d.querySelector('textarea').select(); await new Promise(ok => d.onclose = ok); d.remove(); if (d.returnValue !== 'oui') return; mode = 'texte'; }
    }
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [F.f] })) try { await navigator.share({ files: [F.f] }); mode = 'partage'; } catch (e) { if (e.name === 'AbortError') return; }
    if (mode === 'fichier') { const a = document.createElement('a'); a.href = URL.createObjectURL(F.f); a.download = F.f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    for (const a of F.l) if (A.get(a.id) === a) await garder({ ...a, envoye: F.t }).catch(() => { });
    dire(mode === 'texte' ? 'Retour copié. Colle-le dans un message.' : mode === 'partage' ? 'Merci ! Tes prochains avis partiront dans un nouvel envoi.' : `Le fichier ${F.f.name} est dans tes téléchargements. Envoie-le à la personne qui t'a partagé Yalla.`); if (!sect) peindre();
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || !b.closest('#relecture')) return; const D = b.dataset, x = libre || (sect && sect.l[pos]);
    if ('rMicro' in D) return enregistrer(b);
    if ('rEcoute' in D || 'rOter' in D) { const c = b.closest('[data-r-pour]'), k = c.dataset.rPour + '|' + c.dataset.rQuoi; if ('rEcoute' in D) return sonLire(k).then(s => s && Son.jouerBlob(enBlob(s))); await sonOter(k); const a = { ...A.get(c.dataset.rPour), t: Date.now() }; delete a[c.dataset.rQuoi]; if (Boite.prete && a.envoye) dire('Effacé ici. La copie déjà envoyée reste dans le dossier privé : demande à la personne qui t\'a partagé Yalla de la supprimer.'); await garder(a); c.innerHTML = etatSon(null, c.dataset.rQuoi); return; }
    if ('rSuite' in D) { const L = sections(); return partir(L.find(s => compte(s.l).vus < s.l.length) || L[0]); }
    if (D.rSect) return partir(sections()[+D.rSect]);
    if ('rEnvoi' in D || 'rTout' in D) return envoyer();
    if ('rGeneral' in D) { await garder({ ...(A.get(GEN) || { id: GEN }), note: document.getElementById('r-note').value.trim(), t: Date.now() }); dire(seule() ? 'Remarque gardée. Elle part toute seule.' : 'Remarque gardée. Elle partira avec ton prochain envoi.'); return peindre(); }
    if ('rAccord' in D) { await accord(true).catch(() => { }); return peindre(); }
    if ('rStudio' in D) { const v = liste(); voie = { l: v.l, i: Math.max(0, v.l.findIndex(q => !dite(q))) }; studio(); return scrollTo(0, 0); }
    if ('rQuestions' in D) { quest = { l: reste(), i: 0 }; question(); return scrollTo(0, 0); }
    if (D.rEssai) return Son.jouerBlob(new Blob([Uint8Array.from(atob(quest.l[quest.i].essai[+D.rEssai]), c => c.charCodeAt(0))], { type: 'audio/mpeg' }));
    if (D.rQva) { Micro.fin(); return suivante(+D.rQva); }
    if ('rAutre' in D) { quest.autre = true; question(); return document.getElementById('r-note').focus(); }
    if (D.rRep) {
      Micro.fin(); const q = quest.l[quest.i], n = document.getElementById('r-note'), a = { ...(A.get(q.id) || {}), id: q.id, rep: D.rRep, note: D.rRep === 'Autre' && n ? n.value.trim() : '', t: Date.now() };
      if (a.rep === 'Autre' && !a.note && !a.vocal) return dire('Écris ou dis ta réponse, ou touche « Passer ».'); await garder(a); return suivante();
    }
    if ('rDire' in D) return enregistrerVoie();
    if ('rRejoue' in D) return sonLire(voie.l[voie.i].id + '|voix').then(s => s && Son.jouerBlob(enBlob(s)));
    if ('rAvant' in D || 'rApres' in D) { Micro.fin(); voie.i += 'rAvant' in D ? -1 : 1; if (voie.i >= voie.l.length) { voie = null; dire('Tu as tout parcouru. Merci !'); return peindre(); } studio(); if (D.rApres === '' && !dite(voie.l[voie.i])) enregistrerVoie(); return; }
    if ('rRetour' in D) { Micro.fin(); Son.stop(); sect = voie = quest = null; brouillon = {}; await peindre(); return scrollTo(0, 0); }
    if (!x) return;
    if ('rCloche' in D) { brouillon.faux = true; fiche(); const n = document.getElementById('r-note'); return n && n.closest('.relu').querySelector('.quoi').scrollIntoView({ block: 'center' }); }
    if (D.rQ) { const i = +D.rQ; brouillon.quoi.has(i) ? brouillon.quoi.delete(i) : brouillon.quoi.add(i); return b.setAttribute('aria-pressed', brouillon.quoi.has(i)); }
    if ('rAnnule' in D) { if (libre) return fermerLibre(); brouillon = { id: x.id, faux: false, quoi: new Set() }; return fiche(); }
    if ('rJuste' in D) { Micro.fin(); const a = { ...(A.get(x.id) || {}), id: x.id, sig: signe(x), ok: true, quoi: [], note: '', t: Date.now() }; if (a.vocal) { delete a.vocal; sonOter(x.id + '|vocal').catch(() => { }); } await garder(a); return avancer(); }
    if ('rFaux' in D) { Micro.fin(); await garder({ ...(A.get(x.id) || {}), id: x.id, sig: signe(x), ok: false, quoi: [...brouillon.quoi].sort(), note: document.getElementById('r-note').value.trim(), t: Date.now() }); if (libre) dire(seule() ? 'Noté. Ça part tout seul.' : 'Noté. Tu pourras tout envoyer d\'un coup depuis les réglages.', ['Voir', () => { if (Jeu.ouvert) Jeu.fermer(false); location.hash = 'relecture'; }]); return avancer(); }
    if ('rSaute' in D) return avancer(); if ('rPrec' in D) return avancer(-1);
  });
  return { auto() { if (Boite.prete) lire().then(partirSeul); }, peindre, signaler, sommaire() { sect = voie = quest = null; }, get enCours() { return !!(sect || quest); }, nombre: () => nouveaux().length, charger: lire, etat: () => ({ A, S: sections() }), resume: () => resume(nouveaux()) };
})();
