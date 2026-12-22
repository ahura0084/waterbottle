const VER="1.31";
const CACHE="mulbyeong-v131";
const SIZE=6656478;
const FILES=["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png"];
async function tell(m){(await self.clients.matchAll({includeUncontrolled:true,type:"window"})).forEach(c=>c.postMessage(m))}
async function fetchMain(c){
  const r=await fetch("index.html",{cache:"reload"});
  if(!r.ok)throw new Error("x");
  const rd=r.body.getReader(),parts=[];let got=0,last=0;
  for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);got+=x.value.length;
    const p=Math.min(98,got/SIZE*100);if(p-last>=1){last=p;tell({t:"upd",p:p,v:VER})}}
  const h=new Headers(r.headers);
  await c.put(new Request("index.html"),new Response(new Blob(parts),{headers:h}));
}
self.addEventListener("install",e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  tell({t:"upd",p:0,v:VER});
  await fetchMain(c);
  await Promise.all(FILES.map(f=>c.add(new Request(f,{cache:"reload"}))));
  tell({t:"upd",p:99,v:VER});
  tell({t:"upd",done:true,v:VER});
  await self.skipWaiting();
})())});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* 인터넷이 되면 항상 최신 파일을 쓰고, 오프라인이면 저장해둔 파일을 쓴다 */
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{
    if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}
    return r

  }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match("index.html"))));
});
