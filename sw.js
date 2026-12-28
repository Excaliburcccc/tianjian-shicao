'use strict'
// One self-contained playable document is enough to re-open both fields.
// Only files the browser requests for this game are saved.
const ROOT=self.registration.scope
const REV='9829ea3fe57fd865254fc50a00882288f9f39c5aa9814e1f039a138d52385b34', PREFIX='field-shicao:'+new URL(ROOT).pathname+':'
const SHELL=PREFIX+REV, ASSETS=PREFIX+'art-1'
const ART=new Set(["a/air.94f77e33156e.mp3","a/bird1.a046e10e8251.mp3","a/bird2.04354e37fdd5.mp3","a/duck.510d08ee607f.webp","a/finish.8af0cb9fc067.mp3","a/glass.5a004f64e1ca.webp","a/hill-v.bbef0bcf1725.webp","a/hill.16a31bbc100d.webp","a/leaves1.aa16d4b412d5.mp3","a/leaves2.4aee1494cf92.mp3","a/leaves3.60d4abe29f1d.mp3","a/notebook.d8645c6f476b.webp","a/pop1.16f37ede077c.mp3","a/pop2.83c9a4f5480a.mp3","a/pop3.e9247433a5d5.mp3","a/pop4.7815d91645c7.mp3","a/rice0.484e5ef2b82a.webp","a/rice1.255bd95ff48e.webp","a/river-v.d174669095a1.webp","a/river.ddc4d448b5c9.webp","a/weed0.2ee2e02e5b43.webp","a/weed1.a47cf14d84a9.webp","a/weed2.d0ebf7513659.webp","a/weed3.047b6880be57.webp","a/weed4.58ccd29659e8.webp","a/weed5.da4dd6559925.webp","a/weed6.01a2063e12bd.webp","a/weed7.9795ceb9f1fc.webp","a/wheat0.e3ded894474d.webp","a/wheat1.a2a2ee7bec51.webp","manifest.webmanifest","field-192.png","field-512.png"])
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
 if(req.mode==='navigate'&&(file===''||file==='index.html'))event.respondWith(reopen(req))
 else if(ART.has(req.url.slice(ROOT.length)))event.respondWith(artwork(req))
})