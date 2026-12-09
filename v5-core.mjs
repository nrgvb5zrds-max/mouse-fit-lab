// Pure domain primitives; no candidate data is published here.
export function weightedRating(values, weights) {
 let sum=0,total=0;
 const scale=Object.values(weights).reduce((m,w)=>Number.isFinite(w)&&w>m?w:m,0)||1;
 for(const [k,w] of Object.entries(weights)) {
  const v=values[k]; if(v==null) continue;
  if(!Number.isInteger(v)||v<1||v>10||!Number.isFinite(w)||w<0) throw new RangeError('invalid rating or weight');
  sum+=v*(w/scale); total+=w/scale;
 }
 return total?sum/total:null;
}
export function compareDelta(product, baseline, fields) {
 return Object.fromEntries(fields.map(k=>[k,Number.isFinite(product[k])&&Number.isFinite(baseline[k])?product[k]-baseline[k]:null]));
}
export function rankGroups(rows, limit=20) {
 const sorted=rows.filter(r=>Number.isFinite(r.rankScore)&&r.shapeGroup).slice().sort((a,b)=>b.rankScore-a.rankScore||String(a.id).localeCompare(String(b.id)));
 const seen=new Set(); return sorted.filter(r=>{if(seen.has(r.shapeGroup))return false;seen.add(r.shapeGroup);return true;}).slice(0,limit);
}
export function assessFit(criteria) {
 let known=0,total=0,sum=0; const reasons=[];
 const scale=criteria.reduce((m,c)=>Number.isFinite(c.weight)&&c.weight>m?c.weight:m,0)||1;
 for(const {key,weight,score} of criteria){
  if(!Number.isFinite(weight)||weight<0)throw new RangeError('weight'); if(weight===0)continue; const w=weight/scale; total+=w;
  if(score==null){reasons.push({key,status:'unknown'});continue;}
  if(!Number.isFinite(score)||score<0||score>100)throw new RangeError('score');
  known+=w;sum+=w*score;reasons.push({key,score,weight});
 }
 const fit=known?sum/known:null, completeness=total?known/total:0;
 // Provisional conservative ranking: missing information lowers confidence, not fit.
 return {fit,completeness,rankScore:fit==null?null:fit*completeness,reasons};
}
