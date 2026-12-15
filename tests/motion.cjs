const assert = require('node:assert/strict');
const fs = require('node:fs');
const launch = require('../scripts/launch-chromium.cjs');

(async () => {
  const browser = await launch();
  const errors = [];
  try {
    const p = await browser.newPage({ offline: true, viewport: {width:390,height:844} });
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(12000);
    await p.route('http://localhost/**', route => route.fulfill({path:'TypeForge.html',contentType:'text/html;charset=utf-8'}));
    await p.goto('http://localhost/');
    await p.click('[data-lang=tr]');
    await p.waitForSelector('#langGate',{state:'hidden'});
    const row = {
      v:2, lang:'tr', flags:3, chars:945, bad:12, fixed:3, edits:4, seed:11,
      date:Date.UTC(2026,11,15), splits:[78,82,81,89,92,85,86,95,94,91,92,93.3]
    };
    const start = await p.evaluate(row => {
      v5State.tests.push(row);
      paceHistory();
      document.querySelector('[data-pace-row]').click();
      return [Array.from(document.querySelectorAll('.pace-value'),el=>el.textContent),
        getComputedStyle(document.querySelector('.pace-plot .tf-sweep')).animationName];
    },row);
    assert.deepEqual(start,[['0','%0','0','0'],'tfTrace']);
    // The net value can round to its final decimal before the gross value.
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('.pace-value'))
      .every(el=>!scoreFrames.has(el)));
    assert.deepEqual(await p.locator('.pace-value').allTextContents(),['93,3','%98,7','94,5','12']);
    assert(await p.evaluate(()=>!document.querySelector('.pace-report canvas') &&
      v5El('paceCard')===document.querySelector('.pace-report').lastElementChild));
    await p.click('#paceCard');
    assert.equal(await p.isChecked('#v5CardName'),false);
    const labels = await p.evaluate(async row=>{
      await v5CardFonts();
      const canvas=document.createElement('canvas');
      canvas.width=1200;
      canvas.height=750;
      const ctx=canvas.getContext('2d');
      const draw=result=>{
        const labels={};
        ctx.fillText=function(value,x,y){
          labels[value]={font:this.font,x,y,width:this.measureText(value).width};
        };
        v5DrawCard(canvas,result);
        return labels;
      };
      return [draw({pace:row}),draw({wpm:87,acc:100,rawWpm:91,elapsed:60}),draw({wpm:87,acc:99})];
    },row);
    for(const [card,speed,accuracy] of [[labels[0],'93,3','%98,7'],[labels[1],'87','%100']]){
      assert(card['NET WPM'] && card['DOĞRULUK ORANI']);
      assert.equal(card[speed].font,card[accuracy].font);
      assert.equal(card[speed].y,card[accuracy].y);
      assert(card[accuracy].x+card[accuracy].width<=1140);
      assert(!Object.keys(card).some(key=>/TF6|Puanlama/.test(key)));
    }
    assert(Object.keys(labels[0]).some(key=>/^Ham WPM\s+94,5$/.test(key)));
    assert(Object.keys(labels[1]).some(key=>/^Ham WPM\s+91$/.test(key)));
    assert(!Object.keys(labels[2]).some(key=>/^Ham WPM/.test(key)));
    const pictures = new Set();
    for (const [i,button] of (await p.locator('.tf-looks button').all()).entries()) {
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
      const [download] = await Promise.all([p.waitForEvent('download'),p.click('#v5PNG')]);
      const bytes=fs.readFileSync(await download.path());
      assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1200,750]);
      pictures.add(bytes.toString('base64'));
      fs.writeFileSync('test-results/screenshots/card-'+i+'.png',bytes);
    }
    assert.equal(pictures.size,3);
    for(const width of [320,390,768]){
      await p.setViewportSize({width,height:800});
      assert(await p.evaluate(()=>['v5Dialog','pace'].every(id=>v5El(id).scrollWidth<=v5El(id).clientWidth+1)));
    }
    await p.click('#v5Close');
    await p.click('#paceExit');
    const first = await p.evaluate(()=>{
      const entry={wpm:73,acc:95,elapsed:60,mode:'test',date:new Date().toISOString(),wpmSamples:[51,73,65,73]};
      openHistoryDetail(entry);
      openHistoryDetail({...entry,wpm:84,acc:97});
      return [v5El('hdWpm').textContent,v5El('hdAcc').textContent,
        getComputedStyle(document.querySelector('#hdGraph .tf-sweep')).animationName];
    });
    assert.deepEqual(first,['0','0%','tfTrace']);
    await p.waitForFunction(()=>v5El('hdAcc').textContent==='97%'&&v5El('hdWpm').textContent==='84');
    await p.click('#histDetailCloseBtn');
    await p.click('#enterTest');
    await p.evaluate(()=>{
      for(const c of paceRun.target.slice(0,172))paceKey(c);
      for(let i=0;i<42;i++)paceKey('Backspace');
    });
    await p.waitForFunction(()=>!v5El('paceTrack').getAnimations({subtree:true}).length);
    assert(await p.evaluate(()=>{
      const pos=v5El('paceCaret').getBoundingClientRect();
      const anchor=document.querySelector('#paceCurrent b').getBoundingClientRect();
      const view=v5El('paceView').getBoundingClientRect();
      return Math.abs(pos.x-anchor.x)<1.1 && Math.abs(pos.y-anchor.y)<1.1 &&
        pos.top>=view.top && pos.bottom<=view.bottom;
    }));
    await p.evaluate(()=>paceHome());
    for(const motion of ['calm','lively']){
      await p.emulateMedia({reducedMotion:motion==='lively'?'reduce':'no-preference'});
      const values = await p.evaluate(({row,motion})=>{
        v5State.motion=motion;
        v5ApplyLook();
        paceResult(row,null,true);
        return [document.querySelector('.pace-value').textContent,
          getComputedStyle(document.querySelector('.pace-plot .tf-sweep')).animationName,
          document.querySelectorAll('.v5-confetti').length];
      },{row,motion});
      assert.deepEqual(values,['93,3','none',0]);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS Count-up, chart replay, three offline cards, mobile layout, caret and reduced motion');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
