import {learn,analyze} from './v5-analysis.mjs';
import {ranking} from './v5-personal.mjs';
const safe=k=>typeof k==='string'&&k.length&&!['__proto__','constructor','prototype'].includes(k);
export function setLearning(s,field,override){if(!safe(field)||!override||!['target','avoid'].every(k=>override[k]==null||Number.isFinite(override[k]))||typeof override.locked!=='boolean')throw Error('invalid override');return {...s,learning:{...s.learning,[field]:{target:override.target??null,avoid:override.avoid??null,locked:override.locked}}};}
export function resetLearning(s,field){const learning={...s.learning};if(field===undefined)return {...s,learning:{}};delete learning[field];return {...s,learning};}
export function effectiveLearning(products,s,fields){const result={};for(const field of fields){const category=field==='weight'?'weight':['length','width','height','gripWidth','frontWidth','rearWidth','humpPosition'].includes(field)?'shape':'performance';const scores=ranking(s).map(r=>({...r,score:s.products[r.id]?.ratings?.[category]??r.score}));result[field]=learn(products,scores,[field])[field];}for(const field of fields){const r=result[field],o=s.learning[field];if(o)result[field]={...r,target:o.target??r.target,avoid:o.avoid??r.avoid,confidence:o.locked?1:Math.max(r.confidence,0.5),manual:true,locked:o.locked};}return result;}
export function recommend(products,s,mode,config={},tolerances={weight:10}){const fields=Object.keys(tolerances).filter(k=>safe(k)&&Number.isFinite(tolerances[k])&&tolerances[k]>0);const learned=effectiveLearning(products,s,fields);const criteria=[];for(const field of fields){const r=learned[field];if(!r.confidence)continue;for(const kind of ['target','avoid'])if(Number.isFinite(r[kind]))criteria.push({field,kind:kind==='avoid'?'avoid':'near',target:r[kind],tolerance:tolerances[field],weight:r.confidence,confidence:r.confidence});}return analyze(products,mode,{...config,learned:criteria,usedIds:Object.keys(s.products).filter(id=>['owned','used'].includes(s.products[id].status))});}
export const fitFields={weight:10,length:15,width:10,height:8,gripWidth:8,frontWidth:8,rearWidth:8};
export function analysisConfig(products,s,settings={}){
 const near=(field,target)=>({field,target,kind:'near',tolerance:fitFields[field]??Math.max(1,Math.abs(target)*0.25),weight:field==='frontWidth'?2:1});
 const profile=Object.entries(s.profile).filter(([k,v])=>Object.hasOwn(fitFields,k)&&Number.isFinite(v)&&v>0).map(([k,v])=>near(k,v));
 const base=products.find(p=>p.id===settings.baseline);
 const shape=base?Object.keys(fitFields).filter(k=>k!=='weight'&&Number.isFinite(base[k])).map(k=>near(k,base[k])):profile.filter(c=>c.field!=='weight');
 const weight=profile.filter(c=>c.field==='weight');if(!weight.length&&Number.isFinite(base?.weight))weight.push(near('weight',base.weight));
 const spec=['sensor','switch','connection','holes'].filter(k=>base?.[k]!=null).map(field=>({field,kind:'eq',target:base[field],weight:1}));
 const custom=Object.entries(settings.custom??{}).filter(([k,v])=>Object.hasOwn(fitFields,k)&&Number.isFinite(v)&&v>0).map(([k,v])=>near(k,v));
 return {profile,shape,weight,spec,custom,importance:settings.importance??{},hideUsed:!!settings.hideUsed};
}
