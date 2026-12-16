const version='berry-days-1.1.0'
const pages=['index.html','manifest.webmanifest','berry-180.png','berry-192.png','berry-512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(pages.map(path=>new Request(new URL(path,self.location),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('berry-days-')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const target=new URL(e.request.url)
 if(e.request.method!=='GET'||target.origin!==self.location.origin)return
 const base=new URL('./',self.location).href
 target.search='';target.hash=''
 const path=target.href.slice(base.length)
 if(!target.href.startsWith(base)||!['',...pages].includes(path))return
 e.respondWith((async()=>{
  const cache=await caches.open(version)
  if(path&&path!=='index.html')return await cache.match(target.href)||fetch(e.request)
  const home=base+'index.html',abort=new AbortController(),timer=setTimeout(()=>abort.abort(),5000)
  try{
   const res=await fetch(e.request,{signal:abort.signal,cache:'no-store'})
   if(res.ok&&!res.redirected&&(await res.clone().text()).includes('berry-notebooks-v1')){
    await cache.put(home,res.clone()).catch(()=>{})
    return res
   }
   return await cache.match(home)||res
  }catch{return await cache.match(home)||Response.error()}
  finally{clearTimeout(timer)}
 })())
})
