// POST {id, edit, word} -> sets (or with an empty word clears) the secret word. Needs the current edit link.
const {limit}=require('../rate');const store=require('../store');const {sha,same}=require('../crypto');const {body,json}=require('../util');const R=require('../recovery');
module.exports=async(req,res)=>{
  if(limit(req,res,'setword',10,600000))return;
  if(req.method!=='POST')return json(res,405,{error:'POST only'});
  const b=await body(req);if(!b)return json(res,413,{error:'too big'});const rec=await store.get('u:'+b.id);
  if(!rec||!same(rec.eh,sha(b.edit||'')))return json(res,403,{error:'bad link'});
  if(!b.word){if(rec.wh){await store.del(rec.wh).catch(()=>{});delete rec.wh;await store.set('u:'+rec.id,rec)}return json(res,200,{ok:true,word:false})}
  if(!R.wordOk(b.word))return json(res,400,{error:'Use at least 12 characters, with a mix of letters. A few random words works well.'});
  const k=await R.wordKey(b.word),ix=await store.get(k);
  if(ix&&ix.id!==rec.id)return json(res,409,{error:'Pick a different word.'});
  if(rec.wh&&rec.wh!==k)await store.del(rec.wh).catch(()=>{});
  rec.wh=k;await store.set(k,{id:rec.id});await store.set('u:'+rec.id,rec);json(res,200,{ok:true,word:true});};
