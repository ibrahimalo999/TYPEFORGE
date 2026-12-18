const assert=require('node:assert/strict');
const launch=require('../scripts/launch-chromium.cjs');
const modes={
  test:['#enterTest'],daily:['#playDaily'],training:['#enterTraining','#mkStart'],
  classic:['#enterStory','#enterClassic'],
  chat:['#enterStory','[data-v5=chats]','[data-chat=asansor]'],
  adventure:['#enterStory','[data-v5=adventures]','[data-adventure=gece]']
};
(async()=>{
  const browser=await launch(),errors=[];
  try{
    for(const mobile of [false,true]){
      const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:900},
        isMobile:mobile,hasTouch:mobile,offline:true,locale:'tr-TR',reducedMotion:'reduce'});
      p.setDefaultTimeout(8500);
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('http://localhost/**',r=>r.fulfill({path:'TypeForge.html',contentType:'text/html;charset=utf-8'}));
      const click=selector=>mobile?p.tap(selector):p.click(selector);
      await p.goto('http://localhost/');
      await click('[data-lang=tr]');
      await p.waitForSelector('#langGate',{state:'hidden'});
      for(const [mode,actions] of Object.entries(modes)){
        if(mode!=='test')await p.reload();
        for(const selector of actions)await click(selector);
        const race=mode==='test'||mode==='daily';
        if(!race&&mobile)await click('#openKeyboard');
        // Keep the input handlers and timers for each real mode. Substitute only
        // a short, deterministic target and freeze the clock at 30 seconds.
        await p.evaluate(race=>{
          const words=['kalem','defter','bilgi','şçğüöı','devam'];
          if(race){
            Object.assign(paceRun,paceBuffer(words.concat(paceRun.words)));
            v5El('paceWords').replaceChildren();
            paceRun.pageIndex=undefined;
            pacePaint();
          }else{
            state.words.splice(0,words.length,...words);
            state.trainingGenerated=false;
            cfg.hardMode=false;
            renderWords();
            if(document.activeElement!==v5El('practiceInput'))document.activeElement.blur();
          }
          const now=Date.now();
          Date.now=()=>now;
          for(const key of 'kalem defter bilgi '){
            if(race)paceKey(key);
            else if(key===' ')handleSpace();
            else handleChar(key);
          }
          if(race){paceRun.start=now-30000;paceTick();}
          else {clearInterval(state.timerInterval);state.startTime=now-30000;updateLive();}
        },race);
        const speed=()=>p.textContent(race?'#paceLive':'#lwpm');
        const type=c=>mobile?p.keyboard.insertText(c):p.keyboard.press(c);
        assert.equal(await speed(),'7,6',mode);
        for(const [key,expected] of [['s','6'],['c','4,4'],['g','2,8']]){
          await type(key);
          assert.equal(await speed(),expected,mode+' '+key);
        }
        await p.keyboard.press('Backspace');
        assert.equal(await speed(),'4,4',mode+' delete');
        if(mobile)await type('ğ');
        else await p.evaluate(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ğ',bubbles:true})));
        assert.equal(await speed(),'4,8',mode+' corrected');
        if(race){
          const result=await p.evaluate(()=>{
            paceRun.start=Date.now()-paceRun.spec.duration*1000;
            paceTick();
            const row=v5State.tests.at(-1);
            return [row.bad,row.fixed,row.chars,row.splits.at(-1),paceScore(row).net,paceScore(raceDecode(raceLink(row))).net];
          });
          const end=mode==='test'?1.2:2.4;
          assert.deepEqual(result,[2,1,22,end,end,end]);
        }else{
          const result=await p.evaluate(()=>{
            finishTest();
            const h=loadHistory().at(-1);
            return [h.wpm,h.incorrectChars,h.correctChars,h.metricsVersion];
          });
          assert.deepEqual(result,[4.8,2,20,4],mode);
        }
        console.log('PASS',mobile?'touch input':'physical keyboard',mode,'ş/s ç/c ğ/g, deletion, correction and history');
      }
      await p.close();
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
