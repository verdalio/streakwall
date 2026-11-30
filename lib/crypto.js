const c=require('crypto');
const key=()=>{const k=process.env.ENC_KEY;if(!k)throw new Error('ENC_KEY missing');return c.createHash('sha256').update(k).digest();};
exports.enc=(obj)=>{const iv=c.randomBytes(12),ci=c.createCipheriv('aes-256-gcm',key(),iv);const b=Buffer.concat([ci.update(JSON.stringify(obj),'utf8'),ci.final()]);return Buffer.concat([iv,ci.getAuthTag(),b]).toString('base64');};
exports.dec=(s)=>{const b=Buffer.from(s,'base64'),d=c.createDecipheriv('aes-256-gcm',key(),b.subarray(0,12));d.setAuthTag(b.subarray(12,28));return JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString('utf8'));};
exports.rid=(n=16)=>c.randomBytes(n).toString('base64url');
exports.sha=(s)=>c.createHash('sha256').update(String(s)).digest('hex');
exports.same=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&c.timingSafeEqual(x,y);};
// Sealed token: AES-256-GCM (secret and tamper-proof), base64url so it fits in a URL. open() returns null if it was altered.
exports.seal=(obj)=>Buffer.from(exports.enc(obj),'base64').toString('base64url');
exports.open=(s)=>{try{return exports.dec(Buffer.from(String(s||''),'base64url').toString('base64'))}catch{return null}};
