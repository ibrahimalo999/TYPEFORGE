const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
const launch=require('../scripts/launch-chromium.cjs');
(async()=>{const server=http.createServer((q,r)=>r.end(fs.readFileSync('TypeForge.html')));await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await launch();try{const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForTimeout(2800);assert(await page.locator('#langGate').isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem('tf_lang')),null);await page.locator('[data-lang=tr]').click();await page.locator('#langGate').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>wordSeparator('geldi,')),' ');assert.equal(await page.evaluate(()=>exerciseText(['geldi,','gördü.','Sonra'])),'geldi, gördü. Sonra');await page.locator('#enterStory').click();await page.locator('#enterClassic').click();const start=await page.evaluate(()=>({words:state.words.slice(),id:aiSQ.segs[0].id}));await page.evaluate(()=>{startTimerIfNeeded();for(let i=0;i<12;i++){for(const c of state.words[state.currentIndex])handleChar(c);handleSpace()}finishTest()});const cursor=await page.evaluate(()=>aiProg().cursor[cfg.genre==='rastgele'?'karışık':cfg.genre]);assert(cursor.pos>0);await page.locator('#nextTest').click();const resumed=await page.evaluate(()=>aiSQ.segs[0]);assert.equal(resumed.id,start.id);assert(resumed.resumed);await page.locator('#storyOptionsToggle').click();await page.locator('[name=storyPunctuation][value=basic]').check();await page.locator('#readingSize').selectOption('large');await page.locator('#readingLine').selectOption('wide');await page.locator('#storyOptionsApply').click();assert.equal(await page.evaluate(()=>aiSQ.segs[0].id),start.id);assert(await page.evaluate(()=>aiSQ.segs[0].resumed));assert.equal(await page.locator('#word-wrap').getAttribute('data-reading-size'),'large');assert.equal(await page.locator('#word-wrap').getAttribute('data-reading-line'),'wide');await page.locator('#homeBtn').click();await page.locator('[data-v5=history]').click();
  // The panel can have the show class while its parent workspace is hidden.
  assert(await page.locator('#historyPanel').isVisible());
  await page.locator('#histList .hist-row').first().click();
  await page.locator('#hdShareCard').click();
  const download = page.waitForEvent('download');
  await page.locator('#v5PNG').click();
  const png = fs.readFileSync(await (await download).path());
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 750);
  await page.locator('#v5Close').click();
  await page.keyboard.press('Escape');
  assert(await page.locator('#historyDetailPanel').isHidden());
  assert(await page.locator('[data-v5=history]').evaluate(button => button === document.activeElement));
assert.deepEqual(errors,[]);console.log('PASS 5.4 language gate, spaces, classic continuation, option changes, reading comfort and home history')}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
