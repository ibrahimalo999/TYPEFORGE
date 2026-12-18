const launch=require('../scripts/launch-chromium.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const {DB}=require('./profile-db.cjs')();
(async()=>{
 const source=fs.readFileSync('build/worker/server/index.js','utf8');
 const worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
 const base='https://app.test';
 for(const name of ['index.html','sw.js','icon-192.png','icon-512.png','manifest.webmanifest']){
   const actual=await worker.fetch(new Request(base+'/'+name),{DB});
   assert.deepEqual(Buffer.from(await actual.arrayBuffer()),fs.readFileSync('build/web/'+name));
 }
 const browser=await launch();
 const errors=[];
 try{
  async function pageFor(user,width,lang,hash=''){
    const page=await browser.newPage({viewport:{width,height:width>800?1000:790},isMobile:width<800,hasTouch:true,
      locale:lang==='tr'?'tr-TR':'en-US',serviceWorkers:'block',reducedMotion:'reduce',offline:true});
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
    page.setDefaultTimeout(12500);
    await page.route(base+'/**',async route=>{
      const r=route.request(),headers={...r.headers()};
      if(user)headers['oai-authenticated-user-id']=user;
      const req=new Request(r.url(),{method:r.method(),headers,body:r.postData()||undefined});
      const out=await worker.fetch(req,{DB});
      await route.fulfill({status:out.status,headers:Object.fromEntries(out.headers),body:Buffer.from(await out.arrayBuffer())});
    });
    await page.goto(base+'/'+hash);
    if(!hash){
      if(!user){
        assert(await page.isVisible('#entryGate'));
        assert(!await page.isVisible('#langGate'));
        await page.tap('#entryGuest');
      }
      await page.waitForSelector('#entryGate',{state:'hidden'});
      await page.tap('[data-lang='+lang+']');
      await page.waitForSelector('#langGate',{state:'hidden'});
      await page.locator('[data-v5=profile]').first().tap();
    }
    await page.waitForSelector('.tf-person');
    return page;
  }
  async function shot(p,id){
    await p.waitForTimeout(170);
    const overflow=await p.evaluate(()=>{
      const d=document.getElementById('v5Dialog');
      return d.scrollWidth-d.clientWidth;
    });
    assert(overflow<=1,'Overflow in '+id+' '+overflow);
    await p.screenshot({path:'test-results/screenshots/profile-'+id+'.png',animations:'disabled'});
  }
  async function create(p,handle){
    await p.fill('#v5Name','İpek');
    await p.fill('#pfFamily','Yıldız');
    await p.fill('#pfHandle',handle);
    await p.check('#pfListed');await p.check('#pfRanked');
    await p.tap('#v5ProfileSave');
    await p.waitForSelector('#pfShare',{state:'attached'});
    await p.evaluate(()=>document.querySelector('#v5Dialog').scrollTop=0);
  }
  const guest=await pageFor(null,360,'tr');
  await shot(guest,'guest');
  assert.match(await guest.locator('a[target="_top"]').first().getAttribute('href'),/^\/signin-with-chatgpt\?/);
  await guest.setInputFiles('#pfFile','pwa/icon-192.png');
  await guest.waitForSelector('.pf-face img');
  await guest.fill('#v5Name','Deniz');await guest.fill('#pfFamily','Can');
  await guest.tap('#v5ProfileSave');
  await guest.reload();
  assert(!await guest.isVisible('#entryGate'));
  await guest.waitForSelector('#v5Avatar img');
  assert.equal(await guest.evaluate(()=>v5State.family),'Can');
  await guest.close();
  console.log('PASS Worker assets, guest mode, private local photo with surname and reload');
  const p=await pageFor('alice',1300,'tr');
  await p.setInputFiles('#pfFile','pwa/icon-192.png');await p.waitForSelector('.pf-face img');
  await create(p,'@İpek.42');
  await shot(p,'desktop');
  await p.tap('#v5Close');
  await p.tap('#playDaily');
  await p.evaluate(()=>{
    const r=paceRun;
    paceKey(r.target[0]);
    for(let i=1;i<305;i++)paceType(r,r.target[i]);
    r.start=Date.now()-60100;paceTick();
  });
  await p.waitForFunction(()=>tfCommunity.rows.length===1);
  await p.tap('#paceExit');
  await p.locator('[data-v5=profile]').first().tap();
  await p.tap('[data-pftab=history]');
  assert.equal(await p.locator('[data-result]').count(),1);
  await p.tap('[data-result]');await p.waitForSelector('#paceAgain');
  const mobile=await pageFor('alice',375,'tr');
  await shot(mobile,'mobile');
  await mobile.tap('[data-pftab=history]');
  assert.match(await mobile.innerText('#pf-panel-history'),/61 WPM/);
  await mobile.tap('[data-kind=training]');assert.equal(await mobile.locator('[data-result]').count(),0);
  await mobile.tap('[data-kind=test]');
  await shot(mobile,'history');
  await mobile.tap('[data-result]');await mobile.waitForSelector('#paceAgain');
  console.log('PASS Real SQLite-backed save, Turkish handle normalization, anonymous score isolation, second-device history');
  const other=await pageFor('bob',360,'tr');
  await other.fill('#pfHandle','ipek.42');
  await other.waitForSelector('#pfCheck.pf-error');
  await create(other,'ipek_2');
  await other.tap('[data-pftab=board]');
  await other.waitForSelector('[data-visit="ipek.42"]');
  await shot(other,'board');
  await other.tap('[data-visit="ipek.42"]');
  await other.tap('#pfFollow');
  await other.getByText('Takibi bırak',{exact:true}).waitFor();
  await other.tap('[data-pftab=people]');
  await other.tap('[data-list=following]');
  await other.waitForSelector('#pf-panel-people [data-visit="ipek.42"]');
  await p.tap('#paceExit');await p.locator('[data-v5=profile]').first().tap();
  await p.tap('[data-pftab=people]');
  await p.fill('#pfSearch','ipek_');
  await p.tap('[data-visit="ipek_2"]');
  await p.tap('#pfFollow');
  await p.getByText('Takibi bırak',{exact:true}).waitFor();
  await p.tap('[data-pftab=people]');await p.waitForSelector('[data-visit="ipek_2"]');
  const publicPage=await pageFor(null,320,'en','#@ipek.42');
  await publicPage.waitForSelector('#pfCopy');
  assert.match(await publicPage.innerText('#pfPublic'),/İpek Yıldız/);
  assert.equal(await publicPage.locator('[data-result]').count(),0);
  await shot(publicPage,'public');
  assert.deepEqual(errors,[]);
  console.log('PASS Handle check, leaderboard, profile link, follow, mutual friends and responsive public profile');
  for(const page of [p,mobile,other,publicPage])await page.close();
  await verifyPrivateProfile();

  async function verifyPrivateProfile(){
    const p=await pageFor('test-a',320,'en');
    await p.fill('#v5Name','A person');
    await p.fill('#pfFamily','Smith');
    await p.fill('#pfHandle','Test_handle_123456789012345678');
    await p.tap('#v5ProfileSave');
    await p.waitForSelector('#pfDelete',{state:'attached'});
    assert.equal(await p.locator('#pfShare').count(),0);
    assert.equal(await p.evaluate(()=>tfCardName()),'@test_handle_123456789012345678');
    assert.equal(await p.evaluate(()=>tfCommunity.profile.listed),0);
    await shot(p,'small-private');
    await p.tap('#v5Close');
    await p.tap('#enterTraining');await p.tap('#mkStart');
    await p.keyboard.insertText(await p.evaluate(()=>state.words[0][0]));
    await p.tap('#stopPractice');
    await p.waitForFunction(()=>tfCommunity.rows.length===1);
    await p.tap('#homeBtn');
    const q=await pageFor('test-a',390,'en');
    await q.tap('[data-pftab=history]');
    assert.match(await q.innerText('#pf-panel-history'),/Key training/);
    await q.tap('[data-result]');
    await q.tap('#pfReturn');
    await q.tap('[data-pftab=edit]');
    await q.check('#pfListed');await q.tap('#v5ProfileSave');
    await q.waitForSelector('#pfShare',{state:'attached'});
    await p.locator('[data-v5=profile]').first().tap();
    await p.fill('#v5Name','Stale name');
    await p.tap('#v5ProfileSave');
    await p.waitForSelector('#pfMsg.pf-error');
    assert.match(await p.innerText('#pfMsg'),/Reload/);
    q.on('dialog',dialog=>dialog.accept());
    await q.tap('#pfDelete');
    await q.waitForFunction(()=>!tfCommunity.profile);
    assert.equal(await q.evaluate(()=>tfCommunity.rows.length),0);
    assert.equal(await q.evaluate(()=>document.getElementById('pfHandle').value),'');
    assert.equal((await q.evaluate(()=>tfRequest('me'))).profile,null);
    assert.deepEqual(errors,[]);
    console.log('PASS 320px English, 30-character user, private by default, cross-device training, concurrent revision edit, delete');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack?.slice(0,1200));process.exitCode=1;});
