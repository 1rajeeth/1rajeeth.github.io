const key='everyday-os-5',assets=['./','./garage5.jpg','./sun192.png','./sun512.png','./manifest.webmanifest','./view4-0.jpg','./view4-1.jpg','./view4-2.jpg','./view4-3.jpg','./view4-4.jpg','./view4-5.jpg','./view4-6.jpg']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets.map(path=>new Request(new URL(path,location.origin),{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('everyday-os-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||e.request.method!=='GET'||url.searchParams.has('release'))return
 if(e.request.mode==='navigate'&&['/','/index.html'].includes(url.pathname))e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.match('./')))
 else if(/^\/(sky4|drive4|movie4)\.js$/.test(url.pathname))e.respondWith(caches.open(key).then(async c=>{let v=await c.match(e.request);if(v)return v;let r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}))
 else if(assets.slice(1).includes('.'+url.pathname))e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)))
})
