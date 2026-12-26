// Le déroulé d'une séance : une file d'étapes en JSON, une étape à l'écran.
const Jeu = (() => {
  let E = null, boite, actif = {};
  const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mots = tr => tr.replace(/[?!.,…]/g, ' ').trim().split(/\s+/);
  const simple = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/sh/g, 'ch').replace(/oo/g, 'ou').replace(/ou|w/g, 'u').replace(/[’'`]/g, '2').replace(/5/g, 'kh').replace(/ee|e/g, 'e').replace(/[^a-z0-9]/g, '').replace(/(.)\1+/g, '$1').replace(/y/g, 'i').replace(/ii+/g, 'i');
  const sansChiffre = s => simple(s.replace(/(^|\s)[aei]l[\s-]/gi, '$1l')).replace(/7/g, 'h').replace(/[32]/g, '').replace(/e/g, 'i').replace(/(.)\1+/g, '$1');
  const arabe = s => s.replace(/[\u064b-\u0652ـ؟،.!? ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  const ecart = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
  function juger(rep, m) {
    if (/[\u0600-\u06ff]/.test(rep)) return arabe(rep) === arabe(m.ar) ? 2 : 0;
    const a = simple(rep), b = simple(m.tr); if (!a) return 0; if (a === b) return 2;
    if (sansChiffre(rep) === sansChiffre(m.tr)) return 1;
    if (Object.values(MOT).some(x => simple(x.tr) === a)) return 0;          // un autre mot du cours (kîfik pour kîfak) n'est pas une coquille
    if (Math.min(ecart(a, b), ecart(sansChiffre(rep), sansChiffre(m.tr))) <= (b.length > 9 ? 2 : b.length > 4 ? 1 : 0)) return 1;
    return 0;
  }
  // à moi de le dire ? sinon je dois seulement le comprendre
  const pourMoi = m => !m.g || !Mem.S.opt.genre || Mem.S.opt.genre === 'x' || Mem.S.opt.genre === m.g;

  function leurres(m, n = 3) {
    const u = m.src === 'lexique' ? COURS.lexique.find(l => l.items.includes(m.id)).items : UNITE[m.src] ? UNITE[m.src].lecons.flatMap(l => l.items) : [];
    let c = u.filter(i => i !== m.id).map(i => MOT[i]).filter(x => x.fr !== m.fr);
    if (c.length < n) c = c.concat(melange(Object.values(MOT)).filter(x => x.id !== m.id && x.fr !== m.fr && !c.includes(x)).slice(0, 12));
    const jumeaux = c.filter(x => ecart(x.tr, m.tr) <= 2).slice(0, 1), reste = melange(c.filter(x => !jumeaux.includes(x)));
    reste.sort((x, y) => Math.abs(x.tr.length - m.tr.length) - Math.abs(y.tr.length - m.tr.length));
    return jumeaux.concat(melange(reste.slice(0, 6))).slice(0, n).map(x => x.id);
  }
  const ex = {
    ecoute: m => ({ k: 'ecoute', id: m.id, ch: melange([m.id, ...leurres(m)]) }),
    choix: m => ({ k: 'choix', id: m.id, ch: melange([m.id, ...leurres(m)]) }),
    tuiles: m => { const b = mots(m.tr), autres = melange([...new Set(leurres(m, 5).flatMap(i => mots(MOT[i].tr)))].filter(x => !b.includes(x))).slice(0, b.length > 3 ? 2 : 3); return { k: 'tuiles', id: m.id, t: melange([...b, ...autres]) }; },
    dictee: m => ({ k: 'dictee', id: m.id }), parle: m => ({ k: 'parle', id: m.id }), dis: m => ({ k: 'parle', id: m.id, dis: 1 }), decouvre: m => ({ k: 'decouvre', id: m.id })
  };
  // les exercices oraux jugés : si l'oreille est activée, qu'un micro existe et que l'élève peut parler
  const oral = () => Oreille.active && !Micro.absent && !Oreille.muet, aDire = m => pourMoi(m) && m.tr.replace(/[^\p{L}\d]/gu, '').length > 2;
  function lecon(l) {
    if (l.sons) return depart(l);
    const it = l.items.map(i => MOT[i]), neuf = it.filter(m => !Mem.carte(m.id)).length > it.length / 2, out = [];
    if (neuf) for (let i = 0; i < it.length; i += 3) {
      const g = it.slice(i, i + 3); g.forEach(m => out.push(ex.decouvre(m)));
      melange(g).forEach((m, j) => out.push(j === 1 && pourMoi(m) ? ex.choix(m) : ex.ecoute(m)));
      const v = g.filter(aDire); if (oral() && v.length) out.push(ex.parle(hasard(v)));
    }
    const p = melange(it.filter(pourMoi)), longs = p.filter(m => mots(m.tr).length > 1), courts = p.filter(m => mots(m.tr).length < 3 && m.tr.length < 14);
    const paires = melange(it.filter((m, i, a) => a.findIndex(x => x.fr === m.fr) === i)).slice(0, 5).map(m => m.id);
    const f = [{ k: 'paires', ids: paires, g: melange(paires), d: melange(paires) }, ...longs.slice(0, 2).map(ex.tuiles), ...courts.slice(0, 2).map(ex.dictee), ...(oral() ? p.filter(aDire).slice(0, neuf ? 2 : 4).map(ex.dis) : Oreille.muet ? [] : [ex.parle(p.find(aDire) || p[0] || it[0])])];
    if (!neuf) f.push(...melange(it).slice(0, 5).map(m => pourMoi(m) && Math.random() < .5 ? ex.choix(m) : ex.ecoute(m)), ...longs.slice(2, 4).map(ex.tuiles));
    return out.concat(neuf ? f : melange(f));
  }
  // les leçons de départ : un son, l'oreille d'abord, puis la lettre, puis la bouche
  function depart(l) {
    const S = l.sons.map(k => COURS.sons.find(x => x.k === k)), out = l.note ? [{ k: 'son', o: l.note }] : [], P = l.paires || [];
    const duel = p => { const v = Son.tirer(Son.voix(p[0].tr).filter(x => Son.voix(p[1].tr).includes(x))) || ''; return { k: 'duel', p, rep: Math.random() * 2 | 0, v }; };
    S.forEach(o => { out.push({ k: 'son', o: { k: o.k, ar: o.ar, t: o.t, d: o.d, ex: o.ex } }); melange(o.p).forEach(p => out.push(duel(p))); });
    out.push({ k: 'lettres', l: l.lettres });
    const L = melange(l.lettres).slice(0, 6), son = c => COURS.lettres.find(x => x.c === c).son, faux = c => melange(COURS.lettres.filter(x => x.son !== son(c))).filter((x, i, a) => a.findIndex(y => y.son === x.son) === i).slice(0, 3).map(x => x.c);
    L.forEach((c, i) => out.push({ k: 'lettre', rep: c, inv: i & 1, ch: melange([c, ...faux(c)]) }));
    melange(S.flatMap(o => o.p)).slice(0, 2).forEach(p => out.push(duel(p)));
    if (!Oreille.muet) out.push(...l.mots.slice(0, oral() ? 3 : 1).map(m => ({ k: 'parle', m })));
    return out;
  }
  // dix phrases à dire, parmi celles qu'on connaît déjà
  function entrainement() {
    const su = Object.entries(Mem.S.cartes).filter(([i, c]) => c.n && MOT[i] && aDire(MOT[i])).sort((a, z) => Mem.souvenir(a[1]) - Mem.souvenir(z[1])).slice(0, 24).map(x => MOT[x[0]]);
    return su.length > 4 ? melange(su).slice(0, 10).map(m => oral() ? ex.dis(m) : ex.parle(m)) : COURS.unites[0].lecons[0].items.map(i => MOT[i]).filter(aDire).map(ex.parle);
  }
  // la séance du jour : les mots à revoir, puis la prochaine leçon ; quand tout est fait, un entraînement sur les mots les plus fragiles
  function seance(dues, l) {
    const fragiles = () => Object.entries(Mem.S.cartes).filter(([i, c]) => c.n && MOT[i] && !dues.includes(i)).sort((a, z) => Mem.souvenir(a[1]) - Mem.souvenir(z[1])).slice(0, 8).map(x => x[0]);
    const suite = !l ? (f => f.length ? lecon({ items: f }) : [])(fragiles()) : l.items || l.sons ? lecon(l) : dialogue(UNITE[l.unite]);
    return [...revision(dues), ...suite];
  }
  const revision = ids => ids.map((id, i) => ({ k: 'carte', id, sens: ((Mem.carte(id) || {}).n || 0) + i & 1 && MOT[id] && pourMoi(MOT[id]) ? 'dire' : 'entendre' }));
  const dialogue = u => {
    const L = u.dial.l, moi = Mem.S.opt.genre === 'm' || Mem.S.opt.genre === 'f' ? L.find(l => l.g === Mem.S.opt.genre) : L[1], out = [{ k: 'scene', u: u.id }];
    L.forEach((l, i) => { if (l.qui === moi.qui) out.push({ k: 'replique', u: u.id, i, ch: melange([i, ...melange(L.map((_, j) => j).filter(j => j !== i && L[j].tr !== l.tr)).slice(0, 2)]) }); });
    return out;
  };

  // --- écran ---
  const mot = id => MOT[id] || Mem.S.carnet[id], de = s => s.m || (s.id ? mot(s.id) : null);
  const gros = (m, son = true) => `<div class="mot"><p class="lb" dir="ltr">${h(m.tr)}</p>${Mem.S.opt.ar && m.ar ? `<p class="ar" lang="ar" dir="rtl">${h(m.ar)}</p>` : ''}${son ? boutons(m) : ''}</div>`;
  const boutons = m => `<p class="sons"><button class="ecouter" data-son="${h(m.tr)}" data-v="${m.g || ''}">${ic('son')}Écouter</button><button class="lent" data-son="${h(m.tr)}" data-lent="1" data-v="${m.g || ''}">${ic('lent')}Lentement</button></p>`;
  const VUE = {
    genre: () => `<h2>Quand tu parles de toi</h2><p class="aide">En libanais, « je suis fatigué » change selon qui parle. Choisis la forme que tu veux dire. Tu apprendras à comprendre les deux.</p><div class="choix"><button data-genre="m"><b>Au masculin</b><span>ta3bên</span></button><button data-genre="f"><b>Au féminin</b><span>ta3bêné</span></button><button data-genre="x"><b>Les deux</b><span>ta3bên, ta3bêné</span></button></div>`,
    decouvre: s => { const m = mot(s.id); return `<h2 class="petit">Nouveau</h2>${gros(m)}<p class="sens">${h(m.fr)}</p>${m.note ? `<p class="note">${h(m.note)}</p>` : ''}`; },
    ecoute: s => `<h2>Qu'est-ce que ça veut dire ?</h2><div class="mot">${boutons(mot(s.id))}</div><div class="choix">${s.ch.map((c, i) => `<button data-rep="${c}"><i>${i + 1}</i>${h(mot(c).fr)}</button>`).join('')}</div>`,
    choix: s => `<h2>Comment dit-on ?</h2><p class="demande">${h(mot(s.id).fr)}</p><div class="choix">${s.ch.map((c, i) => `<button data-rep="${c}"><i>${i + 1}</i><b>${h(mot(c).tr)}</b>${Mem.S.opt.ar ? `<span lang="ar" dir="rtl">${h(mot(c).ar)}</span>` : ''}</button>`).join('')}</div>`,
    tuiles: s => `<h2>Construis la phrase</h2><p class="demande">${h(mot(s.id).fr)}</p><div class="ligne" aria-label="Ta phrase"></div><div class="tuiles">${s.t.map((t, i) => `<button data-tuile="${i}">${h(t)}</button>`).join('')}</div>`,
    dictee: s => `<h2>Écris ce que tu entends</h2><div class="mot">${boutons(mot(s.id))}</div><form class="saisie" data-dictee><label for="dictee">En lettres latines ou arabes. Les accents ne comptent pas.</label><input id="dictee" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><p class="touches">${['7', '3', '2', 'kh', 'gh', 'ch'].map(t => `<button type="button" data-touche="${t}">${t}</button>`).join('')}</p></form>`,
    paires: s => `<h2>Associe les paires</h2><div class="paires"><div>${s.g.map(i => `<button data-g="${i}">${h(mot(i).tr)}</button>`).join('')}</div><div>${s.d.map(i => `<button data-d="${i}">${h(mot(i).fr)}</button>`).join('')}</div></div>`,
    parle: s => { const m = de(s); return s.dis ? `<h2>Dis-le en libanais</h2><p class="demande">${h(m.fr)}</p>${zone(m, 'dis')}` : `<h2>À toi de le dire</h2>${gros(m)}<p class="sens">${h(m.fr)}</p>${zone(m)}`; },
    son: s => `<div class="lettre"><b>${h(s.o.k)}</b><span lang="ar" dir="rtl">${h(s.o.ar)}</span></div><h2>${h(s.o.t)}</h2><p>${h(s.o.d)}</p><div class="exemples">${s.o.ex.map(e => `<button data-son="${h(e.tr)}">${ic('son')}<b>${h(e.tr)}</b><span>${h(e.fr)}</span></button>`).join('')}</div>`,
    lettres: s => `<h2>${s.l.length > 1 ? 'Les lettres' : 'La lettre'}</h2><p class="aide">Touche une lettre pour entendre un mot qui la contient. L'arabe se lit de droite à gauche.</p><div class="cartes-lettres">${s.l.map(c => { const l = COURS.lettres.find(x => x.c === c); return `<button ${l.ex ? `data-son="${h(l.ex.tr)}"` : 'disabled'}><span lang="ar" dir="rtl">${c}</span><b>${h(l.son)}</b><small>${h(l.astuce || l.nom)}</small>${l.ex ? `<em>${h(l.ex.tr)}, ${h(l.ex.fr)}</em>` : ''}</button>`; }).join('')}</div>`,
    duel: s => `<h2>Lequel entends-tu ?</h2><div class="mot"><p class="sons"><button class="ecouter" data-son="${h(s.p[s.rep].tr)}" data-v="${s.v}">${ic('son')}Écouter</button><button class="lent" data-son="${h(s.p[s.rep].tr)}" data-lent="1" data-v="${s.v}">${ic('lent')}Lentement</button></p></div><div class="choix">${s.p.map((x, i) => `<button data-rep="${i}"><i>${i + 1}</i><b>${h(x.tr)}</b><span>${h(x.fr)}</span></button>`).join('')}</div>`,
    lettre: s => { const L = c => COURS.lettres.find(x => x.c === c), l = L(s.rep); return `<h2>${s.inv ? 'Quelle lettre se lit' : 'Comment se lit cette lettre ?'}${s.inv ? ` « ${h(l.son)} » ?` : ''}</h2>${s.inv ? '' : `<p class="q-lettre" lang="ar">${s.rep}</p>`}<div class="choix ${s.inv ? 'grandes' : ''}">${s.ch.map((c, i) => `<button data-rep="${c}"><i>${i + 1}</i>${s.inv ? `<b lang="ar">${c}</b>` : `<b>${h(L(c).son)}</b>`}</button>`).join('')}</div>`; },
    carte: s => { const m = mot(s.id), dire = s.sens === 'dire'; return `<h2>${dire ? 'Dis-le en libanais' : 'Qu\'est-ce que ça veut dire ?'}</h2>${dire ? `<p class="demande">${h(m.fr)}</p>` : gros(m)}${dire && oral() ? zone(m, 'carte') : ''}<div class="verso" hidden>${dire ? gros(m) : `<p class="sens">${h(m.fr)}</p>`}${m.note ? `<p class="note">${h(m.note)}</p>` : ''}${MOT[s.id] ? Quotidien.drapeau(s.id) : ''}</div>`; },
    scene: s => { const u = UNITE[s.u]; return `<h2>${h(u.dial.t)}</h2><p class="aide">Écoute d'abord sans lire le français. Touche une réplique pour la réentendre.</p><p class="sons"><button class="ecouter" data-toutdial="${u.id}">${ic('son')}Tout écouter</button><button class="lent" data-traduire>Afficher le français</button></p>${bulles(u)}`; },
    replique: s => { const u = UNITE[s.u], L = u.dial.l, l = L[s.i]; return `<h2>Que répond ${h(l.qui)} ?</h2>${s.i ? bulles(u, s.i - 1, s.i) : ''}<p class="demande">${h(l.fr)}</p><div class="choix">${s.ch.map((c, i) => `<button data-rep="${c}"><i>${i + 1}</i><b>${h(L[c].tr)}</b>${Mem.S.opt.ar ? `<span lang="ar" dir="rtl">${h(L[c].ar)}</span>` : ''}</button>`).join('')}</div>${oral() ? zone({ tr: '', choix: s.ch.map(c => L[c].tr) }, 'replique') : ''}`; }
  };
  const bulles = (u, a = 0, b = 99) => { const q = [...new Set(u.dial.l.map(l => l.qui))]; return `<div class="bulles">${u.dial.l.slice(a, b).map(l => `<button class="${q.indexOf(l.qui) ? 'b' : 'a'}" data-son="${h(l.tr)}" data-v="${l.g}"><small>${h(l.qui)}</small><b>${h(l.tr)}</b>${Mem.S.opt.ar ? `<span lang="ar" dir="rtl">${h(l.ar)}</span>` : ''}<em>${h(l.fr)}</em></button>`).join('')}</div>`; };
  const barres = f => `<svg viewBox="0 0 192 40" preserveAspectRatio="none" aria-hidden="true">${f.barres.map((x, i) => `<rect x="${i * 4}" y="${20 - x * 19}" width="2.600" height="${Math.max(1.5, x * 38)}" rx="1.200"/>`).join('')}</svg>`;

  // --- parler : la zone du micro, dans les leçons, les révisions, les dialogues et la page des sons ---
  const INVITE = { dis: 'Touche le micro et dis la phrase', carte: 'Dis-le, l\'appli te corrige', replique: 'Ou dis la bonne réponse à voix haute' };
  const zone = (m, mode = '') => Micro.absent ? (mode ? '' : '<p class="aide">Écoute, puis répète à voix haute deux ou trois fois.</p>') : `<div class="oral ${mode}" data-oral="${h(m.tr)}" data-v="${m.g || ''}" data-mode="${mode}" ${m.choix ? `data-choix="${h(JSON.stringify(m.choix))}"` : ''}><button class="bouche" data-micro aria-label="Parler dans le micro">${ic('micro')}</button><p class="etat" role="status">${INVITE[mode] || 'Touche le micro et répète'}</p><div class="retour-oral"></div>${offre()}${mode && Oreille.active ? '<button class="lien" data-muet>Je ne peux pas parler maintenant</button>' : ''}</div>`;
  const offre = () => Oreille.dispo && !Oreille.active ? `<div class="offre"><b>Fais-toi corriger</b><p>L'appli peut t'écouter et te montrer le son à reprendre. C'est un téléchargement de 67 Mo, une seule fois, plutôt en Wi-Fi. Ta voix ne quitte pas cet appareil.</p><button class="contour" data-oreille>${Oreille.etat === 'charge' ? 'Téléchargement…' : 'Activer la correction'}</button></div>` : '';
  const DIT = { bon: 'Bien dit', presque: 'On te comprend, à polir', non: 'Pas reconnu', autre: 'On entend autre chose', rien: 'Rien entendu' };
  const conseil = l => { const o = COURS.sons.find(x => x.k.split(' ').includes(l)); return o ? ' ' + (o.d.match(/^[^.!]+[.!]/) || [''])[0] : ''; };
  function rendre(z, r) {
    const cache = z.dataset.mode === 'dis' && !['bon', 'presque'].includes(r.etat), f = z.querySelector('.retour-oral'), rates = r.lettres ? r.lettres.filter(l => l[1]) : [], x = r.plutot && Object.values(MOT).find(m => m.tr === r.plutot);
    const lu = r.lettres && r.etat !== 'non' && !cache && (rates.length || z.dataset.mode) ? `<p class="lu">${r.lettres.map(([t, k]) => k ? `<mark>${h(t)}</mark>` : h(t)).join('')}</p>` : '';
    const mots = r.etat === 'rien' ? 'Rapproche-toi du micro et parle un peu plus fort.' : r.etat === 'autre' ? `Plutôt « ${h(r.plutot)} »${x ? ` : ${h(x.fr)}` : ''}.` : r.etat === 'non' ? (cache ? 'Réessaie, ou demande la réponse.' : 'Réécoute le modèle, puis recommence d\'un trait.') : rates.slice(0, 2).map(([t, , e]) => `Le <b>${h(t)}</b>${e && e !== t ? ` sonne comme « ${h(e)} »` : ' ne s\'entend pas bien'}.${h(conseil(t))}`).join(' ');
    f.className = 'retour-oral ' + r.etat; f.innerHTML = `<h3>${DIT[r.etat]}</h3>${lu}${mots ? `<p>${mots}</p>` : ''}${r.flou && r.flou.length && ['bon', 'presque'].includes(r.etat) ? `<p class="aide">Pas jugé : ${r.flou.map(c => 'ṣṭḍẓ'.includes(c) ? `le côté grave du ${c}` : `le ${c}`).join(', ')}. Compare à l'oreille.</p>` : ''}`;
  }
  async function ecoutes(z, b, seul) {
    const f = z.querySelector('.retour-oral'), mo = z.dataset.oral && !(z.dataset.mode && seul === 'cache') ? await Son.blob(z.dataset.oral, z.dataset.v).catch(() => null) : null, d = document.createElement('div'); d.className = 'formes';
    let A, B; try { [A, B] = [mo && await Micro.forme(mo), await Micro.forme(b)]; } catch (e) { }
    d.innerHTML = `${mo ? `<button data-ecoute="0"><b>Modèle</b>${A ? barres(A) : ''}</button>` : ''}<button class="moi" data-ecoute="1"><b>Toi</b>${B ? barres(B) : ''}</button>`; f.append(d);
    d.onclick = e => { const x = e.target.closest('[data-ecoute]'); if (x) Son.jouerBlob(+x.dataset.ecoute ? b : mo); }; return mo;
  }
  async function micro(btn) {
    const z = btn.closest('[data-oral]'), t = z.querySelector('.etat'), f = z.querySelector('.retour-oral');
    if (Micro.actif) return Micro.fin();
    Son.stop(); const juge = Oreille.active; if (juge) Oreille.charger();
    try {
      await Micro.debut(async b => {
        btn.classList.remove('vif'); if (!z.isConnected) return; f.innerHTML = '';
        if (juge) {
          btn.disabled = true; z.classList.add('pense'); t.textContent = Oreille.etat === 'prete' ? 'Je compare…' : 'Préparation, quelques secondes…'; let r = null;
          try { r = await Oreille.juger(b, z.dataset.choix ? JSON.parse(z.dataset.choix) : z.dataset.oral); } catch (e) { }
          btn.disabled = false; z.classList.remove('pense'); if (!z.isConnected) return; t.textContent = r ? 'Touche le micro pour recommencer' : 'Le jugement n\'a pas marché cette fois. Compare à l\'oreille.';
          if (r) { rendre(z, r); if (r.etat !== 'rien') ecoutes(z, b, ['bon', 'presque'].includes(r.etat) || z.dataset.mode !== 'dis' ? '' : 'cache'); if (boite.contains(z)) entendu(r); return; }
        }
        t.textContent = 'Touche le micro pour recommencer'; const mo = await ecoutes(z, b); if (mo) await Son.jouerBlob(mo); if (z.isConnected) Son.jouerBlob(b); if (boite.contains(z)) entendu(null);
      }, { niveau: x => btn.style.setProperty('--n', x.toFixed(2)) });
      btn.classList.add('vif'); t.textContent = 'Parle maintenant';
    } catch (e) { z.innerHTML = `<p class="aide">Le micro n'est pas disponible ici. ${e && e.name === 'NotFoundError' ? 'Aucun micro trouvé.' : 'Autorise-le dans les réglages du navigateur, puis recharge la page. En attendant, répète à voix haute deux ou trois fois.'}</p>`; if (E && boite.contains(z)) entendu(null); }
  }
  // ce que le verdict change dans l'exercice en cours ; l'appli peut se tromper, l'élève garde le dernier mot
  function entendu(r) {
    const s = E && E.steps[E.i], ok = r && (r.etat === 'bon' || r.etat === 'presque'); if (!s) return;
    if (s.k === 'replique') { if (ok && !actif.fini) { const i = String(s.ch[r.i]); boite.querySelector('.oral').dataset.oral = ''; repondre(i); } return; }
    if (s.k === 'carte') { if (!r || r.etat === 'rien') return; if (!actif.fini) { if (!ok) return pied({ b: 'Voir la réponse' }); suite(); } const n = boite.querySelector(`[data-note="${r.etat === 'bon' ? 3 : ok ? 2 : 1}"]`); boite.querySelectorAll('.propose').forEach(x => x.classList.remove('propose')); if (n) n.classList.add('propose'); return; }
    if (s.k !== 'parle' || actif.fini === true) return;
    if (!r) return pied({ b: 'Continuer' }); if (r.etat === 'rien') return;
    if (ok) return resultat(true, '', r.etat === 'bon' ? 'Bien dit' : 'On te comprend');
    actif.essais = (actif.essais || 0) + 1; pied(s.dis ? { b: 'Voir la réponse', bis: 'J\'avais bon' } : { b: 'Continuer' });
  }
  function taire() {
    Oreille.taire(); Micro.fin(); const s = E && E.steps[E.i]; dire2('D\'accord. Les exercices oraux reviennent dans une heure.'); if (!s) return;
    E.steps = [...E.steps.slice(0, E.i), ...E.steps.slice(E.i).filter(x => x.k !== 'parle')]; if (s.k === 'parle') peindre(); else boite.querySelectorAll('.oral').forEach(x => x.remove());
  }
  const dire2 = t => window.dispatchEvent(new CustomEvent('yalla-dire', { detail: t }));
  Oreille.suivre(() => document.querySelectorAll('.offre').forEach(o => {
    if (Oreille.etat === 'charge') o.innerHTML = `<b>Téléchargement : ${Math.round(Oreille.part * 100)} %</b><p>Tu peux continuer pendant ce temps.</p>`;
    else if (Oreille.etat === 'prete') o.innerHTML = '<b>La correction est prête</b><p>Touche le micro et parle.</p>';
    else if (Oreille.etat === 'panne') o.innerHTML = '<b>Le téléchargement a échoué</b><p>Vérifie ta connexion.</p><button class="contour" data-oreille>Réessayer</button>';
  }));

  function ouvrir(steps, meta) {
    if (!steps.length) return;
    if (!Mem.S.opt.genre && meta.type !== 'revision') steps = [{ k: 'genre' }, ...steps];
    E = { steps, i: 0, faute: {}, vus: [], cartes: [], bon: 0, tot: 0, sec: 0, meta }; if (location.hash !== '#exercice') location.hash = 'exercice'; peindre();
  }
  function fermer(retour = true) { E = null; Son.stop(); Micro.fin(); boite.hidden = true; document.body.classList.remove('enjeu'); if (retour && location.hash === '#exercice') location.hash = (metaRetour || 'parcours'); setTimeout(Quotidien.basculer, 300); }
  let metaRetour = '';
  const origine = () => UNITE[ici] || ici === 'parler' ? ici : 'parcours';      // on revient d'où l'on est parti
  // une séance interrompue (appel, téléphone verrouillé) se reprend là où elle en était, le jour même
  const PAUSE = 'yalla.pause';
  const noterPause = () => { try { E && E.i && E.steps[E.i] ? localStorage.setItem(PAUSE, JSON.stringify({ jour: Mem.jour(), E })) : E && !E.steps[E.i] && localStorage.removeItem(PAUSE); } catch (e) { } };
  function pause() {
    try { const p = JSON.parse(localStorage.getItem(PAUSE) || 'null'); if (p && p.jour === Mem.jour() && p.E.steps[p.E.i] && p.E.steps.every(s => VUE[s.k] && (!s.id || mot(s.id)))) return p.E; } catch (e) { } return null;
  }
  let depuis = 0;
  function peindre() {
    if (depuis && E.i) E.sec += Math.min(45, (Date.now() - depuis) / 1000); depuis = Date.now(); noterPause();
    metaRetour = E.meta.retour || ''; document.body.classList.add('enjeu'); boite.hidden = false;
    const s = E.steps[E.i]; actif = { s, fini: false, tuiles: [], sel: null, reste: s && s.k === 'paires' ? s.ids.length : 0 };
    boite.querySelector('.avance i').style.width = (E.i / E.steps.length * 100) + '%';
    if (!s) return bilan();
    const z = boite.querySelector('.etape'); z.className = 'etape e-' + s.k; z.innerHTML = VUE[s.k](s); z.scrollTop = 0; boite.scrollTop = 0;
    pied(s.k === 'parle' && oral() ? s.dis ? { passer: true } : { saute: true } : ['decouvre', 'parle', 'scene', 'son', 'lettres'].includes(s.k) ? { b: s.k === 'scene' ? 'Jouer la scène' : 'Continuer' } : s.k === 'carte' ? { b: 'Voir la réponse' } : ['tuiles', 'dictee'].includes(s.k) ? { b: 'Vérifier', off: true, passer: true } : s.k === 'genre' ? {} : { passer: true });
    const auto = { decouvre: 1, ecoute: 1, dictee: 1, parle: !s.dis }[s.k] || (s.k === 'carte' && s.sens === 'entendre'); if (auto) dire(de(s)); if (oral() && E.steps.slice(E.i, E.i + 6).some(x => x.k === 'parle')) Oreille.charger();
    if (s.k === 'duel') Son.jouer(s.p[s.rep].tr, { v: s.v }).catch(() => { }); if (s.k === 'son') Son.jouer(s.o.ex[0].tr).catch(() => { });
    if (s.k === 'replique' && s.i) { const l = UNITE[s.u].dial.l[s.i - 1]; Son.jouer(l.tr, { v: l.g }).catch(() => { }); }
    if (s.k === 'dictee' && matchMedia('(hover:hover)').matches) z.querySelector('input').focus();
  }
  const dire = (m, lent) => Son.jouer(m.tr, { v: m.g, lent }).catch(() => { });
  function pied({ b, off, passer, saute, bis, etat, txt, notes } = {}) {
    const p = boite.querySelector('.pied'); p.className = 'pied ' + (etat || '');
    p.innerHTML = `${txt || ''}<div class="bas">${notes || `${signaler()}${passer ? '<button class="passer" data-passer>Je ne sais pas</button>' : ''}${saute ? '<button class="passer" data-suite>Passer</button>' : ''}${bis ? `<button class="passer" data-bis>${bis}</button>` : ''}${b ? `<button class="go" data-suite ${off ? 'disabled' : ''}>${b}</button>` : ''}`}</div>`;
  }
  const signaler = () => { const s = E && E.steps[E.i]; return s && s.id && MOT[s.id] && (s.k === 'decouvre' || actif.fini) ? Quotidien.drapeau(s.id) : ''; };
  function resultat(ok, extra = '', titre = '') {
    const s = E.steps[E.i], m = s.k === 'duel' ? s.p[s.rep] : de(s); actif.fini = true; E.tot++; if (ok) E.bon++; Mem.compter();
    if (s.id) { if (!ok) { E.faute[s.id] = (E.faute[s.id] || 0) + 1; if (!s.re || s.re < 2) E.steps.push({ ...s, re: (s.re || 0) + 1, ...(s.ch ? { ch: melange(s.ch) } : {}) }); } if (!E.vus.includes(s.id)) E.vus.push(s.id); }
    else if (!ok && !s.re) E.steps.push({ ...s, re: 1, ...(s.ch ? { ch: melange(s.ch) } : {}) });
    const l = s.k === 'replique' ? UNITE[s.u].dial.l[s.i] : m;
    pied({ b: 'Continuer', etat: ok ? 'juste' : 'faux', txt: `<div class="verdict" role="status">${ic(ok ? 'oui' : 'croix')}<div><b>${titre || (ok ? ['Juste', 'Tamêm, parfait', 'Exactement', 'Brâvo'][Math.random() * 4 | 0] : 'Pas tout à fait')}</b>${l ? `<p><strong>${h(l.tr)}</strong> : ${h(l.fr)}</p>` : ''}${extra ? `<p>${extra}</p>` : ''}</div></div>` });
    if (l && !titre) dire(s.k === 'duel' ? { ...l, g: s.v } : l);
  }
  function repondre(v) {
    const s = E.steps[E.i]; if (actif.fini) return; const bon = String(s.rep ?? (s.k === 'replique' ? s.i : s.id));
    boite.querySelectorAll('[data-rep]').forEach(b => { b.disabled = true; if (b.dataset.rep === bon) b.classList.add('bon'); else if (b.dataset.rep === v) b.classList.add('mal'); });
    resultat(v === bon, s.k === 'lettre' ? `<span lang="ar">${s.rep}</span> se lit <strong>${h(COURS.lettres.find(x => x.c === s.rep).son)}</strong>.` : '');
  }
  function suite() {
    const s = E.steps[E.i]; if (!s) return;
    if (!actif.fini) {
      if (s.k === 'parle' && s.dis && actif.essais) return resultat(false);
      if (s.k === 'carte') { boite.querySelector('.verso').hidden = false; actif.fini = 'verso'; if (s.sens === 'dire') dire(mot(s.id)); const c = Mem.carte(s.id); return pied({ notes: `<div class="notes">${[['Encore', 1], ['Difficile', 2], ['Bien', 3], ['Facile', 4]].map(([t, g]) => `<button data-note="${g}">${t}<small>${Mem.delai(Mem.suivant(c, g))}</small></button>`).join('')}</div>` }); }
      if (s.k === 'tuiles') { const r = actif.tuiles.map(i => s.t[i]), m = mot(s.id); boite.querySelectorAll('.tuiles button,.ligne button').forEach(b => b.disabled = true); return resultat(r.join(' ') === mots(m.tr).join(' ')); }
      if (s.k === 'dictee') { const x = boite.querySelector('#dictee'), j = juger(x.value, mot(s.id)); x.disabled = true; return resultat(j > 0, j === 1 ? 'Presque : compare ton écriture avec la nôtre.' : ''); }
    }
    if (s.k === 'carte' && actif.fini === 'verso') return;
    E.i++; peindre();
  }
  function noter(g) { const s = E.steps[E.i]; Mem.noter(s.id, g); if (!E.cartes.includes(s.id)) E.cartes.push(s.id); Mem.compter(); E.tot++; if (g > 1) E.bon++; else E.steps.push({ ...s }); if (!E.vus.includes(s.id)) E.vus.push(s.id); E.i++; peindre(); }
  function bilan() {
    Son.stop(); const M = E.meta, juste = E.tot ? Math.round(E.bon / E.tot * 100) : 100, avant = M.unite && uniteFinie(M.unite);
    if (M.type === 'lecon' || M.type === 'seance') E.vus.filter(id => !E.cartes.includes(id)).forEach(id => Mem.noter(id, E.faute[id] ? (E.faute[id] > 1 ? 1 : 2) : 3));
    if (M.lecon) Mem.finir(M.lecon, juste);
    const rythme = E.steps.length > 5 ? E.sec / E.steps.length : 0; if (M.type === 'seance') Mem.seanceFaite(rythme); else if (M.lecon && !Mem.dues().length) Mem.seanceFaite(M.type === 'lecon' ? rythme : 0);      // une leçon sans rien à revoir vaut séance depuis = 0;
    const gagne = M.unite && !avant && uniteFinie(M.unite), z = boite.querySelector('.etape'), rate = E.vus.filter(i => E.faute[i]); z.className = 'etape e-bilan';
    const u = M.unite && UNITE[M.unite], suiv = prochaine();
    z.innerHTML = `${gagne ? `<div class="gagne"><div class="timbre obtenu">${timbre(M.unite)}<i>${h(u.lieu)}</i></div></div><h2>Timbre obtenu : ${h(u.lieu)}</h2>` : `<h2>${{ revision: 'Révision terminée', seance: 'Séance du jour terminée', oral: 'Entraînement oral terminé' }[M.type] || 'Bien joué'}</h2>`}
      ${M.type === 'seance' ? `<p class="note">${demain()}</p>` : ''}
      <p class="bilan"><b>${juste} %</b> de bonnes réponses</p>
      ${E.vus.length ? `<h3>${rate.length ? 'À surveiller' : 'Tes mots du jour'}</h3>${listeMots((rate.length ? rate : E.vus).slice(0, 9).map(mot))}` : ''}`;
    const dues = Mem.dues().length;
    boite.querySelector('.pied').className = 'pied'; boite.querySelector('.bas') || pied({});
    boite.querySelector('.pied').innerHTML = `<div class="bas">${M.type === 'seance' ? suiv ? `<button class="passer" data-lecon="${suiv.id}">Une leçon de plus</button>` : '' : '<button class="passer" data-fermer>Terminer</button>'}${M.type === 'seance' ? '<button class="go" data-fermer>À demain</button>' : M.type === 'revision' && dues ? `<button class="go" data-reviser>Continuer (${dues})</button>` : suiv ? `<button class="go" data-lecon="${suiv.id}">${h(suiv.t)}</button>` : ''}</div>`;
  }
  function clic(e) {
    const b = e.target.closest('button'); if (!b || !E) return; const D = b.dataset, s = E.steps[E.i];
    if ('fermer' in D) return fermer();
    if ('suite' in D) return suite();
    if (D.genre) { Mem.option('genre', D.genre); E.i++; return peindre(); }
    if ('muet' in D) return taire();
    if ('bis' in D) return resultat(true, '', 'D\'accord, compté juste');
    if ('passer' in D && !actif.fini) { if (s.ch || s.k === 'duel') return repondre(''); boite.querySelectorAll('.etape button:not([data-son]),.etape input').forEach(x => x.disabled = true); return resultat(false); }
    if (D.rep !== undefined) return repondre(D.rep);
    if (D.note) return noter(+D.note);
    if (D.touche) { const x = boite.querySelector('#dictee'); if (x.disabled) return; x.setRangeText(D.touche, x.selectionStart, x.selectionEnd, 'end'); x.focus(); return x.dispatchEvent(new Event('input', { bubbles: true })); }
    if (D.tuile && !actif.fini) {
      const i = +D.tuile, k = actif.tuiles.indexOf(i); k < 0 ? actif.tuiles.push(i) : actif.tuiles.splice(k, 1); if (k < 0 && Son.a(s.t[i])) Son.jouer(s.t[i]).catch(() => { });
      boite.querySelector('.ligne').innerHTML = actif.tuiles.map(j => `<button data-tuile="${j}">${h(s.t[j])}</button>`).join(''); boite.querySelectorAll('.tuiles button').forEach(x => x.classList.toggle('pris', actif.tuiles.includes(+x.dataset.tuile)));
      boite.querySelector('[data-suite]').disabled = !actif.tuiles.length; return;
    }
    if (D.g || D.d) {
      const cote = D.g ? 'g' : 'd', id = D.g || D.d; if (D.g) dire(mot(id));
      if (!actif.sel || actif.sel.cote === cote) { boite.querySelectorAll('.paires .sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); actif.sel = { cote, id, b }; return; }
      const a = actif.sel; actif.sel = null; a.b.classList.remove('sel');
      if (a.id === id) { [a.b, b].forEach(x => { x.classList.add('bon'); x.disabled = true; }); if (!--actif.reste) { Mem.compter(); actif.fini = true; pied({ b: 'Continuer', etat: 'juste', txt: `<div class="verdict" role="status">${ic('oui')}<div><b>Tout est associé</b></div></div>` }); } }
      else { E.faute[id] = (E.faute[id] || 0) + 1;[a.b, b].forEach(x => { x.classList.add('mal'); setTimeout(() => x.classList.remove('mal'), 600); }); }
      return;
    }
    if ('traduire' in D) { const z = boite.querySelector('.bulles'), v = z.classList.toggle('vf'); b.textContent = v ? 'Cacher le français' : 'Afficher le français'; }
  }
  return {
    init() {
      boite = document.getElementById('jeu'); boite.addEventListener('click', clic);
      boite.addEventListener('input', e => { if (e.target.id === 'dictee') boite.querySelector('[data-suite]').disabled = !e.target.value.trim(); });
      boite.addEventListener('submit', e => { e.preventDefault(); const b = boite.querySelector('[data-suite]'); if (b && !b.disabled) suite(); });
      addEventListener('keydown', e => {
        if (!E || boite.hidden || e.metaKey || e.ctrlKey || e.altKey) return; const champ = e.target.tagName === 'INPUT';
        if (e.key === 'Enter' && !champ && e.target.tagName !== 'BUTTON') { const b = boite.querySelector('[data-suite]'); if (b && !b.disabled) { e.preventDefault(); suite(); } }
        else if (e.key === 'Enter' && champ && actif.fini) { e.preventDefault(); suite(); }
        else if (!champ && /^[1-4]$/.test(e.key)) { const b = boite.querySelectorAll('[data-rep],[data-note]')[e.key - 1]; if (b && !b.disabled) b.click(); }
        else if (!champ && e.key === ' ') { const b = boite.querySelector('.etape [data-son]'); if (b) { e.preventDefault(); b.click(); } }
        else if (e.key === 'Escape') fermer();
      });
    },
    lecon: l => ouvrir(lecon(l), { type: 'lecon', lecon: l.id, unite: l.unite, retour: origine() }),
    dialogue: u => ouvrir(dialogue(u), { type: 'dialogue', lecon: u.id + '-dial', unite: u.id, retour: origine() }),
    composer: seance, pause,
    seance: (dues, l, seules) => ouvrir(seules ? revision(dues) : seance(dues, l), { type: 'seance', lecon: l ? l.id : '', unite: l ? l.unite : '', retour: 'parcours' }),
    oral: () => ouvrir(entrainement(), { type: 'oral', retour: 'parler' }), oralActif: oral, zone,
    reviser: ids => ouvrir(revision(ids), { type: 'revision', retour: 'reviser' }),
    fermer, micro, boutons, bulles, melange, get ouvert() { return !!E; }, etat: () => E, reprendre(x) { if (x && x.steps) { E = { cartes: [], sec: 0, ...x }; if (location.hash !== '#exercice') location.hash = 'exercice'; depuis = 0; peindre(); } }, juger
  };
})();
