// General weekly mileage guide. Not medical or coaching advice.
const DAY=86400000;
const r5=x=>Math.round(x*2)/2;
const mon=ms=>{const d=new Date(ms);return ms-((d.getUTCDay()+6)%7)*DAY};
// base: current weekly km, dist: goal distance km, today/goal: UTC-midnight ms
exports.plan=({base,dist,today,goal,peak,start})=>{
  if(!(base>0)||!(dist>0)||!goal||goal<today)return null;
  const s0=mon(start||today);
  const W=Math.floor((mon(goal)-s0)/(7*DAY))+1; if(W<2)return null;
  const pk=Math.max(base,peak||Math.min(70,dist*2.2));
  const taper=W>=8?2:W>=4?1:0;           // last weeks before race: 75%, then 50% of peak
  const buildN=W-taper;const wk=[];let lvl=base;
  for(let i=1;i<=buildN;i++){
    if(i%4===0&&i<buildN){wk.push({km:r5(lvl*0.75),kind:'easy'});}
    else{lvl=Math.min(pk,lvl*1.10);wk.push({km:r5(lvl),kind:'build'});}
  }
  // week 1 starts at base level +10% at most; the current week is wk[0]
  const tp=taper===2?[0.75,0.5]:taper===1?[0.5]:[];
  tp.forEach(f=>wk.push({km:r5(lvl*f),kind:'taper'}));
  // weeks ramp at most 10%: guard
  for(let i=1;i<wk.length;i++){if(wk[i].kind==='build'&&wk[i].km>r5(wk[i-1].km*1.10+0.5)&&wk[i-1].kind==='build')wk[i].km=r5(wk[i-1].km*1.10);}
  const idx=Math.floor((mon(today)-s0)/(7*DAY));
  return {idx,weeks:wk,peak:Math.max(...wk.map(w=>w.km)),W,reachedPeak:Math.max(...wk.map(w=>w.km))>=pk-0.5};
};
