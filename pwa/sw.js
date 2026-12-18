// Cache only this installation's public files. Never store external API requests.
const scope = self.registration.scope;
const prefix = 'typeforge:' + scope + ':';
const key = prefix + '__BUILD__';
const home = new URL('./',scope).href;
const assets = ['./','manifest.webmanifest','icon-192.png','icon-512.png'].map(s=>new URL(s,scope).href);
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache = await caches.open(key);
    // A login page or an incomplete rollout must not replace a working copy.
    const responses = await Promise.all(assets.map(url=>fetch(url,{cache:'reload',credentials:'omit'})));
    if(responses.some(r=>!r.ok || r.redirected))throw Error('Unavailable TypeForge assets');
    const page=await responses[0].clone().text();
    if(!page.includes('id="enterTest"')||!page.includes('TypeForge __VERSION__'))throw Error('Unexpected application');
    await Promise.all(responses.map((r,i)=>cache.put(assets[i],r)));
    // Wait for explicit acceptance while an older version is in use.
  })());
});
self.addEventListener('message',event=>{
  if(event.data==='ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==key).map(n=>caches.delete(n)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin||url.search)return;
  url.hash='';
  const target=url.href===new URL('index.html',scope).href?home:url.href;
  if(!assets.includes(target))return;
  event.respondWith((async()=>{
    const hit=await (await caches.open(key)).match(target);
    return hit || fetch(req);
  })());
});
