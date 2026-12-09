import {assessFit,rankGroups} from './v5-core.mjs';
export const engines=['overall','profile','learned','shape','weight','spec','custom'];
export function learn(products,ratings,fields){
 const byId=new Map(products.map(p=>[p.id,p])); const result={};
 for(const field of fields){let positive=0,negative=0,pw=0,nw=0,count=0,eligible=0;
 for(const r of ratings){const v=byId.get(r.id)?.[field];if(!byId.has(r.id)||!Number.isFinite(r.score)||r.score<1||r.score>10)continue;eligible++;if(!Number.isFinite(v))continue;count++;const w=(r.score-5.5)/4.5;if(w>0){positive+=v*w;pw+=w;}else{negative-=v*w;nw-=w;}}
 result[field]={target:pw?positive/pw:null,avoid:nw?negative/nw:null,count,confidence:Math.min(1,count/10)*(eligible?count/eligible:0)};}
 return result;
}
function criterion(p,c){const v=p[c.field];let score=null;if(v!=null){if(c.kind==='eq')score=Number(v===c.target)*100;else if(Number.isFinite(v)&&Number.isFinite(c.target)&&c.tolerance>0){const near=Math.max(0,100*(1-Math.abs(v-c.target)/c.tolerance));score=c.kind==='avoid'?100-near:near;}}return {key:c.kind==='avoid'?c.field+':avoid':c.field,weight:c.weight??1,score};}
export function analyze(products,mode,config={}){if(!engines.includes(mode))throw new RangeError('engine');const groups=mode==='overall'?['profile','learned','shape','weight','spec']: [mode];const criteria=groups.flatMap(g=>(config[g]??[]).map(c=>({...c,weight:(c.weight??1)*(config.importance?.[g]??1)})));return rankGroups(products.filter(p=>!config.hideUsed||!config.usedIds?.includes(p.id)).map(p=>({...p,...assessFit(criteria.map(c=>criterion(p,c)))})));}
