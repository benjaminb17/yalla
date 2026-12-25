// L'usage de tous les jours : la séance du jour, la reprise, l'installation, le rappel, le partage, la sauvegarde, les corrections.
// La version web (hors de Claude) porte data-web sur <html> ; dans Claude, seules la séance et les corrections servent.
const Quotidien = (() => {
  const WEB = document.documentElement.hasAttribute('data-web'), SITE = document.documentElement.dataset.site || '';
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installee = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const dues = () => Mem.dues().filter(i => MOT[i] || Mem.S.carnet[i]);

  // --- la séance du jour ---
  // Au-delà de 30 mots en retard, on ne rajoute pas de leçon : on consolide.
  function plan() {
    const d = dues(), charge = d.length > 30, l = charge ? null : prochaine(), ids = d.slice(0, charge ? 30 : 20), n = charge ? ids.length : Jeu.composer(ids, l).length;
    return { ids, l, charge, retard: d.length, min: Math.max(1, Math.round(n * (Mem.S.opt.rythme || 10) / 60)) };
  }
  function demain() {
    const C = Object.entries(Mem.S.cartes).filter(([i, c]) => c.n && (MOT[i] || Mem.S.carnet[i])).map(x => x[1]), n = C.filter(c => c.e < Mem.minuit(2)).length, l = prochaine();
    return `Demain : ${[n && nb(n, 'mot') + ' à revoir', l && `« ${h(l.t)} »`].filter(Boolean).join(', puis ') || 'rien d\'obligatoire, tu es à jour'}.`;
  }
  function accueil() {
    const p = prochaine(), d = dues().length, E = Jeu.pause(), debut = !Object.keys(Mem.S.lecons).length && !d;
    if (E) return ['Ta séance t\'attend', `Tu en étais à l'étape ${E.i + 1} sur ${E.steps.length}.`, `<button class="go grand" data-reprendre>Reprendre</button><button class="contour" data-seance>Recommencer</button>`];
    if (debut) return ['Parle libanais, yalla\u00a0!', 'Le parler du Liban, en douze escales. Tu écoutes, tu répètes, tu discutes.', `<button class="go grand" data-lecon="${p.id}">Commencer : ${h(p.t)}</button>`];
    if (Mem.seance()) return ['C\'est fait pour aujourd\'hui', demain(), `${p ? `<button class="contour" data-lecon="${p.id}">Une leçon de plus : ${h(p.t)}</button>` : ''}${d ? `<button class="contour" data-reviser>Réviser ${nb(d, 'mot')}</button>` : ''}`];
    const x = plan(), suite = x.charge ? 'Pas de nouvelle leçon : on consolide d\'abord.' : x.l ? `${x.ids.length ? 'puis' : 'Au programme :'} « ${h(x.l.t)} ».` : 'puis tes mots les plus fragiles.';
    return ['Ta séance du jour', `${x.ids.length ? nb(x.ids.length, 'mot') + ' à réviser' + (x.charge ? '. ' : ', ') : ''}${x.ids.length ? suite : suite.replace(/^puis t/, 'T')} Environ ${x.min} min.`, `<button class="go grand" data-seance>C'est parti</button>${x.ids.length && !x.charge ? '<button class="contour" data-reviser>Réviser seulement</button>' : ''}`];
  }
  function lancer() { const x = plan(); if (x.charge) return Jeu.seance(x.ids, null, true); Jeu.seance(x.ids, x.l); }
  const semaine = () => `<i class="semaine" aria-label="${Mem.semaine().filter(x => x.ok).length} jours sur les 7 derniers">${Mem.semaine().map(x => `<s class="${x.ok ? 'o' : ''}${x.auj ? ' auj' : ''}">${'DLMMJVS'[x.j]}</s>`).join('')}</i>`;

  // --- installation ---
  let invite = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; rafraichir(); });
  addEventListener('appinstalled', () => { invite = null; rafraichir(); });
  const rafraichir = () => { if (!Jeu.ouvert && ['', 'parcours', 'reglages'].includes(location.hash.slice(1))) { const y = scrollY; aller(); scrollTo(0, y); } };
  const etapes = l => `<ol class="pas-a-pas">${l.map(x => `<li>${x}</li>`).join('')}</ol>`;
  function installer() {
    if (installee()) return '<p>Yalla est installée sur cet appareil.</p>';
    if (invite) return `<p>Une icône sur l'écran d'accueil, le plein écran, et les leçons sans connexion.</p><button class="go" data-installer>Installer Yalla</button>`;
    if (iOS) return `${etapes(['Ouvre cette page dans Safari.', 'Touche le bouton Partager.', 'Choisis « Sur l\'écran d\'accueil », puis « Ajouter ».'])}<p class="aide">Fais-le dès maintenant : Safari peut effacer la progression d'un site que tu n'ouvres pas pendant une semaine. Une appli installée est mieux protégée.</p>`;
    if (/Android/.test(navigator.userAgent)) return etapes(['Ouvre cette page dans Chrome.', 'Touche le menu en haut à droite.', 'Choisis « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».']);
    return `<div class="qr">${SITE && location.href.startsWith(SITE) ? '<img src="qr.svg" width="164" height="164" alt="Code à scanner pour ouvrir Yalla sur un téléphone">' : ''}<div><p>${SITE && location.href.startsWith(SITE) ? 'Scanne ce code avec l\'appareil photo de ton téléphone, puis ajoute la page à l\'écran d\'accueil.' : 'Ouvre cette adresse sur ton téléphone, puis ajoute la page à l\'écran d\'accueil.'}</p><p class="aide">Sur ordinateur, Chrome et Edge proposent d'installer Yalla depuis la barre d'adresse. Dans Safari : Fichier, puis « Ajouter au Dock ».</p></div></div>`;
  }

  // --- rappel : un événement quotidien dans l'agenda de la personne, sans serveur ni compte ---
  const heure = () => { const x = lire('yalla.heure', '0830'); return /^(0[6-9]|1\d|2[0-3])(00|30)$/.test(x) ? x : '0830'; };
  const heures = Array.from({ length: 36 }, (_, i) => `${String(6 + (i >> 1)).padStart(2, '0')}${i & 1 ? '30' : '00'}`);
  function google(x) {
    const j = new Date(), jour = Mem.jour(+j).replace(/-/g, ''), m = +x.slice(0, 2) * 60 + +x.slice(2) + 10, f = `${String(m / 60 | 0).padStart(2, '0')}${String(m % 60).padStart(2, '0')}`;
    return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Yalla, dix minutes de libanais', dates: `${jour}T${x}00/${jour}T${f}00`, recur: 'RRULE:FREQ=DAILY', details: SITE || location.href.split('#')[0] });
  }
  const rappel = () => `<p>Un rendez-vous de dix minutes dans ton agenda, chaque jour, avec le lien. Ton agenda te prévient.</p><p class="actions"><label for="r-heure">Heure</label><select id="r-heure">${heures.map(x => `<option value="${x}" ${x === heure() ? 'selected' : ''}>${+x.slice(0, 2)} h ${x.slice(2)}</option>`).join('')}</select></p>
    <p class="actions"><a class="contour" id="r-ics" href="rappel/${heure()}.ics" target="_blank" rel="noopener">iPhone, Mac, Outlook</a><a class="contour" id="r-goo" href="${h(google(heure()))}" target="_blank" rel="noopener">Google Agenda</a></p><p class="aide">Pour l'arrêter, supprime l'événement dans ton agenda.</p>`;

  // --- partage ---
  async function envoyer(d, fait) {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) try { return await navigator.share(d); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText([d.text, d.url].filter(Boolean).join('\n')); dire(fait); } catch (e) { dire(d.url || 'La copie a été refusée par le navigateur.'); }
  }
  const lien = () => SITE || location.href.split('#')[0];

  // --- corrections signalées par les élèves ---
  const MOTIFS = ['Ça ne se dit pas', 'Traduction', 'Transcription', 'Écriture arabe', 'Prononciation de la voix'];
  const corrections = () => lire('yalla.corr', []).filter(c => c && MOT[c.id]);
  function signaler(id) {
    const m = MOT[id], d = document.createElement('dialog'); if (!m) return; d.className = 'signal'; d.setAttribute('aria-labelledby', 'sig-t');
    d.innerHTML = `<form method="dialog"><h2 id="sig-t">Une erreur ?</h2><p><b>${h(m.tr)}</b> ${m.ar ? `<span lang="ar" dir="rtl">${h(m.ar)}</span>` : ''}<br>${h(m.fr)}</p><fieldset><legend>Ce qui cloche</legend>${MOTIFS.map((t, i) => `<label><input type="radio" name="motif" value="${i}" ${i ? '' : 'checked'}>${t}</label>`).join('')}</fieldset><label for="sig-n">Ce qu'il faudrait dire (facultatif)</label><input id="sig-n" maxlength="300" autocomplete="off"><p class="actions"><button class="contour" value="">Annuler</button><button class="go" value="oui">Noter</button></p></form>`;
    d.onclose = () => { if (d.returnValue === 'oui') { const l = corrections().filter(c => c.id !== id); l.push({ id, motif: +(d.querySelector('[name=motif]:checked') || {}).value || 0, note: d.querySelector('#sig-n').value.trim() }); ecrire('yalla.corr', l); dire('Noté. Tu pourras tout envoyer depuis les réglages.'); } d.remove(); };
    d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); d.close('oui'); } }); document.body.append(d); d.showModal();
  }
  const texteCorr = () => 'Corrections pour Yalla, le libanais :\n' + corrections().map(c => { const m = MOT[c.id]; return `- ${m.tr} (${m.ar}, « ${m.fr} ») : ${MOTIFS[c.motif].toLowerCase()}${c.note ? '. Proposition : ' + c.note : ''}`; }).join('\n');
  const listeCorr = () => { const l = corrections(); return l.length ? `<ul class="corrections">${l.map(c => `<li><b>${h(MOT[c.id].tr)}</b> ${h(MOTIFS[c.motif].toLowerCase())}${c.note ? ` : ${h(c.note)}` : ''} <button class="lien" data-corr-oter="${h(c.id)}">Retirer</button></li>`).join('')}</ul><button class="contour" data-corr-envoi>${WEB && matchMedia('(pointer:coarse)').matches ? 'Envoyer la liste' : 'Copier la liste'}</button><p class="aide">Envoie-la à la personne qui t'a partagé Yalla.</p>` : `<p>Un mot sonne faux ? Touche le drapeau ${ic('drapeau')} dans une leçon ou dans le lexique. Ta liste apparaîtra ici.</p>`; };

  // --- hors connexion ---
  const PAQUETS = () => [...COURS.unites.map(u => u.id), 'lexique', 'verbes', 'sons'];
  let charge = '';
  async function manquants() { if (!('caches' in window) || !navigator.serviceWorker || !navigator.serviceWorker.controller) return null; const c = await caches.open('yalla'), k = (await c.keys()).map(r => new URL(r.url).pathname); return PAQUETS().filter(p => !k.some(x => x.endsWith('/sons/' + p + '.mp3'))); }
  async function toutCharger() {
    const m = await manquants(); if (!m || charge) return; let n = 0; charge = '1';
    try { for (const p of m) { await fetch('sons/' + p + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }); n++; const z = document.getElementById('hors'); if (z) z.textContent = `Téléchargement : ${n} sur ${m.length}`; } } catch (e) { } charge = ''; etatHors();
  }
  async function etatHors() { const z = document.getElementById('hors'); if (!z) return; const m = await manquants(); z.innerHTML = m === null ? 'Recharge la page une fois pour activer cette fonction.' : m.length ? `Les leçons déjà ouvertes marchent sans réseau. <button class="lien" data-tout>Tout télécharger (8 Mo)</button>` : 'Tout le cours est sur cet appareil : il marche sans réseau.'; }

  const bloc = (t, x, id = '') => `<section class="bloc" ${id ? `id="${id}"` : ''}><h2>${t}</h2>${x}</section>`;
  const reglages = () => (WEB ? bloc('Sur ton téléphone', installer(), 'b-tel') + bloc('Rappel quotidien', rappel(), 'b-rappel') + bloc('Partager Yalla', `<p>Chacun a sa propre progression, sur son appareil. Il n'y a pas de compte à créer.</p><button class="go" data-partager>${navigator.share && matchMedia('(pointer:coarse)').matches ? 'Partager le lien' : 'Copier le lien'}</button>`, 'b-partage')
    + bloc('Changer d\'appareil', `<p>Enregistre ta progression dans un fichier, puis ouvre ce fichier ici sur l'autre appareil. Les deux progressions sont réunies, rien n'est écrasé.</p><p class="actions"><button class="contour" data-exporter>Enregistrer ma progression</button><label class="contour" for="importer">Ouvrir un fichier</label><input id="importer" class="cache" type="file" accept=".json,application/json"></p>`)
    + bloc('Hors connexion', '<p id="hors">…</p>') : '') + bloc('Corrections', listeCorr(), 'b-corr');
  const habitude = () => !WEB || !Object.keys(Mem.S.lecons).length || lire('yalla.hab', 0) ? '' : `<section class="bande habitude"><h2>Fais-en une habitude</h2><div>${[installee() ? '' : ['telephone', 'b-tel', 'Installe Yalla', 'Une icône sur ton écran d\'accueil.'], ['cloche', 'b-rappel', 'Mets un rappel', 'Dix minutes, à ton heure.'], ['partage', 'b-partage', 'Invite quelqu\'un', 'Chacun garde sa progression.']].filter(Boolean).map(([i, v, t, x]) => `<a href="#reglages" data-vers="${v}">${ic(i)}<b>${t}</b><span>${x}</span></a>`).join('')}</div><button class="lien" data-hab>Ne plus afficher</button></section>`;

  let vers = ''; const arriver = () => { const z = vers && document.getElementById(vers); vers = ''; if (z) z.scrollIntoView(); };
  document.addEventListener('click', async e => {
    const a = e.target.closest('a[data-vers]'); if (a) { vers = a.dataset.vers; return; }
    const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    if ('seance' in D) return lancer();
    if ('reprendre' in D) return Jeu.reprendre(Jeu.pause());
    if (D.signaler) return signaler(D.signaler);
    if ('hab' in D) { ecrire('yalla.hab', 1); return rafraichir(); }
    if ('installer' in D && invite) { invite.prompt(); await invite.userChoice; invite = null; return rafraichir(); }
    if ('partager' in D) return envoyer({ title: 'Yalla, le libanais', text: 'J\'apprends à parler libanais avec Yalla. Dix minutes par jour, gratuit et sans compte.', url: lien() }, 'Lien copié. Colle-le dans un message.');
    if ('corrEnvoi' in D) return envoyer({ text: texteCorr() }, 'Liste copiée.');
    if (D.corrOter) { ecrire('yalla.corr', corrections().filter(c => c.id !== D.corrOter)); return rafraichir(); }
    if ('tout' in D) return toutCharger();
    if ('exporter' in D) {
      const nom = `yalla-progression-${Mem.jour()}.json`, f = new File([Mem.exporter()], nom, { type: 'application/json' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (x) { if (x.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
  });
  document.addEventListener('change', async e => {
    if (e.target.id === 'r-heure') { ecrire('yalla.heure', e.target.value); document.getElementById('r-ics').href = `rappel/${heure()}.ics`; document.getElementById('r-goo').href = google(heure()); }
    if (e.target.id === 'importer' && e.target.files[0]) { const f = e.target.files[0]; e.target.value = ''; try { if (f.size > 5e6) throw 0; const r = Mem.importer(await f.text()); aller(); dire(`Progression réunie : ${nb(r.cartes, 'mot')} et ${nb(r.lecons, 'leçon')} dans ce fichier.`); } catch (x) { dire('Ce fichier n\'est pas une progression de Yalla.'); } }
  });

  // --- vie de l'appli : mise à jour, retour au premier plan, changement de jour ---
  let reg = null, neuf = false, jour = Mem.jour(), verif = Date.now();
  const basculer = () => { if (reg && reg.waiting && !Jeu.ouvert) { neuf = true; reg.waiting.postMessage('maintenant'); } };
  async function brancher() {
    if (!WEB) return;
    if (navigator.storage && navigator.storage.persist && Object.keys(Mem.S.lecons).length) navigator.storage.persist().catch(() => { });
    if (!('serviceWorker' in navigator)) return;
    try {
      reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (neuf) location.reload(); else etatHors(); });
      reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) basculer(); }); }); basculer();
      if (installee() && !(navigator.connection || {}).saveData) setTimeout(toutCharger, 6000);
    } catch (e) { }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (Mem.jour() !== jour) { jour = Mem.jour(); if (!Jeu.ouvert && ['', 'parcours', 'reviser'].includes(location.hash.slice(1))) aller(); }
    if (reg && Date.now() - verif > 36e5) { verif = Date.now(); reg.update().catch(() => { }); } basculer();
  });
  return { WEB, plan, demain, accueil, semaine, habitude, reglages, etatHors, arriver, brancher, basculer, drapeau: id => `<button class="drapeau" data-signaler="${h(id)}" aria-label="Signaler une erreur sur ce mot">${ic('drapeau')}</button>`, envoyer };
})();
const demain = Quotidien.demain;
