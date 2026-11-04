const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),{chromium}=require('playwright');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('TypeForge.html'));});
const checks=[];async function test(name,fn){await fn();checks.push(name);console.log('PASS '+name);}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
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
   await page.screenshot({path:'docs/screenshots/training-spacing-'+lang+'-4.1.1.png',fullPage:true,animations:'disabled'});
  }
 });
 await test('Story progress is hidden and cleared in training, including refresh and language switches',async()=>{
  await page.evaluate(()=>{applyLanguage('tr',true);enterSection('training');aiRefreshStreak();});assert.equal(await page.locator('#streakBadge').isVisible(),false);assert.equal(await page.locator('#streakBadge').textContent(),'');
  await page.evaluate(()=>enterSection('story'));assert(await page.locator('#streakBadge').isVisible());assert.match(await page.locator('#streakBadge').textContent(),/hikâye/);
  await page.evaluate(()=>{enterSection('training');aiRefreshStreak();applyLanguage('en');aiRefreshStreak();});assert.equal(await page.locator('#streakBadge').isVisible(),false);
 });
 await test('Only comma and period omit the displayed and typed separator in both sections and languages',async()=>{
  const words=['alpha,','beta.','gamma!','delta;','echo:','zeta?','eta/','end'];
  for(const lang of ['tr','en'])for(const section of ['story','training']){
   await fixture(words,section,lang);
   const gaps=await page.evaluate(()=>[...wordWrap.querySelectorAll('.word')].slice(0,-1).map((e,i)=>wordWrap.querySelectorAll('.word')[i+1].getBoundingClientRect().left-e.getBoundingClientRect().right));
   assert(Math.abs(gaps[0])<.1&&Math.abs(gaps[1])<.1);assert(gaps.slice(2).every(g=>g>0),JSON.stringify({section,lang,gaps}));
   for(let i=0;i<words.length;i++){
    await page.evaluate(w=>{for(const c of w)handleChar(c);},words[i]);
    if(i<2){assert.equal(await page.locator('#word-wrap .word').nth(i).evaluate(e=>getComputedStyle(e).animationName),'none');assert.equal(await page.evaluate(()=>state.currentIndex),i+1);assert.notEqual(await page.locator('.key.next').getAttribute('data-key'),'space');}
    else if(i<words.length-1){assert.equal(await page.evaluate(()=>state.currentIndex),i);assert.equal(await page.locator('.key.next').getAttribute('data-key'),'space');await page.evaluate(()=>handleSpace());}
   }
   const r=await page.evaluate(()=>({text:exerciseText(state.words),separators:state.separators,metrics:textMetrics(),net:state.netCorrect,ks:state.correctKS,status:state.status}));
   assert.equal(r.text,'alpha,beta.gamma! delta; echo: zeta? eta/ end');assert.deepEqual(r.separators,[false,false,true,true,true,true,true,false]);assert.equal(r.metrics.correct,r.text.length);assert.equal(r.net,r.text.length);assert.equal(r.ks,r.text.length);assert.equal(r.status,'finished');
  }
 });
 await test('Backspace crosses automatic comma/period boundaries without inflating retained-character WPM',async()=>{
  await fixture(['ali,','veli.','son']);
  const r=await page.evaluate(()=>{for(const c of 'ali,')handleChar(c);const next=state.currentIndex;handleBackspace();const undone={i:state.currentIndex,input:state.currentInput,net:state.netCorrect};handleChar(',');for(const c of 'veli.')handleChar(c);handleBackspace();handleChar('.');return {next,undone,i:state.currentIndex,input:state.currentInput,net:state.netCorrect,metric:textMetrics().correct,typed:state.typedWords};});
  assert.equal(r.next,1);assert.deepEqual(r.undone,{i:0,input:'ali',net:3});assert.equal(r.i,2);assert.equal(r.input,'');assert.equal(r.net,9);assert.equal(r.metric,9);assert.deepEqual(r.typed,['ali,','veli.']);
 });
 await test('Unnecessary space after a comma is an error; hard mode still rejects a wrong punctuation key',async()=>{
  await fixture(['ali,','veli.','son'],'training');const r=await page.evaluate(()=>{for(const c of 'ali,')handleChar(c);handleSpace();const wrong={input:state.currentInput,errors:state.characterStats.v.errors,correct:state.correctKS};handleBackspace();handleChar('v');return {wrong,errors:state.characterStats.v.errors,input:state.currentInput,metric:textMetrics().correct};});
  assert.deepEqual(r.wrong,{input:' ',errors:1,correct:4});assert.equal(r.errors,1);assert.equal(r.input,'v');assert.equal(r.metric,5);
  await fixture(['ali,','veli.','son'],'training','tr',true);assert.deepEqual(await page.evaluate(()=>{for(const c of 'ali.')handleChar(c);const before=[state.currentIndex,state.currentInput,state.characterStats[','].errors];handleChar(',');return {before,after:state.currentIndex};}),{before:[0,'ali',1],after:1});
 });
 await test('Rendered story text joins sentence punctuation while preserving decimal values and addresses',async()=>{
  const r=await page.evaluate(()=>{cfg.storyCase='normal';cfg.storyPunctuation='manual';cfg.storySymbols=[',','.','!',';','@'];cfg.storyNumberMode='random';const r=storyRender({id:'spacing-source',k:'h',t:'Ayşe, İpek. Ali! Veli; 12,5 metre. a@b.org adresi.'});return {text:r.text,words:r.w};});
  assert.equal(r.text,'Ayşe,İpek.Ali! Veli; 12,5 metre.a@b.org adresi.');assert(r.words.includes('12,5')&&r.words.includes('a@b.org'));
  await fixture(r.words);await page.evaluate(()=>{for(const ch of 'Ayşe,İpek.Ali! Veli; 12,5 metre.a@b.org adresi.')ch===' '?handleSpace():handleChar(ch);});
  assert.equal(await page.evaluate(()=>state.status),'finished');assert.equal(await page.evaluate(()=>textMetrics().incorrect+textMetrics().extra),0);
 });
 await test('Actual generated punctuation rows retain coverage and per-row emphasis with the new spacing',async()=>{
  const r=await page.evaluate(()=>{applyLanguage('tr',true);cfg.hardMode=false;cfg.mode='time';cfg.timeVal=0;cfg.weights={'.':3,',':2,'!':2};manualState.letters=new Set();manualState.symbols=['.',',','!'];manualState.numberMode='off';manualState.numbers=false;enterSection('training');const before=state.words.slice(),valid=validateTrainingLayout();state.currentIndex=state.words.length-14;extendBufferIfNeeded();return {valid,afterValid:validateTrainingLayout(),blocked:!!state.trainingBlocked,message:document.getElementById('trainingStatus').textContent,prefix:state.words.slice(0,before.length),before,joined:[...wordWrap.querySelectorAll('.join-next')].length};});
  assert(!r.blocked,r.message);assert(r.valid&&r.afterValid);assert.deepEqual(r.prefix,r.before);assert(r.joined>0);
 });
 await test('No browser JavaScript errors',async()=>assert.deepEqual(errors,[]));
 fs.writeFileSync('docs/typing-boundaries-results.json',JSON.stringify({executedAt:new Date().toISOString(),passed:checks.length,checks},null,2)+'\n');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
