// ELK Acquisitions app: pages always load fresh when online (saved copy only offline). Partner data and prices always come from the network.
const CACHE="elk-v59";
const SHELL=["./","index.html","crest2.jpg","crest-icon.jpg","crest-head.jpg","eddie-2026.jpg","icon-192.png","icon-512.png","portal/","portal/index.html","app/","app/index.html","partners/","partners/index.html",
"fonts/cinzel-latin-400-normal.woff2","fonts/cinzel-latin-500-normal.woff2","fonts/cinzel-latin-600-normal.woff2","fonts/cormorant-garamond-latin-400-normal.woff2","fonts/cormorant-garamond-latin-400-italic.woff2","fonts/cormorant-garamond-latin-500-normal.woff2","fonts/cormorant-garamond-latin-600-normal.woff2","fonts/figtree-latin-400-normal.woff2","fonts/figtree-latin-500-normal.woff2","fonts/figtree-latin-600-normal.woff2","fonts/figtree-latin-700-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(req,r)=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r};
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  if(u.pathname.includes("/vault/")||u.pathname.includes("/portal/docs/")||/(prices|history)(\.enc)?\.json$/.test(u.pathname))return; // never cache partner data or prices
  const page=e.request.mode==="navigate"||u.pathname.endsWith(".html")||u.pathname.endsWith("/");
  if(page){ // always the newest page; the saved copy only when offline
    e.respondWith(fetch(e.request,{cache:"no-store"}).then(r=>put(e.request,r)).catch(()=>caches.match(e.request).then(c=>c||Response.error())));return}
  if(u.pathname.endsWith(".woff2")){ // fonts never change: from this device instantly
    e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>put(e.request,r))));return}
  // pictures and scripts: always the newest copy; the saved copy only when offline
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>put(e.request,r)).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(c=>c||Response.error())));
});
