import {weightedRating} from './v5-core.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
export const emptyPersonal=()=>({version:1,weights:{shape:1,weight:1,performance:1,feel:1},products:{},history:[],learning:{},profile:{}});
const validId=x=>typeof x==='string'&&x.length>0&&!['__proto__','constructor','prototype'].includes(x);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function validate(s){if(!s||s.version!==1||!record(s.weights)||!record(s.products)||!Array.isArray(s.history)||!record(s.learning)||!record(s.profile))throw Error('invalid backup');for(const [k,w] of Object.entries(s.weights))if(!validId(k)||!Number.isFinite(w)||w<0)throw Error('invalid weight');for(const [id,p] of Object.entries(s.products)){if(!validId(id)||!p||!['owned','used','unused'].includes(p.status)||typeof p.favorite!=='boolean'||!record(p.ratings))throw Error('invalid product');for(const [k,v] of Object.entries(p.ratings))if(!validId(k)||!Number.isInteger(v)||v<1||v>10)throw Error('invalid rating');}for(const h of s.history){if(!h||!validId(h.id)||typeof h.at!=='string'||!Number.isInteger(h.rankBefore)||h.rankBefore<0||!Number.isInteger(h.rankAfter)||h.rankAfter<0)throw Error('invalid history');}for(const [k,o] of Object.entries(s.learning)){if(!validId(k)||!o||typeof o.locked!=='boolean'||!['target','avoid'].every(f=>o[f]==null||Number.isFinite(o[f])))throw Error('invalid learning');}for(const [k,v] of Object.entries(s.profile))if(!['weight','length','width','height','frontWidth','gripWidth','rearWidth'].includes(k)||!Number.isFinite(v)||v<=0)throw Error('invalid profile');if(s.analysisSettings!==undefined)setAnalysisSettings(s,s.analysisSettings);return clone(s);}
export function ranking(s){return Object.entries(s.products).map(([id,p])=>({id,score:weightedRating(p.ratings,s.weights)})).filter(p=>p.score!==null).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));}
export function editProduct(s,id,patch,at=new Date().toISOString()){if(!validId(id))throw Error('id');const next=clone(s),before=ranking(s);const old=next.products[id]??{status:'unused',favorite:false,ratings:{},comment:'',pros:'',cons:''};next.products[id]={...old,...clone(patch)};validate(next);next.history.push({id,at,before:old,after:clone(next.products[id]),rankBefore:before.findIndex(p=>p.id===id)+1,rankAfter:ranking(next).findIndex(p=>p.id===id)+1});return next;}
export function setWeights(s,weights){return validate({...s,weights});}
export function exportPersonal(s){return JSON.stringify(validate(s));}
export function importPersonal(text){return validate(JSON.parse(text));}
export function savePersonal(storage,s){storage.setItem('mfl.personal.v1',exportPersonal(s));}
export function loadPersonal(storage){const raw=storage.getItem('mfl.personal.v1');return raw===null?emptyPersonal():importPersonal(raw);}

export function configureRatings(s, entries){
 const weights={},ratingLabels={};
 for(const {id,label,weight} of entries){if(!validId(id)||Object.hasOwn(weights,id)||typeof label!=='string'||!label.trim()||!Number.isFinite(weight)||weight<0)throw Error('invalid category');weights[id]=weight;ratingLabels[id]=label.trim();}
 if(!Object.keys(weights).length)throw Error('category required');
 return validate({...s,weights,ratingLabels});
}
export function setProfile(s,profile){for(const [k,v] of Object.entries(profile))if(!['weight','length','width','height','frontWidth','gripWidth','rearWidth'].includes(k)||!Number.isFinite(v)||v<=0)throw Error('invalid profile');return validate({...s,profile});}

export function setAnalysisSettings(s,settings){
 if(!record(settings))throw Error('invalid analysis settings');
 const {mode='overall',baseline='',importance={},custom={},hideUsed=false}=settings;
 if(!['overall','profile','learned','shape','weight','spec','custom'].includes(mode)||typeof baseline!=='string'||typeof hideUsed!=='boolean'||!record(importance)||!record(custom))throw Error('invalid analysis settings');
 for(const [k,v] of Object.entries(importance))if(!['profile','learned','shape','weight','spec'].includes(k)||!Number.isInteger(v)||v<0||v>5)throw Error('invalid importance');
 for(const [k,v] of Object.entries(custom))if(!['weight','length','width','height','gripWidth','frontWidth','rearWidth'].includes(k)||!Number.isFinite(v)||v<=0)throw Error('invalid custom');
 return {...s,analysisSettings:clone({mode,baseline,importance,custom,hideUsed})};
}
