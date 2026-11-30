// Vercel Blob (free, private store) when BLOB_READ_WRITE_TOKEN is set. Otherwise a local JSON file for development only.
const fs=require('fs');const F=process.env.LOCAL_STORE||'/tmp/streakwall-store.json';
const B=!!process.env.BLOB_READ_WRITE_TOKEN;
const P=k=>'streakwall/'+String(k).replace(/[^a-zA-Z0-9_.-]/g,'_')+'.json';
const rd=()=>{try{return JSON.parse(fs.readFileSync(F,'utf8'))}catch{return{}}};
exports.get=async k=>{if(B){const {get}=require('@vercel/blob');const r=await get(P(k),{access:'private',useCache:false});if(!r||!r.stream)return null;return JSON.parse(await new Response(r.stream).text())}return rd()[k]||null};
exports.set=async(k,v)=>{if(B){const {put}=require('@vercel/blob');await put(P(k),JSON.stringify(v),{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json',cacheControlMaxAge:60});return}const d=rd();d[k]=v;fs.writeFileSync(F,JSON.stringify(d))};
exports.del=async k=>{if(B){const {del}=require('@vercel/blob');await del(P(k));return}const d=rd();delete d[k];fs.writeFileSync(F,JSON.stringify(d))};
