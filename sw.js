import {installShell,serveShell,cleanupShell} from './v5-offline.mjs';
self.addEventListener('install',e=>e.waitUntil(installShell(caches,fetch,self.registration.scope)));
// No skipWaiting: previous clients retain their worker until closed.
self.addEventListener('activate',e=>e.waitUntil(cleanupShell(caches,self.registration.scope)));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith((async()=>await serveShell(caches,e.request,self.registration.scope)||fetch(e.request))());});

// Profile folders b122
