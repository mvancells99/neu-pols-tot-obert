const prefix='neupols:'+self.registration.scope+':';
const version=prefix+'1.1.0';
const resources=['./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(version).then(cache=>cache.addAll(resources.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'&&!['', 'index.html'].includes(new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length)))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  const cached=await cache.match(req.mode==='navigate'?new URL('./index.html',self.registration.scope).href:req,{ignoreSearch:true});
  return cached||fetch(req);
 })());
});
