(function(){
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
var TONES=['green','violet','amber','dark','blue','pink'];var ORDER=['green','violet','amber','blue','pink','red','light','dark'];
var COL={dark:['#141414','#f1efeb','#2c2c2c'],green:['#b4e08f','#0a0a0a','#7fb35e'],light:['#f1efeb','#0a0a0a','#cfccc5'],red:['#ff5a3c','#0a0a0a','#d93a1c'],amber:['#ffc247','#0a0a0a','#d99a1c'],blue:['#5aa2ff','#0a0a0a','#2f72d6'],violet:['#b896ff','#0a0a0a','#8a61e0'],pink:['#ff8aa8','#0a0a0a','#e0587d']};
var LAY=['Mosaic','Grid','Stack'];
var HZ=[['month','Month'],['quarter','Quarter'],['half','6 months'],['year','Year']];
var MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
var KEY='sw-vision-v1',MAX=6,S;
function now(){return new Date(Date.now()+330*60000)}
function dayKey(){return now().toISOString().slice(0,10)}
// period of the current horizon: default title and days left (calendar periods, IST)
function period(h){var n=now(),y=n.getUTCFullYear(),m=n.getUTCMonth(),a,b,t;
 if(h==='month'){a=m;b=m+1;t=MN[m]+' '+y}
 else if(h==='quarter'){a=m-m%3;b=a+3;t='Q'+(a/3+1)+' '+y}
 else if(h==='half'){a=m<6?0:6;b=a+6;t=(m<6?'H1 ':'H2 ')+y}
 else{a=0;b=12;t=String(y)}
 var end=Date.UTC(y,b,1),tod=Date.UTC(y,m,n.getUTCDate()),left=Math.round((end-tod)/864e5);
 return{title:t,left:left}}
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!S||typeof S!=='object')S={};
 if(!S.boards){S.boards={};if(S.tiles)S.boards.year={title:S.title||'',tiles:S.tiles};delete S.tiles;delete S.title}
 HZ.forEach(function(h){var b=S.boards[h[0]];if(!b)b=S.boards[h[0]]={title:'',tiles:[]};b.tiles=(b.tiles||[]).slice(0,MAX)});
 if(!S.horizon)S.horizon='year';if(!S.layout)S.layout='Mosaic';if(S.daily===undefined)S.daily=true}
function B(){return S.boards[S.horizon]}
function title(){return B().title||period(S.horizon).title}
function dseed(k){var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return h}
function daily(){var b=B();if(!S.daily||b.tiles.length>=MAX)return null;var h=dseed(dayKey()+S.horizon),th=Object.keys(PACK),t=th[h%th.length],l=PACK[t];var lt=b.tiles.length?b.tiles[b.tiles.length-1].tone:'',tn=TONES.filter(function(q){return q!==lt});return{text:l[(h>>>4)%l.length],tone:tn[(h>>>8)%tn.length],daily:1}}
function all(){var d=daily();return d?B().tiles.concat([d]):B().tiles}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var $=function(i){return document.getElementById(i)};
function rects(n,W,H,g,lay){
 var r=[],i,c,rw,rh;
 if(n<=0)return r;
 if(n===1)return[[0,0,W,H]];
 if(lay==='Stack'){rh=(H-g*(n-1))/n;for(i=0;i<n;i++)r.push([0,i*(rh+g),W,rh]);return r}
 if(lay==='Grid'){c=n<=2?1:2;var rows=Math.ceil(n/c);rh=(H-g*(rows-1))/rows;rw=(W-g*(c-1))/c;
  for(i=0;i<n;i++){var cc=i%c,rr=Math.floor(i/c);var last=(i===n-1&&n%c===1);r.push([last?0:cc*(rw+g),rr*(rh+g),last?W:rw,rh])}return r}
 if(n===2){rh=(H-g)/2;return[[0,0,W,rh],[0,rh+g,W,rh]]}
 var lw=(W-g)*0.56,rw2=W-g-lw,k=n-1;if(n>=5)k=n-3;
 var bandN=n-1-k,bandH=bandN?(H-g)*0.28:0,mh=H-bandH-(bandN?g:0);
 r.push([0,0,lw,mh]);rh=(mh-g*(k-1))/k;
 for(i=0;i<k;i++)r.push([lw+g,i*(rh+g),rw2,rh]);
 if(bandN){var bw=(W-g*(bandN-1))/bandN;for(i=0;i<bandN;i++)r.push([i*(bw+g),mh+g,bw,bandH])}
 return r}
function wrap(x,t,w){var ws=t.split(/\s+/),out=[],cur='';ws.forEach(function(a){var q=cur?cur+' '+a:a;if(cur&&x.measureText(q).width>w){out.push(cur);cur=a}else cur=q});if(cur)out.push(cur);return out}
function ls(x,v){if(x.letterSpacing!==undefined)x.letterSpacing=v+'px'}
function tile(x,r,t,u){
 var c=COL[t.tone]||COL.dark,rx=r[0],ry=r[1],rw=r[2],rh=r[3],rad=u*14;
 var gr=x.createLinearGradient(rx,ry,rx+rw,ry+rh);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[2]);
 x.fillStyle=t.tone==='dark'||t.tone==='light'?c[0]:gr;x.strokeStyle=c[2];x.lineWidth=Math.max(1,u*2);
 x.beginPath();if(x.roundRect)x.roundRect(rx,ry,rw,rh,rad);else x.rect(rx,ry,rw,rh);x.fill();x.stroke();
 var mn=Math.min(rw,rh),pad=mn*0.12,w=rw-pad*2,h=rh-pad*2,fs=Math.min(rh*0.4,rw*0.2),lines,lh;
 x.fillStyle=c[1];x.textBaseline='alphabetic';
 for(;fs>8;fs-=2){x.font='700 '+fs+'px Inter,sans-serif';lines=wrap(x,t.text||'',w);lh=fs*1.18;
  if(lines.length*lh<=h&&lines.every(function(l){return x.measureText(l).width<=w}))break}
 var y=ry+rh-pad-(lines.length-1)*lh-fs*0.2;
 lines.forEach(function(l,i){x.fillText(l,rx+pad,y+i*lh)});
 if(t.daily){x.font='700 '+Math.max(10,15*u)+'px Inter,sans-serif';ls(x,3*u);x.fillStyle=t.tone==='dark'?'#8f8b84':'rgba(10,10,10,.6)';x.fillText('TODAY',rx+pad,ry+pad+12*u);ls(x,0)}}
function draw(cv,W,H,mode){
 cv.width=W;cv.height=H;var x=cv.getContext('2d'),u=W/1080,P=period(S.horizon);
 var left=P.left+' day'+(P.left===1?'':'s')+' left';
 x.fillStyle='#0a0a0a';x.fillRect(0,0,W,H);
 var m=W*0.06,top,bot;
 if(mode==='wall'){top=H*930/2556;bot=H*386/2556;var k=W/1179;
  x.fillStyle='#f1efeb';x.font='800 '+Math.round(50*k)+'px Inter,sans-serif';x.fillText(title().toUpperCase().slice(0,28),m,H*860/2556);
  x.fillStyle='#9dc783';x.fillRect(m,H*884/2556,64*k,8*k);
  x.fillStyle='#8f8b84';x.font='500 '+Math.round(30*k)+'px Inter,sans-serif';x.textAlign='right';x.fillText(left,W-m,H*860/2556);x.textAlign='left'}
 else{top=m+u*110;bot=m+u*50;
  x.fillStyle='#8f8b84';x.font='600 '+22*u+'px Inter,sans-serif';ls(x,5*u);x.fillText('VISION BOARD',m,m+22*u);ls(x,0);
  x.textAlign='right';x.font='500 '+24*u+'px Inter,sans-serif';x.fillText(left,W-m,m+88*u);x.textAlign='left';
  x.fillStyle='#f1efeb';x.font='800 '+58*u+'px Inter,sans-serif';x.fillText(title().slice(0,28),m,m+88*u)}
 var T=all(),g=14*u,rs=rects(T.length,W-m*2,H-top-bot,g,S.layout);
 rs.forEach(function(r,i){tile(x,[r[0]+m,r[1]+top,r[2],r[3]],T[i],u)});
 if(mode!=='wall'){x.fillStyle='#8f8b84';x.font='400 '+22*u+'px Inter,sans-serif';x.textAlign='right';x.fillText('streakwall.vercel.app',W-m,H-m*0.7);x.textAlign='left'}
 if(!T.length){x.fillStyle='#8f8b84';x.font='400 '+30*u+'px Inter,sans-serif';x.textAlign='center';x.fillText('Add a tile to start',W/2,H/2);x.textAlign='left'}}
function el(t,a,h){var e=document.createElement(t);for(var k in a)e.setAttribute(k,a[k]);if(h!=null)e.textContent=h;return e}
function render(){
 var b=B(),box=$('vb-tiles');box.textContent='';
 HZ.forEach(function(h){$('vb-h-'+h[0]).setAttribute('aria-pressed',h[0]===S.horizon)});
 b.tiles.forEach(function(t,i){var row=el('div',{class:'vbt'});
  var inp=el('input',{maxlength:'60','aria-label':'Tile '+(i+1)+' text'});inp.value=t.text;
  inp.oninput=function(){t.text=inp.value;save();prev()};
  var tn=el('button',{class:'btn ghost sm',type:'button','aria-label':'Change tile colour'},t.tone);
  tn.onclick=function(){t.tone=ORDER[(ORDER.indexOf(t.tone)+1)%ORDER.length];tn.textContent=t.tone;save();prev()};
  var rm=el('button',{class:'x',type:'button','aria-label':'Remove tile'},'\u00d7');
  rm.onclick=function(){b.tiles.splice(i,1);save();render()};
  row.append(inp,tn,rm);box.append(row)});
 var d=daily();
 $('vb-count').textContent=b.tiles.length+' of '+MAX+' tiles'+(d?' + today\'s prompt':'');
 $('vb-today').textContent=d?'Today: '+d.text:(S.daily?'Your board is full, so today\'s prompt is skipped.':'');
 $('vb-keep').style.display=d?'':'none';$('vb-daily').checked=!!S.daily;
 $('vb-title').value=b.title;$('vb-title').placeholder=period(S.horizon).title;$('vb-lay').value=S.layout;prev()}
var raf;function prev(){cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){draw($('vb-cv'),540,675,'share')})}
function add(text){var b=B();if(b.tiles.length>=MAX){$('vb-msg').textContent='Six tiles is the limit. Remove one first.';return}
 $('vb-msg').textContent='';b.tiles.push({text:text||'',tone:TONES[b.tiles.length%TONES.length]});save();render()}
var used={};
function fromTheme(){var th=$('vb-theme').value,l=PACK[th],i,tries=0;
 do{i=Math.floor(Math.random()*l.length);tries++}while(used[th+i]&&tries<30);used[th+i]=1;add(l[i])}
function out(w,h,mode,name){var cv=document.createElement('canvas');draw(cv,w,h,mode);
 cv.toBlob(function(b){var f=new File([b],name,{type:'image/png'});
  if(mode==='share'&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){})}
  else{var a=el('a',{href:URL.createObjectURL(b),download:name});document.body.append(a);a.click();a.remove()}},'image/png')}
function phoneSize(){var v=$('vb-phone').value.split('x');return[+v[0],+v[1]]}
function init(){
 if(!$('vision'))return;load();
 var th=$('vb-theme');Object.keys(PACK).forEach(function(k){th.append(el('option',{value:k},k))});
 LAY.forEach(function(k){$('vb-lay').append(el('option',{value:k},k))});
 var ph=$('vb-phone');ph.append(el('option',{value:'1179x2556'},'iPhone 16 (1179x2556)'));
 if(window.PHONES)Object.keys(PHONES).forEach(function(b){var g=el('optgroup',{label:b});PHONES[b].forEach(function(p){g.append(el('option',{value:p[1]+'x'+p[2]},b==='iPhone'?'iPhone '+p[0]:p[0]))});ph.append(g)});
 HZ.forEach(function(h){$('vb-h-'+h[0]).onclick=function(){S.horizon=h[0];save();render()}});
 $('vb-daily').onchange=function(){S.daily=this.checked;save();render()};
 $('vb-keep').onclick=function(){var d=daily();if(d){B().tiles.push({text:d.text,tone:d.tone});save();render()}};
 $('vb-theme-go').onclick=fromTheme;$('vb-blank').onclick=function(){add('')};
 $('vb-title').oninput=function(){B().title=this.value;save();prev()};
 $('vb-lay').onchange=function(){S.layout=this.value;save();prev()};
 $('vb-png').onclick=function(){out(1080,1350,'share','vision-board-'+S.horizon+'.png')};
 $('vb-wall').onclick=function(){var s=phoneSize();out(s[0],s[1],'wall','vision-wallpaper-'+S.horizon+'.png')};
 $('vb-clear').onclick=function(){B().tiles=[];save();render()};
 render();if(document.fonts)document.fonts.ready.then(prev)}
init();
})();
