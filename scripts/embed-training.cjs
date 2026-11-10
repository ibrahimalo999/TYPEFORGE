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
  else page=page.replace(anchor,()=>block+'\n'+anchor);
 };
 replaceBlock('/* BEGIN V5 STYLE */','/* END V5 STYLE */',fs.readFileSync('src/v5.css','utf8'),'</style>');
 const home=fs.readFileSync('src/v5-home.html','utf8');
 const start=page.indexOf('<section id="welcome"'),end=page.indexOf('<main id="appWorkspace"',start);
 if(start<0||end<0)throw Error('Home anchors missing');page=page.slice(0,start)+home+'\n'+page.slice(end);
 const content=JSON.stringify(JSON.parse(fs.readFileSync('src/v5-content.json','utf8'))).replace(/</g,'\\u003c');
 replaceBlock('// BEGIN V5 PLAY','// END V5 PLAY','const V5_CONTENT_TR = '+content+';\nconst V5_CONTENT_EN = '+JSON.stringify(JSON.parse(fs.readFileSync('src/v5-content-en.json','utf8'))).replace(/</g,'\\u003c')+';\nconst V5_CONTENT = new Proxy(V5_CONTENT_TR,{get(target,key){return (LANG===\'en\'?V5_CONTENT_EN:target)[key];}});\n'+fs.readFileSync('src/v5.js','utf8'),'</script>');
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
 if(page.includes(start)){const after=page.indexOf(end)+end.length;page=page.slice(0,page.indexOf(start))+page.slice(after+(page[after]==='\n'?1:0));}
 page=page.replace('function aiStories(genre){',()=>code+'\nfunction aiStories(genre){');
 fs.writeFileSync(file,page);
}
{
 let page=fs.readFileSync(file,'utf8');
 const start='// BEGIN UI LANGUAGES',end='// END UI LANGUAGES';
 const dictionary=Object.fromEntries(fs.readFileSync('src/i18n-en.txt','utf8').trim().split('\n').map(line=>{const at=line.indexOf('|||');if(at<0)throw Error('Invalid translation row');return [line.slice(0,at),line.slice(at+3)];}));
 fs.writeFileSync('src/i18n-en.json',JSON.stringify(dictionary,null,2)+'\n');
 const code=start+'\nconst I18N_EN = '+JSON.stringify(dictionary).replace(/</g,'\\u003c')+';\n'+fs.readFileSync('src/i18n.js','utf8')+'\n'+end;
 if(page.includes(start))page=page.slice(0,page.indexOf(start))+code+page.slice(page.indexOf(end)+end.length);
 else page=page.replace('</script>',()=>code+'\n</script>');
 fs.writeFileSync(file,page);
}
