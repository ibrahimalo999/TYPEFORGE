const assert=require('node:assert/strict');
require('./guide-browser.cjs')('temporary',async(p,check)=>{
  await p.evaluate(()=>{
    cfg.section='training';cfg.mode='time';cfg.timeVal=90;cfg.weights={k:3};
    importManual({...exportManual(),letters:['j','k','l','ş','i'],digits:['2','7'],numberMode:'selected',symbols:['.'],caseMode:'mixed',lenMin:2,lenMax:9});
    saveCfg();
  });
  const read=()=>p.evaluate(()=>[cfg.timeVal,cfg.weights,exportManual(),JSON.parse(localStorage.tf_manual),JSON.parse(localStorage.tf_cfg).timeVal]);
  const before=await read();
  const start=()=>p.evaluate(()=>{startTargetedTraining(['a','ş']);return [cfg.timeVal,buildSnapshot().cfg.timeVal,buildSnapshot().manual.digits]});
  await check('T07 · cancel preserves the saved hand, numbers, symbols and weights',async()=>{
    assert.deepEqual(await start(),[30,90,['2','7']]);
    await p.click('#homeBtn');assert.deepEqual(await read(),before);
  });
  await check('T07 · finish restores the original without changing the recorded exercise',async()=>{
    await start();await p.evaluate(()=>{handleChar(state.words[0][0]);finishTest()});
    assert.deepEqual(await read(),before);
    await p.evaluate(()=>openHome());
  });
  await check('T07 · reload keeps saved preferences, deliberate save replaces them',async()=>{
    await start();await p.reload();assert.deepEqual(await read(),before);
    await start();await p.click('#keepPractice');await p.reload();
    assert.equal((await read())[0],30);
  });
});
