const fs = require('node:fs');
const launch = require('../scripts/launch-chromium.cjs');
module.exports = async (suite, tests)=>{
  const browser=await launch(), errors=[], checks=[];
  try {
    const ctx=await browser.newContext({offline:true,timezoneId:'Europe/Berlin'});
    ctx.setDefaultTimeout(20000);
    ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)&&console.error(e.message)));
    await ctx.route('http://localhost/**',r=>r.fulfill({path:'TypeForge.html',contentType:'text/html;charset=utf-8'}));
    const open=async(lang='tr')=>{
      const p=await ctx.newPage();
      if(suite==='calendar')await p.clock.setFixedTime(new Date('2026-12-18T11:30:00Z'));
      await p.goto('http://localhost/');
      if(!(await p.evaluate(()=>localStorage.getItem('tf_lang'))))await p.click('[data-lang='+lang+']');
      await p.waitForSelector('#langGate',{state:'hidden'});
      return p;
    };
    await tests(await open(), async(name,test)=>{
      await test();
      if(errors.length)throw Error(errors.join('\n'));
      checks.push(name);console.log('PASS',name);
    },open);
    fs.mkdirSync('test-results',{recursive:true});
    fs.writeFileSync('test-results/'+suite+'-results.json',JSON.stringify({passed:checks.length,checks},null,2));
  } finally {await browser.close();}
};
