const assert=require('node:assert/strict');
require('./guide-browser.cjs')('scoring',async(p,check)=>{
  await check('T04 · 32 codes, current and historical calculations',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      let count=0;
      for(const lang of ['tr','en'])for(const duration of PACE_DURATIONS)for(let flags=0;flags<4;flags++){
        const spec={lang,duration,flags,seed:4,v:3,chars:250,bad:10};
        const other=paceDecode(paceEncode(spec));
        if(paceGroup(other)===paceGroup(spec)&&paceWords(spec).join(' ')===paceWords(other).join(' '))count++;
      }
      return [count,...[1,2,3].map(v=>paceScore({v,chars:250,bad:10},60)),PRACTICE_VERSION];
    }),[32,{gross:50,net:40,accuracy:80},{gross:50,net:48,accuracy:96},{gross:50,net:40,accuracy:96},4]);
  });
  await check('T05 · position versus edits, separator and empty test',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      const r=paceBuffer(['ab','cd']);
      for(const c of ['a','x','Backspace','x','Backspace','b',' ','Backspace',' ','x'])paceType(r,c);
      paceStart();paceKey('a');paceKey('Backspace');paceRun.start=Date.now()-121000;paceTick();
      return [paceCount(r),r.edits,v5State.tests.length];
    }),[{chars:4,bad:1,fixed:1},3,0]);
  });
  await check('T09 · ineligibility is explained without ranking local data',async()=>{
    assert.match(await p.evaluate(()=>rankingReason({v:3,duration:30,flags:0})),/60/);
    assert.match(await p.evaluate(()=>rankingReason({v:3,duration:60,flags:3,chars:1600,bad:0})),/1.500/);
  });
});
