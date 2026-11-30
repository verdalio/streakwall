// lib/quotes.json is the one list of quotes. This copies it into public/athletes-data.js for the Athletes page.
// Run: node scripts/sync-quotes.js
const fs=require('fs');const p='public/athletes-data.js';global.window={};eval(fs.readFileSync(p,'utf8'));
window.ATHLETES.quotes=require('../lib/quotes.json');
fs.writeFileSync(p,fs.readFileSync(p,'utf8').split('\n')[0]+'\nwindow.ATHLETES='+JSON.stringify(window.ATHLETES)+';\n');
