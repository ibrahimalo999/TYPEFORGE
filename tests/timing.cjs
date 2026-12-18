const assert=require('node:assert/strict');
require('./guide-browser.cjs')('timing',async(p,check)=>{
  await check('T06 · clean samples, blur, edits, repeats, IME and a 2500 ms pause',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      const sample=(skip='')=>{
        const m=timingRun('tr','speed','keyboard');
        timingMark(m,'b','b',0,100);timingMark(m,'a','a',1,300);
        if(skip==='blur')timingBreak(m);
        timingMark(m,'ş','ş',2,skip==='pause'?2800:760,!['repeat','ime'].includes(skip));
        timingMark(m,'e','x',3,900);timingMark(m,'e','e',3,1050);
        timingMark(m,'f','f',4,1200);timingMark(m,'g','g',5,1360);
        return ['ba','aş','şe','ef','fg'].map(c=>histMedian(m.data.cells[c]?.hist));
      };
      return ['','blur','repeat','ime','pause'].map(sample);
    }),[[200,460,null,null,160],...Array(4).fill([200,null,null,null,160])]);
  });
  await check('T06 · matched population only, specific pairs and errors before rhythm',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      const rows=Array.from({length:3},()=>{
        const s=timingRun('tr','speed','keyboard').data;
        s.cells={ab:{hist:{200:22}},'aş':{hist:{460:4}},'eş':{hist:{215:4}},'ş':{hist:{320:9}}};
        return s;
      });
      const group={lang:'tr',task:'speed',input:'keyboard'};
      const before=timingSummary(rows,group);
      const isolated=timingSummary(rows,{...group,input:'touch'});
      rows.forEach(r=>r.cells.i={n:8,err:1,hist:{}});
      const after=timingSummary(rows,group);
      return [before.base,before.candidates[0].key,before.candidates[0].ms,isolated.ready,after.candidates[0].reason];
    }),[200,'aş',460,false,'error']);
  });
  await check('T06/T08 · opt-in does not alter scoring, invite, backup or API data',async()=>{
    const r=await p.evaluate(()=>{
      const run=()=>{
        paceStart(null,{v:3,duration:60,lang:'tr',flags:3});
        paceRun.target='baş abc ';paceRun.words=['baş','abc'];
        for(const k of 'baş axc')paceKey(k);
        const counts=paceCount(paceRun);
        paceRun.start=Date.now()-61000;paceTick();
        const row=v5State.tests.at(-1);
        const sent=tfSummary(row,true);
        return [counts,paceScore(row),Object.keys(sent),JSON.stringify([sent,buildSnapshot(),paceEncode(row)]).includes('hist"')];
      };
      const off=run(),empty=timingRows().length;
      setTiming(true);const on=run(),stored=timingRows().length;
      setTiming(false);const after=timingRows().length;deleteTiming();
      return [off,on,empty,stored,after,timingRows().length];
    });
    assert.deepEqual(r[0],r[1]);assert.equal(r[1][3],false);
    assert.deepEqual(r.slice(2),[0,1,1,0]);
  });
});
