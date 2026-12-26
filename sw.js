// Service Worker: App offline, Daten network-first, Medien mit Range-Unterstützung (iPad-Videos)
const V="la-049f0503cb",CORE=["./","index.html","data.enc.json","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","feed.xml"],PODS=[];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("la-")&&k!==V&&k!=="la-media").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function ranged(req,resp){const range=req.headers.get("range");if(!range)return resp;const buf=await resp.arrayBuffer();const m=/bytes=(\d*)-(\d*)/.exec(range);let s=m[1]?+m[1]:0,e=m[2]?+m[2]:buf.byteLength-1;e=Math.min(e,buf.byteLength-1);
 return new Response(buf.slice(s,e+1),{status:206,headers:{"Content-Type":resp.headers.get("Content-Type")||"video/mp4","Content-Range":"bytes "+s+"-"+e+"/"+buf.byteLength,"Content-Length":String(e-s+1),"Accept-Ranges":"bytes"}})}
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 if(/cast\.switch\.ch|kaltura|\.mp3$|\.mp4$/.test(u.href)){e.respondWith(caches.open("la-media").then(async c=>{const hit=await c.match(e.request.url,{ignoreVary:true});if(hit)return ranged(e.request,hit);return fetch(e.request)}));return}
 if(u.origin!==location.origin||/\/v\.json$/.test(u.pathname))return;
 if(/data\.enc\.json|index\.html$|\/$|feed\.xml/.test(u.pathname)){e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(rr=>{const cp=rr.clone();caches.open(V).then(c=>c.put(e.request,cp));return rr})))});
