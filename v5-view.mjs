export const modes=['auto','mobile','desktop'];
export function layout(mode,width){if(!modes.includes(mode))throw Error('mode');return mode==='auto'?(width<800?'mobile':'desktop'):mode;}
export function toggleCompare(ids,id){return ids.includes(id)?ids.filter(x=>x!==id):ids.length<6?[...ids,id]:ids;}
export function publicProducts(db){return db.release_ready===true&&Array.isArray(db.products)?db.products:[];}
export function selectBaseline(rows,id){return rows.find(p=>p.id===id)??rows[0]??null;}
export function readRatings(entries){const result={};for(const [k,v] of entries){if(v==='')continue;const n=Number(v);if(!Number.isInteger(n)||n<1||n>10)throw Error('rating');result[k]=n;}return result;}

export function previewProducts(db){if(db?.development_only!==true||db.release_ready!==false||!Array.isArray(db.products)||db.products.some(p=>p.publication!==false))throw Error("invalid preview");return db.products;}
export const detailFields=[['weight','重量','g'],['length','全長','mm'],['width','最大幅','mm'],['height','高さ','mm'],['gripWidth','グリップ幅','mm'],['frontWidth','前方幅','mm'],['rearWidth','後方幅','mm'],['humpPosition','頂点位置',''],['holes','穴の位置',''],['sensor','センサー',''],['switch','スイッチ',''],['connection','接続',''],['dpi','DPI',''],['polling','ポーリング','Hz'],['ips','IPS',''],['acceleration','加速度','G']];
export function formatSpec(p,k,unit=''){const v=p[k];if(v==null||v==='')return '不明';if(k==='holes')return ({none:'穴なし',top:'上面のみ',side:'側面のみ',both:'上面・側面'})[v]??'不明';return `${v}${unit?' '+unit:''}`;}
export function comparisonRows(rows,base){return detailFields.filter(([k],i)=>i<9||rows.some(p=>p[k]!=null)).map(([k,label,unit])=>({k,label,cells:rows.map(p=>({value:formatSpec(p,k,unit),delta:Number.isFinite(p[k])&&Number.isFinite(base?.[k])?Math.round((p[k]-base[k])*100)/100:null}))}));}

export function manufacturerStats(products,ledger){const names=new Set([...ledger.map(r=>r.brand),...products.map(p=>p.brand??'不明')]);return [...names].sort().map(brand=>{const row=ledger.find(r=>r.brand===brand),items=products.filter(p=>(p.brand??'不明')===brand),keys=detailFields.slice(0,9).map(f=>f[0]);return {brand,candidates:row?.candidates??null,status:row?.status??'未確認',listed:items.length,completeness:items.length?items.reduce((n,p)=>n+keys.filter(k=>p[k]!=null&&p[k]!=='').length,0)/(items.length*keys.length):null};});}
