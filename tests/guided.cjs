const assert=require('node:assert/strict');
require('./guide-browser.cjs')('guided',async(p,check)=>{
  await check('T07 · adjacent NFC pairs, language, repeatability and manual restrictions',async()=>{
    const result=await p.evaluate(()=>{
      const data=[];
      for(const [lang,key] of [['tr','aş'],['tr','ığ'],['tr','i'],['tr','ı'],['en','th']]){
        const plan={lang,key,seed:44};
        const a=practiceMaterial(plan),b=practiceMaterial(plan);
        const folded=a[1].slice(0,20).map(w=>keyLower(w,lang));
        const matching=folded.filter(w=>w.includes(key));
        data.push([a[1].join()===b[1].join(),new Set(matching).size>=5,
          folded.every((w,i)=>w!==folded[i-1]&&folded.filter(t=>t===w).length<=2),
          a[0].join(' ')!==a[3].join(' '),keyLower(a[2].join(' '),lang).includes(key)]);
      }
      return [data,keyLower('Iİıi','tr'),keyLower('Ii','en'),hasTarget('şapka','aş','tr'),hasTarget('tas\u0327','aş','tr'),
        practiceMaterial({lang:'tr',key:'aş',seed:5},new Set('aş'))===null];
    });
    assert.deepEqual(result,[Array(5).fill(Array(5).fill(true)),'ıiıi','ii',false,true,true]);
  });
  await check('T08 · pause and resume an offline 60/90/90/60 course, no score or daily changes',async()=>{
    const observed=await p.evaluate(()=>{
      const before=[dailyConfig(),exportManual(),cfg.timeVal,v5State.tests.length];
      const plan=newPracticePlan('tr','aş','manual',0);
      beginPracticeStep(plan);
      const seconds=[];
      for(let i=0;i<4;i++){
        const run=paceRun;seconds.push(run.spec.duration);
        for(const c of run.target.slice(0,8))paceKey(c);
        run.start=Date.now()-100000;paceTick();
        if(i<3){
          paceHome();
          const next=readPracticePlan('tr');
          if(next.step!==i+1)throw Error('incorrect checkpoint');
          beginPracticeStep(next);
        }
      }
      return [before,[dailyConfig(),exportManual(),cfg.timeVal,v5State.tests.length],seconds,v5El('paceBody').innerText];
    });
    assert.deepEqual(observed[0],observed[1]);assert.deepEqual(observed[2],[60,90,90,60]);
    assert.match(observed[3],/Bu ölçümde/);
  });
});
