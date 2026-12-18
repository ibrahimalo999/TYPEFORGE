const fs=require('node:fs');
const http=require('node:http');
const assert=require('node:assert/strict');
const launch=require('../scripts/launch-chromium.cjs');
const mime={'index.html':'text/html; charset=utf-8','sw.js':'text/javascript','manifest.webmanifest':'application/manifest+json','icon-192.png':'image/png','icon-512.png':'image/png'};
// Serve two generated worker versions without touching the user's browser or live site.
let version=1;
const server=http.createServer((req,res)=>{
  const name=req.url==='/'?'index.html':req.url.slice(1);
  if(!Object.hasOwn(mime,name)){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',mime[name]);
  const file=fs.readFileSync('build/web/'+name);
  res.end(name==='sw.js'?file.toString().replace('const key = prefix +',"const key = prefix + 'v"+version+":' +"):file);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await launch();
  try{
    const errors=[];
    const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:375,height:790},locale:'tr-TR'});
    const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000);
    await p.goto('http://127.0.0.1:'+server.address().port+'/');
    await p.tap('#entryGuest');await p.click('[data-lang=tr]');
    await p.waitForFunction(()=>!!navigator.serviceWorker?.controller);
    await p.tap('#enterTest');await p.keyboard.insertText('a');
    version=2;
    await p.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()});
    await p.waitForFunction(()=>!!pendingWorker);
    assert.equal(await p.evaluate(()=>paceRun.typed),'a');assert(!await p.isVisible('#updateApp'));
    await p.evaluate(()=>{paceRun.start=Date.now()-125000;paceTick()});
    assert(await p.isVisible('#updateApp'));
    await Promise.all([p.waitForEvent('load'),p.tap('#updateApp')]);
    assert(await p.isVisible('#enterTest'));
    console.log('PASS T10 · live worker upgrade waits through the round and reloads only after consent');
    await ctx.setOffline(true);
    await p.reload();assert(await p.isVisible('#enterTest'));
    assert.deepEqual(await p.evaluate(()=>{
      const cfg={lang:'tr',flags:3,duration:60,v:3};
      for(let i=0;i<60;i++){
        const d=new Date();d.setDate(d.getDate()-29+Math.floor(i/2));d.setHours(0,0,0,i);
        paceStore({...cfg,seed:i+1,chars:5*(30+i),bad:0,fixed:0,edits:0,date:+d,splits:Array(6).fill(30+i)});
      }
      const bins=insightCalendar(cfg,30);
      return [bins.reduce((s,b)=>s+b.count,0),bins.filter(b=>b.count).length,bins.reduce((s,b)=>s+b.speed,0)/60];
    }),[60,30,59.5]);
    console.log('PASS T01 · cache-only PWA calendar, 60/30/59.5');
    const result=await p.evaluate(async()=>{
      const row=v5State.tests.at(-1);
      const calls=[];
      const a={account:'A',xp:0},b={account:'B',xp:0};
      let online=false;
      tfRequest=async(path,body)=>{
        if(!online)throw Error('offline');
        if(path==='sync')calls.push(body);
        return {account:tfCommunity.profile.account,rows:[]};
      };
      tfResult(row,true);
      const guest=tfPending(a).length;
      tfCommunity.profile=a;tfResult(row,true);await tfInFlight?.catch(()=>{});
      tfResult(row,true);await tfInFlight?.catch(()=>{});
      const pending=tfPending(a).length;
      tfCommunity.profile=b;online=true;await tfFlush();
      const wrong=calls.length;
      tfCommunity.profile=a;await tfFlush();await tfFlush();
      return [guest,pending,wrong,calls.length,calls[0]?.account,calls[0]?.rows?.length,tfPending(a).length];
    });
    assert.deepEqual(result,[0,1,0,1,'A',1,0]);assert.deepEqual(errors,[]);
    console.log('PASS T08 · guest, disconnected A, B, A, retry no duplicate (stubbed transport)');
  } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
