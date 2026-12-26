const ROOT=new URL('./',self.location.href);
const PREFIX='mypocket-shell:'+ROOT.pathname+':';
const CACHE=PREFIX+'v1';
const SHELL=new URL('index.html',ROOT).href;
const ASSETS=[SHELL,new URL('manifest.webmanifest',ROOT).href,new URL('9F9B7FD5-5785-4C7D-B9B2-39F0D5CF8F61.png',ROOT).href];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))))});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==ROOT.origin)return;
 if(req.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL(SHELL).pathname)){
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(SHELL);if(self.navigator.onLine===false&&cached)return cached;try{return await fetch(req).then(async res=>{if(res.ok){try{const cache=await caches.open(CACHE);await cache.put(SHELL,res.clone())}catch(e){}}return res})}catch(e){return cached||Response.error()}})());return;
 }
 if(ASSETS.includes(url.href)&&url.href!==SHELL)event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(req))||fetch(req)));
});

self.addEventListener('push',event=>{
 let payload={};try{payload=event.data?.json()||{}}catch(e){}
 const en=payload.language==='en';
 event.waitUntil(self.registration.showNotification('My pocket',{body:en?'Time to check your wallet.':'お財布を確認しましょう。',tag:'mypocket-weekly',icon:ASSETS[2],data:{url:ROOT.href}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const existing=windows.find(client=>{const url=new URL(client.url);return url.origin===ROOT.origin&&(url.pathname===ROOT.pathname||url.pathname===new URL(SHELL).pathname)});if(existing)return existing.focus();return self.clients.openWindow(ROOT.href)})());
});
