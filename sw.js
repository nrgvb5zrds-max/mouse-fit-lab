import {installShell,serveShell,cleanupShell} from './v5-offline.mjs';
self.addEventListener('install',e=>e.waitUntil(installShell(caches,fetch,self.registration.scope)));
// No skipWaiting: previous clients retain their worker until closed.
self.addEventListener('activate',e=>e.waitUntil(cleanupShell(caches,self.registration.scope)));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith((async()=>await serveShell(caches,e.request,self.registration.scope)||fetch(e.request))());});

// Profile folders b123

// Diagnosis b124

// Batch 125 usability fixes

// Batch 126 UI and diagnosis improvements
// Batch 127 diagnosis
// Batch 128 balanced analysis
// Batch 129 readability and navigation
// Batch 130 profile archive

// Batch 131 validation and folder collision protection

// Batch 132 diagnosis profile integration

// Batch 133 regression fixes
// Batch 139 preview distribution
