// ELK Acquisitions app: opens instantly from this device, then checks for updates. Partner data and prices always come from the network.
const CACHE="elk-v34";
const SHELL=["./","index.html","crest2.jpg","crest-icon.jpg","crest-head.jpg","founder.jpg","icon-192.png","icon-512.png","portal/","portal/index.html","app/","app/index.html","partners/","partners/index.html",
"fonts/cinzel-latin-400-normal.woff2","fonts/cinzel-latin-500-normal.woff2","fonts/cinzel-latin-600-normal.woff2","fonts/cormorant-garamond-latin-400-normal.woff2","fonts/cormorant-garamond-latin-400-italic.woff2","fonts/cormorant-garamond-latin-500-normal.woff2","fonts/cormorant-garamond-latin-600-normal.woff2","fonts/figtree-latin-400-normal.woff2","fonts/figtree-latin-500-normal.woff2","fonts/figtree-latin-600-normal.woff2","fonts/figtree-latin-700-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(req,r)=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r};
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  if(u.pathname.includes("/vault/")||u.pathname.includes("/portal/docs/")||/(prices|history)(\.enc)?\.json$/.test(u.pathname))return; // never cache partner data or prices
  const page=e.request.mode==="navigate"||u.pathname.endsWith(".html")||u.pathname.endsWith("/");
  if(page){ // newest page if the network answers within 1.5s, else the saved copy right away
    e.respondWith(new Promise(res=>{let done=false;
      const net=fetch(e.request,{cache:"no-store"}).then(r=>put(e.request,r));
      const t=setTimeout(()=>caches.match(e.request).then(c=>{if(c&&!done){done=true;res(c)}}),1500);
      net.then(r=>{if(!done){done=true;clearTimeout(t);res(r)}}).catch(()=>caches.match(e.request).then(c=>{if(!done){done=true;res(c||Response.error())}}));
    }));return}
  // pictures and fonts: from this device instantly, refreshed in the background
  e.respondWith(caches.match(e.request).then(c=>{const net=fetch(e.request).then(r=>put(e.request,r)).catch(()=>c);return c||net}));
});
