const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const launchChromium = require('../scripts/launch-chromium.cjs');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('TypeForge.html'));});
const checks=[];async function test(name,fn){await fn();checks.push(name);console.log('PASS '+name);}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await launchChromium();
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(15000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('[data-lang="tr"]').click();await page.locator('#langGate').waitFor({state:'hidden'});await page.locator('#enterTraining').click();
  await test('Redundant format selector removed; digits open as ten accessible individual choices',async()=>{
   await page.locator('#trainingAdvanced summary').click();assert.equal(await page.locator('#mkContent').count(),0);await page.locator('#mkNumbers').click();
   assert(await page.locator('#mkDigitPanel').isVisible());assert.equal(await page.locator('#mkDigitChips button').count(),10);
   for(const d of ['3','4','7','9'])await page.locator('#mkDigitChips button').filter({hasText:new RegExp('^'+d+'$')}).click();
   assert.equal(await page.locator('#mkDigitChips [aria-pressed="true"]').count(),4);
   assert.doesNotMatch(await page.locator('[data-numbers]').getAttribute('class'),/\bon\b/);
  });
  await test('Specific digits appear separately from words; unselected digits never appear',async()=>{
   await page.locator('#mkStart').click();const r=await page.evaluate(()=>({words:state.words,blocked:state.trainingBlocked,valid:validateTrainingLayout()}));
   assert(!r.blocked);assert(r.valid);const digits=r.words.join(' ').match(/\d/g)||[];
   assert.deepEqual([...new Set(digits)].sort(),['3','4','7','9']);
   assert(r.words.filter(w=>/\d/.test(w)).every(w=>/^\d+$/.test(w)));
   await page.locator('#cpHead').click();await page.locator('#mkDigitPanel').scrollIntoViewIfNeeded();await page.screenshot({path:'test-results/screenshots/digits-dev03.png',fullPage:true,animations:'disabled'});
  });
  await test('Top random toggle replaces specific selection and varies number quantity; off removes numbers',async()=>{
   await page.locator('[data-numbers]').click();assert.equal(await page.evaluate(()=>manualState.numberMode),'random');
   assert.equal(await page.locator('#mkDigitChips [aria-pressed="true"]').count(),0);
   const quantities=await page.evaluate(()=>{const values=[];for(let i=0;i<10;i++){startNewTest();if(state.trainingBlocked)throw Error('Random digits blocked');values.push((state.words.join(' ').match(/\d/g)||[]).length);}return values;});
   assert(new Set(quantities).size>1);assert(quantities.some(n=>n<10));
   await page.locator('[data-numbers]').click();assert.equal(await page.evaluate(()=>manualState.numberMode),'off');assert(!/\d/.test(await page.evaluate(()=>state.words.join(' '))));
  });
  await test('All 32 letters use dictionary words, with only a few recognizable q/w/x words',async()=>{
   const runs=await page.evaluate(()=>{manualState.letters=new Set('abcçdefgğhıijklmnoöprsştuüvyzqwx');manualState.caseMode='lower';saveManual();const runs=[];for(let i=0;i<10;i++){startNewTest();runs.push({words:state.words,synthetic:state.trainingSynthetic,blocked:state.trainingBlocked,real:state.words.every(w=>trainingDictionaries.get('tr').includes(w)),valid:validateTrainingLayout()});}return runs;});
   for(const r of runs){assert(!r.blocked);assert(r.valid);assert(!r.synthetic);assert(r.real);const foreign=r.words.filter(w=>/[qwx]/.test(w));assert(foreign.length>=2&&foreign.length<=3,foreign.join(' '));assert(foreign.every(w=>['quiz','web','wifi','fax','max','wax','wiki','show','mix','box','fix','pixel','matrix','linux'].includes(w)));}
  });
  await test('When q has no real word of the chosen length, only a few synthetic words repair coverage',async()=>{
   const r=await page.evaluate(()=>{manualState.lenMin=3;manualState.lenMax=3;startNewTest();const r={blocked:state.trainingBlocked,valid:validateTrainingLayout(),count:state.trainingSyntheticCount,words:state.words};manualState.lenMax=7;return r;});
   assert(!r.blocked);assert(r.valid);assert(r.count>=1&&r.count<=Math.max(2,Math.ceil(r.words.length*.1)));assert(r.words.every(w=>w.length===3));
  });
  await test('Digit emphasis requires the specific digit to be selected, and satisfies every real row',async()=>{
   const r=await page.evaluate(()=>{manualState.numberMode='selected';manualState.numbers=true;manualState.digits=['3'];cfg.weights={'8':2};startNewTest();const rejected=state.trainingBlocked;cfg.weights={'3':4};startNewTest();return {rejected,valid:validateTrainingLayout(),blocked:state.trainingBlocked,words:state.words};});
   assert(r.rejected);assert(!r.blocked);assert(r.valid);assert(r.words.filter(w=>/\d/.test(w)).every(w=>/^3+$/.test(w)));
  });
  await test('Number preferences survive backup/reload and legacy number preference migrates',async()=>{
   assert(await page.evaluate(()=>{saveManual();const s=buildSnapshot();applySnapshot(s);return manualState.numberMode==='selected'&&manualState.digits.join('')==='3';}));
   await page.reload();await page.locator('#enterTraining').click();assert.equal(await page.evaluate(()=>manualState.numberMode),'selected');
   assert(await page.evaluate(()=>{const m=exportManual();delete m.numberMode;delete m.digits;m.numbers=true;importManual(m);return manualState.numberMode==='random';}));
   assert(await page.evaluate(()=>{const s=buildSnapshot();s.manual.digits=['x'];try{validateSnapshot(s);return false;}catch{return true;}}));
  });
  await test('Correcting or repeatedly mistyping a position retains one error and one encounter',async()=>{
   await page.evaluate(()=>{cfg.weights={};cfg.mode='zen';manualState.letters=new Set('aç');manualState.lenMin=1;manualState.lenMax=12;manualState.numberMode='selected';manualState.digits=['7'];manualState.symbols=['/','@'];startNewTest();state.words=['ç7/@a','aç'];state.trainingEnds=[2];renderWords();});
   assert.equal(await page.evaluate(()=>!!state.trainingBlocked),false,await page.locator('#trainingStatus').textContent());
   await page.locator('#word-wrap').focus();
   for(const expected of ['ç','7','/','@']){
    await page.keyboard.press('x');await page.keyboard.press('Backspace');await page.keyboard.press('x');await page.keyboard.press('Backspace');await page.locator('#word-wrap').dispatchEvent('keydown',{key:expected});
   }
   await page.keyboard.press('a');await page.keyboard.press('Space');await page.keyboard.press('a');await page.locator('#word-wrap').dispatchEvent('keydown',{key:'ç'});await page.keyboard.press('Escape');
   const h=await page.evaluate(()=>loadHistory().at(-1));assert.equal(h.section,'training');assert.equal(h.characterStatsVersion,1);
   assert.deepEqual(h.characterStats['ç'],{encounters:2,errors:1});assert.deepEqual(h.characterStats.a,{encounters:2,errors:0});
   for(const c of ['7','/','@'])assert.deepEqual(h.characterStats[c],{encounters:1,errors:1});
   assert.equal(h.letterStats['ç'].incorrect,2);
  });
  await test('Hard-mode rejected attempts do not inflate encounter or error counts',async()=>{
   const stats=await page.evaluate(()=>{cfg.hardMode=true;startNewTest();state.words=['ça'];state.trainingEnds=[1];renderWords();handleChar('c');handleChar('c');handleChar('ç');clearInterval(state.timerInterval);cfg.hardMode=false;return state.characterStats;});assert.deepEqual(stats['ç'],{encounters:1,errors:1});
  });
  await test('Weak-character ranking ignores stories/legacy attempts, distinguishes Turkish letters, labels low data',async()=>{
   const result=await page.evaluate(()=>{
    const original=loadHistory().at(-1),record=(id,section,stats)=>({...original,id,section,language:'tr',characterStatsVersion:1,characterStats:stats});
    saveHistoryArr([record('story','story',{'z':{encounters:100,errors:100}}),{...record('legacy','training',{}),characterStatsVersion:undefined,letterStats:{w:{incorrect:200}}},record('training','training',{'ç':{encounters:20,errors:5},'c':{encounters:20,errors:1},'/':{encounters:20,errors:8},'@':{encounters:20,errors:6},'7':{encounters:2,errors:2},'ı':{encounters:20,errors:4},'i':{encounters:20,errors:0}})]);
    aiRefreshWeak();return aiWeakLetters();
   });
   assert.deepEqual(result.map(x=>x.c),['/','@','ç','ı','c']);
   await page.evaluate(()=>{const h=loadHistory();delete h.at(-1).characterStats.c;saveHistoryArr(h);aiRefreshWeak();});
   assert.match(await page.locator('[data-weak="7"]').textContent(),/az veri/);assert.match(await page.locator('[data-weak="ç"]').textContent(),/20 karşılaşmada 5 yanlış/);
   await page.locator('.v52-weak summary').click();await page.locator('[data-weak="ı"]').click();await page.evaluate(()=>aiRefreshWeak());assert.equal(await page.locator('[data-weak="ı"]').getAttribute('aria-pressed'),'false');
  });
  await test('Analysis window includes only the last forty training results',async()=>{
   assert(await page.evaluate(()=>{const saved=loadHistory(),template=saved.at(-1);const old={...template,id:'old',characterStats:{z:{encounters:100,errors:100}}};const recent=Array.from({length:40},(_,i)=>({...template,id:'recent'+i,characterStats:{a:{encounters:1,errors:1}}}));saveHistoryArr([old,...recent]);const result=aiWeakLetters();saveHistoryArr(saved);aiRefreshWeak();return result.length===1&&result[0].c==='a'&&result[0].n===40;}));
  });
  await test('Chosen weak letters, punctuation, symbols and digits launch a validated targeted exercise',async()=>{
   await page.locator('#weakBtn').click();const r=await page.evaluate(()=>({weights:cfg.weights,mode:manualState.numberMode,digits:manualState.digits,symbols:manualState.symbols,valid:validateTrainingLayout(),blocked:state.trainingBlocked}));
   assert.match(await page.locator('#mkModeInfo').textContent(),/29 harf seçili/);
   assert.deepEqual(r.weights,{'/':2,'@':2,'ç':2,'7':2});assert.equal(r.mode,'selected');assert.deepEqual(r.digits,['7']);assert.deepEqual(r.symbols,['/','@']);assert(!r.blocked);assert(r.valid);
   await page.screenshot({path:'test-results/screenshots/refinements-dev03.png',fullPage:true,animations:'disabled'});
  });
  await test('Character statistics round-trip in backup and invalid counts are rejected',async()=>{
   assert(await page.evaluate(()=>{const s=buildSnapshot(),before=JSON.stringify(s.history);applySnapshot(s);return JSON.stringify(buildSnapshot().history)===before;}));
   assert(await page.evaluate(()=>{const s=buildSnapshot();s.history.at(-1).characterStats['ç']={encounters:1,errors:2};try{validateSnapshot(s);return false;}catch{return true;}}));
  });
  await test('No browser JavaScript errors',async()=>assert.deepEqual(errors,[]));
  fs.writeFileSync('test-results/refinement-results.json',JSON.stringify({executedAt:new Date().toISOString(),passed:checks.length,checks},null,2)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
