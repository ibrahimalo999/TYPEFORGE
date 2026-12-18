const fs=require('node:fs');
const http=require('node:http');
const assert=require('node:assert/strict');
const launch=require('../scripts/launch-chromium.cjs');
const mime={'index.html':'text/html; charset=utf-8','sw.js':'text/javascript','manifest.webmanifest':'application/manifest+json','icon-192.png':'image/png','icon-512.png':'image/png'};
const server=http.createServer((req,res)=>{
  const name=req.url==='/'?'index.html':req.url.slice(1);
  if(!Object.hasOwn(mime,name)){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',mime[name]);res.end(fs.readFileSync('build/web/'+name));
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/';
  const browser=await launch();
  try{
    const errors=[];
    const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:375,height:790},locale:'tr-TR'});
    const p=await ctx.newPage();
    p.setDefaultTimeout(15000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(base);
    assert(await p.isVisible('#entryGate'));
    assert(!await p.isVisible('#langGate'));
    assert(await p.isDisabled('#entryGoogle'));
    assert.equal(await p.evaluate(()=>localStorage.getItem('tf_lang')),null);
    await p.keyboard.press('Escape');
    assert(await p.isVisible('#entryGate'));
    await p.tap('#entryGuest');
    assert(await p.isVisible('#langGate'));
    await p.click('[data-lang=tr]');
    await p.locator('#langGate').waitFor({state:'hidden'});
    await p.waitForFunction(()=>!!navigator.serviceWorker?.controller);
    assert(await p.isVisible('#installApp'));
    assert(await p.evaluate(async()=>{
      const manifest=await (await fetch('./manifest.webmanifest')).json();
      return manifest.display==='standalone' && manifest.icons.length>=2 &&
        (await Promise.all(manifest.icons.map(async i=>(await fetch(i.src)).ok))).every(Boolean);
    }));
    const download=fs.readFileSync('TypeForge.html','utf8');
    assert(!download.includes('<link rel="manifest"'));
    await ctx.setOffline(true);
    // Real cache, no routing or offline fixtures. Stop the HTTP server too.
    server.close();
    await p.reload();
    assert(await p.isVisible('#enterTest'));
    assert.equal(await p.evaluate(()=>navigator.onLine),false);
    console.log('PASS Hosted app, icons, manifest and service worker reload without network or server');
    await p.tap('#enterStory');
    await p.tap('[data-v5=chats]');
    await p.tap('[data-chat=asansor]');
    await p.tap('#openKeyboard');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'practiceInput');
    const initial=await p.evaluate(()=>state.words[0][0]);
    await p.keyboard.insertText(initial);
    assert.equal(await p.evaluate(()=>state.currentInput),initial);
    await p.keyboard.press('Backspace');
    assert.equal(await p.evaluate(()=>state.currentInput),'');
    await p.keyboard.insertText(initial);
    await p.tap('#stopPractice');
    assert.equal(await p.evaluate(()=>state.status),'finished');
    await p.tap('#homeBtn');
    await p.tap('#enterTraining');
    await p.tap('#mkStart');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'practiceInput');
    await p.keyboard.insertText(await p.evaluate(()=>state.words[0][0]));
    assert.equal(await p.evaluate(()=>state.status),'running');
    await p.tap('#stopPractice');
    await p.tap('#homeBtn');
    await p.tap('#playDaily');
    await p.keyboard.insertText('ğ');
    await p.evaluate(()=>{
      const f=v5El('paceInput');
      f.dispatchEvent(new InputEvent('beforeinput',{inputType:'deleteContentBackward',cancelable:true}));
      f.dispatchEvent(new CompositionEvent('compositionstart'));
      for(const text of ['ş','şi']){
        f.value=text;
        f.dispatchEvent(new InputEvent('input',{inputType:'insertCompositionText',data:text,isComposing:true}));
      }
      f.dispatchEvent(new CompositionEvent('compositionend',{data:'şi'}));
    });
    assert.equal(await p.evaluate(()=>paceRun.typed),'şi');
    assert.deepEqual(errors,[]);
    console.log('PASS Mobile keyboard insertion, composition, correction, training, chat and daily test offline');
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
