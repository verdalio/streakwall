// GET ?code=&state= from Strava, WHOOP or Oura after the user allows access
const {limit}=require('../lib/rate');const store=require('../lib/store');const {dec,enc,open}=require('../lib/crypto');const {q,origin}=require('../lib/util');
const PROV=['strava','whoop','oura'];const NAME={strava:'Strava',whoop:'WHOOP',oura:'Oura'};
const TOKEN={strava:'https://www.strava.com/oauth/token',whoop:'https://api.prod.whoop.com/oauth/oauth2/token',oura:'https://api.ouraring.com/oauth/token'};
module.exports=async(req,res)=>{
  if(limit(req,res,'callback',30,600000))return;const p=q(req);
  const page=m=>{res.setHeader('content-type','text/html; charset=utf-8');res.setHeader('cache-control','no-store');res.end(`<!doctype html><meta name=viewport content="width=device-width"><title>Streakwall</title><body style="background:#0a0a0a;color:#f1efeb;font:18px monospace;padding:40px"><p>${m}</p><p><a style="color:#c8ff2e" href="/">Back</a></p>`)};
  const st=open(p.get('state'));
  if(!st||st.k!=='oauth'||!PROV.includes(st.p)||!(st.x>Date.now()))return page('Link expired. Start again.');
  if(p.get('error'))return page('Not connected. Nothing was changed.');
  const rec=await store.get('u:'+st.id);if(!rec)return page('Not found.');const sec=rec.sec?dec(rec.sec):{};const k=sec[st.p];if(!k||!p.get('code'))return page('Not allowed or cancelled.');
  const ru=origin(req)+'/api/callback';
  const j=await fetch(TOKEN[st.p],{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:k.cid,client_secret:k.secret,code:p.get('code'),grant_type:'authorization_code',redirect_uri:ru})}).then(r=>r.json()).catch(()=>({}));
  if(!j.refresh_token)return page('Could not connect. Check your client id and secret.');
  k.rt=j.refresh_token;rec.sec=enc(sec);await store.set('u:'+st.id,rec);
  page(NAME[st.p]+' connected. You can close this page.');};
