const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const launchChromium = require('../scripts/launch-chromium.cjs');
const html = fs.readFileSync('TypeForge.html');
const server = http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
const results=[];
async function check(name, fn){await fn();results.push(name);console.log('PASS '+name);}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await launchChromium();
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  page.setDefaultTimeout(6000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('[data-lang="tr"]').click();
  await page.locator('#langGate').waitFor({state:'hidden'});
  await check('336 original source stories and 24 genres preserved',async()=>{
   const original=fs.readFileSync('originals/TypeForge-336-hikaye.html','utf8');
   const extract=s=>JSON.parse(s.match(/const TF_STORY_PACK = (\[.*\]);/)[1]);
   assert.deepEqual(extract(html.toString()),extract(original));
   assert.deepEqual(await page.evaluate(()=>[TF_STORY_PACK.length,AI_NORMAL.length,AI_CUSTOM.length,AI_GENRES.length]),[336,480,96,24]);
  });
  await check('Home blocks accidental typing and supports keyboard selection',async()=>{
   await page.keyboard.press('a');assert.equal(await page.evaluate(()=>state.startTime),0);
   await page.locator('#enterStory').focus();await page.keyboard.press('Enter');assert(await page.locator('#storyLibrary').isVisible());await page.locator('#enterClassic').focus();await page.keyboard.press('Enter');
   assert.equal(await page.locator('#sectionBadge').textContent(),'Hikâye');
   assert.equal(await page.locator('#customPanel').isVisible(),false);
   assert.equal(await page.locator('#genreGrp').isVisible(),true);
  });
  await check('All 24 genres remain available with twenty normal stories each',async()=>{
   await page.locator('#genreBtn').click();
   assert.equal(await page.locator('#genrePop button:disabled').count(),0);
   assert.equal(await page.evaluate(()=>AI_GENRES.every(g=>aiStories(g).length===20)),true);
   await page.locator('[data-g="distopya"]').click();
   assert.equal(await page.evaluate(()=>cfg.genre),'distopya');
   assert.equal(await page.evaluate(()=>aiSQ.active),true);
  });
  await check('Training uses words, hides genres and keeps time/word/zen modes',async()=>{
   await page.locator('#homeBtn').click();await page.locator('#enterTraining').click();
   assert.equal(await page.locator('#genreGrp').isVisible(),false);
   assert.equal(await page.locator('#customPanel').isVisible(),true);
   assert.equal(await page.evaluate(()=>state.customStory),false);
   assert.equal(await page.locator('#weakBtn').isDisabled(),true);
   for(const mode of ['words','zen','time']){
    await page.locator('[data-mode="'+mode+'"]').click();
    assert.equal(await page.evaluate(()=>isTraining()),true);
    assert.equal(await page.locator('#customPanel').isVisible(),true);
   }
   await page.locator('[data-mode="words"]').click();await page.locator('[data-val="10"]').click();
   assert.equal(await page.evaluate(()=>state.words.length),10);
   await page.setViewportSize({width:1366,height:768});
   await page.locator('#mkStart').click();
   assert.equal(await page.evaluate(()=>cfg.mode),'words');
   assert.equal(await page.evaluate(()=>state.words.length),10);
   await page.setViewportSize({width:1440,height:1000});
  });
  await check('Character selection and word length respected without emphasis',async()=>{
   const words=await page.evaluate(()=>{
    manualState.letters=new Set('aeiklmnrst');manualState.lenMin=3;manualState.lenMax=5;
    cfg.weights={};startNewTest();return state.words;
   });
   assert(words.every(w=>/^[aeiklmnrst]{3,5}$/.test(w)));
  });
  await check('Turkish mismatches stay errors after correction; WPM counts retained text',async()=>{
   await page.evaluate(()=>enterSection('story'));
   for(const [expected,wrong] of [['ç','c'],['ı','i'],['ö','o'],['ü','u'],['ğ','g'],['ş','s']]){
    await page.evaluate(ch=>{cfg.mode='zen';startNewTest();state.words=[ch+'a'];renderWords();},expected);
    await page.locator('#word-wrap').focus();await page.keyboard.press(wrong);
    assert.equal(await page.evaluate(()=>textMetrics().correct),0);
    await page.keyboard.press('Backspace');await page.locator('#word-wrap').dispatchEvent('keydown',{key:expected});
    assert.deepEqual(await page.evaluate(ch=>[textMetrics().correct,state.letterStats[ch].incorrect],expected),[1,1]);
    await page.keyboard.press('Backspace');assert.equal(await page.evaluate(()=>textMetrics().correct),0);
   }
  });
  await check('Results, history, replay and training progress isolation',async()=>{
   await page.evaluate(()=>{manualState.letters=new Set('a');manualState.lenMin=1;manualState.lenMax=12;enterSection('training');cfg.mode='words';cfg.wordVal=10;startNewTest();state.words=['a'];state.trainingEnds=[1];renderWords();});
   assert.equal(await page.evaluate(()=>!!state.trainingBlocked),false,await page.locator('#trainingStatus').textContent());
   const progress=await page.evaluate(()=>JSON.stringify(aiProgExport()));
   await page.locator('#word-wrap').focus();await page.keyboard.press('a');
   assert.equal(await page.locator('#results').isVisible(),true);
   assert.equal(await page.evaluate(()=>loadHistory().at(-1).section),'training');
   await page.locator('#redoTest').click();await page.locator('#word-wrap').focus();await page.keyboard.press('a');
   assert.equal(await page.evaluate(()=>loadHistory().at(-1).replay),true);
   assert.equal(await page.evaluate(()=>JSON.stringify(aiProgExport())),progress);
   await page.locator('#historyBtn').click();assert.equal(await page.locator('#historyPanel').isVisible(),true);
   await page.locator('#histCloseBtn').click();
  });
  await check('Settings save state and normal scrolling behaviour',async()=>{
   await page.locator('#settingsBtn').click();await page.locator('#liveAcc').click();
   assert.match(await page.locator('#saveBadge').getAttribute('class'),/dirty/);
   await page.locator('#saveBadge').click();assert.doesNotMatch(await page.locator('#saveBadge').getAttribute('class'),/dirty/);
   const y=await page.locator('#saveBadge').evaluate(el=>el.getBoundingClientRect().y);
   await page.locator('#settingsPanel').evaluate(el=>el.scrollTop=400);
   assert(await page.locator('#saveBadge').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<innerHeight;}),'Save remains reachable while scrolling');
   await page.keyboard.press('Escape');
  });
  await check('Backups exclude API keys and round-trip with section settings',async()=>{
   assert.equal(await page.evaluate(()=>{
    localStorage.setItem('tf_ai',JSON.stringify({key:'test-secret-not-a-real-key'}));
    const snapshot=buildSnapshot();const safe=!JSON.stringify(snapshot).includes('test-secret-not-a-real-key');
    localStorage.removeItem('tf_ai');applySnapshot(snapshot);
    return safe&&cfg.section==='training';
   }),true);
  });
  await check('Legacy custom-mode backup migrates without losing history',async()=>{
   assert.equal(await page.evaluate(()=>{
    const snapshot=buildSnapshot();delete snapshot.cfg.section;snapshot.cfg.mode='custom';
    const count=loadHistory().length;applySnapshot(snapshot);
    return cfg.mode==='time'&&cfg.section==='training'&&loadHistory().length===count;
   }),true);
  });
  await check('English training and reload retain settings',async()=>{
   await page.evaluate(()=>{applyLanguage('en');saveCfg();startNewTest();});
   assert.equal(await page.evaluate(()=>state.words.every(w=>/^[a-zA-Z]+$/.test(w))),true);
   await page.reload();assert.equal(await page.locator('#welcome').isVisible(),true);
   await page.locator('#enterTraining').click();
   assert.equal(await page.evaluate(()=>LANG),'en');
  });
  await page.locator('#homeBtn').click();
  fs.mkdirSync('test-results/screenshots',{recursive:true});
  await page.screenshot({path:'test-results/screenshots/home.png',fullPage:true,animations:'disabled'});
  await page.locator('#enterTraining').click();
  await page.screenshot({path:'test-results/screenshots/training.png',fullPage:true,animations:'disabled'});
  await check('No browser JavaScript errors',async()=>assert.deepEqual(errors,[]));
  fs.writeFileSync('test-results/smoke-results.json',JSON.stringify({executedAt:new Date().toISOString(),browser:'Chromium',passed:results.length,checks:results},null,2)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
