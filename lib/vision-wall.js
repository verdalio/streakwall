// Server-side vision board wallpaper: the same tiles, layout and palette rules as public/vision.js, drawn as SVG.
// Data lives in the link (the board never gets stored on the server).
const {Resvg}=require('@resvg/resvg-js');const path=require('path');
const F=['InstrumentSerif.ttf','Inter-Regular.ttf','Inter-Bold.ttf'].map(f=>path.join(__dirname,'..','fonts',f));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>new Date(Date.now()+330*60000),dayKey=()=>now().toISOString().slice(0,10);
const dseed=k=>{let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return h};
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
var PACK={
 'Career':['Ship the work I am proud of','Ask for the raise','Say no to the wrong meetings','Become the person people call first','Build something of my own','Finish the hard project first','Learn one skill that scares me','Leave on time, every day'],
 'Health':['Sleep eight hours, no excuses','Move my body every day','Cook at home most nights','Strong, not just thin','Drink water before coffee','Keep every check-up booked','Walk after dinner','Rest is part of training'],
 'Money':['Pay off the last card','Save before I spend','Build a six month cushion','Invest a little every month','Know my numbers by heart','Buy fewer, better things','Open the account, start today','Spend on what I value'],
 'Home':['A calm, tidy kitchen','One plant in every room','Slow mornings by the window','Paint the wall I keep avoiding','Dinner at the table with people','A reading corner that is mine','Fix what is broken','Make it feel like me'],
 'Travel':['Book the trip I keep postponing','One new country this year','A weekend with no plans','Pack light, stay curious','Watch a sunrise somewhere new','Learn how to order in the local language','Take the long way there','Go alone at least once'],
 'Creative':['Make something every week','Finish the draft','Show my work before it is ready','Pick up the instrument again','Fifteen minutes of drawing a day','Write the first page today','Start before I feel ready','Make it badly, then make it better'],
 'Relationships':['Call the friends I miss','Be present, phone down','Say thank you out loud','Plan the monthly dinner','Forgive and move on','Show up when it is inconvenient','Be the friend I want to have','Spend real time with family'],
 'Learning':['Read twenty pages a day','Finish one course this quarter','Learn to code a little','Take notes, then use them','Study the thing I avoid','One book a month','Teach what I learn','Stay a beginner'],
 'Calm':['Ten quiet minutes each morning','Less scrolling, more living','Breathe before I reply','Protect one slow evening a week','Let the small things go','Be kind to myself today','Do one thing at a time','Enough is enough'],
 'Fitness':['Run the race I signed up for','Hit the gym three times a week','Lift heavier than last month','Stretch every night','Run a faster 5K','Never skip two days in a row','Train for the long game','Show up on the bad days too']};
var TONES=['t3','t1','t2','t1','t4','t1'];var ORDER=['t1','t2','t3','t4'];
// Three minimal directions. Flat fills, one soft accent, 4 tones each, a display face for title and quote, Inter for tiles.
var PAL={
 mono:{bg:'#0a0a0a',t1:['#121212','#f1efeb','#262626'],t2:['#1a1a1a','#f1efeb','#2e2e2e'],t3:['#9dc783','#0a0a0a','#9dc783'],t4:['#ebe8e1','#0a0a0a','#ebe8e1'],mute:'#8f8b84',hf:'"Instrument Serif"',hw:400,hs:1.18,qf:'"Instrument Serif"',qs:'italic',tf:'Inter',tw:600},
 earth:{bg:'#13100e',t1:['#201a16','#e8dfd2','#2f2720'],t2:['#2c241d','#e8dfd2','#3a3027'],t3:['#b8a283','#17120e','#b8a283'],t4:['#8b9a7c','#12160e','#8b9a7c'],mute:'#8f8576',hf:'Fraunces',hw:500,hs:1,qf:'Fraunces',qs:'normal',tf:'Fraunces',tw:500},
 mist:{bg:'#0b0d10',t1:['#13171c','#dfe6ee','#202730'],t2:['#1b222a','#dfe6ee','#29323d'],t3:['#a9bccf','#0b0d10','#a9bccf'],t4:['#dde3ea','#0b0d10','#dde3ea'],mute:'#7f8a96',hf:'Newsreader',hw:400,hs:1.08,qf:'Newsreader',qs:'normal',tf:'Inter',tw:600},
 blue:{bg:'#070b14',t1:['#0d1424','#dce8ff','#1a2745'],t2:['#121b33','#dce8ff','#22335c'],t3:['#5b9dff','#06101f','#5b9dff'],t4:['#a9c8ff','#06101f','#a9c8ff'],mute:'#7185a8',hf:'Newsreader',hw:400,hs:1.08,qf:'Newsreader',qs:'normal',tf:'Inter',tw:600}};
var OLD={green:'t3',violet:'t2',amber:'t4',blue:'t2',pink:'t4',red:'t3',light:'t4',dark:'t1'};
// Visionary line of the day, same recipe as the card quotes: an opener, a middle line and a closer in a seeded order. Original text.
var QA=['See it clearly first.','Build the picture before the plan.','Aim past what is comfortable.','Dream in detail.','Start from the ending you want.','Think a year ahead, act today.','Hold the long view.','Imagine it finished.','Draw the line further out.','Make the vision specific.','Look past this week.','Name what you are building.'];
var QB=['Then walk toward it.','The days will follow.','Let it pull you forward.','Everything else gets simpler.','Return to it daily.','It starts to feel inevitable.','Then earn it, one day at a time.','The picture does the work.','Keep it where you can see it.','Direction beats speed.','Small steps will get you there.','You will recognise it when you arrive.'];
var QC=['What you picture, you can plan.','A clear future makes the present easier.','Ambition needs a place to live.','The future belongs to the patient builder.','Vision without a first step is a wish.','Big things start as quiet decisions.','Your horizon is yours to move.','Progress is the vision, made small.','The work gets lighter when the why is clear.','Decide who you are becoming.','Every great thing was once only an idea.','Build toward the life you can already see.','A bright horizon makes a steady walker.','Courage is picturing more.','Make room for the version of you that is coming.','Trust the long road.','Clarity is a kind of momentum.','Today is part of the picture.'];
function quote(){var h=dseed(dayKey()+'q'),r=function(){h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296},p=function(l){return l[Math.floor(r()*l.length)]};
 var a=p(QA),b=p(QB),c=p(QC),o=['acb','cab','abc'][Math.floor(r()*3)],m={a:a,b:b,c:c};return o.split('').map(function(k){return m[k]}).join(' ')}

const MAX=6;
function period(h){const n=now(),y=n.getUTCFullYear(),m=n.getUTCMonth();let a,b,t;
 if(h==='month'){a=m;b=m+1;t=MN[m]+' '+y}else if(h==='quarter'){a=m-m%3;b=a+3;t='Q'+(a/3+1)+' '+y}else if(h==='half'){a=m<6?0:6;b=a+6;t=(m<6?'H1 ':'H2 ')+y}else{a=0;b=12;t=String(y)}
 return{title:t,left:Math.round((Date.UTC(y,b,1)-Date.UTC(y,m,n.getUTCDate()))/864e5)}}
function dailyTile(h,tiles){const hh=dseed(dayKey()+h),th=Object.keys(PACK),t=th[hh%th.length],l=PACK[t];const lt=tiles.length?tiles[tiles.length-1].tone:'',tn=['t1','t2','t4'].filter(q=>q!==lt);return{text:l[(hh>>>4)%l.length],tone:tn[(hh>>>8)%tn.length],daily:1}}
function spanRects(T,W,H,g,lay){
 if(!T.some(function(t){return t.size}))return rects(T.length,W,H,g,lay);
 var SP={big:[2,2],wide:[2,1],tall:[1,2],small:[1,1]},grid=[],pos=[];
 function free(r,c,w,h){for(var y=r;y<r+h;y++)for(var x=c;x<c+w;x++)if(grid[y]&&grid[y][x]!=null)return false;return true}
 function put(r,c,w,h,i){for(var y=r;y<r+h;y++){grid[y]=grid[y]||[null,null];for(var x=c;x<c+w;x++)grid[y][x]=i}}
 T.forEach(function(t,i){var s=SP[t.size]||[1,1],w=s[0],h=s[1],r=0,done=false;while(!done){for(var c=0;c+w<=2&&!done;c++)if(free(r,c,w,h)){put(r,c,w,h,i);pos[i]={r:r,c:c,w:w,h:h};done=true}r++}});
 var rows=grid.length;for(var y=0;y<rows;y++)grid[y]=grid[y]||[null,null];
 var ch=true,guard=0;while(ch&&guard++<20){ch=false;pos.forEach(function(p,i){
  if(p.w===1){var c2=p.c===0?1:0,ok=true;for(var y=p.r;y<p.r+p.h;y++)if(grid[y][c2]!=null)ok=false;if(ok){for(var y=p.r;y<p.r+p.h;y++)grid[y][c2]=i;p.c=0;p.w=2;ch=true}}
  if(p.r+p.h<rows){var ok2=true;for(var x=p.c;x<p.c+p.w;x++)if(grid[p.r+p.h][x]!=null)ok2=false;if(ok2){for(var x=p.c;x<p.c+p.w;x++)grid[p.r+p.h][x]=i;p.h++;ch=true}}})}
 var rh=(H-g*(rows-1))/rows,cw=(W-g)/2;
 return pos.map(function(p){return[p.c*(cw+g),p.r*(rh+g),p.w*cw+(p.w-1)*g,p.h*rh+(p.h-1)*g]})}
function rects(n,W,H,g,lay){const r=[];let i,c,rw,rh;if(n<=0)return r;if(n===1)return[[0,0,W,H]];
 if(lay==='Stack'){rh=(H-g*(n-1))/n;for(i=0;i<n;i++)r.push([0,i*(rh+g),W,rh]);return r}
 if(lay==='Grid'){c=n<=2?1:2;const rows=Math.ceil(n/c);rh=(H-g*(rows-1))/rows;rw=(W-g*(c-1))/c;for(i=0;i<n;i++){const cc=i%c,rr=Math.floor(i/c),last=(i===n-1&&n%c===1);r.push([last?0:cc*(rw+g),rr*(rh+g),last?W:rw,rh])}return r}
 if(n===2){rh=(H-g)/2;return[[0,0,W,rh],[0,rh+g,W,rh]]}
 const lw=(W-g)*0.56,rw2=W-g-lw;let k=n-1;if(n>=5)k=n-3;const bandN=n-1-k,bandH=bandN?(H-g)*0.28:0,mh=H-bandH-(bandN?g:0);
 r.push([0,0,lw,mh]);rh=(mh-g*(k-1))/k;for(i=0;i<k;i++)r.push([lw+g,i*(rh+g),rw2,rh]);
 if(bandN){const bw=(W-g*(bandN-1))/bandN;for(i=0;i<bandN;i++)r.push([i*(bw+g),mh+g,bw,bandH])}return r}
const CW=0.58; // average glyph width in em for Inter 600
const wrap=(t,w,fs,cw)=>{const per=Math.max(3,Math.floor(w/(fs*cw))),L=[];let c='';for(const a of String(t).split(/\s+/).filter(Boolean)){if(c&&(c+' '+a).length>per){L.push(c);c=a}else c=c?c+' '+a:a}if(c)L.push(c);return L};
const txt=(x,y,s,fam,fs,fill,extra)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${fam}" font-size="${fs.toFixed(1)}" fill="${fill}" ${extra||''}>${esc(s)}</text>`;
function tile(r,t,PL,u){const c=PL[t.tone]||PL.t1,[rx,ry,rw,rh]=r,mn=Math.min(rw,rh),pad=mn*0.15,w=rw-pad*2,h=rh-pad*2;let fs=Math.min(rh*0.34,rw*0.17),lines,lh;
 for(;fs>8;fs-=2){lines=wrap(t.text||'',w,fs,CW);lh=fs*1.18;if(lines.length*lh<=h)break}
 let o=`<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="${10*u}" fill="${c[0]}" stroke="${c[2]}" stroke-width="${Math.max(1,u*1.5)}"/>`;
 const y=ry+rh-pad-(lines.length-1)*lh-fs*0.2;lines.forEach((l,i)=>o+=txt(rx+pad,y+i*lh,l,'Inter',fs,c[1],'font-weight="600"'));
 if(false)o+=txt(rx+pad,ry+pad+12*u,'TODAY','Inter',Math.max(10,15*u),c[1],'font-weight="700" letter-spacing="'+3*u+'" fill-opacity="0.55"');return o}
// Owner tiles are fixed text. The rest fills itself: auto tiles (new lines from the pack each day) bring the board to 4 tiles,
// and the whole arrangement is shuffled once per IST day with a seeded shuffle. b.d===0 turns auto tiles off, b.sh===0 turns the shuffle off.
function board(h,own,b){let T=own.slice();
 if(b.d!==0&&T.length<MAX){const want=Math.min(MAX,Math.max(own.length+1,4)),th=Object.keys(PACK),hh=dseed(dayKey()+h),used=new Set(own.map(t=>t.text));let i=0;
  while(T.length<want){const t=th[(hh+i*7)%th.length],l=PACK[t],tx=l[((hh>>>4)+i*3)%l.length];if(!used.has(tx)){used.add(tx);const tn=['t1','t2','t4','t3'];T.push({text:tx,tone:tn[((hh>>>8)+i)%tn.length],daily:1})}i++;if(i>40)break}}
 if(b.sh!==0&&T.length>1){let r=dseed(dayKey()+'shuf');const rnd=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296};for(let i=T.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[T[i],T[j]]=[T[j],T[i]]}}
 return T}
// link data is untrusted: only own palette and tone names count, and non-list tiles or a non-text title are ignored
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
function svg(W,H,b){const PAL_=PAL[own(PAL,b.p)?b.p:'mono'],u=W/1080,k=W/1179,m=W*0.08,h=['month','quarter','half','year'].includes(b.h)?b.h:'year';
 const P=period(h),left=P.left+' day'+(P.left===1?'':'s')+' left',tiles=(Array.isArray(b.t)?b.t:[]).slice(0,MAX).map(t=>Array.isArray(t)?t:[]).map(t=>({text:String(t[0]||'').slice(0,80),tone:own(PAL_,t[1])&&PAL_[t[1]]?t[1]:'t1',size:['small','wide','tall','big'].includes(t[2])?t[2]:''}));
 const T=board(h,tiles,b);
 const top=H*930/2556,bot=H*386/2556,ti=(typeof b.ti==='string'&&b.ti?b.ti:P.title).slice(0,28);
 let o=`<rect width="${W}" height="${H}" fill="${PAL_.bg}"/>`;
 o+=txt(m,H*858/2556,ti,'Instrument Serif',60*k,'#f1efeb');o+=`<rect x="${m}" y="${H*884/2556}" width="${64*k}" height="${6*k}" fill="${PAL_.t3[0]}"/>`;
 o+=txt(W-m,H*858/2556,left,'Inter',28*k,PAL_.mute,'text-anchor="end" font-weight="500"');
 const ql=wrap(quote(),W-m*2,40*k,0.4).slice(0,3);ql.forEach((l,i)=>o+=txt(m,H*2170/2556+86*k+i*52*k,l,'Instrument Serif',40*k,'#cfccc5','font-style="italic"'));
 const rs=spanRects(T,W-m*2,H-top-bot,20*u,['Mosaic','Grid','Stack'].includes(b.l)?b.l:'Mosaic');rs.forEach((r,i)=>o+=tile([r[0]+m,r[1]+top,r[2],r[3]],T[i],PAL_,u));
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${o}</svg>`}
exports.png=(W,H,b)=>new Resvg(svg(W,H,b),{font:{fontFiles:F,loadSystemFonts:false,defaultFontFamily:'Inter'}}).render().asPng();
