const assert = require('node:assert/strict');
const launch = require('../scripts/launch-chromium.cjs');

(async () => {
  const browser = await launch();
  try {
    const errors = [];
    const p = await browser.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true,offline:true});
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => errors.push(e.message));
    await p.route('http://localhost/**', route => route.fulfill({
      path:'TypeForge.html', contentType:'text/html;charset=utf-8'
    }));
    await p.goto('http://localhost/');
    await p.tap('[data-lang=tr]');
    await p.locator('#langGate').waitFor({state:'hidden'});
    await p.selectOption('#homeText select','en');
    const langs = () => p.evaluate(() => [interfaceLang(), LANG, document.documentElement.lang]);
    assert.deepEqual(await langs(),['tr','en','tr']);
    await p.reload();
    assert.deepEqual(await langs(),['tr','en','tr']);
    assert.equal(await p.textContent('#welcomeTitle'),'Hız testi');
    const controls = p.locator('[name=testDuration]');
    assert.deepEqual(await controls.evaluateAll(rows=>rows.map(r=>+r.value)),[30,60,90,120]);
    assert.equal(await p.evaluate(()=>paceConfig().duration),120);
    for(const duration of [30,60,90,120]){
      await p.tap('[name=testDuration][value="'+duration+'"]');
      assert.equal(await p.evaluate(()=>paceGroupRows(paceConfig()).length),0);
      await p.tap('#enterTest');
      assert.equal(await p.textContent('#paceTime'),({30:'00:30',60:'01:00',90:'01:30',120:'02:00'})[duration]);
      assert.equal(await p.locator('[data-text-picker] select:visible').count(),0);
      assert.equal(await p.evaluate(()=>changeTextLanguage('tr')),false);
      const info=await p.evaluate(duration=>{
        const r=paceRun;
        paceKey(r.target[0]);
        for(let i=1;i<duration*5;i++)paceType(r,r.target[i]);
        r.start = Date.now()-duration*1000-1;
        paceKey('x');
        const row=v5State.tests.at(-1);
        const code=paceEncode(row);
        return {code, lang:row.lang, score:paceScore(row), duration:paceSeconds(paceDecode(code)), splits:row.splits.length};
      },duration);
      assert.equal(info.lang,'en');
      assert.equal(info.duration,duration);
      assert.equal(info.splits,duration/10);
      assert.deepEqual(info.score,{net:60,gross:60,accuracy:100});
      assert.equal(await p.locator('.pace-axis span').last().textContent(),duration+' sn');
      assert.match(await p.textContent('.pace-details'),/300 karakter/);
      await p.evaluate(code=>{paceHome();paceJoin(code);},info.code);
      assert.deepEqual(await p.evaluate(()=>[paceRun.spec.duration,paceRun.spec.lang]),[duration,'en']);
      await p.evaluate(()=>paceHome());
    }
    await p.reload();
    assert.deepEqual(await p.evaluate(()=>v5State.tests.map(paceSeconds)),[30,60,90,120]);
    assert(await p.evaluate(()=>{
      const row=v5State.tests[0];
      return [0,45,121,null,'30',90].every(duration=>{
        try{paceValidateHistory([{...row,duration}]);return false;}catch{return true;}
      });
    }));
    console.log('PASS Four timers, locked text, CPM, WPM, graphs, race codes and independent records');
    await p.tap('[data-v5=looks]');
    await p.tap('#langToggleBtn');
    await p.tap('#settingsClose');
    await p.selectOption('#homeText select','tr');
    assert.deepEqual(await langs(),['en','tr','en']);
    assert.equal(await p.textContent('#welcomeTitle'),'Speed test');
    await p.evaluate(()=>{window.snapshot=buildSnapshot();changeTextLanguage('en');changeLanguageImmediately();applySnapshot(window.snapshot);});
    assert.deepEqual(await langs(),['en','tr','en']);
    await p.reload();
    assert.deepEqual(await langs(),['en','tr','en']);
    for(const mode of ['training','classic','adventures','chats']){
      if(mode==='training') await p.tap('#enterTraining');
      else{
        await p.tap('#enterStory');
        assert.equal(await p.inputValue('#libraryText select'),'tr');
        if(mode==='classic') await p.tap('#enterClassic');
        else{
          await p.tap('[data-v5='+mode+']');
          const root=p.locator('#v5Dialog');
          await root.locator('select').selectOption('en');
          assert.equal(await root.locator('.v5-pick').count(),20);
          const search=root.locator('[type=search]');
          await search.fill('qqqqqq');
          assert(await root.locator('#storyEmpty').isVisible());
          await search.fill(mode==='adventures'?'Thirty Seven':'Receipt');
          assert.equal(await root.locator('.v5-pick:visible').count(),1);
          await root.locator('select').selectOption('tr');
          await root.locator('.v5-pick').nth(3).tap();
        }
      }
      assert(await p.isVisible('#practiceText select'));
      await p.selectOption('#practiceText select','en');
      assert.equal(await p.evaluate(()=>LANG),'en');
      await p.selectOption('#practiceText select','tr');
      assert.deepEqual(await langs(),['en','tr','en']);
      const before=await p.evaluate(()=>{handleChar(state.words[0][0]);return [state.currentInput,state.words[0],state.startTime]});
      assert(before[2]);
      assert.equal(await p.locator('[data-text-picker] select:visible').count(),0);
      assert.equal(await p.evaluate(()=>changeTextLanguage('en')),false);
      await p.evaluate(()=>changeLanguageImmediately());
      assert.deepEqual(await p.evaluate(()=>[state.currentInput,state.words[0],state.startTime]),before);
      await p.evaluate(()=>changeLanguageImmediately());
      if(mode==='adventures'){
        await p.tap('#storyNew');
        await p.selectOption('#v5Dialog select','en');
        await p.tap('[data-adventure=negatif]');
        assert.equal(await p.evaluate(()=>v5Run.lang),'en');
        await p.selectOption('#practiceText select','tr');
      }
      await p.tap('#homeBtn');
    }
    // A 6.3 profile has a single language and unqualified story IDs.
    await p.evaluate(()=>{
      const old=v5Default();
      delete old.languageProgress;
      old.adventures.gece={node:'station',completed:false,endings:[]};
      old.chats=['asansor'];
      localStorage.setItem(V5_KEY,JSON.stringify(old));
      localStorage.setItem('tf_lang','en');
      localStorage.removeItem('tf_text_lang');
    });
    await p.reload();
    await p.evaluate(()=>changeLanguageImmediately());
    await p.reload();
    assert.deepEqual(await langs(),['tr','en','tr']);
    await p.selectOption('#homeText select','tr');
    await p.reload();
    assert.deepEqual(await p.evaluate(()=>[Object.keys(v5State.adventures), v5State.chats]),
      [['en|gece'],['en|asansor']]);
    assert.deepEqual(errors,[]);
    console.log('PASS Independent language pairs, backup and reload, mobile search, all practice modes and first-key lock');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
