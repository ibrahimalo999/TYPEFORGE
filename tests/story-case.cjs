const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),launchChromium = require('../scripts/launch-chromium.cjs');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('TypeForge.html'));});
const checks=[];async function test(name,fn){await fn();checks.push(name);console.log('PASS '+name);}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await launchChromium();try{
 const page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('[data-lang="tr"]').click();await page.locator('#langGate').waitFor({state:'hidden'});await page.locator('#enterStory').click();await page.locator('#enterClassic').click();
 await test('Lowercase is the default and basic punctuation does not enable capitals',async()=>{
  assert.equal(await page.locator('#storyCase').inputValue(),'lower');assert.equal(await page.locator('#storyCase option').count(),3);
  await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="basic"]').check();await page.locator('#storyOptionsApply').click();
  assert(await page.evaluate(()=>cfg.storyCase==='lower'&&cfg.storyPunctuation==='basic'&&state.words.join(' ')===state.words.join(' ').toLocaleLowerCase('tr-TR')&&/[.,;!?]/.test(state.words.join(' '))));
  const text=await page.evaluate(()=>storyRender({id:'tr-case',k:'h',t:"İpek, Işıl ile İstanbul'da buluştu. Çağrı Özgür'ü gördü!"}).w.join(' '));
  assert.equal(text,"ipek, ışıl ile istanbul'da buluştu. çağrı özgür'ü gördü!");
 });
 await test('Normal case preserves sentence starts and proper names independently of punctuation',async()=>{
  if(!await page.locator('#storyOptionsPanel').isVisible())await page.locator('#storyOptionsToggle').click();await page.locator('#storyCase').selectOption('normal');await page.locator('#storyOptionsApply').click();const r=await page.evaluate(()=>{const e={id:'normal',k:'h',t:"İpek, Işıl ile İstanbul'da buluştu. Çağrı Özgür'ü gördü!"},basic=storyRender(e).w.join(' ');cfg.storyPunctuation='off';const off=storyRender(e).w.join(' ');return {basic,off};});
  assert.equal(r.basic,"İpek, Işıl ile İstanbul'da buluştu. Çağrı Özgür'ü gördü!");assert.equal(r.off,'İpek Işıl ile İstanbulda buluştu Çağrı Özgürü gördü');
 });
 await test('All 720 active stories support stable mixed case with more capitals and unchanged letters, symbols, numbers and positions',async()=>{
  const n=await page.evaluate(()=>{cfg.storyPunctuation='manual';cfg.storySymbols=SYMBOLS_LIST.slice();cfg.storyNumberMode='selected';cfg.storyDigits=['3','7'];const upper=s=>[...s].filter(c=>/\p{Lu}/u.test(c)).length;let n=0;
   for(const e of AI_NORMAL.concat(AI_ADAPTIVE)){cfg.storyCase='normal';const normal=storyRender(e);cfg.storyCase='lower';const low=storyRender(e);cfg.storyCase='mixed';const mixed=storyRender(e),again=storyRender(e);
    if(mixed.w.join(' ')!==again.w.join(' ')||mixed.profile!==again.profile)throw Error('Unstable mixed case '+e.id);
    if(mixed.w.join(' ').toLocaleLowerCase('tr-TR')!==low.w.join(' ')||normal.w.join(' ').toLocaleLowerCase('tr-TR')!==low.w.join(' '))throw Error('Changed content '+e.id);
    if(upper(mixed.w.join(' '))<=upper(normal.w.join(' ')))throw Error('No extra capitals '+e.id);
    if(JSON.stringify(mixed.tok)!==JSON.stringify(normal.tok)||mixed.total!==normal.total)throw Error('Changed positions');n++;
   }return n;});assert.equal(n,720);
 });
 await test('Case selector restarts the same story; continuation and replay keep the exact mixed-case text',async()=>{
  await page.evaluate(()=>{cfg.genre='dram';cfg.storyCase='lower';cfg.storyPunctuation='basic';cfg.storyNumberMode='off';storyStartAction='new';startNewTest();syncUIFromCfg();});
  const id=await page.evaluate(()=>aiSQ.segs[0].id);if(!await page.locator('#storyOptionsPanel').isVisible())await page.locator('#storyOptionsToggle').click();await page.locator('#storyCase').selectOption('mixed');await page.locator('#storyOptionsApply').click();assert.equal(await page.evaluate(()=>aiSQ.segs[0].id),id);
  const expected=await page.evaluate(()=>{const r=storyRender(aiSQ.segs[0].e);state.typedWords=state.words.slice(0,7);state.currentIndex=7;aiStoryCommit(7);return r.w.slice(7,17);});
  await page.locator('#storyResume').click();assert.deepEqual(await page.evaluate(()=>state.words.slice(0,10)),expected);
  const replayed=await page.evaluate(()=>{state.status='running';state.startTime=Date.now()-5000;finishTest();const expected=state.words.slice();cfg.storyCase='normal';startNewTest(lastTestReplay);return cfg.storyCase==='mixed'&&state.replay&&JSON.stringify(expected)===JSON.stringify(state.words);});assert(replayed);
 });
 await test('Case preferences survive backup/reload; older backups default to lowercase and invalid modes are rejected',async()=>{
  await page.evaluate(()=>{cfg.storyCase='normal';saveCfg();const snap=buildSnapshot();cfg.storyCase='mixed';applySnapshot(snap);});assert.equal(await page.locator('#storyCase').inputValue(),'normal');
  await page.reload();await page.locator('#enterStory').click();await page.locator('#enterClassic').click();assert.equal(await page.locator('#storyCase').inputValue(),'normal');
  assert(await page.evaluate(()=>{const snap=buildSnapshot();delete snap.cfg.storyCase;applySnapshot(snap);return cfg.storyCase==='lower';}));
  assert(await page.evaluate(()=>{const snap=buildSnapshot();snap.cfg.storyCase='bogus';try{validateSnapshot(snap);return false;}catch{return true;}}));
  await page.evaluate(()=>{const c=JSON.parse(localStorage.getItem('tf_cfg'));delete c.storyCase;c.punctuation=true;c.storyPunctuation='basic';localStorage.setItem('tf_cfg',JSON.stringify(c));});await page.reload();await page.locator('#enterStory').click();await page.locator('#enterClassic').click();assert.equal(await page.locator('#storyCase').inputValue(),'lower');assert(await page.evaluate(()=>!/[A-ZÇĞİÖŞÜ]/.test(state.words.join(' '))));
 });
 await test('Story case is separate from training and applies to pending punctuation choices',async()=>{
  await page.locator('#storyOptionsToggle').click();await page.locator('[name="storyPunctuation"][value="manual"]').check();await page.locator('[data-story-symbol="@"]').click();if(!await page.locator('#storyOptionsPanel').isVisible())await page.locator('#storyOptionsToggle').click();await page.locator('#storyCase').selectOption('mixed');
  assert(await page.locator('#storyOptionsPanel').isVisible());await page.locator('#storyOptionsApply').click();assert.equal(await page.evaluate(()=>cfg.storyCase),'mixed');
  const manual=await page.evaluate(()=>exportManual().caseMode);await page.locator('#homeBtn').click();await page.locator('#enterTraining').click();assert.equal(await page.locator('#storyCase').isVisible(),false);assert.equal(await page.evaluate(()=>manualState.caseMode),manual);
  await page.locator('#homeBtn').click();await page.locator('#enterStory').click();await page.locator('#enterClassic').click();assert.equal(await page.locator('#storyCase').inputValue(),'mixed');
  await page.screenshot({path:'test-results/screenshots/story-case-4.1.0.png',fullPage:true,animations:'disabled'});
 });
 await test('No browser JavaScript errors',async()=>assert.deepEqual(errors,[]));
 fs.writeFileSync('test-results/story-case-results.json',JSON.stringify({executedAt:new Date().toISOString(),passed:checks.length,checks},null,2)+'\n');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
