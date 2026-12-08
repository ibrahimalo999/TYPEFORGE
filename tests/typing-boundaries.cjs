const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),launchChromium = require('../scripts/launch-chromium.cjs');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('TypeForge.html'));});
const checks=[];async function test(name,fn){await fn();checks.push(name);console.log('PASS '+name);}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await launchChromium();try{
 const page=await browser.newPage({viewport:{width:1366,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('[data-lang="tr"]').click();await page.locator('#langGate').waitFor({state:'hidden'});await page.locator('#enterTraining').click();
 async function fixture(words,section='story',lang='tr',hard=false){await page.evaluate(o=>{clearInterval(state.timerInterval);applyLanguage(o.lang,true);cfg.section=o.section;cfg.mode='words';cfg.wordVal=o.words.length;cfg.hardMode=o.hard;resetState();state.words=o.words;aiSQ.active=false;stage.style.display='flex';document.getElementById('results').classList.remove('show');wordWrap.scrollTop=0;syncSectionUI();renderWords();highlightNextKey();}, {words,section,lang,hard});}
 await test('Wrong separator letters have room on Turkish and English training rows without overlap or reflow',async()=>{
  for(const lang of ['tr','en']){
   const r=await page.evaluate(lang=>{applyLanguage(lang,true);cfg.weights={};cfg.mode='time';cfg.timeVal=0;cfg.hardMode=false;manualState.letters=new Set();manualState.symbols=[];manualState.numberMode='off';manualState.numbers=false;manualState.digits=[];manualState.lenMin=3;manualState.lenMax=7;enterSection('training');
    if(state.trainingBlocked)throw Error(document.getElementById('trainingStatus').textContent);
    const tops=()=>[...wordWrap.querySelectorAll('.word')].map(e=>e.offsetTop),before=tops(),n=state.trainingEnds[0],collisions=[];
    for(let i=0;i<n;i++){for(const ch of state.words[i])handleChar(ch);handleChar('W');const wd=wordWrap.querySelectorAll('.word')[i],extra=wd.querySelector('.extra'),next=wordWrap.querySelectorAll('.word')[i+1];if(!extra)throw Error('Missing visible error');const box=extra.getBoundingClientRect();if(parseFloat(getComputedStyle(extra).fontSize)<18)throw Error('Error label too small');for(const target of wordWrap.querySelectorAll('.letter:not(.extra)')){const r=target.getBoundingClientRect();if(box.left<r.right&&box.right>r.left&&box.top<r.bottom&&box.bottom>r.top)collisions.push({word:i,target:target.textContent});}}
    return {before,after:tops(),collisions,errors:state.letterStats.W.incorrect,expected:n,valid:validateTrainingLayout(),blocked:!!state.trainingBlocked};
   },lang);
   assert.deepEqual(r.after,r.before);assert.deepEqual(r.collisions,[]);assert.equal(r.errors,r.expected);assert(r.valid&&!r.blocked);
   await page.screenshot({path:'test-results/screenshots/training-spacing-'+lang+'-4.1.1.png',fullPage:true,animations:'disabled'});
  }
 });
 await test('Story progress is hidden and cleared in training, including refresh and language switches',async()=>{
  await page.evaluate(()=>{applyLanguage('tr',true);enterSection('training');aiRefreshStreak();});assert.equal(await page.locator('#streakBadge').isVisible(),false);assert.equal(await page.locator('#streakBadge').textContent(),'');
  await page.evaluate(()=>enterSection('story'));assert(await page.locator('#streakBadge').isVisible());assert.match(await page.locator('#streakBadge').textContent(),/hikâye/);
  await page.evaluate(()=>{enterSection('training');aiRefreshStreak();applyLanguage('en');aiRefreshStreak();});assert.equal(await page.locator('#streakBadge').isVisible(),false);
 });
 await test('Comma and period require ordinary typed spaces in both sections and languages',async()=>{
  for(const lang of ['tr','en'])for(const section of ['story','training']){
   await fixture(['alpha,','beta.','gamma!'],section,lang);
   assert.equal(await page.evaluate(()=>exerciseText(state.words)),'alpha, beta. gamma!');
   await page.evaluate(()=>{for(const c of 'alpha,')handleChar(c)});
   assert.equal(await page.evaluate(()=>state.currentIndex),0);
   await page.evaluate(()=>handleSpace());
   assert.equal(await page.evaluate(()=>state.currentIndex),1);
   await page.evaluate(()=>{for(const c of 'beta.')handleChar(c);handleSpace();for(const c of 'gamma!')handleChar(c)});
   assert.equal(await page.evaluate(()=>state.status),'finished');
  }
 });
 await test('Space after punctuation is correct; numbers and addresses remain intact',async()=>{
  const r=await page.evaluate(()=>{cfg.storyCase='normal';cfg.storyPunctuation='manual';cfg.storySymbols=[',','.','!',';','@'];cfg.storyNumberMode='random';return storyRender({id:'spacing-source',k:'h',t:'Ayşe, İpek. Ali! Veli; 12,5 metre. a@b.org adresi.'});});
  assert.equal(r.text,'Ayşe, İpek. Ali! Veli; 12,5 metre. a@b.org adresi.');
  await fixture(r.w);await page.evaluate(()=>{for(const ch of exerciseText(state.words))ch===' '?handleSpace():handleChar(ch)});
  assert.equal(await page.evaluate(()=>state.status),'finished');
  assert.equal(await page.evaluate(()=>textMetrics().incorrect+textMetrics().extra),0);
 });
 await test('Generated punctuation rows retain coverage and measured layout',async()=>{
  const r=await page.evaluate(()=>{applyLanguage('tr',true);cfg.hardMode=false;cfg.mode='time';cfg.timeVal=0;cfg.weights={'.':3,',':2,'!':2};manualState.letters=new Set();manualState.symbols=['.',',','!'];manualState.numberMode='off';manualState.numbers=false;enterSection('training');return {valid:validateTrainingLayout(),blocked:!!state.trainingBlocked,joined:[...wordWrap.querySelectorAll('.join-next')].length};});
  assert(!r.blocked&&r.valid);assert.equal(r.joined,0);
 });
 await test('No browser JavaScript errors',async()=>assert.deepEqual(errors,[]));
 fs.writeFileSync('test-results/typing-boundaries-results.json',JSON.stringify({executedAt:new Date().toISOString(),passed:checks.length,checks},null,2)+'\n');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
