const assert=require('node:assert/strict');
require('./guide-browser.cjs')('calendar',async(p,check,open)=>{
  await p.evaluate(()=>{
    window.sample=(i,seed=i+1)=>{
      const d=new Date();d.setDate(d.getDate()-29+Math.floor(i/2));d.setHours(0,0,0,i);
      return {v:3,lang:'tr',flags:3,duration:60,seed,chars:5*(30+i),bad:0,fixed:0,edits:0,date:+d,splits:Array(6).fill(30+i)};
    };
    window.summary=()=>{
      const bins=insightCalendar(sample(0),30);
      const n=bins.reduce((s,b)=>s+b.count,0);
      return [v5State.tests.length,n,bins.filter(b=>b.count).length,bins.reduce((s,b)=>s+b.speed,0)/n];
    };
  });
  await check('T01 · 60 runs across 30 days, only 40 details',async()=>{
    const actual=await p.evaluate(()=>{for(let i=0;i<60;i++)paceStore(sample(i));return summary()});
    console.log(actual);assert.deepEqual(actual,[40,60,30,59.5]);
  });
  await check('T01 · oldest record retained once, seven days, weighted accuracy, DST',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      const r={...sample(0,100),date:sample(0).date-1+100,chars:500};
      paceStore(r);paceStore(r);
      const seven=insightCalendar(r,7);
      const oct=new Date(2026,9,26);
      const spring=new Date(2026,2,30);
      const bad={...sample(59,105),chars:10,bad:3};paceStore(bad);
      return [summary().slice(0,3),seven.reduce((n,b)=>n+b.count,0),insightCalendar(r,7).at(-1).acc,
        localDay(oct,-2),localDay(spring,-2)];
    }),[[41,62,30],14,100*892/895,'2026-10-24','2026-03-28']);
  });
  await check('T02 · migrate old backups, overlap A+B, repeat, partial coverage and conflicts',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      calendarReset();
      const a=buildSnapshot();delete a.calendarV1;
      a.play.tests=Array.from({length:20},(_,i)=>sample(i));
      const b=structuredClone(a);b.play.tests=b.play.tests.map((_,i)=>sample(i+10));
      applySnapshot(a);applySnapshot(b);applySnapshot(buildSnapshot());
      const before=summary(),copy=buildSnapshot();
      Object.values(copy.calendarV1.records)[0].chars++;
      let conflict=false;
      try{applySnapshot(copy)}catch{conflict=true}
      return [before.slice(0,3),summary()[1],conflict,calendarSnapshot().since];
    }),[[30,30,15],30,true,'2026-12-18']);
  });
  await check('T03 · retention, corrupt or oversized input and quota rollback',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      const copy=buildSnapshot(),old={...sample(1,103),date:Date.now()-36*86400000};
      const count=Object.keys(calendarMerge([],[old]).records).length;
      const invalid=[restoreFromText('{'),restoreFromText(' '.repeat(17*1024*1024))];
      copy.play.tests.push(sample(35));
      const orig=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,v){
        if(key.startsWith(CAL_PREFIX))throw new DOMException('test','QuotaExceededError');
        return orig.call(this,key,v);
      };
      try{invalid.push(restoreFromText(JSON.stringify(copy)))}finally{Storage.prototype.setItem=orig}
      return [count,invalid,summary()[1],diskTests().length];
    }),[0,[false,false,false],30,30]);
  });
  await check('T02 · two tabs completing different tests at once',async()=>{
    const q=await open();
    const rows=await p.evaluate(()=>[sample(44),sample(55)]);
    await Promise.all([p,q].map((page,i)=>page.evaluate(row=>paceStore(row),rows[i])));
    await p.waitForFunction(()=>diskTests().length===32);
    assert.equal(await p.evaluate(()=>summary()[1]),32);
  });
});
