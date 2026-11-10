const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
(async () => {
  const html = fs.readFileSync(path.resolve(process.argv[2] || 'TypeForge.html'));
  const server = http.createServer((req, res) => {res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox']});
  try {
    const page = await browser.newPage({viewport: {width: 1440, height: 1000}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.locator('[data-lang="tr"]').click();
    const report = await page.evaluate(() => ({
      genres: AI_GENRES,
      seedCounts: Object.fromEntries(Object.entries(typeof AI_SEEDS==='undefined'?{}:AI_SEEDS).map(([g,s]) => [g,s.length])),
      editedCounts: Object.fromEntries(Object.entries(typeof EDITED_STORIES==='undefined'?{}:EDITED_STORIES).map(([g,s]) => [g,s.length])),
      fallbackCount: typeof AI_FB==='undefined'?0:AI_FB.length,
      sourceCount: typeof TF_STORY_PACK==='undefined'?null:TF_STORY_PACK.length,
      expansionCount: typeof TF_STORY_EXPANSION==='undefined'?0:TF_STORY_EXPANSION.length,
      totalSourceCount: typeof TF_STORY_PACK==='undefined'?null:TF_STORY_PACK.length+(typeof TF_STORY_EXPANSION==='undefined'?0:TF_STORY_EXPANSION.length),
      englishSourceCount: typeof TF_EN_STORIES==='undefined'?0:TF_EN_STORIES.length,
      combinedSourceCount: TF_STORY_PACK.length+TF_STORY_EXPANSION.length+(typeof TF_EN_STORIES==='undefined'?0:TF_EN_STORIES.length),
      englishStoryCounts: typeof TF_EN_STORIES==='undefined'?{}:Object.fromEntries(AI_GENRES.map(g=>[g,TF_EN_STORIES.filter(e=>e.g===g).length])),
      adaptiveCount: typeof AI_ADAPTIVE==='undefined'?0:AI_ADAPTIVE.length,
      normalCount: typeof AI_NORMAL==='undefined'?null:AI_NORMAL.length,
      customCount: typeof AI_CUSTOM==='undefined'?null:AI_CUSTOM.length,
      savedLibraryCount: aiLib().length,
      storyCounts: Object.fromEntries(AI_GENRES.map(g => [g,aiStories(g).length])),
      uniqueStoryCount: new Set(aiStories('karışık').map(e => e.t)).size,
      title: document.title, initialWordCount: state.words.length,
      cloudMode: document.getElementById('cloudState').textContent
    }));
    report.errors = errors;
    if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(report, null, 2)+'\n');
    console.log(JSON.stringify(report, null, 2));
    if (errors.length) process.exitCode = 1;
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
