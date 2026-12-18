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
          },{lang,flags,v:3,seed:43221});
          assert(info[0]>1000);
          assert.equal(/[A-ZÇĞİÖŞÜ]/.test(info[1]),Boolean(flags&2));
          assert.equal(/[.,?']/.test(info[1]),Boolean(flags&1));
          assert.equal(info[2],['3',lang,flags,120].join('.'));
        }
      }
      await p.click('#testInfo');
      assert.match(await p.locator('.pace-sample').textContent(),/İzmir'deki/);
      await p.click('#v5Close');
    });
    await check('Versioned scoring counts spaces, punctuation and the last fragment', async()=>{
      const score = await p.evaluate(()=>paceScore({v:2,chars:600,bad:4}));
      const current=await p.evaluate(()=>paceScore({chars:250,bad:10,duration:60}));
      assert.deepEqual(current,{gross:50,net:40,accuracy:96});
      assert.deepEqual(await p.evaluate(()=>[30,60,90,120].map(d=>paceScore({chars:195,bad:3,duration:d}).net)),[72,36,24,18]);
      assert.equal(score.gross,60);
      assert.equal(score.net,59.6);
      assert.equal(score.accuracy.toFixed(1),'99.3');
      const totals=await p.evaluate(()=>{
        const sample='bilgisayar';
        return ['bilgisayaz','bilgisaXXX','XXXXXXXXXX','bilgisayar ev','bilgisayarXevet!','bilgisayar evet?','bilg sayar'].map(input=>{
          const r=paceBuffer([sample,'evet?','İzmir']);
          for(const c of input)paceType(r,c);
          return paceCount(r);
        });
      });
      assert.deepEqual(totals.map(r=>[r.chars,r.bad]),[[10,1],[10,3],[10,10],[13,0],[16,2],[16,0],[10,1]]);
      assert.deepEqual(await p.evaluate(()=>paceScore(paceCount({typed:'xxx',target:'abc',mistakes:new Set()}))),{net:0,gross:.3,accuracy:0});
    });
    await check('A wrong space advances into ettiğiniz, accepts further typos and Backspace repairs the boundary',async()=>{
      await p.click('#enterTest');
      await p.evaluate(()=>{
        const r=paceRun;
        const words=PACE_BANK.tr.find(t=>t.startsWith('Telefon görüşmemizde')).split(' ');
        Object.assign(r,paceBuffer(words.concat(r.words)));
        v5El('paceWords').replaceChildren();
        r.pageIndex=undefined;
        pacePaint();
        for(const c of 'Telefon görüşmemizde sözünü')paceKey(c);
      });
      await p.keyboard.press('j');
      assert.equal(await p.innerText('#paceCurrent'),'ettiğiniz');
      assert.equal(await p.locator('.pace-space-error').count(),1);
      await p.keyboard.type('fjdsabcdx');
      assert.equal(await p.evaluate(()=>paceRun.typed.slice(-10)),'jfjdsabcdx');
      assert.equal(await p.evaluate(()=>paceRun.index),3);
      await p.keyboard.press('k');
      assert.equal(await p.innerText('#paceCurrent'),'kumaş');
      for(let i=0;i<11;i++)await p.keyboard.press('Backspace');
      assert.equal(await p.innerText('#paceCurrent'),'sözünü');
      assert.equal(await p.locator('.pace-space-error').count(),0);
      await p.keyboard.press('Space');
      await p.keyboard.type('etti');
      assert.deepEqual(await p.evaluate(()=>paceCount(paceRun)),{chars:'Telefon görüşmemizde sözünü etti'.length,bad:0,fixed:5});
      await p.evaluate(()=>paceHome());
    });
    await check('Corrections count once per position, even after repeat edits and at timeout',async()=>{
      await p.click('#enterTest');
      const row=await p.evaluate(()=>{
        const r=paceRun;
        for(const k of ['#','Backspace','!','Backspace',r.target[0],'!'])paceKey(k);
        r.start=Date.now()-120001;
        paceTick();
        return v5State.tests.pop();
      });
      assert.deepEqual([row.v,row.chars,row.bad,row.fixed,row.edits],[3,2,1,1,2]);
      assert.match(await p.innerText('.pace-details'),/1 düzeltilen hata/);
      await p.waitForFunction(()=>document.querySelectorAll('.pace-value')[1].textContent==='%50');
      assert.match(await p.innerText('.pace-numbers'),/%50/);
      await p.evaluate(()=>{v5Save();paceHome();});
    });
    await check('Legacy results and codes remain readable, with separate rankings and no mixed scoring',async()=>{
      const old=await p.evaluate(()=>{
        const row={v:1,lang:'tr',flags:3,chars:500,bad:2,seed:123,edits:2,date:Date.now(),splits:Array(12).fill(49)};
        const copy=paceValidateHistory([row])[0], code=paceEncode(row);
        v5State.tests.push(copy);
        return {code,valid:paceDecode(code).v,score:paceScore(copy),mixed:paceGroupRows(paceConfig()).length};
      });
      assert.deepEqual(old.score,{net:49,gross:50,accuracy:98});
      assert.equal(old.valid,1);
      assert.equal(old.mixed,0);
      await p.click('#testHistory');
      await p.click('[data-pace-row="0"]');
      assert.match(await p.innerText('.pace-report'),/Eski puanlama/);
      assert.equal(await p.locator('#paceBest,#paceChallenge').count(),0);
      await p.click('#paceExit');
      await p.click('[data-v5=friends]');
      await p.fill('#v5Code',old.code);
      await p.click('#v5Join');
      await p.click('#paceLegacyPlay');
      assert.deepEqual(await p.evaluate(()=>[paceRun.spec.v,paceRun.spec.seed,paceRun.opponent]),[3,123,null]);
      await p.click('#paceExit');
      await p.evaluate(()=>{v5State.tests=[];paceStats();});
    });
    await check('Previous character scores, backups and timed race links stay readable',async()=>{
      const old=await p.evaluate(()=>{
        const row={v:2,lang:'tr',duration:60,flags:3,seed:42,chars:250,bad:10,fixed:1,edits:1,date:Date.now(),splits:Array(6).fill(48)};
        const [copy]=paceValidateHistory([row]);
        const link=raceLink(copy);
        const score=paceScore(raceDecode(link));
        paceJoin(link);
        return {score,fixed:copy.fixed};
      });
      assert.deepEqual(old,{score:{net:48,gross:50,accuracy:96},fixed:1});
      await p.click('#paceLegacyPlay');
      assert.deepEqual(await p.evaluate(()=>[paceRun.spec.v,paceRun.spec.duration,paceRun.spec.seed,paceRun.opponent]),[3,60,42,null]);
      await p.click('#paceExit');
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
      assert.equal(await p.evaluate(()=>paceRun.typed),text[0]);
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
      await p.waitForFunction(()=>!document.getElementById('paceTrack').getAnimations().length);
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
      assert.deepEqual(await p.evaluate(()=>validateSnapshot(buildSnapshot()).play.tests),[row]);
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
      assert.match(code,/^TF6\.3\.tr\.1\.\d+\.\d+\.0\.[a-z0-9]+$/);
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
        assert(await p.evaluate(()=>['paceLive','paceAcc'].every(id=>parseFloat(getComputedStyle(v5El(id)).fontSize)>=(innerWidth<=650?20:25))));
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
