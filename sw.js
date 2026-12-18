const key='everyday-os-2',assets=['./','./sun192.png','./sun512.png','./manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets.map(path=>new Request(new URL(path,location.origin),{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('everyday-os-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||e.request.method!=='GET'||url.searchParams.has('release'))return
 if(e.request.mode==='navigate'&&['/','/index.html'].includes(url.pathname))e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.match('./')))
 else if(assets.slice(1).includes('.'+url.pathname))e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)))
})
