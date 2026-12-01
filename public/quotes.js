(function(){
var CATS=[['all','All'],['naval','Naval'],['goggins','Goggins'],['osho','Osho'],['tweets','Tweets'],['thinkers','Thinkers'],['mavericks','Mavericks']];
var STY={mono:{n:'Mono',a:'#0b0b0c',b:'#0b0b0c',fg:'#f2f0ea',mu:'#8a8a8e'},earth:{n:'Earth',a:'#2a2118',b:'#17110c',fg:'#efe3d0',mu:'#a8947a'},mist:{n:'Mist',a:'#e9ebee',b:'#d7dbe1',fg:'#16181c',mu:'#6a7079'}};
var SZ={iphone:{n:'iPhone',w:1179,h:2556,wall:1},android:{n:'Android',w:1080,h:2400,wall:1},square:{n:'Square',w:1080,h:1080},story:{n:'Story',w:1080,h:1920}};
var $=function(s){return document.querySelector(s)};
var core=[],bulk=null,mode='v',cat='all',term='',shown=40,cur=null,sty='mono',siz='iphone',PAGE=40;
var norm=function(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
// same rule as lib/qpick.js: new quote at midnight India time
function dayNum(){return Math.floor((Date.now()+19800000)/864e5)}
function daily(c){var pool=c==='all'?core:core.filter(function(q){return q.c===c});if(!pool.length)return null;var n=pool.length,st=n%97===0?89:97;return pool[(dayNum()*st+13)%n]}
function link(q){return q.s?' <a href="'+esc(q.s)+'" target="_blank" rel="noopener">source</a>':''}
function row(q,i,b){var st=q.story?'<div class="story" hidden>'+esc(q.story)+' <a href="'+esc(q.ss)+'" target="_blank" rel="noopener">Wikipedia</a></div>':'';
 return '<li class="q" data-i="'+i+'" data-b="'+(b?1:0)+'"><div class="t">'+esc(q.t)+'</div><div class="m"><span>'+esc(q.a)+(b?'':link(q))+'</span><span class="act">'+(q.story?'<button data-a="story">THE STORY</button>':'')+'<button data-a="make">WALLPAPER</button></span></div>'+st+'</li>'}
function results(){var n=norm(term.trim()),out=[],list,b=mode==='e';
 if(!b){list=core;for(var i=0;i<list.length;i++){var q=list[i];if((cat==='all'||q.c===cat)&&(!n||norm(q.t+' '+q.a).indexOf(n)>-1))out.push([q,i,0])}}
 else if(bulk){var A=bulk.a.map(norm),Q=bulk.q;for(var j=0;j<Q.length;j++){var r=Q[j];if(!n||A[r[0]].indexOf(n)>-1||norm(r[1]).indexOf(n)>-1)out.push([{t:r[1],a:bulk.a[r[0]]},j,1])}}
 return out}
var An;function render(){
 var r=results();$('#cnt').textContent=r.length.toLocaleString()+(r.length===1?' quote':' quotes');
 $('#list').innerHTML=r.length?r.slice(0,shown).map(function(x){return row(x[0],x[1],x[2])}).join(''):'<div class="empty">'+(mode==='e'&&!bulk?'Loading…':'Nothing matches.')+'</div>';
 $('#more').hidden=r.length<=shown}
function chips(){$('#chips').hidden=mode==='e';$('#chips').innerHTML=CATS.map(function(c){return '<button class="chip" role="tab" data-k="'+c[0]+'" aria-selected="'+(c[0]===cat)+'">'+c[1]+'</button>'}).join('')}
function setMode(m){mode=m;shown=PAGE;$('#tv').setAttribute('aria-selected',m==='v');$('#te').setAttribute('aria-selected',m==='e');$('#nv').hidden=m==='e';$('#ne').hidden=m!=='e';chips();
 if(m==='e'&&!bulk){$('#cnt').textContent='Loading the big collection…';fetch('/quotes-bulk.json').then(function(r){return r.json()}).then(function(j){bulk=j;$('#ten').textContent=j.q.length.toLocaleString()+' quotes, not checked';render()}).catch(function(){$('#cnt').textContent='Could not load. Try again.'})}else render()}
/* canvas wallpaper */
function wrap(c,t,max){var w=t.split(' '),L=[],l='';w.forEach(function(x){var s=l?l+' '+x:x;if(c.measureText(s).width>max&&l){L.push(l);l=x}else l=s});if(l)L.push(l);return L}
function draw(){var S=SZ[siz],st=STY[sty],cv=$('#cv');cv.width=S.w;cv.height=S.h;var c=cv.getContext('2d'),W=S.w,H=S.h;
 var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,st.a);g.addColorStop(1,st.b);c.fillStyle=g;c.fillRect(0,0,W,H);
 var top=S.wall?H*.364:H*.14,bot=S.wall?H*.849:H*.86,pad=W*.1,max=W-pad*2,fs=W*.108,L;
 for(;;){c.font='400 '+fs+'px "Instrument Serif",Georgia,serif';L=wrap(c,cur.t,max);if(L.length*fs*1.18+fs*1.5<=bot-top||fs<W*.04)break;fs-=2}
 var lh=fs*1.18,bh=L.length*lh+fs*1.5,y=top+((bot-top)-bh)/2+fs;c.fillStyle=st.fg;c.textAlign='left';c.font='400 '+fs+'px "Instrument Serif",Georgia,serif';
 L.forEach(function(l){c.fillText(l,pad,y);y+=lh});c.fillStyle=st.mu;c.font='500 '+(W*.03)+'px Inter,sans-serif';
 c.fillText(cur.a.toUpperCase().split('').join('\u200A'),pad,y+fs*.5)}
function open(q){cur=q;$('#sh').hidden=false;document.body.style.overflow='hidden';draw()}
function close(){$('#sh').hidden=true;document.body.style.overflow=''}
function seg(id,o,get,set){$(id).innerHTML=Object.keys(o).map(function(k){return '<button data-k="'+k+'" aria-pressed="'+(k===get())+'">'+o[k].n+'</button>'}).join('');
 $(id).onclick=function(e){var b=e.target.closest('button');if(!b)return;set(b.dataset.k);$(id).querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw()}}
function blob(){return new Promise(function(r){$('#cv').toBlob(r,'image/png')})}
/* daily link */
function dailyUI(){var P=window.PHONES||{},sel=$('#dp'),h='';
 Object.keys(P).forEach(function(g){h+='<optgroup label="'+esc(g)+'">'+P[g].map(function(p){return '<option value="'+p[1]+'x'+p[2]+'"'+(g==='iPhone'&&p[0]==='15'?' selected':'')+'>'+esc(g==='iPhone'?'iPhone '+p[0]:p[0])+'</option>'}).join('')+'</optgroup>'});
 sel.innerHTML=h||'<option value="1179x2556">iPhone 15</option>';
 $('#dc').innerHTML=CATS.map(function(c){return '<option value="'+c[0]+'">'+(c[0]==='all'?'All verified quotes':c[1])+'</option>'}).join('');
 function up(){var u=location.origin+'/api/quote?phone='+$('#dp').value+'&style='+$('#ds').value+'&cat='+$('#dc').value;$('#du').textContent=u;$('#di').src=u}
 ['#dp','#ds','#dc'].forEach(function(s){$(s).onchange=up});up();
 $('#dcp').onclick=function(){var b=this;navigator.clipboard.writeText($('#du').textContent).then(function(){b.textContent='COPIED';setTimeout(function(){b.textContent='COPY'},1400)}).catch(function(){})}}
function init(){fetch('/quotes-core.json').then(function(r){return r.json()}).then(function(j){core=j;
 $('#tvn').textContent=core.length+' quotes, sourced';$('#ten').textContent='a big open collection';
 var d=daily('all');$('#qt').textContent=d.t;$('#qb').textContent=d.a;$('#qm').onclick=function(){open(d)};
 chips();render();dailyUI();
 var h=new URLSearchParams(location.hash.slice(1));if(STY[h.get('s')])sty=h.get('s');if(SZ[h.get('z')])siz=h.get('z');
 seg('#sg',STY,function(){return sty},function(v){sty=v});seg('#sz',SZ,function(){return siz},function(v){siz=v});
 if(h.has('q')&&core[+h.get('q')])open(core[+h.get('q')]);
 $('#chips').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;cat=b.dataset.k;shown=PAGE;chips();render()};
 $('#q').oninput=function(e){term=e.target.value;shown=PAGE;render()};
 $('#tv').onclick=function(){setMode('v')};$('#te').onclick=function(){setMode('e')};
 $('#more').onclick=function(){shown+=PAGE*2;render()};
 $('#list').onclick=function(e){var b=e.target.closest('button'),li=e.target.closest('li.q');if(!li)return;var i=+li.dataset.i,bq=li.dataset.b==='1',q=bq?{t:bulk.q[i][1],a:bulk.a[bulk.q[i][0]]}:core[i];
  if(b&&b.dataset.a==='story'){var s=li.querySelector('.story');s.hidden=!s.hidden;return}
  if(b&&b.dataset.a==='make'||e.target.closest('.t'))open(q)};
 document.querySelectorAll('[data-x]').forEach(function(x){x.onclick=close});addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 $('#dl').onclick=function(){blob().then(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='quote-'+siz+'.png';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)})};
 $('#sr').onclick=function(){blob().then(function(b){var f=new File([b],'quote.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(function(){});else if(navigator.share)navigator.share({text:'"'+cur.t+'" - '+cur.a}).catch(function(){});else $('#dl').click()})};
 $('#cp').onclick=function(e){var b=e.target;navigator.clipboard.writeText('"'+cur.t+'" - '+cur.a).then(function(){b.textContent='COPIED';setTimeout(function(){b.textContent='COPY TEXT'},1400)}).catch(function(){})};
 })}
init()})();
