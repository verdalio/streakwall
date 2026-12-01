const {limit}=require('../lib/rate');const {q}=require('../lib/util');const V=require('../lib/vision');
module.exports=async(req,res)=>{if(limit(req,res,'board',120,60000))return;const p=q(req);let b={};try{b=JSON.parse(p.get('b')||'{}')}catch{}
 const kind=p.get('kind')==='phone'?'phone':'share';res.setHeader('content-type','image/png');res.setHeader('cache-control','public, s-maxage=900');res.setHeader('x-robots-tag','noindex');
 if(p.get('dl')==='1')res.setHeader('content-disposition','attachment; filename="vision-board-'+kind+'.png"');res.end(V.png(b,kind));};
