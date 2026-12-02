// POST {id?, edit?, cfg, creds?:{strava:{cid,secret},whoop:{cid,secret}}}  -> {id, edit}
const {limit}=require('../lib/rate');const store=require('../lib/store');const {enc,dec,rid,sha,same}=require('../lib/crypto');const {body,json,cleanCfg,clip}=require('../lib/util');const {integOf}=require('../lib/data');const R=require('../lib/recovery');
module.exports=async(req,res)=>{
  if(limit(req,res,'save',60,600000))return;
  if(req.method!=='POST')return json(res,405,{error:'POST only'});
  const b=await body(req);if(!b)return json(res,413,{error:'too big'});let rec=null,edit=b.edit;
  if(b.id){rec=await store.get('u:'+b.id);if(!rec||!same(rec.eh,sha(b.edit||'')))return json(res,403,{error:'bad link'});}
  else{rec={id:rid(),eh:'',cfg:null,sec:''};edit=rid();rec.eh=sha(edit);}
  const old=rec.cfg;rec.cfg=cleanCfg(b.cfg);{const g=rec.cfg.goal;if(g&&g.date&&!g.start&&!g.days)g.start=new Date(Date.now()+19800000).toISOString().slice(0,10);}if(!rec.cfg.integ)rec.cfg.integ={strava:false,whoop:false,oura:false,coros:false,weather:false,sun:false,race:false};
  const mondayIST=()=>{const n=new Date(Date.now()+19800000);const m=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate())-((n.getUTCDay()+6)%7)*86400000;return new Date(m).toISOString().slice(0,10)};
  const keep=(old&&old.cards||[]).filter(c=>c.t==='plan');rec.cfg.cards.forEach(c=>{if(c.t==='plan'){const o=keep.find(x=>x.dist===c.dist&&x.start);c.start=o?o.start:mondayIST();if(!c.base&&o&&o.base)c.base=o.base;}});
  const sec=rec.sec?dec(rec.sec):{};
  for(const p of ['strava','whoop','oura']){const c=b.creds&&b.creds[p];if(c&&c.cid&&c.secret){sec[p]={cid:clip(c.cid,64).trim(),secret:clip(c.secret,128).trim(),rt:''};}}
  {const c=b.creds&&b.creds.garmin;if(c&&typeof c.key==='string'&&c.key.trim()){const k=clip(c.key,400).trim();if(/^[A-Za-z0-9._~+\/=-]{16,400}$/.test(k))sec.garmin={k};else return json(res,400,{error:'That does not look like a Garmin key. Paste it exactly as Garmin showed it.'});}}
  {const c=b.creds&&b.creds.intervals;if(c&&(c.id||c.key)){const I=require('../lib/intervals'),id=clip(c.id,16).trim(),k=clip(c.key,80).trim();if(!I.okId(id)||!I.okKey(k))return json(res,400,{error:'Check the athlete id (like i12345) and the API key, copy both from intervals.icu Settings, Developer Settings.'});sec.intervals={a:id,k};}}
  rec.sec=enc(sec);
  let recovery='';if(!rec.rch){recovery=R.make();rec.rch=sha(R.norm(recovery));await store.set('rc:'+rec.rch,{id:rec.id});}
  await store.set('u:'+rec.id,rec);
  json(res,200,{id:rec.id,edit,recovery:recovery||undefined,integ:integOf(rec,sec),connected:{strava:!!(sec.strava&&sec.strava.rt),whoop:!!(sec.whoop&&sec.whoop.rt),oura:!!(sec.oura&&sec.oura.rt),coros:!!(sec.coros&&sec.coros.rt),garmin:!!(sec.garmin&&sec.garmin.k),intervals:!!(sec.intervals&&sec.intervals.k)},hasKeys:{strava:!!sec.strava,whoop:!!sec.whoop,oura:!!sec.oura,coros:false,garmin:!!(sec.garmin&&sec.garmin.k),intervals:!!(sec.intervals&&sec.intervals.k)}});
};
