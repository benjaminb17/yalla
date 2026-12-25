// Fabrique la version web autonome : node build/web.js https://adresse.finale/yalla/
// Part du même site que la version Claude ; ajoute polices locales, icônes, installation, hors connexion, rappels.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..'), D = path.resolve(process.env.SORTIE || path.join(R, 'docs')), SITE = (process.argv[2] || '').replace(/\/?$/, '/');
if (!/^https?:\/\/.+/.test(SITE)) { console.error('adresse finale attendue'); process.exit(1); }
fs.rmSync(D, { recursive: true, force: true }); fs.cpSync(path.join(R, 'site'), D, { recursive: true }); fs.cpSync(path.join(R, 'web'), D, { recursive: true });
const ecrit = (f, t) => { fs.mkdirSync(path.dirname(path.join(D, f)), { recursive: true }); fs.writeFileSync(path.join(D, f), t); }, lit = f => fs.readFileSync(path.join(D, f), 'utf8');

// --- page ---
let H = lit('index.html');
const TITRE = 'Yalla, le libanais', DESC = 'Apprends à parler libanais, dix minutes par jour : leçons, dialogues, sons et révisions. Gratuit, sans compte.';
const CSP = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob: data:; font-src 'self'; connect-src 'self' https://api.github.com; worker-src 'self'; manifest-src 'self'; form-action 'none'; base-uri 'none'";
// la boîte aux lettres de la relecture : dépôt privé « <site>-retours » du même compte GitHub
const BOITE = process.env.BOITE || (([, c, n]) => c ? `${c}/${n}-retours` : '')(/^https:\/\/([\w-]+)\.github\.io\/([\w-]+)/.exec(SITE) || []);
H = H.replace('<html lang="fr">', `<html lang="fr" data-web data-site="${SITE}" data-boite="${BOITE}">`)
  .replace(/<meta name="claude:search"[^>]*>\n/, '').replace(/<link rel="preconnect"[^\n]*\n<link rel="stylesheet" href="https:[^\n]*\n/, '<link rel="stylesheet" href="polices/polices.css">\n')
  .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">`)
  .replace('initial-scale=1">', `initial-scale=1, viewport-fit=cover">
<meta name="description" content="${DESC}">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<meta property="og:title" content="${TITRE}"><meta property="og:description" content="${DESC}"><meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:url" content="${SITE}"><meta property="og:image" content="${SITE}icones/apercu.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#04242f" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Yalla">
<link rel="manifest" href="app.webmanifest"><link rel="icon" href="icones/icone.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="icones/180.png">`)
  .replace(/<claude-header class="haut">/, '<header class="haut">').replace('</claude-header>', '</header>');
if (/googleapis|gstatic|claude-header|claude:search/.test(H)) throw new Error('reste de la version Claude dans la page');
ecrit('index.html', H);

// --- couleurs pour les navigateurs sans light-dark() (Safari avant 17.5) ---
let C = lit('style.css'); const vars = [...C.matchAll(/(--[\w-]+):light-dark\(([^,()]+),([^,()]+)\)/g)];
C += `\n@supports not (color:light-dark(#000,#fff)){:root{${vars.map(v => v[1] + ':' + v[2]).join(';')}}@media(prefers-color-scheme:dark){:root{${vars.map(v => v[1] + ':' + v[3]).join(';')}}}}\n`;
ecrit('style.css', C);

ecrit('app.webmanifest', JSON.stringify({ id: './', name: TITRE, short_name: 'Yalla', description: DESC, lang: 'fr', start_url: './', scope: './', display: 'standalone', background_color: '#ffcdb8', theme_color: '#ffffff', categories: ['education'], icons: [{ src: 'icones/192.png', sizes: '192x192', type: 'image/png' }, { src: 'icones/512.png', sizes: '512x512', type: 'image/png' }, { src: 'icones/masque.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }], shortcuts: [{ name: 'Réviser', url: './#reviser' }, { name: 'Lexique', url: './#lexique' }] }, null, 1));

// --- rappels quotidiens, un fichier par demi-heure ; heure « flottante » : celle du téléphone ---
for (let i = 0; i < 36; i++) { const x = String(6 + (i >> 1)).padStart(2, '0') + (i & 1 ? '30' : '00'); ecrit(`rappel/${x}.ics`, ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Yalla//Rappel//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:rappel-${x}@yalla`, 'DTSTAMP:20260101T000000Z', `DTSTART:20260101T${x}00`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Yalla\\, dix minutes de libanais', `DESCRIPTION:${SITE}`, `URL:${SITE}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Yalla\\, dix minutes de libanais', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')); }

// --- hors connexion : chaque fichier est rangé sous son empreinte ; une version est donc toujours cohérente ---
const liste = (d, p = '') => fs.readdirSync(path.join(D, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? liste(path.join(d, e.name), p + e.name + '/') : p + e.name);
const F = {}; for (const f of liste('.')) if (!/^(rappel\/|icones\/apercu|LICENCES|licences\/|sw\.js)/.test(f)) F[f] = crypto.createHash('sha256').update(fs.readFileSync(path.join(D, f))).digest('hex').slice(0, 12);
const socle = Object.keys(F).filter(f => !/^(sons\/|voix\/|oreille\/)/.test(f)).concat('sons/raouche.mp3');
ecrit('sw.js', fs.readFileSync(path.join(__dirname, 'sw.modele.js'), 'utf8').replace('/*F*/{}', JSON.stringify(F)).replace('/*SOCLE*/[]', JSON.stringify(socle)));
ecrit('.nojekyll', '');
console.log(Object.keys(F).length, 'fichiers,', socle.length, 'au premier chargement :', (socle.reduce((a, f) => a + fs.statSync(path.join(D, f)).size, 0) / 1e6).toFixed(2), 'Mo ;', vars.length, 'couleurs de secours');
