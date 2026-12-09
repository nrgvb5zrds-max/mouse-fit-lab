// Search operates on normalized product records, not unverified research candidates.
const norm=v=>String(v??'').normalize('NFKC').toLowerCase().trim();
export function parseQuery(text){
 const required=[], desired=[]; let rest=norm(text);
 rest=rest.replace(/(\d+(?:\.\d+)?)\s*g\s*(以下|未満|以上|超|前後)/g,(_,v,op)=>{(op==='前後'?desired:required).push({field:'weight',op:({'以下':'lte','未満':'lt','以上':'gte','超':'gt','前後':'near'})[op],value:Number(v)});return ' ';});
 rest=rest.replace(/穴なし|無線|有線/g,v=>{required.push({field:v==='穴なし'?'holes':'connection',op:'eq',value:({'穴なし':'none','無線':'wireless','有線':'wired'})[v]});return ' ';});
 return {tokens:rest.split(/\s+/).filter(Boolean),required,desired};
}
export function connectionKinds(value){const tokens=norm(Array.isArray(value)?value.join(" "):value);const result=[];if(/\bwireless\b|2\.4\s*ghz|bluetooth|lightspeed|無線/.test(tokens))result.push("wireless");if(/\bwired\b|有線/.test(tokens))result.push("wired");return result;}
function match(p,c){const v=p[c.field];if(v==null)return false;switch(c.op){case 'eq':if(c.field==='connection')return connectionKinds(v).includes(c.value);return Array.isArray(v)?v.includes(c.value):v===c.value;case 'lte':return Number.isFinite(v)&&v<=c.value;case 'lt':return Number.isFinite(v)&&v<c.value;case 'gte':return Number.isFinite(v)&&v>=c.value;case 'gt':return Number.isFinite(v)&&v>c.value;default:return false;}}
export function buildIndex(products){return products.map(p=>({p,text:norm([p.name,p.brand,p.series,...(p.aliases??[])].join(' '))}));}
export function search(index,{tokens=[],required=[],desired=[]}={}){
 return index.filter(({p,text})=>tokens.every(t=>text.includes(norm(t)))&&required.every(c=>match(p,c))).map(({p})=>({product:p,preference:desired.reduce((s,c)=>s+(c.op==='near'?(Number.isFinite(p[c.field])?Math.max(0,1-Math.abs(p[c.field]-c.value)/10):0):Number(match(p,c))),0)})).sort((a,b)=>b.preference-a.preference||String(a.product.id).localeCompare(String(b.product.id)));
}

export function pageWindow(items,page=1,size=24){const total=Math.max(1,Math.ceil(items.length/size));const current=Math.max(1,Math.min(total,page));return {items:items.slice((current-1)*size,current*size),current,total};}
