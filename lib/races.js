// Next Pune race, read from the local list in data/races.json (edit that file to add or change races).
const list=require('../data/races.json');
exports.next=async(todayISO)=>{
  const up=list.filter(e=>e&&e.name&&e.date&&/pune/i.test(e.loc||'')&&e.date>=todayISO).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  return up[0]||null;};
