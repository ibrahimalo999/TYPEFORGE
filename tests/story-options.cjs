const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const launchChromium = require('../scripts/launch-chromium.cjs');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('TypeForge.html'));});
const checks=[];async function test(name,fn){await fn();checks.push(name);console.log('PASS '+name);}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await launchChromium();
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1050}});page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('[data-lang="tr"]').click();await page.locator('#langGate').waitFor({state:'hidden'});await page.locator('#enterStory').click();await page.locator('#enterClassic').click();
  await test('Punctuation button opens off/basic/manual choices; cancel leaves preferences and exercise unchanged',async()=>{
   const before=await page.evaluate(()=>JSON.stringify([storyOptions(),state.words]));await page.locator('#storyOptionsToggle').click();
   assert.equal(await page.locator('[name="storyPunctuation"]').count(),3);assert(await page.locator('#storyOptionsPanel').isVisible());
   await page.locator('[name="storyPunctuation"][value="manual"]').check();assert(await page.locator('#storySpecialChips').isVisible());
   await page.locator('[data-story-symbol="@"]').click();await page.locator('#storyOptionsCancel').click();assert.equal(await page.evaluate(()=>JSON.stringify([storyOptions(),state.words])),before);
  });
  await test('Basic punctuation preserves story punctuation and adds no forced symbol checklist',async()=>{
   await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="basic"]').check();await page.locator('#storyOptionsApply').click();
   assert.equal(await page.evaluate(()=>cfg.storyPunctuation),'basic');assert.match(await page.locator('#storyCap').textContent(),/Temel noktalama/);
   const r=await page.evaluate(()=>storyRender({id:'simple',g:'dram',k:'h',t:'Ali geldi. Ayşe bekledi.'}));assert.equal(r.w.join(' '),'ali geldi. ayşe bekledi.');assert(!r.adapted);
   await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="off"]').check();
   assert.equal(await page.locator('[name="storyPunctuation"][value="off"]:checked').count(),1);await page.locator('#storyOptionsApply').click();
   assert.equal(await page.evaluate(()=>cfg.storyPunctuation),'off');assert(!/[.,;:!?]/.test(await page.evaluate(()=>state.words.join(' '))));
   await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="basic"]').focus();await page.keyboard.press('Space');await page.locator('#storyOptionsApply').click();
   assert.equal(await page.evaluate(()=>cfg.storyPunctuation),'basic');
  });
  await test('Manual mode selects punctuation and paired brackets plus special symbols, with no unselected marks',async()=>{
   await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="manual"]').check();
   for(const c of ['@','/','(','.'])await page.locator('[data-story-symbol="'+(c==='('?'()':c)+'"]').click();
   await page.locator('#storyOptionsApply').click();const r=await page.evaluate(()=>{const s=aiSQ.segs[0];return {full:storyRender(s.e).w.join(' '),symbols:cfg.storySymbols,blocked:state.trainingBlocked};});
   assert(!r.blocked);assert.deepEqual(new Set(r.symbols),new Set(['@','/','(',')','.']));
   for(const c of r.symbols)assert(r.full.includes(c));for(const c of r.full)if(!/[\p{L}\p{N}\s]/u.test(c))assert(r.symbols.includes(c),'Unexpected '+c);
   assert.match(r.full,/bilgi@example\.org/);assert.match(r.full,/dosyalar\/ekler/);assert.match(r.full,/\(asıl kopya\)/);assert.equal(await page.evaluate(()=>aiSQ.segs[0].e.scope),'adaptive');
   await page.locator('#storyOptionsToggle').click();await page.screenshot({path:'test-results/screenshots/story-punctuation-dev04.png',fullPage:true,animations:'disabled'});await page.locator('#storyOptionsCancel').click();
  });
  await test('Story digits offer off/general/selected; selected 3,4,7,9 are complete and exclusive in typing buffer',async()=>{
   await page.locator('#storyOptionsToggle').click();assert.equal(await page.locator('[name="storyNumbers"]').count(),3);await page.locator('[name="storyNumbers"][value="selected"]').check();
   for(const d of ['3','4','7','9'])await page.locator('[data-story-digit="'+d+'"]').click();await page.locator('#storyOptionsApply').click();
   const r=await page.evaluate(()=>{const full=storyRender(aiSQ.segs[0].e).w;while(state.words.length<full.length){state.currentIndex=state.words.length-14;extendBufferIfNeeded();}return {full:full.join(' '),text:state.words.join(' '),blocked:state.trainingBlocked};});
   assert(!r.blocked);assert.deepEqual([...new Set(r.full.match(/\d/g))].sort(),['3','4','7','9']);assert((r.text.match(/\d/g)||[]).every(d=>'3479'.includes(d)));assert.match(r.full,/3479 kayıt numarası/);
   await page.locator('#storyOptionsToggle').click();await page.screenshot({path:'test-results/screenshots/story-digits-dev04.png',fullPage:true,animations:'disabled'});await page.locator('#storyOptionsCancel').click();
  });
  await test('General numbers convert safe quantities, not yüzü, altı çizili or part of a compound number',async()=>{
   const r=await page.evaluate(()=>{cfg.storyCase='normal';cfg.storyPunctuation='basic';cfg.storyNumberMode='random';return storyRender({id:'quantities',k:'h',t:'Yüzü güldü. Altı çizili sözcüğü okudu. Beş adım attı. Yirmi beş adım daha yürüdü. İki yüz metre ilerledi. Yüz metre sonra durdu.'}).w.join(' ');});
   assert.match(r,/Yüzü güldü/);assert.match(r,/Altı çizili/);assert.match(r,/5 adım/);assert.match(r,/Yirmi beş adım/);assert.match(r,/İki yüz metre/);assert.match(r,/100 metre/);
  });
  await test('Restricted digits preserve ages and dates as words; digits off never leaks source digits',async()=>{
   const r=await page.evaluate(()=>{cfg.storyCase='normal';cfg.storyPunctuation='manual';cfg.storySymbols=['@'];cfg.storyNumberMode='selected';cfg.storyDigits=['3','4','7','9'];const e={id:'dates',g:'tarih',k:'h',t:'29 yaşındaki araştırmacı 24.11.2026 tarihinde 12,5 metre uzunluğundaki belgeyi inceledi.'};const selected=storyRender(e).w.join(' ');cfg.storyCase='lower';cfg.storyPunctuation='off';cfg.storyNumberMode='off';const off=storyRender(e).w.join(' ');return {selected,off};});
   assert.match(r.selected,/yirmi dokuz yaşındaki/);assert.match(r.selected,/yirmi dört Kasım iki bin yirmi altı/);assert.match(r.selected,/on iki virgül beş metre/);assert((r.selected.match(/\d/g)||[]).every(d=>'3479'.includes(d)));
   assert(!/\d/.test(r.off));assert.match(r.off,/yirmi dört kasım iki bin yirmi altı/);
  });
  await test('All 240 dedicated stories across 24 genres adapt to every symbol and selected digits without changing source content',async()=>{
   const result=await page.evaluate(()=>{const before=JSON.stringify(TF_STORY_PACK);cfg.storyPunctuation='manual';cfg.storySymbols=SYMBOLS_LIST.slice();cfg.storyNumberMode='selected';cfg.storyDigits=['3','4','7','9'];let checked=0;
    for(const genre of AI_GENRES){const pool=aiStories(genre);if(pool.length<10)throw Error('Insufficient '+genre);for(const e of pool){const r=storyRender(e),text=r.w.join(' ');if(SYMBOLS_LIST.some(c=>!text.includes(c)))throw Error('Missing symbol in '+e.id);if((text.match(/\d/g)||[]).some(c=>!'3479'.includes(c)))throw Error('Forbidden digit');if(r.tok.length!==r.w.length||r.tok.some((n,i)=>i&&n<r.tok[i-1]))throw Error('Invalid source positions');checked++;}}
    return {checked,preserved:before===JSON.stringify(TF_STORY_PACK)};});assert.equal(result.checked,240);assert(result.preserved);
  });
  await test('Each punctuation/symbol choice also works alone; no unselected punctuation is introduced',async()=>{
   const count=await page.evaluate(()=>{cfg.storyNumberMode='off';let checked=0;const pairs=new Set(STORY_PAIRS.flat()),choices=SYMBOLS_LIST.filter(c=>!pairs.has(c)).map(c=>[c]).concat(STORY_PAIRS);
    for(const chosen of choices){cfg.storySymbols=chosen;for(const e of AI_NORMAL.filter((e,i)=>i%10===0)){const text=storyRender(e).w.join(' ');if([...text].some(c=>!/[\p{L}\s]/u.test(c)&&!chosen.includes(c)))throw Error('Forbidden in '+chosen);checked++;}}return checked;});assert(count>600);
  });
  await test('Spacing handles ordinary punctuation, paired brackets, apostrophes, email and decimal expressions',async()=>{
   const text=await page.evaluate(()=>{cfg.storyCase='normal';cfg.storyPunctuation='basic';cfg.storyNumberMode='random';return storyRender({id:'spacing',k:'h',t:'Ali , geldi.Ayşe ( ilk nüsha ) dedi. İstanbul\'da 12,5 metre ölçüldü.'}).w.join(' ');});
   assert.match(text,/Ali, geldi\. Ayşe \(ilk nüsha\)/);assert.match(text,/İstanbul'da 12,5 metre/);assert(!/\s[.,;]/.test(text));
  });
  await test('Continue resumes a saved story; New text chooses another; changing basic punctuation starts the same story again',async()=>{
   await page.evaluate(()=>{cfg.storyPunctuation='off';cfg.storyNumberMode='off';cfg.genre='dram';storyStartAction='new';startNewTest();state.typedWords=state.words.slice(0,7);state.currentIndex=7;aiStoryCommit(7);});
   const before=await page.evaluate(()=>({id:aiSQ.segs[0].id,cursor:aiProg().cursor.dram.pos}));await page.locator('#storyResume').click();
   assert.deepEqual(await page.evaluate(()=>({id:aiSQ.segs[0].id,pos:aiSQ.segs[0].tok[0],resumed:aiSQ.segs[0].resumed})),{id:before.id,pos:before.cursor,resumed:true});
   await page.locator('#storyNew').click();assert.notEqual(await page.evaluate(()=>aiSQ.segs[0].id),before.id);
   const current=await page.evaluate(()=>aiSQ.segs[0].id);await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="basic"]').check();await page.locator('#storyOptionsApply').click();
   assert.deepEqual(await page.evaluate(()=>[aiSQ.segs[0].id,aiSQ.segs[0].tok[0]]),[current,0]);
  });
  await test('Completing or replaying the same story does not award daily progress twice',async()=>{
   const r=await page.evaluate(()=>{const e=AI_NORMAL[0];cfg.genre=e.g;aiSQ={w:[],segs:[],pushed:0,genre:e.g,lastEntry:null,active:true};aiStoryPush(e,0);state.words=aiSQ.w.slice();state.typedWords=state.words.slice();state.replay=false;const day=aiDayKey(new Date()),before=aiProg().days[day]||0;aiStoryCommit(state.words.length);const once=aiProg().days[day]||0;aiStoryCommit(state.words.length);const twice=aiProg().days[day]||0;state.replay=true;aiStoryCommit(state.words.length);return {before,once,twice,after:aiProg().days[day]||0};});assert.equal(r.once,r.before+1);assert.equal(r.twice,r.once);assert.equal(r.after,r.once);
  });
  await test('Story options and completion records survive backup and reload; legacy booleans migrate',async()=>{
   assert(await page.evaluate(()=>{cfg.storyPunctuation='manual';cfg.storySymbols=['@'];cfg.storyNumberMode='selected';cfg.storyDigits=['3','7'];saveCfg();const s=buildSnapshot(),done=JSON.stringify(s.story.done);applySnapshot(s);return cfg.storyPunctuation==='manual'&&cfg.storyDigits.join('')==='37'&&JSON.stringify(aiProg().done)===done;}));
   await page.reload();await page.locator('#enterStory').click();await page.locator('#enterClassic').click();assert.deepEqual(await page.evaluate(()=>[cfg.storyPunctuation,cfg.storyDigits]),['manual',['3','7']]);
   assert(await page.evaluate(()=>{const s=buildSnapshot();for(const k of ['storyPunctuation','storySymbols','storyNumberMode','storyDigits'])delete s.cfg[k];s.cfg.punctuation=true;s.cfg.numbers=true;applySnapshot(s);return cfg.storyPunctuation==='basic'&&cfg.storyNumberMode==='random';}));
   assert(await page.evaluate(()=>{const s=buildSnapshot();s.cfg.storySymbols=['('];try{validateSnapshot(s);return false;}catch{return true;}}));
  });
  await test('Training settings remain independent and English stories expose the same character options',async()=>{
   await page.evaluate(()=>{const original=exportManual();enterSection('training');if(JSON.stringify(exportManual())!==JSON.stringify({...original,contentMode:'words'}))throw Error('Training preferences changed');});
   assert.equal(await page.locator('#storyActions').isVisible(),false);await page.evaluate(()=>{applyLanguage('en');enterSection('story');});assert.equal(await page.locator('#storyActions').isVisible(),true);await page.locator('#storyOptionsToggle').click();assert.equal(await page.locator('#storyOptionsPanel').isVisible(),true);assert.equal(await page.evaluate(()=>aiSQ.segs[0].e.language),'en');
  });
  await test('No browser JavaScript errors',async()=>assert.deepEqual(errors,[]));
  fs.writeFileSync('test-results/story-options-results.json',JSON.stringify({executedAt:new Date().toISOString(),passed:checks.length,checks},null,2)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
