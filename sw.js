'use strict'
// One self-contained playable document is enough to re-open all six fields.
// Only files the browser requests for this game are saved.
const ROOT=self.registration.scope
const REV='a905ee0bdc2484e14fa11b2ff9c659194ea3206cad23b11ff879a525a792c0de', PREFIX='field-shicao:'+new URL(ROOT).pathname+':'
const SHELL=PREFIX+REV, ASSETS=PREFIX+'art-1'
const ART=new Set(["a/air.94f77e33156e.mp3","a/autumn-v.6588dc95f51f.webp","a/autumn.dd10a90b0b8d.webp","a/bird1.a046e10e8251.mp3","a/bird2.04354e37fdd5.mp3","a/cabbage0.de7b65926b19.webp","a/cabbage1.b272a5cf3139.webp","a/can.18bfb0348181.webp","a/corn0.88ee27fa7df7.webp","a/corn1.5e9fba247d2a.webp","a/dew.d7f5dd8e4769.mp3","a/duck.510d08ee607f.webp","a/feed.39611a23c17e.webp","a/finish.8af0cb9fc067.mp3","a/fork.b52e8fff611c.webp","a/glass.5a004f64e1ca.webp","a/glove.974bdc34ac27.webp","a/graft.45bb4be72596.webp","a/hill-v.bbef0bcf1725.webp","a/hill.16a31bbc100d.webp","a/lake-v.93cfdfdcf502.webp","a/lake.45aea5575146.webp","a/leaves1.aa16d4b412d5.mp3","a/leaves2.4aee1494cf92.mp3","a/leaves3.60d4abe29f1d.mp3","a/lotus0.f2565e784bcd.webp","a/lotus1.183ce5a96f06.webp","a/map.474059a888c6.webp","a/medal.04e81c52da95.webp","a/notebook.d8645c6f476b.webp","a/orchard-v.a31003167d36.webp","a/orchard.34ee37053932.webp","a/pal1.53f3684671ee.webp","a/pal2.9aeb2e7176b8.webp","a/pal3.4c8ea520515b.webp","a/pal4.0aa876d711ff.webp","a/pal5.6718704f6274.webp","a/pal6.04ab3048c7df.webp","a/pal7.680951364d1c.webp","a/pal8.74c4ca9f62ea.webp","a/pop1.16f37ede077c.mp3","a/pop2.83c9a4f5480a.mp3","a/pop3.e9247433a5d5.mp3","a/pop4.7815d91645c7.mp3","a/rice0.484e5ef2b82a.webp","a/rice1.255bd95ff48e.webp","a/river-v.d174669095a1.webp","a/river.ddc4d448b5c9.webp","a/seedling.c0643ee3a4ac.webp","a/shoot0.43f515f13143.webp","a/shoot1.0412ca11e096.webp","a/shoot2.b5afb371a337.webp","a/shoot3.6a750b6cecdf.webp","a/spray.a1c7f7f87361.mp3","a/sun0.716421b218d7.webp","a/sun1.dc07d257204a.webp","a/weed0.2ee2e02e5b43.webp","a/weed1.a47cf14d84a9.webp","a/weed10.65acb7fa3e71.webp","a/weed11.d3477448f87e.webp","a/weed12.158c06cced2c.webp","a/weed13.1dff6a99161b.webp","a/weed14.e909f7e8ac1f.webp","a/weed15.68af5ea5e2a3.webp","a/weed16.0f86c310a2fe.webp","a/weed17.13606222be2e.webp","a/weed18.9d8ab7f3c2c3.webp","a/weed19.6bd50f8d3c1b.webp","a/weed2.d0ebf7513659.webp","a/weed20.a9149157494b.webp","a/weed21.f77430dae09e.webp","a/weed22.ea3460f326a5.webp","a/weed23.4dd362d08f1d.webp","a/weed3.047b6880be57.webp","a/weed4.58ccd29659e8.webp","a/weed5.da4dd6559925.webp","a/weed6.01a2063e12bd.webp","a/weed7.9795ceb9f1fc.webp","a/weed8.b5fe8f4974eb.webp","a/weed9.50e28b78fc9f.webp","a/wheat0.e3ded894474d.webp","a/wheat1.a2a2ee7bec51.webp","a/windmill-v.96b393d5a40c.webp","a/windmill.c3f71a08046b.webp","manifest.webmanifest","field-192.png","field-512.png"])
const html=r=>r.ok&&!r.redirected&&/^text\/html\b/i.test(r.headers.get('content-type')||'')
const hash=async res=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await res.clone().arrayBuffer()))].map(n=>n.toString(16).padStart(2,'0')).join('')
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(SHELL)
 for(const mode of ['force-cache','reload']){
   const doc=await fetch(ROOT,{cache:mode,credentials:'omit',redirect:'error'})
   if(html(doc)&&(await hash(doc))===REV){await cache.put(ROOT,doc);await self.skipWaiting();return}
 }
 throw Error('Published files are still updating')
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=(await caches.keys()).filter(n=>n.startsWith(PREFIX)&&n!==SHELL&&n!==ASSETS)
 await Promise.all(old.map(n=>caches.delete(n)))
 const cache=await caches.open(ASSETS)
 for(const req of await cache.keys())if(!ART.has(req.url.slice(ROOT.length)))await cache.delete(req)
 await self.clients.claim()
})()))
async function reopen(req){
 let saved
 try{saved=await caches.match(ROOT,{cacheName:SHELL})}catch{}
 if(saved)return saved
 return fetch(req)
}
async function artwork(req){
 let cache
 try{
   cache=await caches.open(ASSETS)
   const saved=await cache.match(req)
   if(saved)return saved
 }catch{}
 const fresh=await fetch(req)
 if(cache&&fresh.ok&&fresh.status===200&&!fresh.redirected&&/^(image\/(webp|png)|application\/(manifest\+json|json)|audio\/(mpeg|mp3))\b/i.test(fresh.headers.get('content-type')||'')){
   try{await cache.put(req,fresh.clone())}catch{}
 }
 return fresh
}
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(ROOT)||req.headers.has('range'))return
 const file=new URL(req.url).pathname.slice(new URL(ROOT).pathname.length)
 if(req.mode==='navigate'&&(file===''||file==='index.html'||file==='journey.html'||file==='harvest.html'))event.respondWith(reopen(req))
 else if(ART.has(req.url.slice(ROOT.length)))event.respondWith(artwork(req))
})