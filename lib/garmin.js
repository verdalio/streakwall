// Garmin Connect Personal API. Each person pastes their OWN Personal API key (from Garmin Connect, Settings) and it is
// used only for their own wallpaper's data. The key is stored encrypted with the rest of their keys.
// UNTESTED against a live Garmin account: paths and field names come from Garmin's official client
// (github.com/garmin/connect-personal-api-python) and its Swagger spec.
const store=require('./store');const {enc,dec}=require('./crypto');
const BASE=process.env.GARMIN_TEST_BASE||'https://personal.connectapi.garmin.com';
const exp=t=>{try{return JSON.parse(Buffer.from(t.split('.')[1],'base64url').toString()).exp*1000}catch{return 0}};
// the key is exchanged for a 24-hour token (POST, "Authorization: ApiKey <key>", reply body is the token as plain text)
async function token(key,id){
  // the 24-hour token is cached encrypted (older plaintext entries are ignored and replaced by a fresh token)
  const c=await store.get('gt:'+id),ct=c&&c.e&&c.x-Date.now()>3600000?(()=>{try{return dec(c.e).t}catch{return null}})():null;if(ct)return ct;
  const r=await fetch(BASE+'/personalapitoken-service/personal-api/personal-api-key/token',{method:'POST',headers:{accept:'*/*',authorization:'ApiKey '+key}});
  if(!r.ok){const e=new Error('garmin token '+r.status);e.reauth=r.status===400||r.status===401||r.status===403;throw e}
  const t=(await r.text()).trim();await store.set('gt:'+id,{e:enc({t}),x:exp(t)},90000);return t;}
const check=async(key,id)=>{await store.del('gt:'+id).catch(()=>{});await token(key,id);return true;};
const get=async(tok,path,params)=>{const r=await fetch(BASE+path+'?'+new URLSearchParams(params),{headers:{accept:'application/json',authorization:'Bearer '+tok}});
  if(!r.ok){const e=new Error('garmin '+r.status);e.reauth=r.status===401||r.status===403;throw e}return r.json();};
const num=x=>typeof x==='number'&&isFinite(x)?x:null;
// sleep: GET /sleep-service/sleep/dailySleep?date=  -> sleepScores.overall.value
// day:   GET /usersummary-service/usersummary/daily?calendarDate= -> bodyBatteryMostRecentValue, totalSteps
const pick={sleep:j=>{const o=j&&(j.sleepScores||(j.dailySleepDTO&&j.dailySleepDTO.sleepScores));return o&&o.overall?num(o.overall.value):null},
  battery:j=>j?num(j.bodyBatteryMostRecentValue):null,steps:j=>j?num(j.totalSteps):null};
async function data(key,id){
  const tok=await token(key,id);const day=new Date(Date.now()+19800000).toISOString().slice(0,10);
  const [s,u]=await Promise.all([get(tok,'/sleep-service/sleep/dailySleep',{date:day}).catch(e=>{if(e.reauth)throw e;return null}),get(tok,'/usersummary-service/usersummary/daily',{calendarDate:day}).catch(e=>{if(e.reauth)throw e;return null})]);
  return{recovery:pick.battery(u),sleep:pick.sleep(s),steps:pick.steps(u)};}
module.exports={data,check,pick};
