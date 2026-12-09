export function researchRows(db,query='',brand=''){
 if(db?.development_only!==true||db.release_ready!==false||!Array.isArray(db.products)||db.products.some(p=>p.publication!==false))throw Error('Invalid research database');
 const tokens=query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
 return db.products.filter(p=>(!brand||p.brand===brand)&&tokens.every(t=>`${p.name} ${p.brand}`.normalize('NFKC').toLowerCase().includes(t)));
}
export function referenceSpecRows(product){
 const labels={weight:'重量 (g)',length:'長さ (mm)',width:'幅 (mm)',height:'高さ (mm)',gripWidth:'グリップ幅 (mm)',frontWidth:'前方幅 (mm)',rearWidth:'後方幅 (mm)',humpPosition:'頂点位置',holes:'穴の有無',dpi:'DPI',ips:'IPS',acceleration:'加速度 (G)',polling:'ポーリング (Hz)',sensor:'センサー',switch:'スイッチ',connection:'接続方式'};
 return Object.entries(product.referenceSpecs??{}).map(([key,observations])=>({label:labels[key]??key,observations,conflict:new Set(observations.map(o=>JSON.stringify(o.value))).size>1}));
}
