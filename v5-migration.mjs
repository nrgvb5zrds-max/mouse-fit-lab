import {emptyPersonal,validate,importPersonal} from './v5-personal.mjs';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const safe=x=>typeof x==='string'&&x.length>0&&!['__proto__','constructor','prototype'].includes(x);
export function migrateLegacy(raw, mapping={}){
 const old=JSON.parse(raw);if(!obj(old)||![1,2,3,4].includes(old.version)||!obj(old.reviews)||!Array.isArray(old.custom))throw Error('旧版形式不正');
 const next=emptyPersonal();next.legacyArchive=old;
 const statuses=obj(old.statuses)?old.statuses:{};const favorites=Array.isArray(old.favorites)?old.favorites:[];const history=obj(old.history)?old.history:{};
 const ids=new Set([...Object.keys(old.reviews),...Object.keys(statuses),...favorites,...Object.keys(history)]);
 for(const id of ids){if(!safe(id))continue;const target=Object.hasOwn(mapping,id)?mapping[id]:null;if(!safe(target))continue;
 if(Object.hasOwn(next.products,target))throw Error('移行先ID重複');const r=old.reviews[id];const status=statuses[id];next.products[target]={status:status==='owned'?'owned':['tried','sold'].includes(status)?'used':'unused',favorite:favorites.includes(id),ratings:{},comment:typeof r?.memo==='string'?r.memo:'',pros:'',cons:'',legacyId:id};}
 return validate(next);
}
export function restoreAny(raw,mapping={}){const parsed=JSON.parse(raw);return obj(parsed)&&obj(parsed.reviews)&&Array.isArray(parsed.custom)?migrateLegacy(raw,mapping):importPersonal(raw);}
