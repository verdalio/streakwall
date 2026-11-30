// COROS connect: OAuth 2.0 with PKCE as a public client (no secret, no keys for the user to paste), then read-only
// calls to COROS's MCP server over HTTP. Streakwall is registered with COROS as client COROS_CLIENT (public id).
const c=require('crypto');
const COROS_CLIENT='ff57bc96-a031-4af1-858e-c5f58fc7c0e1';
const AUTH='https://mcpus.coros.com/oauth2/authorize',TOKEN='https://mcpus.coros.com/oauth2/token',REVOKE='https://mcpus.coros.com/oauth2/revoke',MCP='https://mcpus.coros.com/mcp';
const b64=b=>Buffer.from(b).toString('base64url');
const pkce=()=>{const v=b64(c.randomBytes(32));return{verifier:v,challenge:b64(c.createHash('sha256').update(v).digest())};};
const authUrl=(redirect,state,challenge)=>AUTH+'?'+new URLSearchParams({response_type:'code',client_id:COROS_CLIENT,redirect_uri:redirect,scope:'openid mcp.tools offline_access',state,code_challenge:challenge,code_challenge_method:'S256',resource:MCP});
const post=(url,o)=>fetch(url,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(o)});
const exchange=(code,verifier,redirect)=>post(TOKEN,{grant_type:'authorization_code',client_id:COROS_CLIENT,code,code_verifier:verifier,redirect_uri:redirect});
const refresh=rt=>post(TOKEN,{grant_type:'refresh_token',client_id:COROS_CLIENT,refresh_token:rt});
const revoke=rt=>post(REVOKE,{client_id:COROS_CLIENT,token:rt,token_type_hint:'refresh_token'}).catch(()=>null);
// MCP streamable HTTP: a reply is plain JSON or an event stream; either way pick out the JSON-RPC message with our id.
async function rpc(url,tok,sid,msg){
  const h={'content-type':'application/json',accept:'application/json, text/event-stream',authorization:'Bearer '+tok};if(sid)h['mcp-session-id']=sid;
  const r=await fetch(url,{method:'POST',headers:h,body:JSON.stringify(msg)});
  const s=r.headers.get('mcp-session-id')||sid;const t=await r.text();let j=null;
  if(msg.id!=null){try{j=JSON.parse(t)}catch{for(const l of t.split('\n')){if(l.startsWith('data:')){try{const x=JSON.parse(l.slice(5));if(x.id===msg.id){j=x;break}}catch{}}}}}
  const e=new Error('coros mcp '+r.status);e.reauth=r.status===401||r.status===403;if(!r.ok)throw e;return{j,sid:s};}
// Calls the named tools one after another in one MCP session; returns the text each tool replied with (null on error).
async function callTools(tok,calls,url=MCP){
  const a=await rpc(url,tok,'',{jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'streakwall',version:'1'}}});
  await rpc(url,tok,a.sid,{jsonrpc:'2.0',method:'notifications/initialized'}).catch(()=>null);
  const out=[];let id=2;
  for(const [name,args] of calls){
    const r=await rpc(url,tok,a.sid,{jsonrpc:'2.0',id:id++,method:'tools/call',params:{name,arguments:args||{}}}).catch(()=>null);
    const res=r&&r.j&&r.j.result;out.push(res&&!res.isError&&Array.isArray(res.content)?res.content.map(x=>x.text||'').join('\n'):null);}
  return out;}
// The tool replies are readable text, not fixed fields, so these parsers look only for the documented wording and
// return null when it is not there (the wallpaper then shows "--" instead of a wrong number).
const dayKey=d=>d.replace(/-/g,'');
function sleepScore(t){if(!t)return null;let best=null,bd='';let d='';
  for(const l of t.split('\n')){const m=/^\s*(\d{4}-\d\d-\d\d)\s*$/.exec(l);if(m){d=m[1];continue}
    const s=/Sleep Score:\s*(\d{1,3})/i.exec(l);if(s&&d&&dayKey(d)>=bd){bd=dayKey(d);best=+s[1];}}
  return best;}
function recoveryPct(t){if(!t)return null;const m=/recovery[^\n]*?(\d{1,3})\s*%/i.exec(t)||/(\d{1,3})\s*%/.exec(t);return m&&+m[1]<=100?+m[1]:null;}
module.exports={COROS_CLIENT,pkce,authUrl,exchange,refresh,revoke,callTools,sleepScore,recoveryPct};
