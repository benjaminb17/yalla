// Les pages : parcours, escale, révision, conversation, sons, outils.
let MOT = {}, UNITE = {}, COURS = { unites: [], lexique: [], verbes: [], pseudo: [], sons: [], lettres: [], depart: [] };
const $ = s => document.querySelector(s);
const PRON = ['ana', 'inta', 'inté', 'houwwé', 'hiyyé', 'ni7na', 'into', 'hinné'], PRON_FR = ['je', 'tu (homme)', 'tu (femme)', 'il', 'elle', 'nous', 'vous', 'ils, elles'];
const NAV = [['parcours', 'Parcours', 'route'], ['reviser', 'Réviser', 'cartes'], ['parler', 'Parler', 'bulle'], ['sons', 'Sons', 'onde'], ['outils', 'Outils', 'outils']];
const OUTILS = [['lexique', 'Lexique'], ['verbes', 'Verbes'], ['alphabet', 'Alphabet'], ['carnet', 'Carnet'], ['reglages', 'Réglages']];
const nb = (n, s, p) => `${n} ${n > 1 ? p || s + 's' : s}`;
const uniteFinie = id => [...UNITE[id].lecons.map(l => l.id), id + '-dial'].every(Mem.fait);
const debute = () => COURS.unites.some(u => [...u.lecons.map(l => l.id), u.id + '-dial'].some(Mem.fait)), sonSuivant = () => COURS.depart.find(l => !Mem.fait(l.id));
// les sons viennent d'abord ; qui a déjà commencé les mots les retrouve sur le parcours, sans y être renvoyé
function prochaine() { const d = !Mem.S.opt.sansSons && !debute() && sonSuivant(); if (d) return d; for (const u of COURS.unites) { for (const l of u.lecons) if (!Mem.fait(l.id)) return l; if (!Mem.fait(u.id + '-dial')) return { id: u.id + '-dial', t: 'Dialogue : ' + u.dial.t, unite: u.id }; } return null; }
const bouton = (tr, v = '', nom = 'Écouter') => `<button class="rond" data-son="${h(tr)}" data-v="${v}" aria-label="${nom} ${h(tr)}">${ic('son')}</button>`;
const arabe = a => a && Mem.S.opt.ar ? `<span lang="ar" dir="rtl">${h(a)}</span>` : '';
function listeMots(l, plus, drapeau) {
  return `<ul class="mots">${l.map(m => { const c = Mem.carte(m.id); return `<li>${bouton(m.tr, m.g)}<div><b>${h(m.tr)}</b>${arabe(m.ar)}<p>${h(m.fr)}</p>${m.note ? `<small>${h(m.note)}</small>` : ''}</div>${plus ? plus(m) : c && c.n ? `<i class="force" title="Solidité du souvenir" aria-label="Solidité ${force(c)} sur 4">${[1, 2, 3, 4].map(i => `<s class="${i <= force(c) ? 'o' : ''}"></s>`).join('')}</i>` : `<button class="ajout" data-ajout="${h(m.id)}" ${c ? 'disabled' : ''}>${c ? 'Ajouté' : ic('plus') + 'Réviser'}</button>`}${drapeau ? Quotidien.drapeau(m.id) : ''}</li>`; }).join('')}</ul>`;
}
const force = c => c.s < 1 ? 1 : c.s < 7 ? 2 : c.s < 30 ? 3 : 4;

// --- petit quiz réutilisé par les sons, l'alphabet et les verbes ---
const Quiz = {};
function quiz(id, gen) { Quiz[id] = { gen, bon: 0, tot: 0, q: null }; return `<div class="quiz" data-quiz="${id}"></div>`; }
function quizPeindre(id, jouer) {
  const Q = Quiz[id], z = document.querySelector(`[data-quiz="${id}"]`); if (!z) return; Q.q = Q.gen(); const q = Q.q;
  z.innerHTML = `<div class="question">${q.q}${Q.tot ? `<small>${Q.bon} sur ${Q.tot}</small>` : ''}</div><div class="choix">${q.ch.map((c, i) => `<button data-qr="${i}">${c.t}</button>`).join('')}</div><button class="lien" data-qs hidden>Question suivante</button>`;
  if (jouer && q.son) Son.jouer(q.son, { v: q.v }).catch(() => { });
}
const quizzes = () => document.querySelectorAll('[data-quiz]').forEach(z => quizPeindre(z.dataset.quiz));
const hasard = a => a[Math.random() * a.length | 0];

// --- pages ---
function accueillir() { const [t, p, b] = Quotidien.accueil(), z = $('.titre'); z.querySelector('h1').textContent = t; z.querySelector('p').innerHTML = p; $('#reprise').innerHTML = b; }
const pastilles = u => `<i class="pas" aria-label="${[...u.lecons.map(l => l.id), u.id + '-dial'].filter(Mem.fait).length} étapes sur ${u.lecons.length + 1}">${[...u.lecons.map(l => l.id), u.id + '-dial'].map(i => `<s class="${Mem.fait(i) ? 'o' : ''}"></s>`).join('')}</i>`;
const PAGE = {
  parcours() {
    const s = Mem.serie(), n = Object.values(Mem.S.cartes).filter(c => c.n).length, d = Mem.dues().length;
    return `${Object.keys(Mem.S.jours).length ? `<section class="bande jour"><div><b>${s}</b><span>${s > 1 ? 'jours' : 'jour'} de suite</span></div><div><b>${n}</b><span>${n > 1 ? 'mots appris' : 'mot appris'} sur ${Object.keys(MOT).length}</span></div><div><b>${d}</b><span>à réviser ${d ? '<button class="lien" data-reviser>Réviser</button>' : 'aujourd\'hui'}</span></div><div class="but"><span>Tes sept derniers jours</span>${Quotidien.semaine()}</div></section>` : ''}${Quotidien.habitude()}
    <section class="bande depart"><h2>Avant de partir : les sons et les lettres</h2><p>Sept petites leçons pour apprendre à entendre, lire et dire les sons du libanais. Mieux vaut les faire avant les mots.</p><div class="etapes">${COURS.depart.map(l => `<button data-lecon="${l.id}" class="${Mem.fait(l.id) ? 'faite' : l === sonSuivant() ? 'prochaine' : ''}"><i>${ic(Mem.fait(l.id) ? 'oui' : 'suite')}</i><b>${h(l.t)}</b><small>${h(l.but)}</small></button>`).join('')}</div></section>
    <section class="bande escales"><h2>Douze escales, douze timbres</h2><p>Trois leçons et un dialogue par escale. Suis l'ordre, ou va directement à ce qui te sert.</p><div class="timbres">${COURS.unites.map(u => `<a href="#${u.id}"><span class="timbre ${uniteFinie(u.id) ? 'obtenu' : ''}">${timbre(u.id)}<i>${h(u.lieu)}</i></span><b>${h(u.theme)}</b>${pastilles(u)}</a>`).join('')}</div></section>
    <section class="bande lire"><h2>Lire la transcription</h2><p>Les Libanais s'écrivent souvent en lettres latines, avec des chiffres pour les sons qui manquent. Ici, c'est la même idée, avec l'orthographe du français. Touche un mot pour l'entendre.</p>
      <div class="signes">${[['7', 'h très soufflé', 'ba7r'], ['3', 'a serré dans la gorge', '3ên'], ['2', 'petit arrêt de la voix', '2ahwé'], ['kh', 'jota espagnole', 'khibiz'], ['gh', 'r français', 'ghâlé'], ['r', 'r roulé', 'râs'], ['ê', 'è long, le son du Liban', 'libnên'], ['ṣ ṭ ḍ ẓ', 's t d z graves', 'ṣêf'], ['dd, ss', 'consonne appuyée', 'baddé']].map(([a, b, c]) => `<button data-son="${c}"><b>${a}</b><span>${b}</span><em>${c}</em></button>`).join('')}</div>
      <p class="aide">Les voix sont artificielles. Elles ont été contrôlées par une reconnaissance vocale libanaise, pas par une oreille humaine. Le cours a été écrit par Claude : si un ami libanais te reprend, crois ton ami, et <a href="#reglages" data-vers="b-corr">signale l'erreur</a>.</p></section>`;
  },
  escale(u) {
    const E = [...u.lecons.map((l, i) => [l.id, l.t, nb(l.items.length, 'mot') + ' et phrases', 'lecon']), [u.id + '-dial', 'Dialogue : ' + u.dial.t, u.dial.l.length + ' répliques à écouter puis à jouer', 'lecon']], p = E.find(e => !Mem.fait(e[0])), T = u.fiche.tab;
    const tete = T[0].some(Boolean) && u.id !== 'jbeil';
    return `<section class="bande lieu" style="--l:${FOND[u.id]}"><div class="timbre ${uniteFinie(u.id) ? 'obtenu' : ''}">${timbre(u.id)}<i>${h(u.lieu)}</i></div><div><a class="retour" href="#parcours">${ic('retour')}Parcours</a><h1>${h(u.theme)}</h1><p>${h(u.lieu)} <span lang="ar" dir="rtl">${LIEU_AR[u.id]}</span></p><p>${h(u.but)}.</p></div></section>
    <section class="bande"><div class="etapes">${E.map(([id, t, d]) => `<button data-lecon="${id}" class="${Mem.fait(id) ? 'faite' : p && p[0] === id ? 'prochaine' : ''}"><i>${ic(Mem.fait(id) ? 'oui' : 'suite')}</i><b>${h(t)}</b><small>${Mem.fait(id) ? 'Meilleur score : ' + Mem.S.lecons[id].p + ' %' : d}</small></button>`).join('')}</div></section>
    <section class="bande fiche"><h2>${h(u.fiche.t)}</h2><div class="deux"><div>${u.fiche.p.map(x => `<p>${h(x)}</p>`).join('')}</div><div class="scroll"><table>${tete ? `<thead><tr>${T[0].filter((x, i) => T.some(r => r[i])).map(x => `<th>${h(x)}</th>`).join('')}</tr></thead>` : ''}<tbody>${T.slice(1).map(r => `<tr>${r.filter((x, i) => T.some(q => q[i])).map((x, i) => `<td>${u.fiche.lb.includes(i) && Son.a(x) ? `<button class="dit" data-son="${h(x)}">${h(x)}</button>` : h(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>
    <section class="bande"><h2>Tout le vocabulaire</h2><div class="colonnes">${u.lecons.map(l => `<div><h3>${h(l.t)}</h3>${listeMots(l.items.map(i => MOT[i]))}</div>`).join('')}</div></section>`;
  },
  reviser() {
    const d = Mem.dues().filter(i => MOT[i] || Mem.S.carnet[i]), C = Object.entries(Mem.S.cartes).filter(([i, c]) => c.n && (MOT[i] || Mem.S.carnet[i])), J = Array.from({ length: 7 }, (_, i) => C.filter(([, c]) => (i ? c.e >= Mem.minuit(i) : true) && c.e < Mem.minuit(i + 1)).length), max = Math.max(1, ...J);
    const F = [1, 2, 3, 4].map(k => C.filter(([, c]) => force(c) === k).length), jours = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
    return `<section class="bande tete-page"><h1>${d.length ? nb(d.length, 'mot') + ' à réviser' : C.length ? 'Rien à réviser pour l\'instant' : 'Tes révisions arriveront ici'}</h1><p>${C.length ? 'Chaque mot revient juste avant que tu l\'oublies. Dis la réponse à voix haute avant de la voir, puis note-toi honnêtement.' : 'Termine une première leçon : ses mots reviendront ensuite au bon moment, de plus en plus espacés.'}</p>${d.length ? `<button class="go grand" data-reviser>Réviser ${d.length > 20 ? '20 mots' : ''}</button>` : C.length ? `<button class="go grand" data-fragiles>M'entraîner sur les plus fragiles</button>` : `<button class="go grand" data-lecon="${(prochaine() || {}).id}">Commencer une leçon</button>`}</section>
    ${C.length ? `<section class="bande deux"><div><h2>Les sept prochains jours</h2><div class="barres">${J.map((n, i) => `<div><span>${i ? jours[(new Date().getDay() + i) % 7] : 'auj.'}</span><i><s style="width:${n / max * 100}%"></s></i><b>${n}</b></div>`).join('')}</div></div><div><h2>Solidité de tes ${C.length} mots</h2><div class="barres">${['Fragile', 'En cours', 'Solide', 'Ancré'].map((t, i) => `<div><span>${t}</span><i><s style="width:${F[i] / Math.max(1, ...F) * 100}%"></s></i><b>${F[i]}</b></div>`).join('')}</div></div></section>` : ''}`;
  },
  parler: () => `<section class="bande tete-page"><h1>Parle libanais${Parler.sans ? '' : ' avec Claude'}</h1><p>${Parler.sans ? 'Rejoue les dialogues du cours à voix haute, puis continue avec l\'assistant de ton choix.' : 'Choisis une scène. Claude joue le personnage, te répond à ton niveau et corrige ce qui cloche. Il peut se tromper sur un usage précis.'}</p></section>${Micro.absent ? '' : `<section class="bande entrainer"><h2>Entraînement oral</h2><p>${Oreille.active ? 'Dix phrases que tu connais, à dire sans les lire. L\'appli te dit si on te comprend et quel son reprendre.' : 'Dix phrases à répéter au micro, en te comparant au modèle.'}</p>${Oreille.muet ? '<p class="actions"><button class="go" data-reparler>Reprendre les exercices oraux</button></p>' : `<p class="actions"><button class="go" data-oral-go>Parler maintenant</button>${Oreille.dispo && !Oreille.active ? '<a class="contour" href="#reglages" data-vers="b-oreille">Activer la correction</a>' : ''}</p>`}</section>`}<section class="bande" id="causerie"></section>`,
  boite: () => Boite.page(),
  relecture: () => `<section class="bande tete-page"><h1>Relecture</h1><p>Tu parles libanais ? Merci de ton aide. Écoute, lis, et dis si c'est juste. ${Quotidien.WEB ? 'Sinon, écris ou dis ce qui cloche. Tu peux aussi prêter ta voix.' : 'Sinon, écris ce qui cloche.'} ${Boite.prete ? 'Tes réponses et tes enregistrements partent au fur et à mesure dans un dossier privé de la personne qui t\'a partagé Yalla.' : 'Rien ne part avant que tu touches « Envoyer mon retour ».'}</p></section><section class="bande" id="relecture"></section>`,
  sons: () => `<section class="bande tete-page"><h1>Les sons qui n'existent pas en français</h1><p>Écoute, compare, puis enregistre-toi. Ton enregistrement reste sur cette page et n'est envoyé nulle part.</p></section>
    ${COURS.sons.map((s, i) => `<section class="bande son"><div class="lettre"><b>${h(s.k)}</b><span lang="ar" dir="rtl">${h(s.ar)}</span></div><div><h2>${h(s.t)}</h2><p>${h(s.d)}</p><div class="exemples">${s.ex.map(e => `<button data-son="${h(e.tr)}">${ic('son')}<b>${h(e.tr)}</b><span>${h(e.fr)}</span></button>`).join('')}</div>${Jeu.zone(s.ex[0]).replace('Touche le micro et répète', `Touche le micro et répète « ${h(s.ex[0].tr)} »`)}</div><div>${s.p.length ? `<h3>Lequel entends-tu ?</h3>${quiz('son' + i, () => { const p = hasard(s.p), b = Math.random() * 2 | 0, v = Son.tirer(Son.voix(p[0].tr).filter(x => Son.voix(p[1].tr).includes(x))) || ''; return { q: `<button class="ecouter" data-son="${h(p[b].tr)}" data-v="${v}">${ic('son')}Écouter</button>`, ch: p.map((x, k) => ({ t: `<b>${h(x.tr)}</b><span>${h(x.fr)}</span>`, ok: k === b })), son: p[b].tr, v }; })}` : ''}</div></section>`).join('')}`,
  outils: o => `<section class="bande onglets"><nav class="scroll" aria-label="Outils">${OUTILS.map(([id, t]) => `<a href="#${id}" ${o === id ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav></section>${OUTIL[o]()}`
};
let filtre = '', recherche = '', combien = 60, verbe = 0, temps = 'pres', lettre = 0;
const plier = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/sh/g, 'ch').replace(/œ/g, 'oe');
const TEMPS = [['pres', 'Présent'], ['passe', 'Passé'], ['cours', 'En ce moment'], ['futur', 'Futur'], ['subj', 'Après baddé, fîné…']];
const formes = v => v.subj ? { pres: v.pres.map(([a, t]) => [t, a]), passe: v.passe.map(([a, t]) => [t, a]), cours: v.pres.map(([a, t]) => ['3am ' + t, 'عم ' + a]), futur: v.subj.map(t => ['ra7 ' + t, '']), subj: v.subj.map(t => [t, '']) }[temps] : v.pres.map(([a, t]) => [t, a]);
const OUTIL = {
  lexique: () => `<section class="bande"><h1>Lexique</h1><form class="recherche" role="search"><label class="cache" for="recherche">Chercher un mot</label><input id="recherche" type="search" autocomplete="off" placeholder="Chercher en français, en libanais ou en arabe" value="${h(recherche)}"></form><div class="scroll filtres">${[['', 'Tout'], ...COURS.unites.map(u => [u.id, u.theme]), ...COURS.lexique.map(l => ['=' + l.t, l.t])].map(([id, t]) => `<button data-filtre="${h(id)}" aria-pressed="${filtre === id}">${h(t)}</button>`).join('')}</div><div id="trouve"></div></section>`,
  verbes() {
    const V = [...COURS.verbes, ...COURS.pseudo], v = V[verbe], F = formes(v);
    return `<section class="bande"><h1>Verbes</h1><div class="scroll filtres">${V.map((x, i) => `<button data-verbe="${i}" aria-pressed="${i === verbe}"><b>${h(x.base)}</b> ${h(x.fr)}</button>`).join('')}</div>
    ${v.subj ? `<div class="scroll filtres temps">${TEMPS.map(([k, t]) => `<button data-temps="${k}" aria-pressed="${k === temps}">${t}</button>`).join('')}</div>` : `<p class="note">${h(v.note)}</p>`}
    <div class="deux"><table class="conj"><tbody>${F.map(([t, a], i) => `<tr><td>${PRON[i]}<small>${PRON_FR[i]}</small></td><td><b>${h(t)}</b>${arabe(a)}</td><td>${bouton(t, ['m', 'm', 'f', 'm', 'f', '', '', ''][i])}</td></tr>`).join('')}</tbody></table>
    <div><h2>À toi</h2>${quiz('verbe', () => { const i = Math.random() * 8 | 0, bon = F[i][0], autres = Jeu.melange([...new Set(F.map(f => f[0]))].filter(x => x !== bon)).slice(0, 3); return { q: `<b>${PRON[i]}</b> <span>${PRON_FR[i]}, ${h(v.fr)}${v.subj ? ', ' + TEMPS.find(t => t[0] === temps)[1].toLowerCase() : ''}</span>`, ch: Jeu.melange([bon, ...autres]).map(t => ({ t: `<b>${h(t)}</b>`, ok: t === bon })), rep: bon }; })}
    ${v.imp ? `<h3>L'ordre</h3><p class="imp">${v.imp.split(' ! ').map((x, i) => `<b>${h(x.replace(' !', ''))} !</b> <small>${['à un homme', 'à une femme', 'à plusieurs'][i]}</small>`).join('<br>')}</p>` : ''}</div></div></section>`;
  },
  alphabet() {
    const l = COURS.lettres[lettre], c = l.c, colle = !'ادذرزوةء'.includes(c), Z = '\u200d', F = c === 'ء' ? [['seule', c]] : c === 'ة' ? [['seule', c], ['à la fin', Z + c]] : [['seule', c], ['au début', colle ? c + Z : c], ['au milieu', colle ? Z + c + Z : Z + c], ['à la fin', Z + c]];
    return `<section class="bande"><h1>Alphabet</h1><p class="aide">L'arabe s'écrit de droite à gauche, lettres attachées. Une lettre change un peu de forme selon sa place dans le mot.</p><div class="deux alpha"><div class="lettres" dir="rtl">${COURS.lettres.map((x, i) => `<button data-lettre="${i}" aria-pressed="${i === lettre}" aria-label="${h(x.nom)}"><span lang="ar">${x.c}</span><small dir="ltr">${h(x.son)}</small></button>`).join('')}</div>
    <div class="detail"><p class="geant" lang="ar" dir="rtl">${c}</p><h2>${h(l.nom)}</h2><p>Se lit <b>${h(l.son)}</b>. ${h(l.astuce)}</p><div class="formes4" dir="rtl">${F.map(([t, x]) => `<div><span lang="ar">${x}</span><small>${t}</small></div>`).join('')}</div>${l.ex ? `<div class="exemples"><button data-son="${h(l.ex.tr)}">${ic('son')}<b>${h(l.ex.tr)}</b><span>${h(l.ex.fr)}</span><span lang="ar" dir="rtl">${h(l.ex.ar)}</span></button></div>` : ''}<h3>Quel son ?</h3>${quiz('lettre', () => { const x = hasard(COURS.lettres), a = Jeu.melange(COURS.lettres.filter(y => y.son !== x.son)).filter((y, i, t) => t.findIndex(z => z.son === y.son) === i).slice(0, 3); return { q: `<span class="q-lettre" lang="ar">${x.c}</span>`, ch: Jeu.melange([x, ...a]).map(y => ({ t: `<b>${h(y.son)}</b>`, ok: y === x })) }; })}</div></div></section>`;
  },
  carnet: () => `<section class="bande"><h1>Carnet</h1><p class="aide">Note ici les mots entendus dans la rue, en famille, dans une chanson. La page les prononce et les ajoute à tes révisions.</p>
    <form class="carnet"><div><label for="c-fr">En français</label><input id="c-fr" autocomplete="off" maxlength="200" required></div><div><label for="c-tr">En libanais, transcrit</label><input id="c-tr" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200" required></div><div><label for="c-ar">En arabe (facultatif)</label><input id="c-ar" dir="rtl" lang="ar" autocomplete="off" maxlength="200"></div><p class="actions">${Parler.pret ? '<button type="button" class="contour" data-traduis>Demander à Claude</button>' : ''}<button type="button" class="contour" data-essai>${ic('son')}Écouter</button><button class="go">Ajouter</button></p><p id="c-note" class="note" role="status" hidden></p></form>
    ${Mem.carnet().length ? listeMots(Mem.carnet(), m => `<button class="ajout" data-oter="${h(m.id)}">Retirer</button>`) : '<p class="vide">Ton carnet est vide. Pendant une conversation, le bouton « Carnet » y range aussi une phrase.</p>'}</section>`,
  reglages() {
    const o = Mem.S.opt, G = (k, t, l) => `<fieldset><legend>${t}</legend>${l.map(([v, x]) => `<button data-opt="${k}" data-val="${v}" aria-pressed="${String(o[k]) === String(v)}">${x}</button>`).join('')}</fieldset>`;
    return `<section class="bande reglages"><h1>Réglages</h1>${G('genre', 'Tu parles de toi', [['m', 'Au masculin'], ['f', 'Au féminin'], ['x', 'Les deux']])}${G('ar', 'Écriture arabe', [[true, 'Affichée'], [false, 'Cachée']])}${G('voix', 'Voix', [['f', 'Féminine'], ['m', 'Masculine'], ['deux', 'Les deux']])}
    <h2>Ta progression</h2><p>${{ compte: 'Elle est enregistrée dans ton compte Claude. Personne d\'autre n\'y a accès, et tu la retrouves sur tes autres appareils.', attente: 'La sauvegarde est en attente de réseau. Rien n\'est perdu : elle reste dans ce navigateur.', local: Quotidien.WEB ? 'Elle est gardée sur cet appareil, dans ce navigateur. Personne d\'autre ne la voit.' : 'Elle est gardée dans ce navigateur seulement.' }[Mem.etat]}</p>${Quotidien.reglages()}</section>`;
  }
};
function trouver() {
  const z = $('#trouve'); if (!z) return; const q = plier(recherche).trim();
  let l = Object.values(MOT); if (filtre) l = filtre[0] === '=' ? COURS.lexique.find(x => x.t === filtre.slice(1)).items.map(i => MOT[i]) : l.filter(m => m.src === filtre);
  if (q) l = l.map(m => { const a = plier(m.fr), b = plier(m.tr), c = plier(m.ar); return [m, b === q || a === q ? 0 : a.startsWith(q) || b.startsWith(q) ? 1 : new RegExp('(^|[^a-z0-9])' + q.replace(/[^\p{L}\p{N}]/gu, '\\$&')).test(a) ? 2 : a.includes(q) || b.includes(q) || c.includes(q) || plier(m.note || '').includes(q) ? 3 : 9]; }).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  z.innerHTML = `<p class="compte">${l.length ? nb(l.length, 'entrée') : 'Aucun résultat.'}${!l.length && q ? ` <a href="#carnet">Ajoute ce mot à ton carnet</a>${Parler.pret ? ', Claude peut le traduire' : ''}.` : ''}</p>${listeMots(l.slice(0, combien), null, true)}${l.length > combien ? '<button class="contour" data-encore>Afficher la suite</button>' : ''}`;
}

// --- navigation ---
let ici = '';
function aller() {
  let r = location.hash.slice(1); if (r === 'exercice') { if (Jeu.ouvert) return; r = 'parcours'; } else if (Jeu.ouvert) Jeu.fermer(false);
  const o = r === 'outils' ? 'lexique' : r, outil = OUTILS.some(x => x[0] === o), page = UNITE[r] ? 'parcours' : outil ? 'outils' : PAGE[r] && r !== 'escale' ? r : 'parcours';
  const nouvelle = r !== ici; ici = r; $('.affiche').hidden = !(page === 'parcours' && !UNITE[r]);
  $('#nav').innerHTML = NAV.map(([id, t, i]) => `<a href="#${id}" ${page === id ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></a>`).join('');
  if (!COURS.unites.length) return;
  accueillir(); $('#corps').innerHTML = UNITE[r] ? PAGE.escale(UNITE[r]) : page === 'outils' ? PAGE.outils(o) : PAGE[page]();
  if (o === 'lexique') trouver(); if (o === 'reglages') Quotidien.etatHors(); if (page === 'parler') Parler.peindre(); if (page === 'relecture') { if (nouvelle) Relecture.sommaire(); Relecture.peindre(); } quizzes(); if (nouvelle) scrollTo(0, 0); if (o === 'reglages') Quotidien.arriver();
}
// après un enregistrement ou une synchronisation : on rafraîchit sans toucher à un champ en cours de saisie
let attenteRendu = 0;
Mem.surChange(() => { clearTimeout(attenteRendu); attenteRendu = setTimeout(() => { if (Jeu.ouvert || ['sons', 'parler', 'alphabet', 'verbes', 'relecture', 'boite'].includes(ici) || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName) || (ici === 'carnet' && $('#c-fr') && ($('#c-fr').value || $('#c-tr').value))) return; const y = scrollY; aller(); scrollTo(0, y); }, 120); });
let bulleT = 0;
function dire(t, action) { const z = $('#mot-direct'); clearTimeout(bulleT); z.innerHTML = ''; z.append(t); if (action) { const b = document.createElement('button'); b.className = 'lien'; b.textContent = action[0]; b.onclick = () => { z.hidden = true; action[1](); }; z.append(' ', b); } z.hidden = false; bulleT = setTimeout(() => z.hidden = true, 6000); }
Direct.suivre(() => { const z = $('#mot-direct'); if (Direct.etat === 'charge') { clearTimeout(bulleT); z.textContent = Direct.part < 1 ? `Chargement de la voix en direct (30 Mo, une seule fois) : ${Math.round(Direct.part * 100)} %` : 'La voix se prépare…'; z.hidden = false; } else if (Direct.etat === 'prete') z.hidden = true; else if (Direct.etat === 'panne') dire('La voix en direct n\'a pas pu se charger ici.'); });
function lancer(id) { const d = COURS.depart.find(l => l.id === id); if (d) return Jeu.lecon(d); for (const u of COURS.unites) { if (id === u.id + '-dial') return Jeu.dialogue(u); const l = u.lecons.find(x => x.id === id); if (l) return Jeu.lecon(l); } }

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.son) { const z = b.closest('.quiz'); b.classList.add('joue'); try { await Son.jouer(D.son, { v: D.v, lent: !!D.lent }); } catch (x) { if (Son.a(D.son)) dire('Le son n\'a pas pu se charger. Vérifie ta connexion.'); } b.classList.remove('joue'); return; }
  if ('micro' in D) return Jeu.micro(b);
  if ('oralGo' in D) return Jeu.oral();
  if (D.lecon) return lancer(D.lecon);
  if ('reviser' in D) { const d = Mem.dues().filter(i => MOT[i] || Mem.S.carnet[i]).slice(0, 20); if (d.length) return Jeu.reviser(d); location.hash = 'reviser'; return; }
  if ('fragiles' in D) return Jeu.reviser(Object.entries(Mem.S.cartes).filter(([i, c]) => c.n && (MOT[i] || Mem.S.carnet[i])).sort((a, z) => Mem.souvenir(a[1]) - Mem.souvenir(z[1])).slice(0, 15).map(x => x[0]));
  if (D.toutdial) { const B = [...b.closest('.etape').querySelectorAll('.bulles button')], L = UNITE[D.toutdial].dial.l; b.disabled = true; for (let i = 0; i < L.length; i++) { if (!b.isConnected) return; B[i].classList.add('joue'); const ok = await Son.jouer(L[i].tr, { v: L[i].g }).catch(() => false); B[i].classList.remove('joue'); if (!ok) break; await new Promise(r => setTimeout(r, 260)); } b.disabled = false; return; }
  if (D.ajout) { Mem.ajouter(D.ajout); b.disabled = true; b.textContent = 'Ajouté'; return; }
  if (D.filtre !== undefined) { filtre = D.filtre; combien = 60; document.querySelectorAll('[data-filtre]').forEach(x => x.setAttribute('aria-pressed', x === b)); return trouver(); }
  if ('encore' in D) { combien += 60; return trouver(); }
  if (D.verbe !== undefined || D.temps || D.lettre !== undefined) { const s = b.parentElement.scrollLeft, k = b.parentElement.className; if (D.verbe !== undefined) verbe = +D.verbe; if (D.temps) temps = D.temps; if (D.lettre !== undefined) lettre = +D.lettre; const y = scrollY; aller(); scrollTo(0, y); const n = document.getElementsByClassName(k)[0]; if (n) n.scrollLeft = s; if (D.lettre !== undefined && innerWidth < 760) $('.detail').scrollIntoView({ block: 'start' }); return; }
  if (D.opt) { Mem.option(D.opt, D.opt === 'ar' ? D.val === 'true' : D.opt === 'but' ? +D.val : D.val); const y = scrollY; aller(); scrollTo(0, y); return; }
  if (D.qr !== undefined) { const z = b.closest('[data-quiz]'), Q = Quiz[z.dataset.quiz], c = Q.q.ch[D.qr]; Q.tot++; if (c.ok) Q.bon++; z.querySelectorAll('[data-qr]').forEach((x, i) => { x.disabled = true; if (Q.q.ch[i].ok) x.classList.add('bon'); else if (x === b) x.classList.add('mal'); }); z.querySelector('[data-qs]').hidden = false; Mem.compter(); if (Q.q.rep) Son.jouer(Q.q.rep).catch(() => { }); return; }
  if ('qs' in D) return quizPeindre(b.closest('[data-quiz]').dataset.quiz, true);
  if (D.garder) { const m = JSON.parse(D.garder); ranger(m); b.disabled = true; b.lastChild.textContent = 'Rangé'; return; }
  if (D.oter) { const m = Mem.S.carnet[D.oter]; Mem.carnetOter(D.oter); aller(); return dire('Mot retiré du carnet.', ['Annuler', () => { Mem.carnetMettre(m); Mem.ajouter(m.id); aller(); }]); }
  if ('essai' in D) { const t = $('#c-tr').value.trim(); if (t) Son.jouer(t).catch(() => { }); else $('#c-tr').focus(); return; }
  if ('traduis' in D) {
    const f = $('#c-fr').value.trim(), n = $('#c-note'); if (!f) return $('#c-fr').focus(); b.disabled = true; n.hidden = false; n.textContent = 'Claude cherche…';
    try { const r = await Parler.traduire(f); if (!$('#c-tr')) return; $('#c-tr').value = r.tr; $('#c-ar').value = r.ar; n.textContent = r.note; n.hidden = !r.note; } catch (x) { n.textContent = Parler.message(x); } b.disabled = false;
  }
});
function ranger(m) { const id = 'c-' + Date.now().toString(36); Mem.carnetMettre({ id, tr: m.tr, ar: m.ar || '', fr: m.fr }); Mem.ajouter(id); }
document.addEventListener('input', e => { if (e.target.id === 'recherche') { recherche = e.target.value; combien = 60; trouver(); } });
document.addEventListener('submit', e => { if (e.target.matches('.recherche')) e.preventDefault(); if (e.target.matches('.carnet')) { e.preventDefault(); ranger({ fr: $('#c-fr').value.trim(), tr: $('#c-tr').value.trim(), ar: $('#c-ar').value.trim() }); aller(); dire('Ajouté au carnet et aux révisions.'); } });
document.addEventListener('claude-pret', () => { if (ici === 'parler' && Parler.sans) aller(); if (ici === 'carnet' && !$('#c-fr').value && !$('#c-tr').value) aller(); });
addEventListener('hashchange', aller); addEventListener('yalla-dire', e => dire(e.detail));

// --- démarrage ---
async function demarrer(garde) {
  document.querySelector('.avance button').innerHTML = ic('croix'); Jeu.init(); aller();
  try {
    const lire = f => fetch('data/' + f).then(r => { if (!r.ok) throw 0; return r.json(); }), [mots, cours] = await Promise.all([lire('mots.json'), lire('cours.json'), Son.charger()]);
    const fine = s => s && s.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');      // espaces insécables du français
    for (const m of mots) { m.fr = fine(m.fr); m.note = fine(m.note); MOT[m.id] = m; }
    const C = { unite: 'unites', lexique: 'lexique', verbe: 'verbes', pseudo: 'pseudo', son: 'sons', lettre: 'lettres', depart: 'depart' };
    for (const r of cours) COURS[C[r.type]].push(r);
    for (const u of COURS.unites) { UNITE[u.id] = u; u.fiche.p = u.fiche.p.map(fine); u.dial.l.forEach(l => l.fr = fine(l.fr)); u.lecons.forEach(l => l.unite = u.id); }
  } catch (e) { $('#attente').textContent = 'Le cours n\'a pas pu se charger. Vérifie ta connexion, puis recharge la page.'; return; }
  if (garde) { Parler.reprendre(garde.parler); if (garde.jeu) { Jeu.reprendre(garde.jeu); } }
  aller(); const p = prochaine(); if (p) Son.preparer(p.unite || 'sons'); Relecture.auto();
  Mem.brancher().catch(() => { }); Parler.brancher(); Quotidien.brancher();
}
{
  const chaud = window.claude && claude.hot; if (chaud && chaud.snapshot) chaud.snapshot(() => ({ jeu: Jeu.etat(), parler: Parler.etat() }));
  chaud && chaud.ready ? chaud.ready(demarrer) : demarrer(chaud && chaud.data);
}
