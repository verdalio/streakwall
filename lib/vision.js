// Vision board: text tiles (photo tiles come later) drawn as an SVG, rendered to PNG with resvg and the bundled Inter fonts.
const {Resvg}=require('@resvg/resvg-js');const path=require('path');
const fonts=['Inter-Light.ttf','Inter-Regular.ttf','Inter-Bold.ttf','Inter-ExtraBold.ttf'].map(f=>path.join(__dirname,'..','fonts',f));
const ACC={green:'#9dc783',red:'#ff4326',blue:'#3d8bff',amber:'#ffb020',violet:'#a77bff'};
const SAGE={green:'#cfe6c3',red:'#f6cfc6',blue:'#cbdcf7',amber:'#f6e2b8',violet:'#dccff5'};
const STYLES=['dark','sage'],LAYOUTS=['grid','mosaic'],MAXT=9;
const clip=(s,n)=>String(s==null?'':s).slice(0,n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function clean(b){b=b&&typeof b==='object'?b:{};
 const tiles=(Array.isArray(b.tiles)?b.tiles:[]).filter(t=>t&&typeof t==='object').slice(0,MAXT).map(t=>({k:'text',text:clip(t.text,90).trim()})).filter(t=>t.text);
 return{title:clip(b.title,28).trim()||'MY 2027 VISION',style:STYLES.includes(b.style)?b.style:'dark',layout:LAYOUTS.includes(b.layout)?b.layout:'grid',accent:ACC[b.accent]?b.accent:'green',tiles};}
const adv=c=>c===' '?.28:/[0-9]/.test(c)?.62:/[A-Z]/.test(c)?.7:/[a-z]/.test(c)?.58:/[.,:;'|!]/.test(c)?.3:.62;
const wid=s=>{let w=0;for(const c of s)w+=adv(c);return w};
function wrap(s,fs,maxw){const out=[];let cur='';for(const w of s.split(/\s+/)){const t=cur?cur+' '+w:w;if(cur&&wid(t)*fs>maxw){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur);return out;}
function fit(text,w,h){for(let fs=Math.min(72,h/3);fs>=20;fs-=2){const ls=wrap(text,fs,w);if(ls.some(l=>wid(l)*fs>w))continue;if(ls.length*fs*1.22<=h)return{fs,ls};}
 const fs=20;return{fs,ls:wrap(text,fs,w).slice(0,Math.max(1,Math.floor(h/(fs*1.22))))};}
// tile rectangles inside area {x,y,w,h}. grid: 2 columns up to 6 tiles, 3 above. mosaic: 6 tiles on a 2x4 unit grid.
function rects(n,layout,A,gap,maxAspect){
 if(layout==='mosaic'&&n===6){const u=[[0,0,2,1],[0,1,1,1],[1,1,1,1],[0,2,1,2],[1,2,1,1],[1,3,1,1]];const cw=(A.w-gap)/2,ch=Math.min((A.h-3*gap)/4,cw*maxAspect);const th=4*ch+3*gap;const oy=A.y+(A.h-th)/2;
  return u.map(([c,r,sw,sh])=>({x:A.x+c*(cw+gap),y:oy+r*(ch+gap),w:sw*cw+(sw-1)*gap,h:sh*ch+(sh-1)*gap}));}
 const cols=n<=6?2:3,rows=Math.ceil(n/cols);const cw=(A.w-(cols-1)*gap)/cols,ch=Math.min((A.h-(rows-1)*gap)/rows,cw*maxAspect);const th=rows*ch+(rows-1)*gap,oy=A.y+(A.h-th)/2,out=[];
 for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols,last=r===rows-1,inRow=last?n-r*cols:cols;const rw=inRow*cw+(inRow-1)*gap;const ox=A.x+(A.w-rw)/2;out.push({x:ox+c*(cw+gap)-(last?0:(A.x-ox)*0),y:oy+r*(ch+gap),w:cw,h:ch});}
 // centre each row (last row may be short)
 return out.map((q,i)=>{const r=Math.floor(i/cols),inRow=r===rows-1?n-r*cols:cols;const rw=inRow*cw+(inRow-1)*gap;return{...q,x:A.x+(A.w-rw)/2+(i%cols)*(cw+gap)};});}
function svg(b,kind){b=clean(b);const phone=kind==='phone';const W=phone?1179:1080,H=phone?2556:1350;const AC=ACC[b.accent],dark=b.style==='dark';const o=[];
 o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${dark?'#0a0a0a':'#101010'}"/>`);
 const px=phone?90:70,T=(x,y,s,sz,wt,c,e='')=>o.push(`<text x="${x}" y="${y}" font-family="Inter" font-size="${sz}" font-weight="${wt}" fill="${c}" ${e}>${esc(s)}</text>`);
 let area;
 if(phone){T(px,860,b.title.toUpperCase(),b.title.length>18?40:52,800,'#fff','letter-spacing="2"');o.push(`<rect x="${px}" y="884" width="64" height="8" fill="${AC}"/>`);area={x:px,y:930,w:W-2*px,h:2170-930};}
 else{T(px,118,b.title.toUpperCase(),b.title.length>18?52:68,800,'#fff','letter-spacing="2"');o.push(`<rect x="${px}" y="146" width="84" height="9" fill="${AC}"/>`);area={x:px,y:200,w:W-2*px,h:H-200-110};T(px,H-52,'MADE WITH STREAKWALL',20,700,'#666','letter-spacing="5"');}
 const n=b.tiles.length;
 if(!n){T(W/2,H/2,'ADD YOUR FIRST TILE',30,700,'#555','text-anchor="middle" letter-spacing="4"');}
 else{const R=rects(n,b.layout,area,phone?18:16,phone?1.15:1.0);
  R.forEach((r,i)=>{const t=b.tiles[i];const rx=Math.round(Math.min(r.w,r.h)*0.09);
   const fill=dark?'#101010':SAGE[b.accent],ink=dark?'#ffffff':'#0a0a0a';
   o.push(`<rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${r.w.toFixed(1)}" height="${r.h.toFixed(1)}" rx="${rx}" fill="${fill}"${dark?' stroke="#262626" stroke-width="2"':''}/>`);
   const pad=Math.max(22,Math.min(r.w,r.h)*0.1),num=String(i+1)+'.';const nh=Math.round(Math.min(34,r.h*0.14));
   T(r.x+pad,r.y+pad+nh*0.8,num,nh,800,dark?AC:'#0a0a0a');
   const f=fit(t.text,r.w-2*pad,r.h-2*pad-nh*1.4);const lh=f.fs*1.22,bh=f.ls.length*lh;const sy=r.y+pad+nh*1.4+(r.h-2*pad-nh*1.4-bh)/2+f.fs*0.88;
   f.ls.forEach((l,k)=>T(r.x+pad,(sy+k*lh).toFixed(1),l,f.fs,800,ink));});}
 o.push('</svg>');return o.join('');}
const png=(b,kind)=>new Resvg(svg(b,kind),{font:{fontFiles:fonts,loadSystemFonts:false,defaultFontFamily:'Inter'}}).render().asPng();
const PROMPTS=['The kind of life I want to live','Becoming a better friend and partner','My health and my body','Money and the work I want to do','Where I want to live and travel','What I want to learn and build','The home and space around me','Habits I will keep every day','What brings me joy and rest','Who I am becoming this year'];
module.exports={clean,svg,png,PROMPTS,MAXT};
