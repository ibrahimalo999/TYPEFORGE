const assert=require('node:assert/strict');
require('./guide-browser.cjs')('boundaries',async(p,check)=>{
  await check('T03 · cancelling a storage preference never changes where a key is kept',async()=>{
    const saved=await p.evaluate(()=>{
      v5El('aiSession').checked=true;v5El('aiKey').value='dummy-pending-key';aiDirty=true;commitSettings();
      openSettings();v5El('aiSession').click();cancelSettings();
      v5El('aiModel').value='dry-run';aiDirty=true;commitSettings();
      return [v5El('aiSession').checked,!localStorage.tf_ai.includes('dummy-pending-key')];
    });
    assert.deepEqual(saved,[true,true]);
  });
  await check('T01 · daily survives eviction and partial coverage is shown',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      const s=dailyConfig(),r={...s,chars:50,edits:0,fixed:0,bad:0,splits:Array(6).fill(10),date:Date.now()-8000};
      paceStore(r);
      for(let i=0;i<45;i++){
        const next={...r,seed:i,chars:250,date:r.date+i+100};delete next.day;paceStore(next);
      }
      dailyRefresh();openInsights();drawInsights(30,'net');
      return [v5El('dailyScore').innerText,v5State.tests.some(t=>t.day),v5El('insightSummary').innerText.includes('Kısmi')];
    }),['Bugün 10 WPM',false,true]);
    await p.keyboard.press('Escape');
  });
  await check('T08 · local text is cleared and is never attached to a result or backup',async()=>{
    await p.click('#practiceMenu');await p.click('[data-choose]');await p.click('#ownPassage');
    const text='Sadece ekranda bir örnek.';
    await p.fill('#ownInput',text);await p.click('#clearText');assert.equal(await p.inputValue('#ownInput'),'');
    await p.fill('#ownInput',text);await p.click('#ownForm .action');
    const out=await p.evaluate(()=>{
      const n=timingRows().length,r=paceRun,target=r.target,old=v5State.tests.length;
      for(const c of target.trim())paceKey(c);
      r.start=Date.now()-61000;paceTick();
      return [old===v5State.tests.length,n===timingRows().length,JSON.stringify([localStorage,buildSnapshot()]).includes(target.trim())];
    });
    assert.deepEqual(out,[true,true,false]);
    await p.evaluate(()=>{paceHome();clearAllHistory();clearAllHistory()});
    assert.deepEqual(await p.evaluate(()=>[v5State.tests.length,Object.keys(calendarSnapshot().records).length,timingRows().length]),[0,0,0]);
  });
});
