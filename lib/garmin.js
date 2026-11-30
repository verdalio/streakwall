// Garmin Connect Personal API, for people who run their OWN copy of Streakwall with their OWN Garmin key.
// UNTESTED against a live Garmin account: paths and field names come from Garmin's official client
// (github.com/garmin/connect-personal-api-python) and its Swagger spec. Garmin says the Personal API is not for apps
// serving many users, so this is off unless GARMIN_PERSONAL_API_KEY is set on the server (the hosted site does not set it).
const store=require('./store');
const BASE=process.env.GARMIN_TEST_BASE||'https://personal.connectapi.garmin.com';
const have=()=>!!(process.env.GARMIN_PERSONAL_API_KEY||'').trim();
const exp=t=>{try{return JSON.parse(Buffer.from(t.split('.')[1],'base64url').toString()).exp*1000}catch{return 0}};
// the key is exchanged for a 24-hour token (POST, "Authorization: ApiKey <key>", reply body is the token as plain text)
async function token(){
  const c=await store.get('g:tok');if(c&&c.t&&c.x-Date.now()>3600000)return c.t;
  const r=await fetch(BASE+'/personalapitoken-service/personal-api/personal-api-key/token',{method:'POST',headers:{accept:'*/*',authorization:'ApiKey '+process.env.GARMIN_PERSONAL_API_KEY.trim()}});
  if(!r.ok){const e=new Error('garmin token '+r.status);e.reauth=r.status===400||r.status===401||r.status===403;throw e}
  const t=(await r.text()).trim();await store.set('g:tok',{t,x:exp(t)},90000);return t;}
const get=async(tok,path,params)=>{const r=await fetch(BASE+path+'?'+new URLSearchParams(params),{headers:{accept:'application/json',authorization:'Bearer '+tok}});
  if(!r.ok){const e=new Error('garmin '+r.status);e.reauth=r.status===401||r.status===403;throw e}return r.json();};
const num=x=>typeof x==='number'&&isFinite(x)?x:null;
// sleep: GET /sleep-service/sleep/dailySleep?date=  -> sleepScores.overall.value
// day:   GET /usersummary-service/usersummary/daily?calendarDate= -> bodyBatteryMostRecentValue, totalSteps
const pick={sleep:j=>{const o=j&&(j.sleepScores||(j.dailySleepDTO&&j.dailySleepDTO.sleepScores));return o&&o.overall?num(o.overall.value):null},
  battery:j=>j?num(j.bodyBatteryMostRecentValue):null,steps:j=>j?num(j.totalSteps):null};
async function data(){
  const tok=await token();const day=new Date(Date.now()+19800000).toISOString().slice(0,10);
  const [s,u]=await Promise.all([get(tok,'/sleep-service/sleep/dailySleep',{date:day}).catch(e=>{if(e.reauth)throw e;return null}),get(tok,'/usersummary-service/usersummary/daily',{calendarDate:day}).catch(e=>{if(e.reauth)throw e;return null})]);
  return{recovery:pick.battery(u),sleep:pick.sleep(s),steps:pick.steps(u)};}
module.exports={have,data,pick};
