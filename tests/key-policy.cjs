const assert=require('node:assert/strict');
require('./guide-browser.cjs')('key-policy',async(p,check)=>{
  await check('T07 · language, replay and version filters precede the 40-round window',async()=>{
    const data=await p.evaluate(()=>{
      const stats={I:{encounters:10,errors:3},İ:{encounters:40,errors:11},a:{encounters:9,errors:8}};
      const run={section:'training',date:new Date().toISOString(),characterStats:stats,language:'tr',characterStatsVersion:1};
      const list=[run,...Array(41).fill({...run,language:'en'}),{...run,replay:true},{...run,characterStatsVersion:2}];
      const saved=loadHistory;loadHistory=()=>list;
      try{return [aiWeakLetters(),keyInsights().weak].map(keys=>keys.map(k=>k.c))}finally{loadHistory=saved}
    });
    assert.deepEqual(data,[['i','ı','a'],['i','ı','a']]);
  });
  await check('Session key, endpoint consent, backup exclusion, deletion',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      const dummy='fake-local-test-key';
      v5El('aiKey').value=dummy;v5El('aiSession').checked=true;aiDirty=true;commitSettings();
      const ok=[aiCfg().key===dummy,!JSON.stringify(buildSnapshot()).includes(dummy),!localStorage.tf_ai.includes(dummy)];
      const ep=aiCfg().ep;v5El('aiEp').value='https://example.invalid/';aiDirty=true;
      let asked=0;window.confirm=()=>{asked++;return false;};
      ok.push(!commitSettings(),asked===1,aiCfg().ep===ep);
      v5El('aiForget').click();
      return [...ok,aiCfg().key==='',!JSON.stringify(sessionStorage).includes(dummy)];
    }),Array(8).fill(true));
  });
});
