const assert = require('node:assert/strict');
const fs = require('node:fs');
const launch = require('../scripts/launch-chromium.cjs');

const errors = [], checks = [];
async function check(name, test) {
  await test();
  checks.push(name);
  console.log('PASS', name);
}

async function load(browser, lang) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 830 }, offline: true });
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route('http://localhost/**', route =>
    route.fulfill({ path: 'TypeForge.html', contentType: 'text/html;charset=utf-8' }));
  await page.goto('http://localhost/');
  await page.click('[data-lang='+lang+']');
  await page.locator('#langGate').waitFor({ state: 'hidden' });
  return page;
}

(async () => {
  const browser = await launch();
  try {
    const p = await load(browser,'tr');
    await check('Default test matches natural text. All four rule combinations are independent in both languages', async()=>{
      assert(await p.isChecked('#testCase'));
      assert(await p.isChecked('#testPunctuation'));
      assert.equal(await p.evaluate(()=>paceTransform("Işıl, İzmir'de mi?",{lang:'tr',flags:0})), 'ışıl izmirde mi');
      for(const lang of ['en','tr']) {
        const originals = await p.evaluate(lang=>PACE_BANK[lang],lang);
        assert.equal(originals.length,14);
        for(const text of originals){
          assert.match(text,/^[A-ZİÜĞŞÖÇ][a-zA-ZçğıöşüÇĞİÖŞÜ .,?']+[.?]$/);
          assert(!/  | [.,?]|[.,?][^ ]/.test(text));
        }
        for(const flags of [0,1,2,3]) {
          const info=await p.evaluate(spec=>{
            const words=paceWords(spec);
            return [words.length,words.join(' '),paceGroup(spec)];
          },{lang,flags,v:1,seed:43221});
          assert(info[0]>1000);
          assert.equal(/[A-ZÇĞİÖŞÜ]/.test(info[1]),Boolean(flags&2));
          assert.equal(/[.,?']/.test(info[1]),Boolean(flags&1));
          assert.equal(info[2],lang+flags);
        }
      }
      await p.click('#testInfo');
      assert.match(await p.locator('.pace-sample').textContent(),/İzmir'deki/);
      await p.click('#v5Close');
    });
    await check('Scoring counts completed words, one penalty per word, caps extras and skips unfinished input', async()=>{
      assert.deepEqual(await p.evaluate(()=>paceScore({chars:500,bad:2})),{net:49,gross:50,accuracy:98});
      const totals=await p.evaluate(()=>{
        const words=['Her','sabah','olsun.'];
        return ['ol','olsun.','olsun?'].map(input=>paceCount({done:['XXXz','sabah'],words,input}));
      });
      assert.deepEqual(totals,[{chars:10,bad:1},{chars:16,bad:1},{chars:16,bad:2}]);
    });
    await check('A cancelled test cannot write a record and a paste cannot start the clock', async()=>{
      await p.click('#enterTest');
      await p.keyboard.press('Control+v');
      await p.keyboard.press('Space');
      assert.equal(await p.evaluate(()=>paceRun.start),0);
      assert.equal(await p.locator('#paceTime').textContent(),'02:00');
      await p.keyboard.press('a');
      p.once('dialog', dialog=>dialog.accept());
      await p.keyboard.press('Escape');
      assert.equal(await p.evaluate(()=>v5State.tests.length),0);
    });
    let text,code;
    await check('First stroke starts time. Backspace works across words and late input is ignored',async()=>{
      await p.uncheck('#testCase');
      await p.click('#enterTest');
      text=await p.evaluate(()=>paceRun.words);
      assert.equal(await p.evaluate(()=>paceRun.spec.flags),1);
      await p.keyboard.insertText('x');
      await p.keyboard.press('Backspace');
      for (const c of text[0]) await p.keyboard.insertText(c);
      await p.keyboard.press('Space');
      await p.keyboard.press('Backspace');
      assert.equal(await p.evaluate(()=>paceRun.input),text[0]);
      await p.keyboard.press('Space');
      await p.evaluate(()=>{
        for(let i=1; i<70; i++){
          for(const c of paceRun.words[i])paceKey(c);
          paceKey(' ');
        }
        paceRun.start=Date.now()-119300;
        paceTick();
      });
      assert.equal(await p.locator('#paceTime').textContent(),'00:01');
      const pos=await p.locator('#paceCurrent b').boundingBox();
      const wrap=await p.locator('#paceView').boundingBox();
      assert(pos.y>=wrap.y && pos.y+pos.height<=wrap.y+wrap.height);
      const row=await p.evaluate(()=>{
        if(paceRun){paceRun.start=Date.now()-120001;paceKey('x');}
        return v5State.tests[0];
      });
      assert.equal(row.edits,2);
      assert.equal(row.bad,0);
      assert.equal(row.chars,text.slice(0,70).join(' ').length+1);
      assert.equal(row.splits.length,12);
      assert.equal(await p.evaluate(()=>loadHistory().length),0);
      assert.equal(await p.evaluate(()=>v5State.runs.length),0);
      assert.equal(await p.evaluate(()=>JSON.stringify(validateSnapshot(buildSnapshot()).play.tests)===JSON.stringify(v5State.tests)),true);
    });
    await check('A result exports offline to PNG and a short anonymous code',async()=>{
      await p.click('#paceCard');
      const download=p.waitForEvent('download');
      await p.click('#v5PNG');
      const bytes=fs.readFileSync(await (await download).path());
      assert.equal(bytes.readUInt32BE(16),1200);
      assert.equal(bytes.readUInt32BE(20),750);
      await p.click('#v5Close');
      await p.click('#paceChallenge');
      code=await p.inputValue('#v5Outgoing');
      assert.match(code,/^TF6\.1\.tr\.1\.\d+\.\d+\.0\.[a-z0-9]+$/);
      await p.click('#v5Close');
      await p.click('#paceExit');
      assert.match(await p.locator('#testStats').textContent(),/%100/);
      await p.check('#testCase');
      assert.doesNotMatch(await p.locator('#testStats').textContent(),/%100/);
    });
    await check('A second offline English session joins the Turkish rules, sees a comparison, and retains its preferences',async()=>{
      const guest=await load(browser,'en');
      await guest.click('[data-v5=friends]');
      await guest.fill('#v5Code',code+'z');
      await guest.click('#v5Join');
      assert.match(await guest.locator('#v5CodeError').textContent(),/Invalid/);
      await guest.fill('#v5Code',code);
      await guest.click('#v5Join');
      assert.deepEqual(await guest.evaluate(()=>paceRun.words),text);
      assert.equal(await guest.evaluate(()=>paceRun.spec.flags),1);
      assert.equal(await guest.locator('html').getAttribute('lang'),'en');
      await guest.evaluate(()=>{
        for(const c of paceRun.words[0])paceKey(c);
        paceRun.start=Date.now()-120000;
        paceTick();
      });
      assert.match(await guest.locator('.pace-duel').textContent(),/Behind.*Friend/);
      await guest.click('#paceExit');
      assert(await guest.isChecked('#testCase'));
      assert.equal(await guest.evaluate(()=>interfaceLang()),'en');
      assert.equal(await guest.evaluate(()=>paceGroupRows(paceConfig()).length),0);
      await guest.close();
    });
    await check('Saved scores survive reload. Personal best reuses the exact text, and Q keyboard presets cover opposite hands',async()=>{
      await p.reload();
      assert.equal(await p.evaluate(()=>v5State.tests.length),1);
      await p.click('#testHistory');
      await p.click('[data-pace-row="0"]');
      await p.click('#paceBest');
      assert.deepEqual(await p.evaluate(()=>paceRun.words),text);
      await p.click('#paceExit');
      await p.click('#enterTraining');
      await p.click('#rightHand');
      assert.equal(await p.evaluate(()=>[...manualState.letters].join('')),'yuıopğühjklşinmöç');
      await p.click('#leftHand');
      assert.equal(await p.evaluate(()=>[...manualState.letters].join('')),'qwertasdfgzxcvb');
      await p.click('#homeBtn');
    });
    await check('No horizontal clipping in the mobile, tablet and desktop entry points',async()=>{
      for (const width of [320,390,768,1366]){
        await p.setViewportSize({width,height:800});
        assert(await p.evaluate(()=>v5El('welcome').scrollWidth<=innerWidth));
        await p.click('#enterTest');
        assert(await p.evaluate(()=>v5El('pace').scrollWidth<=innerWidth));
        await p.click('#paceExit');
        await p.click('#testHistory');
        await p.click('[data-pace-row="0"]');
        assert(await p.evaluate(()=>v5El('pace').scrollWidth<=innerWidth));
        await p.click('#paceExit');
      }
      assert.deepEqual(errors,[]);
    });
    fs.writeFileSync('test-results/pace-results.json',JSON.stringify({passed:checks.length,checks},null,2));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
