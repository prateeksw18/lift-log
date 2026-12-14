// Lift Log offline cache: always try the network first so updates arrive,
// and fall back to the last saved copy when there's no signal.
const CACHE='liftlog-app';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.add('./')).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  const scope=new URL(self.registration.scope).pathname;
  if(!(r.mode==='navigate'||u.pathname===scope||u.pathname===scope+'index.html'))return;
  e.respondWith((async()=>{
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put('./',cp))}return res});
    const slow=new Promise(ok=>setTimeout(ok,4000));
    try{const res=await Promise.race([net,slow.then(()=>null)]);if(res)return res;
      const cached=await caches.match('./');return cached||await net}
    catch(err){const cached=await caches.match('./');if(cached)return cached;throw err}
  })());
});
