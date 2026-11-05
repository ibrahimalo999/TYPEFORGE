const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const version=JSON.parse(fs.readFileSync('package.json','utf8')).version;
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('TypeForge.html'));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1050}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('[data-lang="tr"]').click();await page.locator('#langGate').waitFor({state:'hidden'});
 assert.equal(await page.locator('.preview-tag').textContent(),version);await page.screenshot({path:'docs/screenshots/home-'+version+'.png',fullPage:true,animations:'disabled'});
 await page.locator('#enterStory').click();await page.evaluate(()=>{cfg.genre='dram';cfg.storyPunctuation='manual';cfg.storySymbols=['.','@','#','%'];cfg.storyNumberMode='selected';cfg.storyDigits=['3','4','7','9'];storyAnchorEntry=AI_ADAPTIVE[0];storyStartAction='restart';startNewTest();syncUIFromCfg();});
 assert.equal(await page.evaluate(()=>aiSQ.segs[0].e.scope),'adaptive');assert(!(await page.evaluate(()=>state.words.join(' '))).includes('{{details}}'));
 await page.screenshot({path:'docs/screenshots/story-'+version+'.png',fullPage:true,animations:'disabled'});await page.locator('[data-punct]').click();await page.screenshot({path:'docs/screenshots/punctuation-'+version+'.png',fullPage:true,animations:'disabled'});await page.locator('#storyOptionsCancel').click();
 await page.locator('[data-numbers]').click();await page.screenshot({path:'docs/screenshots/numbers-'+version+'.png',fullPage:true,animations:'disabled'});assert.deepEqual(errors,[]);
 await page.locator('#storyOptionsCancel').click();await page.locator('#homeBtn').click();await page.locator('[data-v5="adventures"]').click();await page.locator('[data-adventure="gece"]').click();await page.screenshot({path:'docs/screenshots/v5-adventure.png',fullPage:true,animations:'disabled'});assert.deepEqual(errors,[]);
 console.log('Final release label, adaptive start and five screenshots verified.');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
