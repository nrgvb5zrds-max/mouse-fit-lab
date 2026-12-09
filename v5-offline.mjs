export const CACHE='mfl-shell-b139';
export const SHELL=['./index.html','./v5-ui.css','./v5-ui.mjs','./v5-diagnosis.mjs','./v5-folders.mjs','./v5-view.mjs','./v5-search.mjs','./v5-personal.mjs','./v5-migration.mjs','./v5-legacy-map.mjs','./v5-learning.mjs','./v5-core.mjs','./v5-analysis.mjs','./manifest.webmanifest','./icon.svg','./v5-snapshot.mjs','./v5-PRODUCT_DATABASE.json','./v5-DEVELOPMENT_DATABASE.json','./v5-manufacturer_summary.json','./research.html','./v5-research-ui.mjs','./v5-research.mjs','./v5-RESEARCH_PREVIEW.json'];
export async function installShell(storage,fetcher,base){const cache=await storage.open(CACHE);try{for(const path of SHELL){const url=new URL(path,base).href;const r=await fetcher(url,{cache:'reload'});if(!r.ok)throw Error(path);await cache.put(url,r);}}catch(e){await storage.delete(CACHE);throw e;}}
export async function serveShell(storage,request,base){const url=new URL(request.url);if(request.mode==='navigate'&&url.origin===new URL(base).origin&&[new URL('./',base).pathname,new URL('./index.html',base).pathname].includes(url.pathname))return (await storage.open(CACHE)).match(new URL('./index.html',base).href);if(request.method==='GET'&&SHELL.some(p=>new URL(p,base).href===url.href))return (await storage.open(CACHE)).match(url.href);}

// Activation occurs only after the previous worker has no controlled clients.
export async function cleanupShell(storage,base){
 const current=await storage.open(CACHE);
 for(const path of SHELL)if(!await current.match(new URL(path,base).href))return false;
 for(const key of await storage.keys())if(/^mfl-shell-b\d+$/.test(key)&&key!==CACHE)await storage.delete(key);
 return true;
}
