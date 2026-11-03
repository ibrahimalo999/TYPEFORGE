const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('playwright');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('TypeForge.html'));});
const checks=[];async function test(name,fn){await fn();checks.push(name);console.log('PASS '+name);}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(15000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('[data-lang="tr"]').click();await page.locator('#langGate').waitFor({state:'hidden'});await page.locator('#enterTraining').click();
  async function generate(options={}){return page.evaluate(o=>{
   manualState.letters=new Set(o.letters||'abcçdefgğhıijklmnoöprsştuüvyzqwx');manualState.lenMin=o.min||3;manualState.lenMax=o.max||7;manualState.numbers=!!o.numbers;manualState.numberMode=o.numbers?'random':'off';manualState.digits=[];manualState.symbols=o.symbols||[];manualState.caseMode=o.caseMode||'lower';
   cfg.weights=o.weights||{};cfg.mode=o.mode||'time';cfg.wordVal=o.count||60;cfg.timeVal=30;
   const started=performance.now();startNewTest();const durationMs=performance.now()-started;
   const rows={};for(const el of document.querySelectorAll('#word-wrap .word'))(rows[el.offsetTop]||=[]).push(state.words[+el.dataset.wi]);
   return {durationMs,syntheticCount:state.trainingSyntheticCount,words:state.words,rows:Object.values(rows),blocked:!!state.trainingBlocked,message:document.getElementById('trainingStatus').textContent,ends:state.trainingEnds};
  },options);}
  function valid(r,weights={},letters='abcçdefgğhıijklmnoöprsştuüvyzqwx',min=3,max=7){
   assert.equal(r.blocked,false,r.message);assert(r.rows.length>0);
   const lower=s=>s.toLocaleLowerCase('tr-TR');
   const prefix=lower(r.words.slice(0,40).join(' '));for(const c of letters)assert(prefix.includes(c),'Missing '+c);
   for(const w of r.words){const chars=lower(w).match(/[a-zçğıöşü]/g)||[];assert(chars.length===0?/^[0-9]+$/.test(w):chars.length>=min&&chars.length<=max);assert(chars.every(c=>letters.includes(c)));}
   for(const row of r.rows)for(const [c,n] of Object.entries(weights))assert([...lower(row.join(' '))].filter(x=>x===c).length>=n,'Row misses '+c+'×'+n);
  }
  await test('Default short-session generation completes within three seconds',async()=>{const r=await generate({mode:'words',count:10,letters:'abcçdefgğhıijklmnoöprsştuüvyz'});valid(r,{},'abcçdefgğhıijklmnoöprsştuüvyz');assert(r.durationMs<3000,'Generation took '+r.durationMs+' ms');console.log('Short-session generation: '+Math.round(r.durationMs)+' ms');});
  await test('All 32 letters covered in first 40 words; y×7 on every actual row; ten distinct sessions',async()=>{
   const texts=[];for(let i=0;i<10;i++){const r=await generate({weights:{y:7}});valid(r,{y:7});texts.push(r.words);}
   for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++)assert(texts[i].filter((w,k)=>w!==texts[j][k]).length/texts[i].length>=.3);
  });
  await test('Dense v×10/o×10/p×10 accepted, with full coverage and ten distinct sessions',async()=>{
   const texts=new Set();for(let i=0;i<10;i++){const r=await generate({weights:{v:10,o:10,p:10}});valid(r,{v:10,o:10,p:10});assert(r.syntheticCount<=Math.max(2,Math.ceil(r.words.length*.1)));texts.add(r.words.join(' '));}assert.equal(texts.size,10);
  });
  await test('Slash×7 and digit 3×4 respected on every row',async()=>{const r=await generate({weights:{'/':7,'3':4},symbols:['/'],numbers:true});valid(r,{'/':7,'3':4});});
  await test('Short session covers selected alphabet before its last word',async()=>{const r=await generate({mode:'words',count:10,letters:'aeiklmnrst'});valid(r,{},'aeiklmnrst');assert.equal(r.words.length,10);});
  await test('Impossible short session is blocked without timer or typing',async()=>{
   const r=await generate({mode:'words',count:1});assert(r.blocked);await page.locator('#word-wrap').focus();await page.keyboard.press('a');assert.equal(await page.evaluate(()=>state.startTime),0);
  });
  await test('Unselected weighted letters and disabled digits are rejected',async()=>{
   assert((await generate({letters:'aeiou',weights:{q:7}})).blocked);
   assert((await generate({weights:{'3':4}})).blocked);
  });
  await test('Insufficient diversity is explicitly rejected',async()=>{assert((await generate({letters:'a',min:3,max:3})).blocked);});
  await test('Consonant-only training is labelled synthetic and stays within selected letters',async()=>{const r=await generate({letters:'bcdfgh',weights:{b:3}});valid(r,{b:3},'bcdfgh');assert.match(r.message,/yapay/);});
  await test('Width change that breaks targets blocks typing and can be restarted',async()=>{
   valid(await generate({weights:{y:7}}),{y:7});
   await page.evaluate(()=>document.getElementById('word-wrap').style.width='180px');
   await page.waitForFunction(()=>state.trainingBlocked===true);await page.keyboard.press('a');assert.equal(await page.evaluate(()=>state.startTime),0);
   await page.evaluate(()=>document.getElementById('word-wrap').style.width='');valid(await generate({weights:{y:7}}),{y:7});
  });
  await test('Font change is measured again before typing',async()=>{
   await page.evaluate(()=>document.getElementById('word-wrap').style.fontSize='48px');await page.waitForFunction(()=>state.trainingBlocked===true);
   const r=await generate({weights:{y:7}});if(!r.blocked)valid(r,{y:7});else assert.match(r.message,/sağlayamıyoruz|sağlanamadı/);
   await page.evaluate(()=>document.getElementById('word-wrap').style.fontSize='');
  });
  await test('Growing unlimited buffer preserves measured rows and past text',async()=>{
   const r=await generate({weights:{y:7}});valid(r,{y:7});
   const result=await page.evaluate(()=>{const before=state.words.slice();state.currentIndex=state.words.length-14;extendBufferIfNeeded();return {before,after:state.words,valid:validateTrainingLayout(),blocked:!!state.trainingBlocked};});
   assert.equal(result.blocked,false);assert(result.valid);assert.deepEqual(result.after.slice(0,result.before.length),result.before);assert(result.after.length>result.before.length);
  });
  await test('No browser JavaScript errors',async()=>assert.deepEqual(errors,[]));
  await page.screenshot({path:'docs/screenshots/training-dev03.png',fullPage:true,animations:'disabled'});
  fs.writeFileSync('docs/training-results.json',JSON.stringify({executedAt:new Date().toISOString(),passed:checks.length,checks},null,2)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
