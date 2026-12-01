// Recovery code: 20 random characters (100 bits), shown once at setup. The site keeps only a SHA-256 of it, as the key
// of a small index record that points at the setup, so the code can find the setup and nothing can recover the code.
const c=require('crypto');const {sha}=require('./crypto');
const AL='ABCDEFGHJKMNPQRSTVWXYZ23456789';// no 0 O 1 I L U
exports.make=()=>{let s='';for(let i=0;i<20;i++)s+=AL[c.randomInt(AL.length)];return s.replace(/(.{5})(?=.)/g,'$1-')};
exports.norm=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
exports.key=code=>'rc:'+sha(exports.norm(code));
// Secret word: slow scrypt, keyed with the site's own secret, so a copy of the stored data cannot be used to guess words offline.
exports.wordKey=word=>new Promise((ok,no)=>{const w=String(word||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
  c.scrypt(w,c.createHash('sha256').update('streakwall-word|'+(process.env.ENC_KEY||'dev')).digest(),32,{N:32768,r:8,p:1,maxmem:96*1024*1024},(e,k)=>e?no(e):ok('sw:'+k.toString('hex')))});
exports.wordOk=word=>{const w=String(word||'').normalize('NFKC').trim();return w.length>=12&&w.length<=100&&new Set(w.toLowerCase()).size>=6};
