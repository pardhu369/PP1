// Keeps the whole app on the device so it works without internet. VERSION and FILES are filled in by the build.
const VERSION='theatre-957c99e026',FILES=["./","app.css","words.js","codec.js","pics.js","store.js","app.js","grown.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"],FONTS='theatre-fonts';
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('theatre-')&&x!==VERSION&&x!==FONTS).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.origin===location.origin)e.respondWith(caches.open(VERSION).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})).then(m=>m||fetch(r)));
 else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(FONTS).then(async c=>{const m=await c.match(r);if(m)return m;const a=await fetch(r);if(a.ok||a.type==='opaque')c.put(r,a.clone());return a}));
});
