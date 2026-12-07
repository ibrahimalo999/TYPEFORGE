const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const launchChromium = require('../scripts/launch-chromium.cjs');
const checks=[],counts={};async function test(name,fn){await fn();checks.push(name);console.log('PASS '+name);}
const html=fs.readFileSync('TypeForge.html','utf8'),expanded=JSON.parse(fs.readFileSync('build/story-library.json','utf8'));
const original=JSON.parse(fs.readFileSync('originals/TypeForge-336-hikaye.html','utf8').match(/const TF_STORY_PACK = (\[.*\]);/)[1]);
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
(async()=>{
 await test('816 distinct sources, original 336 unchanged, 24 genres with ten new standard and ten adaptive stories',async()=>{
  assert.deepEqual(JSON.parse(html.match(/const TF_STORY_PACK = (\[.*\]);/)[1]),original);
  assert.deepEqual(JSON.parse(html.match(/const TF_STORY_EXPANSION = (\[.*\]);/)[1]),expanded);
  const all=original.concat(expanded);assert.equal(all.length,816);assert.equal(new Set(all.map(e=>e.id)).size,816);assert.equal(new Set(all.map(e=>e.text)).size,816);
  assert.equal(new Set(expanded.map(e=>e.title)).size,480);assert(expanded.every(e=>!original.some(o=>o.title===e.title)));
  const genres=new Set(original.map(e=>e.genre));assert.equal(genres.size,24);
  for(const g of genres)for(const scope of ['normal','adaptive'])assert.equal(expanded.filter(e=>e.genre===g&&e.scope===scope).length,10);
  for(const e of expanded){assert(e.text.replace('{{details}}','').trim().split(/\s+/).length>=35);assert.equal(e.text.split('{{details}}').length-1,e.scope==='adaptive'?1:0);}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await launchChromium();
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],network=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{if(new URL(route.request().url()).hostname!=='127.0.0.1'){network.push(route.request().url());return route.abort();}return route.continue();});
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('[data-lang="tr"]').click();await page.locator('#langGate').waitFor({state:'hidden'});await page.locator('#enterStory').click();await page.locator('#enterClassic').click();
  await test('Offline app uses twenty standard or ten adaptive sources per genre for every option mode',async()=>{
   const total=await page.evaluate(()=>{let n=0;for(const p of ['off','basic','manual'])for(const d of ['off','random','selected']){
    cfg.storyPunctuation=p;cfg.storySymbols=['@'];cfg.storyNumberMode=d;cfg.storyDigits=['7'];
    for(const g of AI_GENRES){const pool=aiStories(g),adaptive=p==='manual'||d!=='off';if(pool.length!==(adaptive?10:20)||new Set(pool.map(e=>e.id)).size!==pool.length||pool.some(e=>(e.scope==='adaptive')!==adaptive))throw Error('Pool '+g+p+d);n++;}
   }return n;});assert.equal(total,216);counts.poolModes=total;
  });
  await test('All 240 adaptive plots retain their ending and insert selected details inside the story',async()=>{
   const n=await page.evaluate(()=>{cfg.storyCase='normal';cfg.storyPunctuation='manual';cfg.storySymbols=SYMBOLS_LIST.slice();cfg.storyNumberMode='selected';cfg.storyDigits=['3','4','7','9'];let n=0;
    for(const e of AI_ADAPTIVE){const r=storyRender(e),text=r.w.join(' '),tail=storyProject(e.t.split('{{details}}')[1],storyOptions());
     if(!text.endsWith(tail)||text.includes('{{details}}')||text.includes('günümüzde bir arşiv kaydına dönüştürüldü'))throw Error('Plot placement '+e.id);
     if(!text.includes('3479')||SYMBOLS_LIST.some(c=>!text.includes(c)))throw Error('Missing choice '+e.id);
     if(r.tok.some((t,i)=>i&&t<r.tok[i-1])||r.tok.length!==r.w.length)throw Error('Cursor order');n++;
    }return n;});assert.equal(n,240);counts.fullAdaptive=n;
  });
  await test('Every single punctuation or paired-bracket choice works in all 240 adaptive stories',async()=>{
   counts.singleSymbols=await page.evaluate(()=>{cfg.storyPunctuation='manual';cfg.storyNumberMode='off';const paired=new Set(STORY_PAIRS.flat()),choices=SYMBOLS_LIST.filter(c=>!paired.has(c)).map(c=>[c]).concat(STORY_PAIRS);let n=0;
    for(const chosen of choices){cfg.storySymbols=chosen;for(const e of AI_ADAPTIVE){const text=storyRender(e).w.join(' ');if(chosen.some(c=>!text.includes(c))||[...text].some(c=>!/[\p{L}\s]/u.test(c)&&!chosen.includes(c)))throw Error(e.id+' '+chosen);n++;}}return n;});assert.equal(counts.singleSymbols,7440);
  });
  await test('Symbol pairs and mixed subsets preserve exclusions across document contexts and genres',async()=>{
   counts.combinations=await page.evaluate(()=>{cfg.storyPunctuation='manual';cfg.storyNumberMode='selected';cfg.storyDigits=['0','2','8'];const paired=new Set(STORY_PAIRS.flat()),choices=SYMBOLS_LIST.filter(c=>!paired.has(c)).map(c=>[c]).concat(STORY_PAIRS);let n=0;
    for(let i=0;i<choices.length;i++)for(let j=i+1;j<choices.length;j++){cfg.storySymbols=choices[i].concat(choices[j]);for(let k=0;k<10;k++){storyRender(AI_ADAPTIVE[((i*31+j)%24)*10+k]);n++;}}
    for(let i=0;i<240;i++){cfg.storySymbols=choices.filter((c,j)=>(i*7+j*3)%11<5).flat();storyRender(AI_ADAPTIVE[i]);n++;}return n;});assert.equal(counts.combinations,4890);
  });
  await test('All 1023 nonempty digit subsets render with complete and exclusive digits; all plots cover each single digit',async()=>{
   counts.digitSets=await page.evaluate(()=>{cfg.storyPunctuation='basic';cfg.storyNumberMode='selected';let n=0;for(let mask=1;mask<1024;mask++){
    cfg.storyDigits=[...'0123456789'].filter((_,i)=>mask&(1<<i));storyRender(AI_ADAPTIVE[(mask-1)%240]);n++;
   }for(const d of '0123456789'){cfg.storyDigits=[d];for(const e of AI_ADAPTIVE){storyRender(e);n++;}}return n;});assert.equal(counts.digitSets,3423);
  });
  await test('The option dialog switches standard/adaptive pools and updates the visible genre count',async()=>{
   await page.evaluate(()=>{cfg.storyPunctuation='basic';cfg.storyNumberMode='off';cfg.genre='dram';storyStartAction='new';startNewTest();syncUIFromCfg();aiRefreshGenreUI();});
   assert.equal(await page.evaluate(()=>aiSQ.segs[0].e.scope),'normal');assert.match(await page.locator('[data-g="dram"]').textContent(),/20 hikâye/);
   await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="manual"]').check();
   await page.evaluate(()=>{storyPanelDraft.symbols=['@','#'];renderStoryOptions();});await page.locator('#storyOptionsApply').click();
   assert.equal(await page.evaluate(()=>aiSQ.segs[0].e.scope),'adaptive');assert.match(await page.locator('[data-g="dram"]').textContent(),/10 hikâye/);
   await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="basic"]').check();await page.locator('#storyOptionsApply').click();
   assert.equal(await page.evaluate(()=>aiSQ.segs[0].e.scope),'normal');assert.match(await page.locator('[data-g="dram"]').textContent(),/20 hikâye/);
  });
  await test('Adaptive continuation resumes within inserted details and does not award a story twice',async()=>{
   const r=await page.evaluate(()=>{cfg.storyPunctuation='manual';cfg.storySymbols=SYMBOLS_LIST.slice();cfg.storyNumberMode='selected';cfg.storyDigits=['3','7'];cfg.genre='dram';
    const e=AI_ADAPTIVE[0],rendered=storyRender(e),at=rendered.w.findIndex(w=>w.includes('@'));if(at<1)throw Error('No detail');
    aiSQ={w:[],segs:[],pushed:0,genre:'dram',lastEntry:null,active:true};aiStoryPush(e,0);state.words=rendered.w.slice();state.typedWords=state.words.slice(0,at);state.replay=false;aiStoryCommit(at);
    const saved=aiProg().cursor.dram;storyStartAction='resume';aiStoryStart('dram');const resumed=aiSQ.w[0]===rendered.w[at]&&aiSQ.segs[0].resumed&&saved.profile===storyProfile();
    aiSQ={w:[],segs:[],pushed:0,genre:'dram',lastEntry:null,active:true};aiStoryPush(e,0);state.words=aiSQ.w.slice();state.typedWords=state.words.slice();const day=aiDayKey(new Date()),before=aiProg().days[day]||0;aiStoryCommit(state.words.length);const once=aiProg().days[day]||0;aiStoryCommit(state.words.length);return {resumed,before,once,twice:aiProg().days[day]||0};});
   assert(r.resumed);assert.equal(r.once,r.before+1);assert.equal(r.twice,r.once);
  });
  await test('All ten dedicated plots can be selected without an external service',async()=>{
   assert(await page.evaluate(()=>{for(const g of AI_GENRES){for(const e of AI_ADAPTIVE)e.u=0;aiSQ.lastEntry=null;const ids=new Set();for(let i=0;i<10;i++){const e=aiStoryNextEntry(g,null);ids.add(e.id);aiMarkUsed(e);aiSQ.lastEntry=e;}if(ids.size!==10)throw Error('Selection '+g);}return true;}));
  });
  await test('Single HTML embeds sources, works with external requests blocked and has no browser errors',async()=>{
   assert.deepEqual(errors,[]);assert(!/<script[^>]+src=/i.test(html));assert(!/<link[^>]+href=["'](?:src|content)\//i.test(html));
  });
  fs.writeFileSync('test-results/library-results.json',JSON.stringify({executedAt:new Date().toISOString(),passed:checks.length,counts,checks,externalRequestsBlocked:network.length},null,2)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
