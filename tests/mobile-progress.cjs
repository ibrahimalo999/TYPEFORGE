const assert = require('node:assert/strict');
const fs = require('node:fs');
const launch = require('../scripts/launch-chromium.cjs');

(async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({
      viewport: {width:360,height:640}, isMobile:true, hasTouch:true, offline:true
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(12000);
    await page.route('http://localhost/**', route =>
      route.fulfill({path:'TypeForge.html',contentType:'text/html;charset=utf-8'}));
    await page.goto('http://localhost/');
    await page.tap('[data-lang=tr]');
    await page.waitForSelector('#langGate',{state:'hidden'});
    await page.evaluate(async ()=>{
      v5ShareCard({pace:{v:2,lang:'tr',flags:3,chars:270,bad:84,date:Date.now(),splits:Array(12).fill(18.6)}});
      await v5CardFonts();
    });
    const toggle=page.locator('#v5CardName'), alias=page.locator('#v5CardAlias');
    const card=()=>page.evaluate(()=>v5El('v5CardCanvas').toDataURL().split(',')[1]);
    const initial=await card();
    assert(await toggle.isEnabled() && !await toggle.isChecked() && await alias.isHidden());
    await page.getByText('Karta adımı ekle',{exact:true}).tap();
    assert(await alias.isVisible() && await alias.evaluate(el=>el===document.activeElement));
    await alias.fill('   ');
    await page.tap('#v5PNG');
    assert(await alias.evaluate(el=>!el.validity.valid));
    await alias.fill('İpek & Şule');
    await alias.press('Enter');
    assert(await alias.evaluate(el=>el!==document.activeElement && el.validity.valid));
    assert(await card()!==initial);
    await toggle.tap();
    assert(await alias.isHidden() && await card()===initial);
    await toggle.tap();
    await page.locator('.tf-looks button').last().tap();
    assert.equal(await alias.inputValue(),'İpek & Şule');
    const preview=await card();
    const [png]=await Promise.all([page.waitForEvent('download'),page.tap('#v5PNG')]);
    assert(fs.readFileSync(await png.path()).equals(Buffer.from(preview,'base64')));
    assert.equal(await page.evaluate(()=>v5State.name),'');
    assert(await page.locator('#v5Dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await page.tap('#v5Close');
    console.log('PASS Card name without profile, touch toggle, live preview and matching PNG');

    await page.tap('#enterStory');
    await page.tap('[data-v5=adventures]');
    await page.tap('[data-adventure=gece]');
    const progress = page.locator('#v5NarrativeProgress');
    const total = await page.evaluate(()=>v5Run.words.length);
    assert(total>1);
    assert.equal(await progress.textContent(),`0 / ${total} kelime`);
    assert.equal(await page.locator('[data-val="300"]').textContent(),'5dk');
    assert(await page.evaluate(()=>document.documentElement.translate===false &&
      document.querySelector('meta[name="google"]').content==='notranslate'));
    const idle = await page.evaluate(async ()=>{
      const node=v5El('v5NarrativeProgress');
      let writes=0;
      const observer=new MutationObserver(records=>writes+=records.length);
      observer.observe(node,{childList:true,characterData:true,subtree:true});
      await new Promise(resolve=>setTimeout(resolve,1100));
      observer.disconnect();
      return writes;
    });
    assert.equal(idle,0);
    await page.evaluate(()=>{
      for(const c of state.words[0])handleChar(c);
      handleSpace();
      handleChar(state.words[1][0]);
    });
    assert.equal(await progress.textContent(),`1 / ${total} kelime`);
    await page.evaluate(()=>{finishTest();continuePractice();});
    assert.equal(await progress.textContent(),`1 / ${total} kelime`);
    console.log('PASS Mobile adventure, no idle mutations, word boundary and resume');

    // Simulate the old save that kept the last token of a completed chapter.
    const offsets=await page.evaluate(()=>{
      const key=v5PracticeKey(), r=v5Run;
      v5State.practice[key]={offset:r.words.length,signature:r.signature,source:r.anchors.at(-1)};
      startNewTest();
      const legacy=r.offset;
      state.currentIndex=r.words.length;
      v5CommitNarrative();
      const cleared=!v5State.practice[key];
      startNewTest();
      return [legacy,cleared,r.offset];
    });
    assert.deepEqual(offsets,[0,true,0]);
    await page.evaluate(()=>{openHome();v5Chats();});
    await page.tap('[data-chat=asansor]');
    assert.match(await progress.textContent(),/^0 \/ \d+ kelime$/);
    await page.evaluate(()=>{
      for(const c of state.words[0])handleChar(c);
      handleSpace();
    });
    assert.match(await progress.textContent(),/^1 \/ \d+ kelime$/);
    await page.evaluate(()=>{openHome();changeLanguageImmediately();changeTextLanguage('en');v5Adventure('gece');});
    assert.match(await progress.textContent(),/^0 \/ \d+ words$/);
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    await page.evaluate(()=>{
      v5State.name='Deniz';
      v5ShareCard({wpm:40,acc:90,elapsed:60});
    });
    assert(!await toggle.isChecked() && await alias.isHidden());
    await page.getByText('Include my profile name',{exact:true}).tap();
    assert.equal(await alias.inputValue(),'Deniz');
    await alias.fill('A different name');
    await page.tap('#v5Close');
    assert.equal(await page.evaluate(()=>v5State.name),'Deniz');
    console.log('PASS Profile name is optional and edits stay on the card');
    assert.deepEqual(errors,[]);
    console.log('PASS Completed chapter restart, messages and native language switching');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
