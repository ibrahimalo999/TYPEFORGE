const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const launch = require('../scripts/launch-chromium.cjs');
const checks = [],
  errors = [];
const server = http.createServer((_, res) => {
  res.setHeader('Content-Type', 'text/html;charset=utf-8');
  res.end(fs.readFileSync('TypeForge.html'));
});
async function check(name, run) {
  await run();
  checks.push(name);
  console.log('PASS ' + name);
}
(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      acceptDownloads: true,
    });
    await context.route('**/*', (route) =>
      route.request().url().startsWith('http://127.0.0.1:')
        ? route.continue()
        : route.abort()
    );
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.locator('[data-lang="tr"]').click();
    await page.locator('#langGate').waitFor({ state: 'hidden' });
    await check(
      'Home has a speed test and two practice choices; story formats share a keyboard-accessible library',
      async () => {
        assert.equal(
          await page.locator('#homeChoices .v5-primary-grid .tf-tile').count(),
          2
        );
        assert(await page.locator('#enterTest').isVisible());
        assert.equal(await page.locator('#settingsPanel').isVisible(), false);
        await page.locator('#enterStory').click();
        assert(await page.locator('#storyLibrary').isVisible());
        assert.equal(await page.locator('.v52-story-grid .tf-tile').count(), 3);
        assert.equal(await page.locator('#libraryResume').isVisible(), false);
        await page.locator('#libraryBack').focus();
        await page.keyboard.press('Enter');
        assert(await page.locator('#homeChoices').isVisible());
      }
    );
    await check(
      'Training start is visible at 1366×768; advanced choices survive editing and focus moves to text',
      async () => {
        await page.locator('#enterTraining').click();
        assert.equal(
          await page.locator('#trainingAdvanced').getAttribute('open'),
          null
        );
        const r = await page.locator('#mkStart').boundingBox();
        assert(r.y >= 0 && r.y + r.height < 768);
        await page.locator('#trainingAdvanced summary').focus();
        await page.keyboard.press('Space');
        assert(
          await page.locator('#trainingAdvanced').evaluate((el) => el.open)
        );
        await page.keyboard.press('Tab');
        assert.equal(
          await page.evaluate(() => document.activeElement.id),
          'mkNumbers'
        );
        await page.locator('[data-case="upper"]').click();
        await page.locator('#mkStart').click();
        assert.equal(await page.locator('#manualPanel').isVisible(), false);
        assert.equal(
          await page.evaluate(() => document.activeElement.id),
          'word-wrap'
        );
        assert(
          await page.evaluate(() =>
            state.words.every((w) => w === w.toLocaleUpperCase('tr-TR'))
          )
        );
        await page.locator('#cpHead').click();
        assert(await page.locator('#manualPanel').isVisible());
        assert.equal(
          await page.locator('[data-case="upper"]').getAttribute('class'),
          'cfg-btn on'
        );
        await page.locator('#homeBtn').click();
      }
    );
    await check(
      'Appearance previews cancel on Escape and backdrop, while Save persists across reload',
      async () => {
        const saved = await page.evaluate(() => ({
          skin: v5State.skin,
          motion: v5State.motion,
          pack: cfg.soundPack,
          caret: cfg.caretStyle,
        }));
        await page.locator('[data-v5="looks"]').click();
        await page.locator('[data-skin="bubble"]').click();
        await page.locator('#v5Motion').selectOption('calm');
        assert.equal(
          await page.evaluate(() => buildSnapshot().play.skin),
          saved.skin
        );
        await page.evaluate(() => v5Save());
        assert.equal(
          await page.evaluate(
            () => JSON.parse(localStorage.getItem('tf_v5')).skin
          ),
          saved.skin
        );
        await page.keyboard.press('Escape');
        assert.deepEqual(
          await page.evaluate(() => ({
            skin: v5State.skin,
            motion: v5State.motion,
            pack: cfg.soundPack,
            caret: cfg.caretStyle,
          })),
          saved
        );
        assert.equal(
          await page.evaluate(() => document.activeElement.dataset.v5),
          'looks'
        );
        await page.locator('[data-v5="looks"]').click();
        await page.locator('[data-skin="sunny"]').click();
        await page.locator('#overlay').click({ position: { x: 10, y: 10 } });
        assert.equal(await page.evaluate(() => v5State.skin), saved.skin);
        await page.locator('[data-v5="looks"]').click();
        await page.locator('[data-skin="night"]').click();
        await page.locator('#saveBadge').click();
        await page.locator('#settingsClose').click();
        await page.reload();
        assert.equal(await page.evaluate(() => v5State.skin), 'night');
      }
    );
    await check(
      'Typing options keep case and punctuation in one cancellable draft and resume names the unfinished story',
      async () => {
        await page.locator('#enterStory').click();
        await page.locator('#enterClassic').click();
        const before = await page.evaluate(() =>
          JSON.stringify([storyOptions(), state.words])
        );
        await page.locator('#storyOptionsToggle').click();
        await page.locator('#storyCase').selectOption('normal');
        await page.locator('[name="storyPunctuation"][value="basic"]').check();
        await page.locator('#settingsBtn').click();
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#settingsPanel').isVisible(), false);
        assert(await page.locator('#storyOptionsPanel').isVisible());
        await page.locator('#storyOptionsCancel').click();
        assert.equal(
          await page.evaluate(() =>
            JSON.stringify([storyOptions(), state.words])
          ),
          before
        );
        await page.evaluate(() => {
          cfg.genre = 'dram';
          cfg.mode = 'words';
          cfg.wordVal = 10;
          startNewTest();
          startTimerIfNeeded();
          state.startTime = Date.now() - 10000;
          for (let i = 0; i < 7; i++) {
            for (const c of state.words[state.currentIndex]) handleChar(c);
            if (state.currentInput) handleSpace();
          }
          finishTest();
        });
        const cursor = await page.evaluate(() => aiProg().cursor.dram);
        await page.locator('#nextTest').click();
        assert.equal(
          await page.evaluate(() => aiSQ.segs[0].tok[0]),
          cursor.pos
        );
        await page.locator('#homeBtn').click();
        await page.locator('#enterStory').click();
        assert(await page.locator('#libraryResume').isVisible());
        assert(
          (await page.locator('#libraryResumeTitle').textContent()).length > 3
        );
        await page.locator('#libraryResume').click();
        assert.equal(await page.evaluate(() => aiSQ.segs[0].id), cursor.id);
        await page.locator('#homeBtn').click();
      }
    );
    await check(
      'Chat targets hide future messages and reveal the next one after a typed space',
      async () => {
        await page.locator('#enterStory').click();
        await page.evaluate(()=>{cfg.storyPunctuation='basic';cfg.mode='words';cfg.wordVal=0;storyStartAction='restart';});
        await page.locator('[data-v5="chats"]').click();
        await page.locator('[data-chat="asansor"]').click();
        const visible = () =>
          page.locator('#word-wrap .word:visible').allTextContents();
        const first = await page.evaluate(() =>
          state.words.slice(v5Run.messages[0].start, v5Run.messages[0].end)
        );
        assert.deepEqual(await visible(), first);
        await page.evaluate(() => {
          const end = v5Run.messages[0].end;
          while (state.currentIndex < end) {
            for (const c of state.words[state.currentIndex]) handleChar(c);
            if (state.currentInput) handleSpace();
          }
          v5Tick();
        });
        assert.deepEqual(
          await visible(),
          await page.evaluate(() =>
            state.words.slice(v5Run.messages[1].start, v5Run.messages[1].end)
          )
        );
        const second = await visible();
        await page.evaluate(() => {
          const end = v5Run.messages[1].end;
          while (state.currentIndex < end) {
            for (const c of state.words[state.currentIndex]) handleChar(c);
            if (state.currentInput) handleSpace();
          }
          v5Tick();
        });
        await page.locator('#word-wrap').focus();
        await page.keyboard.press('Backspace');
        assert.deepEqual(await visible(), await page.evaluate(() => state.words.slice(v5Run.messages[2].start, v5Run.messages[2].end)));
        await page.locator('#homeBtn').click();
      }
    );
    await check(
      'Timed results emphasize another round; PNG uses bundled fonts, correct dimensions and optional profile name offline',
      async () => {
        await page.locator('#enterTraining').click();
        await page.evaluate(() => {
          cfg.mode = 'time';
          cfg.timeVal = 60;
          startNewTest();
          startTimerIfNeeded();
          for (let i = 0; i < 5; i++) {
            for (const c of state.words[state.currentIndex]) handleChar(c);
            if (state.currentInput) handleSpace();
          }
          state.startTime = Date.now() - 60000;
          finishTest();
        });
        await page.waitForFunction(
          () =>
            document.getElementById('rAcc').textContent ===
            v5LastResult.acc + '%'
        );
        assert.match(
          await page.locator('#nextTest').textContent(),
          /Yeni antrenman/
        );
        assert.equal(await page.locator('#graph').isVisible(), false);
        await page.locator('#resultDetails summary').focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => state.status), 'finished');
        assert(await page.locator('#graph').isVisible());
        await page.locator('[data-v5="share"]').click();
        assert(await page.locator('#v5CardName').isEnabled());
        assert(await page.locator('#v5CardAlias').isHidden());
        await page.locator('#v5CardName').check();
        await page.locator('#v5CardAlias').fill('İpek');
        assert.equal(await page.evaluate(()=>v5State.name),'');
        const download = page.waitForEvent('download');
        await page.locator('#v5PNG').click();
        const d = await download;
        const data = fs.readFileSync(await d.path());
        assert.equal(data.subarray(1, 4).toString(), 'PNG');
        assert.equal(data.readUInt32BE(16), 1200);
        assert.equal(data.readUInt32BE(20), 750);
        assert(
          await page.evaluate(() =>
            document.fonts.check('700 74px Inter', 'DOĞRULUK')
          )
        );
        await page.screenshot({
          path: 'test-results/screenshots/share-5.2.0.png',
          animations: 'disabled',
        });
        await page.locator('#v5Close').click();
        await page.screenshot({
          path: 'test-results/screenshots/results-5.2.0.png',
          animations: 'disabled',
        });
        await page.locator('#homeBtn').click();
        for (const width of [1366, 768, 390]) {
          await page.setViewportSize({ width, height: 768 });
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth
            )
          );
          await page.locator('#enterStory').click();
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth
            )
          );
          await page.locator('#libraryBack').click();
        }
      }
    );
    await check('No browser errors in the revised user journeys', async () =>
      assert.deepEqual(errors, [])
    );
    fs.writeFileSync(
      'test-results/ux52-results.json',
      JSON.stringify(
        { executedAt: new Date().toISOString(), passed: checks.length, checks },
        null,
        2
      ) + '\n'
    );
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  server.close();
  process.exitCode = 1;
});
