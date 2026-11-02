const fs=require('node:fs');
const file='TypeForge.html',start='// BEGIN TRAINING ENGINE',end='// END TRAINING ENGINE';
let html=fs.readFileSync(file,'utf8');
const code=start+'\n'+fs.readFileSync('src/training-engine.js','utf8')+'\n'+end;
if(html.includes(start))html=html.slice(0,html.indexOf(start))+code+html.slice(html.indexOf(end)+end.length);
else html=html.replace('// ---------- rendering ----------',code+'\n\n// ---------- rendering ----------');
fs.writeFileSync(file,html);
