const assert=require('node:assert/strict');
require('./guide-browser.cjs')('coaching',async(p,check)=>{
  await check('T10 · IME drafts, committed Turkish text and one Backspace',async()=>{
    assert.deepEqual(await p.evaluate(()=>{
      paceStart();const f=v5El('paceInput');
      f.dispatchEvent(new CompositionEvent('compositionstart'));
      for(const text of ['i','İ','İg','İğ']){
        f.value=text;f.dispatchEvent(new InputEvent('input',{inputType:'insertCompositionText',isComposing:true}));
      }
      const draft=paceRun.typed;
      f.dispatchEvent(new CompositionEvent('compositionend',{data:'İğ'}));
      for(const ch of 'de, ışık, şişe'){
        f.value=ch;f.dispatchEvent(new InputEvent('input',{inputType:'insertText',data:ch}));
      }
      const typed=paceRun.typed;
      f.dispatchEvent(new InputEvent('beforeinput',{inputType:'deleteContentBackward',cancelable:true}));
      const end=paceRun.typed;paceHome();return [draft,typed,end];
    }),['','İğde, ışık, şişe','İğde, ışık, şiş']);
  });
  await check('T07 · five comparable scores only, weighted accuracy, median and gaps',async()=>{
    const r=await p.evaluate(()=>{
      const cfg={v:3,duration:60,lang:'tr',flags:3},goal={group:paceGroup(cfg),input:'keyboard',net:60,acc:97};
      const tests=[46,49,48,52,50].map((net,i)=>({...cfg,chars:net*5+5*i,bad:i,inputKind:'keyboard'}));
      const last=tests.at(-1);
      const s=goalProgress([...tests,{...last,inputKind:'touch'},{...last,flags:0},{...last,repeated:true}],goal);
      return [s.net,s.speedGap,s.accuracy,s.count];
    });
    assert.deepEqual(r,[49,11,100*1265/1275,5]);
  });
  await check('T10 · focus, hints, separate map tabs and narrow or rotated layouts',async()=>{
    await p.evaluate(()=>{UI_LANG='en';tfLocalize();});
    await p.click('#openInsights');await p.click('#timeTab');
    assert(await p.isVisible('#timeMap'));await p.check('#fingerOpt');
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'openInsights');
    await p.click('#enterTraining');
    assert.match(await p.evaluate(()=>{
      state.words[0]='şişe';highlightNextKey();return v5El('fingerHint').textContent;
    }),/Suggested finger.*Ş.*Right pinky/);
    await p.click('#homeBtn');
    for(const [width,height] of [[320,650],[375,740],[740,375],[640,700]]){
      await p.setViewportSize({width,height});
      await p.evaluate(w=>{
        document.body.style.zoom=w===640?'2':'1';
        paceStart();paceKey('a');paceRun.start=Date.now()-125000;paceTick();
      },width);
      assert(await p.isVisible('#paceAgain'));
      assert(await p.evaluate(()=>v5El('pace').scrollWidth<=v5El('pace').clientWidth+1));
      assert(!await p.isVisible('#fingerHint'));
      if(width===320)await p.screenshot({path:'test-results/screenshots/coach-320.png'});
      await p.evaluate(()=>paceHome());
    }
  });
});
