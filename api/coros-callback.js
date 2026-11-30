// GET ?code=&state= from COROS after the user allows access. COROS is a public PKCE client: no secret is involved.
const {limit}=require('../lib/rate');const store=require('../lib/store');const {dec,enc,open}=require('../lib/crypto');const {q,origin}=require('../lib/util');const coros=require('../lib/coros');
module.exports=async(req,res)=>{
  if(limit(req,res,'callback',30,600000))return;const p=q(req);
  const page=m=>{res.setHeader('content-type','text/html; charset=utf-8');res.setHeader('cache-control','no-store');res.end(`<!doctype html><meta name=viewport content="width=device-width"><title>Streakwall</title><body style="background:#0a0a0a;color:#f1efeb;font:18px monospace;padding:40px"><p>${m}</p><p><a style="color:#9dc783" href="/">Back</a></p>`)};
  const st=open(p.get('state'));
  if(!st||st.k!=='oauth'||st.p!=='coros'||!st.v||!(st.x>Date.now()))return page('Link expired. Start again.');
  if(p.get('error'))return page('Not connected. Nothing was changed.');
  const rec=await store.get('u:'+st.id);if(!rec||!p.get('code'))return page('Not found or cancelled.');
  const r=await coros.exchange(p.get('code'),st.v,origin(req)+'/api/coros-callback').catch(()=>null);const j=r?await r.json().catch(()=>({})):{};
  if(!j.refresh_token)return page('Could not connect to COROS. Try again.');
  const sec=rec.sec?dec(rec.sec):{};sec.coros={rt:j.refresh_token};rec.sec=enc(sec);await store.set('u:'+st.id,rec);
  page('COROS connected. You can close this page.');};
