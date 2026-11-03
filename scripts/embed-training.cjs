const fs=require('node:fs');
const file='TypeForge.html';let html=fs.readFileSync(file,'utf8');
for(const [label,source] of [['TRAINING ENGINE','src/training-engine.js'],['STORY OPTIONS','src/story-options.js']]){
 const start='// BEGIN '+label,end='// END '+label,code=start+'\n'+fs.readFileSync(source,'utf8')+'\n'+end;
 if(html.includes(start))html=html.slice(0,html.indexOf(start))+code+html.slice(html.indexOf(end)+end.length);
 else html=html.replace('// ---------- rendering ----------',code+'\n\n// ---------- rendering ----------');
}
fs.writeFileSync(file,html);
