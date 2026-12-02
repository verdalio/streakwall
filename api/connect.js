// POST {p:'strava'|'whoop'|'oura', id, edit} -> {url}: the provider's sign-in page, using the user's OWN app keys.
const {limit}=require('../lib/rate');// POST so the edit key never sits in a URL, browser history or request log. The page then navigates to url.
const store=require('../lib/store');const {dec,sha,same,seal}=require('../lib/crypto');const {body,json,origin}=require('../lib/util');
const PROV=['strava','whoop','oura','coros','garmin','intervals'];const coros=require('../lib/coros');
module.exports=async(req,res)=>{
  if(limit(req,res,'connect',20,600000))return;
  if(req.method!=='POST')return json(res,405,{error:'POST only'});
  const b=await body(req);if(!b)return json(res,413,{error:'too big'});const prov=b.p,id=b.id;
  if(!PROV.includes(prov))return json(res,400,{error:'unknown integration'});
  const rec=await store.get('u:'+id);
  if(!rec||!same(rec.eh,sha(b.edit||'')))return json(res,403,{error:'bad link'});
  if(prov==='garmin'){// no sign-in page: the user's own Personal API key is checked by asking Garmin for a token
    const sc=rec.sec?dec(rec.sec):{};if(!sc.garmin||!sc.garmin.k)return json(res,400,{error:'Paste your Garmin key first.'});
    try{await require('../lib/garmin').check(sc.garmin.k,id);return json(res,200,{ok:true})}catch(e){return json(res,200,{error:e&&e.reauth?'Garmin rejected this key. It may be wrong or expired, so make a new one in Garmin Connect.':'Could not reach Garmin just now. Try again in a minute.'})}}
  if(prov==='intervals'){const sc=rec.sec?dec(rec.sec):{};if(!sc.intervals||!sc.intervals.k)return json(res,400,{error:'Paste your athlete id and API key first.'});
    try{await store.del('i:'+id).catch(()=>{});await require('../lib/intervals').check(sc.intervals);return json(res,200,{ok:true})}catch(e){return json(res,200,{error:e&&e.reauth?'intervals.icu rejected the id or key. Check both in Settings, Developer Settings.':'Could not reach intervals.icu just now. Try again in a minute.'})}}
  if(prov==='coros'){// COROS needs no keys: the user just signs in to COROS and allows access (PKCE, public client)
    const pk=coros.pkce();const st=seal({k:'oauth',id,p:'coros',v:pk.verifier,x:Date.now()+15*60000});
    return json(res,200,{url:coros.authUrl(origin(req)+'/api/coros-callback',st,pk.challenge)});}
  const sec=rec.sec?dec(rec.sec):{};const k=sec[prov];if(!k)return json(res,400,{error:'save your keys first'});
  // state: encrypted, so the provider never sees the wallpaper id, and valid for 15 minutes
  const st=seal({k:'oauth',id,p:prov,x:Date.now()+15*60000});const ru=origin(req)+'/api/callback';
  const url=prov==='strava'
   ?'https://www.strava.com/oauth/authorize?'+new URLSearchParams({client_id:k.cid,response_type:'code',redirect_uri:ru,approval_prompt:'auto',scope:'read,activity:read_all',state:st})
   :prov==='oura'?'https://cloud.ouraring.com/oauth/authorize?'+new URLSearchParams({client_id:k.cid,response_type:'code',redirect_uri:ru,scope:'daily',state:st})
   :'https://api.prod.whoop.com/oauth/oauth2/auth?'+new URLSearchParams({client_id:k.cid,response_type:'code',redirect_uri:ru,scope:'offline read:recovery read:cycles read:sleep',state:st});
  json(res,200,{url});};
