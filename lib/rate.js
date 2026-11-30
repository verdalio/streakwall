// Best-effort rate limit, in memory only. Free, needs no service, but each serverless instance counts on its own,
// so it slows down abuse rather than stopping it. The IP address is only held in memory for the window, never stored or logged.
const B=new Map();
const ip=req=>String(req.headers['x-real-ip']||String(req.headers['x-forwarded-for']||'').split(',')[0]||(req.socket&&req.socket.remoteAddress)||'?').trim();
// returns true (and sends 429) when this client has made more than max requests to name in the last win ms
exports.limit=(req,res,name,max,win)=>{const now=Date.now(),k=name+'|'+ip(req);let e=B.get(k);
  if(!e||now-e.t>=win){e={t:now,n:0};B.set(k,e);}e.n++;
  if(B.size>5000)for(const [k2,v] of B)if(now-v.t>=win)B.delete(k2);
  if(e.n<=max)return false;
  res.statusCode=429;res.setHeader('retry-after',String(Math.ceil((e.t+win-now)/1000)));res.setHeader('cache-control','no-store');res.setHeader('content-type','application/json');
  res.end(JSON.stringify({error:'Too many requests. Wait a few minutes and try again.'}));return true;};
