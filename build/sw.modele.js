// Hors connexion. Fabriqué par build/web.js : F donne l'empreinte de chaque fichier de cette version.
const F = /*F*/{}, SOCLE = /*SOCLE*/[], CACHE = 'yalla';
const cle = f => new URL(f + '?v=' + F[f], registration.scope).href;
const empreinte = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
async function prendre(c, f) {
  const deja = await c.match(cle(f)); if (deja) return deja;
  const r = await fetch(cle(f), { cache: 'no-cache' }); if (!r.ok) return r;
  if (await empreinte(r.clone()) !== F[f]) { registration.update().catch(() => { }); throw new Error('version'); }      // le serveur a déjà une version plus récente
  await c.put(cle(f), r.clone()); return r;
}
addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(CACHE); const r = await Promise.all(SOCLE.map(f => prendre(c, f))); if (r.some(x => !x.ok)) throw new Error('socle'); })()));
addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(CACHE), bons = new Set(Object.keys(F).map(cle)); for (const k of await c.keys()) if (!bons.has(k.url)) await c.delete(k); await clients.claim(); })()));
addEventListener('message', e => { if (e.data === 'maintenant') skipWaiting(); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL(registration.scope); if (e.request.method !== 'GET' || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const f = decodeURIComponent(u.pathname.slice(base.pathname.length)) || 'index.html'; if (!F[f]) return;
  e.respondWith(caches.open(CACHE).then(c => prendre(c, f)));
});
