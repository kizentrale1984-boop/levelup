// Baut die GitHub-Pages-Seite aus dist-single/index.html:
//   site/index.html        Startseite mit drei Installations-Links
//   site/elias|melena|papa/ je eine eigene installierbare App (Manifest, Icon, festes Profil)
// Aufruf: SINGLE=1 npx vite build && node deploy/build-pages.mjs
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const VERSION = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
const app = readFileSync('dist-single/index.html', 'utf8')
const out = 'site'
rmSync(out, { recursive: true, force: true })
mkdirSync(out)

const PROFILES = [
  { id: 'papa', name: 'LEVEL UP Papa', label: 'Papa', theme: '#0c0b22', text: 'Papa-Zentrale: Kontrolle, Dienstplan, Nachbessern' },
  { id: 'elias', name: 'LEVEL UP Elias', label: 'Elias', theme: '#050816', text: 'Neon-Welt' },
  { id: 'melena', name: 'LEVEL UP Melena', label: 'Melena', theme: '#1a0833', text: 'Polarlicht-Welt' },
]

for (const p of PROFILES) {
  const dir = `${out}/${p.id}`
  mkdirSync(dir)
  for (const s of [512, 192, 180, 32]) cpSync(`deploy/icons/${p.id}-${s}.png`, `${dir}/icon-${s}.png`)
  writeFileSync(
    `${dir}/manifest.webmanifest`,
    JSON.stringify(
      {
        id: `./?app=${p.id}`,
        name: p.name,
        short_name: 'LEVEL UP',
        description: 'Deine Tagesroutine als Spiel: Aufgaben abhaken, XP sammeln, leveln.',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: p.theme,
        theme_color: p.theme,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      null,
      2,
    ),
  )
  // Service Worker: immer zuerst das Netz (damit Updates sofort ankommen), offline aus dem Cache.
  writeFileSync(
    `${dir}/sw.js`,
    `const C='levelup-${p.id}-${VERSION}'
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','icon-192.png','icon-512.png'])))})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('levelup-${p.id}-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return
e.respondWith(fetch(e.request).then(r=>{if(r.ok&&(new URL(e.request.url).origin===location.origin||e.request.url.includes('fonts.g'))){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))})
`,
  )
  const head = `<meta name="levelup-profile" content="${p.id}" />
    <title>${p.name}</title>
    <meta name="theme-color" content="${p.theme}" />
    <meta name="apple-mobile-web-app-title" content="LEVEL UP" />
    <link rel="manifest" href="manifest.webmanifest" />
    <link rel="icon" href="icon-32.png" type="image/png" />
    <link rel="apple-touch-icon" href="icon-180.png" />
    <script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))</script>`
  let html = app
    .replace(/<title>[^<]*<\/title>/, '')
    .replace(/<meta name="theme-color"[^>]*>/, '')
    .replace(/<meta name="claude:[^>]*>/, '')
    .replace(/<link rel="manifest"[^>]*>/, '')
    .replace(/<link rel="icon"[^>]*>/, '')
  html = html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${head}`)
  if (!html.includes('levelup-profile')) throw new Error('Kopf nicht ersetzt')
  writeFileSync(`${dir}/index.html`, html)
}

// Startseite
cpSync('deploy/icons/elias-32.png', `${out}/favicon.png`)
for (const p of PROFILES) cpSync(`deploy/icons/${p.id}-192.png`, `${out}/${p.id}.png`)
writeFileSync(
  `${out}/index.html`,
  `<!doctype html>
<html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LEVEL UP</title><meta name="robots" content="noindex"><meta name="theme-color" content="#050816"><link rel="icon" href="favicon.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@700&family=Outfit:wght@400;600&display=swap">
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(120% 80% at 50% 0,#12224f,#050816 60%);color:#f2f5ff;font:16px/1.5 Outfit,system-ui,sans-serif;padding:32px 16px}
main{max-width:520px;margin:0 auto}h1{font:700 40px 'Chakra Petch',sans-serif;letter-spacing:.06em;margin:0 0 4px;text-align:center;background:linear-gradient(90deg,#3db8ff,#b18cff,#ff7ad9);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{text-align:center;color:#9ba6c9;margin:0 0 28px}
a.card{display:flex;gap:16px;align-items:center;padding:14px;margin:0 0 12px;border-radius:22px;background:rgba(20,30,70,.45);border:1px solid rgba(125,160,255,.2);color:inherit;text-decoration:none}
a.card:active{transform:scale(.98)}a.card img{width:64px;height:64px;border-radius:50%;flex:none}a.card b{font-size:19px;display:block}a.card span{color:#9ba6c9;font-size:14px}
.how{margin-top:28px;padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);font-size:15px}.how h2{font-size:16px;margin:0 0 6px}.how ol{margin:0;padding-left:20px}.how p{margin:8px 0 0;color:#9ba6c9;font-size:14px}
</style></head><body><main>
<h1>LEVEL UP</h1><p class="sub">Wähle dein Profil</p>
${PROFILES.map((p) => `<a class="card" href="${p.id}/"><img src="${p.id}.png" alt=""><div><b>${p.label}</b><span>${p.text}</span></div></a>`).join('\n')}
<div class="how"><h2>Als App installieren</h2><ol>
<li>Dein Profil oben antippen.</li>
<li>In Chrome oben rechts auf <b>⋮</b> tippen.</li>
<li><b>„App installieren“</b> (oder „Zum Startbildschirm hinzufügen“ → „Installieren“) wählen.</li></ol>
<p>Auf dem Windows-PC: Profil öffnen, dann in Chrome oder Edge in der Adresszeile auf das Installieren-Symbol klicken.</p>
<p>Fortschritt aus der alten Version mitnehmen: dort Zahnrad → „Sicherung kopieren“, hier im Zahnrad bei „Sicherung einfügen“ einfügen → „Wiederherstellen“.</p></div>
</main></body></html>
`,
)
writeFileSync(`${out}/.nojekyll`, '')
console.log('site/ gebaut, Version', VERSION)
