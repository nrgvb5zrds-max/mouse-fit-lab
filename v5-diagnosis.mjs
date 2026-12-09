import {analyze} from './v5-analysis.mjs';
import {fitFields} from './v5-learning.mjs';
export function diagnosisPlan(products,answers={},baseline=''){
 const base=products.find(p=>p.id===baseline), criteria=[];
 const priority=answers.priority;
 for(const field of Object.keys(fitFields)){
  let target=answers[field];
  if(!Number.isFinite(target)&&Number.isFinite(base?.[field])){
   target=base[field];
   if(field==='weight'&&answers.changeWeight==='lighter')target-=5;
   if(field==='weight'&&answers.changeWeight==='heavier')target+=5;
   if(field==='frontWidth'&&answers.changeFront==='narrower')target-=2;
   if(field==='frontWidth'&&answers.changeFront==='wider')target+=2;
  }
  if(Number.isFinite(target)&&target>0)criteria.push({field,target,kind:'near',tolerance:fitFields[field],weight:(['weight','frontWidth'].includes(field)?2:1)*(priority==='weight'&&field==='weight'||priority==='shape'&&field!=='weight'?2:1)});
 }
 if(answers.holes==='穴なし')criteria.push({field:'holes',target:'none',kind:'eq',weight:1});
 const eligible=products.filter(p=>!(answers.holes==='穴なし'&&answers.strictHoles&&p.holes!=='none')&&!(Number.isFinite(answers.maxWeight)&&(!Number.isFinite(p.weight)||p.weight>answers.maxWeight)));
 return {criteria,eligible,excluded:products.length-eligible.length};
}
export function diagnosisProfile(plan){return Object.fromEntries(plan.criteria.filter(c=>c.kind==='near'&&Object.hasOwn(fitFields,c.field)&&Number.isFinite(c.target)&&c.target>0).map(c=>[c.field,c.target]));}
export function diagnose(products,answers={},baseline=''){
 const {criteria,eligible}=diagnosisPlan(products,answers,baseline);
 return criteria.length?analyze(eligible,'custom',{custom:criteria}):[];
}
