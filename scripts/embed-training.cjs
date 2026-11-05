const fs=require('node:fs');
const file='TypeForge.html';let html=fs.readFileSync(file,'utf8');
for(const [label,source] of [['TRAINING ENGINE','src/training-engine.js'],['STORY OPTIONS','src/story-options.js']]){
 const start='// BEGIN '+label,end='// END '+label,code=start+'\n'+fs.readFileSync(source,'utf8')+'\n'+end;
 if(html.includes(start))html=html.slice(0,html.indexOf(start))+code+html.slice(html.indexOf(end)+end.length);
 else html=html.replace('// ---------- rendering ----------',code+'\n\n// ---------- rendering ----------');
}
const start='// BEGIN STORY LIBRARY',end='// END STORY LIBRARY';
const library=JSON.parse(fs.readFileSync('src/story-library.json','utf8'));
if(library.length!==480)throw Error('Complete 480-story expansion required');
const code=start+'\nconst TF_STORY_EXPANSION = '+JSON.stringify(library).replace(/</g,'\\u003c')+';\n'+end;
if(html.includes(start))html=html.slice(0,html.indexOf(start))+code+html.slice(html.indexOf(end)+end.length);
else html=html.replace('const aiPackEntry =',code+'\nconst aiPackEntry =');
fs.writeFileSync(file,html);
// The play layer is source-controlled separately; the deliverable remains one offline HTML.
{
 let page=fs.readFileSync(file,'utf8');
 const replaceBlock=(start,end,code,anchor)=>{
  const block=start+'\n'+code+'\n'+end;
  if(page.includes(start))page=page.slice(0,page.indexOf(start))+block+page.slice(page.indexOf(end)+end.length);
  else page=page.replace(anchor,block+'\n'+anchor);
 };
 replaceBlock('/* BEGIN V5 STYLE */','/* END V5 STYLE */',fs.readFileSync('src/v5.css','utf8'),'</style>');
 const home=fs.readFileSync('src/v5-home.html','utf8');
 const start=page.indexOf('<section id="welcome"'),end=page.indexOf('<main id="appWorkspace"',start);
 if(start<0||end<0)throw Error('Home anchors missing');page=page.slice(0,start)+home+'\n'+page.slice(end);
 const content=JSON.stringify(JSON.parse(fs.readFileSync('src/v5-content.json','utf8'))).replace(/</g,'\\u003c');
 replaceBlock('// BEGIN V5 PLAY','// END V5 PLAY','const V5_CONTENT = '+content+';\n'+fs.readFileSync('src/v5.js','utf8'),'</script>');
 // Include play data in the original restore transaction, so quota errors roll everything back.
 page=page.replace("'tf_bg_dim','tf_saved_at'];","'tf_bg_dim','tf_saved_at','tf_v5'];");
 const snapshotAnchor="    localStorage.setItem('tf_saved_at',String(s.savedAt||Date.now()));";
 if(!page.includes("if(s.play)localStorage.setItem('tf_v5'"))page=page.replace(snapshotAnchor,"    if(s.play)localStorage.setItem('tf_v5',JSON.stringify(s.play));\n"+snapshotAnchor);
 fs.writeFileSync(file,page);
}
{
 let page=fs.readFileSync(file,'utf8');
 const start='// BEGIN ENGLISH STORIES',end='// END ENGLISH STORIES';
 const rows=fs.readFileSync('src/english-stories.json','utf8');
 const code=start+'\nconst TF_EN_STORIES = '+JSON.stringify(JSON.parse(rows)).replace(/</g,'\\u003c')+';\n'+fs.readFileSync('src/english-engine.js','utf8')+'\n'+end;
 if(page.includes(start))page=page.slice(0,page.indexOf(start))+code+page.slice(page.indexOf(end)+end.length);
 else page=page.replace('// boot\n',code+'\n// boot\n');
 fs.writeFileSync(file,page);
}
