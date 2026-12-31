// 英文學習旅程：把開過的網頁與題庫檔留在手機裡，下次開啟更快，沒有網路也能用。學習紀錄不在這裡
const C="english-journey-1",ROOT=new URL("./",self.location).pathname,FONT=["https://fonts.googleapis.com","https://fonts.gstatic.com"];
const WORD=u=>u.origin===self.location.origin&&u.pathname.startsWith(ROOT)&&/^(words-\d+|grammar)\.js$/.test(u.pathname.slice(ROOT.length));
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k.startsWith("english-journey-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// 單字檔網址帶有內容版本，存新版時刪掉同一個檔案的舊版
async function putWord(q,r){const c=await caches.open(C),u=new URL(q.url||q,self.location);for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname&&k.url!==u.href)await c.delete(k);await c.put(u.href,r)}
self.addEventListener("message",e=>e.waitUntil((async()=>{const c=await caches.open(C),d=e.data||{};
  if(d.page&&!await c.match(d.page)){const r=await fetch(d.page).catch(()=>0);if(r&&r.ok)await c.put(d.page,r)}
  for(const u of d.drop||[])await c.delete(new URL(u,self.location).href);
  for(const u of d.keep||[]){const h=new URL(u,self.location).href;if(!await c.match(h)){const r=await fetch(h).catch(()=>0);if(r&&r.ok)await putWord(h,r)}}})()));
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
  if(WORD(u)){if(q.cache==="reload")return;e.respondWith(caches.open(C).then(c=>c.match(q.url)).then(m=>m||fetch(q)));return}
  if(FONT.includes(u.origin)){e.respondWith((async()=>{const c=await caches.open(C),m=await c.match(q);if(m)return m;const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r})());return}
  // 網頁本體：先抓最新的，3 秒內抓不到就用手機裡的那一份
  if(u.origin===self.location.origin&&(q.mode==="navigate"||q.cache==="reload"))e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(u.pathname);if(!old)return fetch(q);
    const net=fetch(q).then(r=>{if(r.ok&&!r.redirected)c.put(u.pathname,r.clone());return r});if(q.cache==="reload")return net;net.catch(()=>{});
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(ok,3000,old))])})())});
