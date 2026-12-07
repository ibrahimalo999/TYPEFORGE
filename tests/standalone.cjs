const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const launchChromium = require('../scripts/launch-chromium.cjs');

async function main() {
  const browser = await launchChromium();
  try {
    const context = await browser.newContext({ offline: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve('TypeForge.html')).href);
    await page.locator('[data-lang="tr"]').click();
    await page.locator('#langGate').waitFor({ state: 'hidden' });
    await page.locator('#enterStory').click();await page.locator('#enterClassic').click();
    await page.locator('#word-wrap').focus();
    const firstLetter = await page.evaluate(() => state.words[0][0]);
    await page.locator('#word-wrap').dispatchEvent('keydown', { key: firstLetter });
    assert.equal(await page.evaluate(() => textMetrics().correct), 1);
    await page.reload();
    assert.equal(await page.locator('#langGate').isVisible(), false);
    assert.deepEqual(errors, []);
    console.log('PASS Offline file opens, accepts typing and retains the language selection after reload');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
