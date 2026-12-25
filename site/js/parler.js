// Conversation avec Claude, dans le rôle d'un Libanais. Claude ne garde rien : la page renvoie l'échange à chaque fois.
const Parler = (() => {
  const SCENES = [
    ['cafe', 'Au café', 'Tu es Rami, serveur dans un café de Gemmayzé. Tu prends la commande, tu proposes des choses, tu plaisantes un peu.'],
    ['service', 'Dans un service', 'Tu es Abou Hassan, chauffeur de taxi-service à Beyrouth, bavard et curieux. Tu demandes où on va, tu parles des embouteillages.'],
    ['souk', 'Au souk', 'Tu es Oum Ali, marchande de fruits au souk de Saïda. Tu annonces les prix, tu acceptes de négocier.'],
    ['teta', 'Chez téta', 'Tu es la grand-mère (téta) de la personne. Tu veux absolument la nourrir et tu demandes des nouvelles de la famille.'],
    ['ami', 'Nouvelle rencontre', 'Tu es Nour, étudiante à Beyrouth, rencontrée à une soirée. Vous faites connaissance.'],
    ['tel', 'Prendre rendez-vous', 'Tu es Karim, un ami. Vous cherchez un jour et une heure pour aller manger ou se balader ce week-end.']
  ];
  const VOIX = { cafe: 'm', service: 'm', souk: 'f', teta: 'f', ami: 'f', tel: 'm' };
  let sample = document.documentElement.hasAttribute('data-web') ? null : undefined, libre = 'cafe', scene = '', fil = [], occupe = null, erreur = '', auto = false, vf = true;
  const SCHEMA = `TRANSCRIPTION OBLIGATOIRE (champ "tr"), lue telle quelle par une voix de synthèse :
- 7 = ح, 3 = ع, 2 = ء et ق (le ق se dit 2), kh = خ, gh = غ, ch = ش, j = ج, y = ي consonne, w = و consonne, h = ه. Emphatiques : ṣ ṭ ḍ ẓ.
- Voyelles brèves a, i, o ; « ou » se lit comme en français. Longues : â ê î ô. é en fin de mot (baddé, inté, 7ilwé).
- Imâla libanaise : le long â s'écrit ê (libnên, bêb, wlêd, tnên), sauf près d'un son de gorge, d'une emphatique ou de r (nâr, khâlé, ṭâlib).
- Consonne double = doublée (baddé, sitté). Article collé par un trait d'union et assimilé : l-bêt, ch-chams, 3al bêt, bil lêl.
- Exemples : mar7aba, kîfak ?, chou ismik ?, baddé 2ahwé, 3am bit3allam libnêné, ra7 rou7 3al ba7r, ma ba3rif, mnichrab, 2addêch s-sê3a ?`;
  function consigne() {
    const g = { m: 'un homme : adresse-toi à lui au masculin', f: 'une femme : adresse-toi à elle au féminin' }[Mem.S.opt.genre] || 'une personne dont tu ne connais pas le genre : choisis des tournures qui passent pour tous quand c\'est possible';
    const connus = Object.keys(Mem.S.cartes).map(i => MOT[i]).filter(Boolean).map(m => m.tr), s = SCENES.find(x => x[0] === scene);
    return `Jeu de rôle pour apprendre le libanais (dialecte de Beyrouth, jamais l'arabe littéral ni un autre dialecte). ${s[2]}
Tu parles avec ${g}. Cette personne est francophone et ${connus.length < 25 ? 'grande débutante' : connus.length < 120 ? 'débutante' : 'de niveau intermédiaire'}.
Réponds par UNE ou DEUX phrases courtes et naturelles, qui se terminent en général par une question simple. Réutilise surtout les mots qu'elle connaît, plus un ou deux nouveaux par réplique.
${connus.length ? 'Mots qu\'elle a déjà appris : ' + connus.slice(-160).join(' ; ') + '.\n' : ''}Si elle écrit en français, en anglais ou demande « comment on dit », comprends-la, reste dans ton rôle, et donne dans "corr" la phrase libanaise qu'elle aurait pu dire.
${SCHEMA}
Réponds seulement avec un objet JSON :
{"ar":"ta réplique en écriture arabe libanaise","tr":"la même en transcription","fr":"traduction française naturelle","corr":null ou {"tr":"sa phrase corrigée, telle qu'un Libanais la dirait","ar":"...","note":"explication en français, une phrase, tutoiement"},"idees":[{"tr":"réponse possible","fr":"traduction"}, 2 ou 3 réponses courtes à son niveau]}
"corr" vaut null si sa phrase est correcte ou si seules l'orthographe ou les accents de la transcription diffèrent. Ne corrige que de vraies fautes de langue. Si tu hésites sur un usage, dis-le dans "note".`;
  }
  const net = (x, n = 400) => typeof x === 'string' ? x.slice(0, n) : '';
  const propre = r => ({ ar: net(r.ar), tr: net(r.tr), fr: net(r.fr), corr: r.corr && r.corr.tr ? { tr: net(r.corr.tr), ar: net(r.corr.ar), note: net(r.corr.note) } : null, idees: (Array.isArray(r.idees) ? r.idees : []).slice(0, 3).map(i => ({ tr: net(i && i.tr, 120), fr: net(i && i.fr, 160) })).filter(i => i.tr) });
  const dit = { not_granted: 'Tu n\'as pas autorisé la page à utiliser Claude. Recharge la page pour qu\'elle te le redemande.', sampling_disabled: 'Claude n\'est pas disponible pour ce compte.', rate_limited: 'Tu as atteint une limite d\'utilisation. Réessaie un peu plus tard.', session_expired: 'Ta session a expiré : reconnecte-toi à Claude.', refused: 'Claude n\'a pas voulu répondre à ce message. Essaie autre chose.', invalid_json: 'La réponse est arrivée abîmée. Réessaie.' };
  const message = e => dit[e && e.code] || 'La réponse n\'est pas arrivée. Vérifie ta connexion, puis réessaie.';

  async function envoyer(txt) {
    if (occupe || !sample) return; erreur = '';
    if (txt) fil.push({ moi: true, txt }); const ctl = occupe = new AbortController(); peindre();
    try {
      const T = [{ role: 'user', content: consigne() + '\n\nCommence la scène.' }];
      fil.slice(-24).forEach((m, i) => T.push(m.moi ? { role: 'user', content: m.txt } : { role: 'assistant', content: JSON.stringify({ ar: m.ar, tr: m.tr, fr: m.fr, corr: null, idees: [] }) }));
      const r = propre(await sample.json(T, { cache: false, signal: ctl.signal })); if (!r.tr) throw { code: 'invalid_json' };
      if (ctl !== occupe) return; const dernier = fil[fil.length - 1]; if (dernier && dernier.moi && r.corr) dernier.corr = r.corr;
      fil.push({ ...r, scene }); occupe = null; Mem.compter(); peindre(); if (auto) Son.jouer(r.tr, { v: VOIX[scene] }).catch(() => { });
    } catch (e) { if (ctl !== occupe) return; occupe = null; if (!e || e.code !== 'cancelled') erreur = message(e); peindre(); }
  }
  // hors de Claude : la consigne à coller dans l'assistant de son choix, avec les mots déjà appris
  function consigneLibre() {
    const s = SCENES.find(x => x[0] === libre), connus = Object.keys(Mem.S.cartes).map(i => MOT[i]).filter(Boolean).map(m => m.tr);
    return `Jeu de rôle pour m'apprendre le libanais (dialecte de Beyrouth, jamais l'arabe littéral ni un autre dialecte). ${s[2]}
Je parle français, et ${connus.length < 25 ? 'je commence tout juste' : connus.length < 120 ? 'je suis encore au début' : 'j\'ai un niveau intermédiaire'}. ${{ m: 'Adresse-toi à moi au masculin.', f: 'Adresse-toi à moi au féminin.' }[Mem.S.opt.genre] || 'Choisis si possible des tournures qui passent pour tous.'}
À chaque tour, écris une ou deux phrases courtes, sur trois lignes : la transcription, l'écriture arabe, la traduction française. Finis par une question simple, puis attends ma réponse.
Si ma phrase contient une vraie faute, corrige-la d'abord en une ligne, avec l'explication. Si j'écris en français, donne-moi la phrase libanaise que j'aurais pu dire. Si tu hésites sur un usage, dis-le.
${connus.length ? 'Mots que je connais déjà : ' + connus.slice(-160).join(' ; ') + '.\n' : ''}${SCHEMA.replace(/^.*\n/, 'Transcription à suivre :\n')}
Commence la scène.`;
  }
  const repli = () => `<div class="scenes tous">${COURS.unites.map(u => `<button data-lecon="${u.id}-dial"><span class="timbre ${Mem.fait(u.id + '-dial') ? 'obtenu' : ''}">${timbre(u.id)}</span><b>${h(u.dial.t)}</b></button>`).join('')}</div>
    <div class="libre"><h2>Continue avec une IA</h2><p>Choisis une scène, copie la consigne, colle-la dans Claude ou dans un autre assistant. Elle contient les mots que tu connais déjà.</p><div class="puces">${SCENES.map(([id, t]) => `<button data-libre="${id}" aria-pressed="${id === libre}">${h(t)}</button>`).join('')}</div><p class="actions"><button class="go" data-consigne>Copier la consigne</button><a class="contour" href="https://claude.ai/new" target="_blank" rel="noopener">Ouvrir Claude</a></p><p class="aide">Une IA peut se tromper sur un usage précis. Colle une phrase dans ton <a href="#carnet">carnet</a> pour l'entendre et la réviser.</p></div>`;
  const zone = () => document.getElementById('causerie');
  function peindre() {
    const z = zone(); if (!z) return; if (sample === null) { z.innerHTML = repli(); return; }
    if (!scene) { z.innerHTML = `<div class="scenes">${SCENES.map(([id, t], i) => `<button data-scene="${id}"><span class="timbre">${timbre(['hamra', 'jounieh', 'saida', 'achrafieh', 'batroun', 'jbeil'][i])}</span><b>${h(t)}</b></button>`).join('')}</div>`; return; }
    const s = SCENES.find(x => x[0] === scene), der = [...fil].reverse().find(m => !m.moi), brouillon = document.getElementById('message');
    const garde = brouillon ? brouillon.value : '';
    z.innerHTML = `<div class="tete"><button data-scene="">${ic('retour')}Scènes</button><h2>${h(s[1])}</h2><button data-vf aria-pressed="${vf}">Français</button><button data-auto aria-pressed="${auto}">${ic('son')}Voix auto</button></div>
      <div class="fil ${vf ? 'vf' : ''}" role="log" aria-live="polite">${fil.map(m => m.moi ? `<div class="moi"><p>${h(m.txt)}</p>${m.corr ? `<div class="corr"><b>${h(m.corr.tr)}</b>${m.corr.ar && Mem.S.opt.ar ? `<span lang="ar" dir="rtl">${h(m.corr.ar)}</span>` : ''}<p>${h(m.corr.note)}</p><p class="sons"><button class="lent" data-son="${h(m.corr.tr)}">${ic('son')}Écouter</button><button class="lent" data-garder="${h(JSON.stringify({ tr: m.corr.tr, ar: m.corr.ar, fr: m.corr.note }))}">${ic('plus')}Carnet</button></p></div>` : ''}</div>`
      : `<div class="lui"><b>${h(m.tr)}</b>${Mem.S.opt.ar ? `<span lang="ar" dir="rtl">${h(m.ar)}</span>` : ''}<em>${h(m.fr)}</em><p class="sons"><button class="lent" data-son="${h(m.tr)}" data-v="${VOIX[scene]}">${ic('son')}Écouter</button><button class="lent" data-garder="${h(JSON.stringify({ tr: m.tr, ar: m.ar, fr: m.fr }))}">${ic('plus')}Carnet</button></p></div>`).join('')}${occupe ? '<div class="lui pense">Claude réfléchit…</div>' : ''}</div>
      ${erreur ? `<p class="erreur" role="alert">${h(erreur)} <button class="lien" data-retente>Réessayer</button></p>` : ''}
      ${der && der.idees.length && !occupe ? `<div class="idees"><small>Pour t'aider</small>${der.idees.map(i => `<button data-idee="${h(i.tr)}"><b>${h(i.tr)}</b><span>${h(i.fr)}</span></button>`).join('')}</div>` : ''}
      <form class="ecrire"><label class="cache" for="message">Ton message</label><input id="message" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Écris en libanais, ou en français si tu bloques">${occupe ? `<button type="button" class="go" data-stop aria-label="Arrêter">${ic('stop')}</button>` : `<button class="go" aria-label="Envoyer">${ic('envoi')}</button>`}</form>`;
    const x = document.getElementById('message'); x.value = garde; const f = z.querySelector('.fil'); f.lastElementChild && f.lastElementChild.scrollIntoView({ block: 'nearest' });
    if (matchMedia('(hover:hover)').matches && !Jeu.ouvert) x.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#causerie button'); if (!b) return; const D = b.dataset;
    if (D.libre) { libre = D.libre; return peindre(); }
    if ('consigne' in D) return Quotidien.envoyer({ text: consigneLibre() }, 'Consigne copiée. Colle-la dans ton assistant.');
    if (D.scene !== undefined) { if (occupe) { occupe.abort(); occupe = null; } scene = D.scene; fil = []; erreur = ''; peindre(); if (scene) { if (sample) envoyer(); else { erreur = sample === null ? 'La conversation a besoin de Claude. Ouvre cette page depuis claude.ai, connecté à ton compte.' : 'Connexion à Claude en cours. Réessaie dans quelques secondes.'; peindre(); } } }
    if ('vf' in D) { vf = !vf; peindre(); }
    if ('auto' in D) { auto = !auto; peindre(); const d = [...fil].reverse().find(m => !m.moi); if (auto && d) Son.jouer(d.tr, { v: VOIX[scene] }).catch(() => { }); }
    if ('stop' in D && occupe) { occupe.abort(); occupe = null; peindre(); }
    if ('retente' in D) envoyer();
    if (D.idee) { const x = document.getElementById('message'); x.value = D.idee; x.focus(); }
  });
  document.addEventListener('submit', e => { if (!e.target.closest('#causerie')) return; e.preventDefault(); const x = document.getElementById('message'), t = x.value.trim().slice(0, 500); if (!t || occupe || !sample) return; x.value = ''; envoyer(t); });
  return {
    async brancher() { sample = window.claude && claude.use ? await claude.use('sample').catch(() => null) : null; peindre(); document.dispatchEvent(new Event('claude-pret')); },
    get pret() { return !!sample; }, get sans() { return sample === null; }, consigneLibre, message, peindre,
    async traduire(fr) {
      const r = await sample.json(`Donne la façon la plus naturelle de dire ceci en libanais (dialecte de Beyrouth, pas l'arabe littéral) : « ${fr.slice(0, 300)} »\n${{ m: 'La personne qui parle est un homme.', f: 'La personne qui parle est une femme.' }[Mem.S.opt.genre] || ''}\n${SCHEMA}\nRéponds seulement avec un objet JSON : {"tr":"transcription","ar":"écriture arabe","note":"une précision utile en français (forme féminine, usage), ou chaîne vide"}`, { cache: false });
      return { tr: net(r.tr), ar: net(r.ar), note: net(r.note) };
    },
    etat: () => ({ scene, fil, auto, vf }), reprendre(x) { if (x && x.fil) { scene = x.scene; fil = x.fil; auto = x.auto; vf = x.vf; } }
  };
})();
