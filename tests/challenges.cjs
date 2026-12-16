const assert=require('node:assert/strict');
const launch=require('../scripts/launch-chromium.cjs');
const errors=[];
(async()=>{
  const browser=await launch();
  try{
    async function load(hash='',language='tr'){
      const page=await browser.newPage({viewport:{width:360,height:820},hasTouch:true,isMobile:true,offline:true,locale:'en-GB'});
      page.setDefaultTimeout(12500);
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('http://localhost/**',route=>route.fulfill({path:'TypeForge.html',contentType:'text/html;charset=utf-8'}));
      await page.goto('http://localhost/'+hash);
      if(language){
        await page.tap('[data-lang='+language+']');
        await page.locator('#langGate').waitFor({state:'hidden'});
      }
      return page;
    }
    const p=await load();
    assert(await p.evaluate(()=>{
      const day=Date.UTC(2026,11,16,21);
      return dailyConfig('tr',day-1).seed!==dailyConfig('tr',day).seed &&
        dailyConfig('tr',day).seed===dailyConfig('tr',day+1000).seed &&
        dailyConfig('tr',day).day==='2026-12-17';
    }));
    await p.uncheck('#testCase');
    await p.tap('#playDaily');
    const spec=await p.evaluate(()=>paceRun.spec);
    assert.equal(spec.duration,60);
    assert.equal(spec.flags,3);
    const target=await p.evaluate(()=>paceRun.target);
    await p.evaluate(()=>{
      const r=paceRun;
      paceKey('!');
      paceKey('Backspace');
      for(let i=0;i<180;i++)paceType(r,i%19===8&&/\p{L}/u.test(r.target[i])?'!':r.target[i]);
      r.splits=[44,38,39,36,35];r.start=Date.now()-60100;paceTick();
    });
    await p.tap('#paceChallenge');
    const link=await p.inputValue('#raceURL');
    assert(link.startsWith('https://typeforge.kendi-m-3436.chatgpt.site/#race=TF6.'));
    const url=new URL(await p.locator('#raceWhatsApp').getAttribute('href'));
    assert.equal(url.origin,'https://wa.me');
    assert(url.searchParams.get('text').includes(link));
    assert(await p.evaluate(link=>{
      try{raceDecode(link+'a');return false;}catch{}
      const row=raceDecode(link);
      return row.splits.length===6 && !('name' in row)&&!('keys' in row);
    },link));
    const other=await load(new URL(link).hash,null);
    assert.deepEqual(await other.evaluate(()=>[paceRun.spec.duration,paceRun.spec.flags,paceRun.spec.lang,paceRun.target]),[60,3,'tr',target]);
    assert.equal(await other.isVisible('#langGate'),false);
    await other.evaluate(()=>{
      const r=paceRun;paceKey(r.target[0]);r.start=Date.now()-60100;paceTick();
    });
    assert.equal(await other.locator('.pace-plot polyline').count(),2);
    await other.tap('#paceExit');
    assert(await other.isVisible('#langGate'));
    await other.close();
    console.log('PASS Daily reset, frozen rules and a two-device link with anonymous speed traces');
    await p.tap('#v5Close');
    await p.tap('#paceExit');
    await p.reload();
    await p.tap('#playDaily');
    assert.equal(await p.evaluate(()=>paceRun.target),target);
    await p.tap('#paceExit');
    assert.match(await p.textContent('#dailyScore'),/WPM/);
    await p.check('#testCase');
    await p.tap('[name=testDuration][value="60"]');
    await p.tap('#openInsights');
    assert.equal(await p.locator('[data-bin]').count(),7);
    await p.tap('[data-range="30"]');
    await p.tap('[data-metric=acc]');
    assert.equal(await p.locator('[data-bin]').count(),30);
    assert.equal(await p.locator('[data-bin]:enabled').count(),1);
    assert.equal(await p.locator('[data-letter]').count(),32);
    await p.tap('[data-letter="ş"]');
    assert.match(await p.textContent('#fingerDetail'),/Sağ serçe/);
    assert(await p.evaluate(()=>{
      const d=v5El('v5Dialog');
      const row=v5State.tests[0];
      const sample=validateSnapshot(buildSnapshot()).play.tests[0];
      if(!sample.keys||!sample.day||sample.keys.reduce((n,k)=>n+k[2],0)!==row.bad+1)return false;
      try{paceValidateHistory([{...sample,keys:[['a',3,4]]}]);return false;}catch{}
      return d.scrollWidth<=d.clientWidth && !keyInsights('en').weak.length;
    }));
    const keys=await p.evaluate(()=>keyInsights().weak.map(k=>k.c));
    await p.tap('#autoPractice');
    assert.deepEqual(await p.evaluate(()=>[isTraining(),cfg.timeVal,Object.keys(cfg.weights),!!state.trainingBlocked]),[true,30,keys,false]);
    console.log('PASS Heatmap, corrected key counts, language boundaries, backup checks and focused practice');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
