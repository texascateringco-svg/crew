// Texas Catering Hub service worker: shows push notifications and keeps the last page for no signal.
importScripts('push-config.js');
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Page: always try the network first, fall back to the saved copy with no signal. API calls are never cached.
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open('tcc-hub').then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
if(self.PUSH_CFG){
  const v=self.PUSH_CFG.sdk||'10.14.1';
  importScripts('https://www.gstatic.com/firebasejs/'+v+'/firebase-app-compat.js','https://www.gstatic.com/firebasejs/'+v+'/firebase-messaging-compat.js');
  firebase.initializeApp(self.PUSH_CFG.config);
  firebase.messaging().onBackgroundMessage(p=>{const d=(p&&p.data)||{};
    return self.registration.showNotification(d.title||'Texas Catering Hub',{body:d.body||'',icon:'logo.png',badge:'logo.png',tag:d.room||undefined,data:{room:d.room||''}})});
}
self.addEventListener('notificationclick',e=>{e.notification.close();const room=(e.notification.data||{}).room||'';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if(w.url.indexOf(self.registration.scope)===0){w.focus();if(room)w.postMessage({room});return}}return clients.openWindow(self.registration.scope)}))});
