const assert = require('node:assert/strict');
const fs = require('node:fs');
const launch = require('../scripts/launch-chromium.cjs');

const errors = [], checks = [];
function passed(name) {
  checks.push(name);
  console.log('PASS', name);
}

async function load(browser, lang, width) {
  const p = await browser.newPage({ offline: true, viewport: { width, height: 800 } });
  p.setDefaultTimeout(5000);
  p.on('pageerror', e => errors.push(e.message));
  await p.route('http://localhost/**', r => r.fulfill({
    path: 'TypeForge.html', contentType: 'text/html;charset=utf-8',
  }));
  await p.goto('http://localhost/');
  await p.click('[data-lang=' + lang + ']');
  await p.locator('#langGate').waitFor({ state: 'hidden' });
  return p;
}

async function fits(p) {
  await p.waitForFunction(() => {
    const d = document.getElementById('v5Dialog');
    const r = d.getBoundingClientRect();
    return d.open && r.left >= 10 && r.top >= 10 && r.right <= innerWidth - 10 &&
      r.bottom <= innerHeight - 10 && r.width < 360 && r.height < innerHeight * .7 &&
      d.scrollWidth <= d.clientWidth;
  });
}

async function tip(p, key, close = 'Escape', inspect) {
  const trigger = p.locator('[data-help=' + key + ']');
  assert(await trigger.getAttribute('aria-label'));
  await trigger.focus();
  if (close === 'Escape') await p.keyboard.press('Enter');
  else await trigger.click();
  await fits(p);
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  assert(await p.locator('#v5Close').evaluate(b => b === document.activeElement));
  assert((await p.innerText('#v5DialogBody')).length > 40);
  if (inspect) await inspect();
  if (close === 'outside') await p.mouse.click(3, 3);
  else if (close === 'button') await p.click('#v5Close');
  else await p.keyboard.press('Escape');
  await p.locator('#v5Dialog').waitFor({ state: 'hidden' });
  await p.locator('[data-help=' + key + '][aria-expanded=false]').waitFor();
  assert(await trigger.evaluate(b => document.activeElement === b), key + ' focus');
}

(async () => {
  const browser = await launch();
  try {
    const p = await load(browser, 'tr', 1280);
    assert.equal(await p.locator('button [data-help]').count(), 0);
    await tip(p, 'test', 'button', async () => {
      assert(!(await p.locator('.pace-sample').isVisible()));
      await p.click('#v5Dialog summary');
      await fits(p);
      assert.match(await p.innerText('.pace-sample'), /İzmir'deki/);
      await p.setViewportSize({width: 320, height: 500});
      await fits(p);
    });
    for (const key of ['friends', 'practice', 'library', 'stats', 'ghost']) {
      await tip(p, key, 'outside');
      assert(await p.isVisible('#homeChoices'));
      assert(!(await p.isVisible('#pace')));
    }
    assert(await p.isChecked('#testCase') && await p.isChecked('#testPunctuation'));
    passed('Home tips keep the test idle and preserve rules, with a responsive scoring example');
    await p.setViewportSize({width: 390, height: 844});
    await p.evaluate(() => document.getElementById('welcome').scrollTop = 0);
    await p.mouse.move(1, 1);
    await p.screenshot({path:'test-results/screenshots/help-mobile-home.png',fullPage:true});
    await p.click('#enterStory');
    await tip(p, 'classic');
    await tip(p, 'choice', 'outside', async () => {
      assert.match(await p.innerText('#v5DialogBody'), /dört farklı son/);
      await p.screenshot({path:'test-results/screenshots/help-crossroads.png'});
    });
    await tip(p, 'chat', 'button', async () => {
      assert.match(await p.innerText('#v5DialogBody'), /kimseye gönderilmez/);
    });
    assert(await p.isVisible('#storyLibrary'));
    await p.click('[data-v5=chats]');
    assert(await p.isVisible('[data-chat]'));
    assert(!(await p.isVisible('.tf-info-pop')));
    await p.click('#v5Close');
    passed('Story tips support Enter, Escape, outside and close button without entering a story');
    await p.setViewportSize({width: 1280, height: 800});
    await p.click('#enterClassic');
    const before = await p.evaluate(() => JSON.stringify([cfg, state.words]));
    await tip(p, 'options');
    assert(!(await p.isVisible('#storyOptionsPanel')));
    assert.equal(await p.evaluate(() => JSON.stringify([cfg, state.words])), before);
    await p.click('#homeBtn');
    await p.click('#enterTraining');
    const original = await p.evaluate(() => JSON.stringify([cfg, state.words]));
    for (const key of ['hard','unlimited']) await tip(p, key);
    await p.click('#trainingAdvanced summary');
    await tip(p, 'emphasis');
    await p.click('.v52-weak summary');
    await tip(p, 'weak');
    await p.click('#settingsBtn');
    await tip(p, 'blind');
    assert(await p.isVisible('#settingsPanel'));
    assert.equal(await p.evaluate(() => JSON.stringify([cfg, state.words])), original);
    passed('Story, practice and settings tips preserve the current session and panel');
    const en = await load(browser, 'en', 768);
    const labels = await en.locator('button[data-help]').evaluateAll(xs => xs.map(e => e.ariaLabel));
    assert(labels.length >= 15 && labels.every(l => l.startsWith('About ') && !l.includes('undefined')));
    await en.click('#enterStory');
    await tip(en, 'chat', 'button', async () => {
      assert.equal(await en.innerText('#v5DialogTitle'), 'Conversations');
      assert.match(await en.innerText('#v5DialogBody'), /Nothing you type is sent/);
    });
    passed('All accessible help names and visible conversation guidance follow the language');
    assert.deepEqual(errors, []);
    fs.writeFileSync('test-results/help-results.json', JSON.stringify({ checks, passed: checks.length }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(e => {console.error(e);process.exitCode=1;});
