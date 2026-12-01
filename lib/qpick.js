// Quote of the day. The same day gives the same quote, and it changes at midnight India time.
// public/quotes.js uses the same rule, so the page and the daily wallpaper always show the same quote.
const core=require('./quotes-core.json');
const CATS=['all','naval','goggins','osho','tweets','thinkers','mavericks'];
const dayNum=ms=>Math.floor((ms+19800000)/864e5);
const pick=(cat,ms)=>{const pool=cat==='all'?core:core.filter(q=>q.c===cat);if(!pool.length)return null;
  const n=pool.length,step=n%97===0?89:97;return pool[(dayNum(ms)*step+13)%n];};
module.exports={pick,CATS,core,dayNum};
