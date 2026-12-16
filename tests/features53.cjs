const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  http = require('node:http');
const launch = require('../scripts/launch-chromium.cjs');
const checks = [],
  errors = [];
const server = http.createServer((_, r) => {
  r.setHeader('Content-Type', 'text/html;charset=utf-8');
  r.end(fs.readFileSync('TypeForge.html'));
});
async function check(name, fn) {
  await fn();
  checks.push(name);
  console.log('PASS ' + name);
}
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 900 },
      acceptDownloads: true,
    });
    await context.route('**/*', (r) =>
      r.request().url().startsWith('http://127.0.0.1:')
        ? r.continue()
        : r.abort()
    );
    const p = await context.newPage();
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errors.push(e.message));
    const url = 'http://127.0.0.1:' + server.address().port;
    await p.goto(url);
    await p.locator('[data-lang="tr"]').click();
    await p.locator('#langGate').waitFor({ state: 'hidden' });
    async function complete() {
      await p.evaluate(() => {
        startTimerIfNeeded();
        state.startTime = Date.now() - 10000;
        let n = 0;
        while (state.status !== 'finished' && n++ < 3000) {
          const word = state.words[state.currentIndex];
          for (const c of word.slice(state.currentInput.length)) handleChar(c);
          if (state.status !== 'finished' && state.currentInput) handleSpace();
        }
        if (state.status !== 'finished') throw Error('Fixture did not finish');
      });
    }
    async function options(punct = 'manual') {
      await p.locator('#storyOptionsToggle').click();
      await p
        .locator('[name="storyPunctuation"][value="' + punct + '"]')
        .check();
      if (punct === 'manual')
        await p.locator('[data-story-symbol="@"]').click();
      await p.locator('[name="storyNumbers"][value="selected"]').check();
      for (const d of ['3', '7'])
        await p.locator('[data-story-digit="' + d + '"]').click();
      await p.locator('#storyCase').selectOption('normal');
      await p.locator('#storyOptionsApply').click();
    }
    await check(
      'Settings name matches its purpose; language alone saves immediately and survives Cancel and reload',
      async () => {
        assert.equal(
          await p.locator('[data-v5="looks"]').textContent(),
          'Ayarlar'
        );
        await p.locator('[data-v5="looks"]').click();
        await p.locator('#langToggleBtn').click();
        assert.equal(await p.locator('html').getAttribute('lang'), 'en');
        assert(await p.locator('#saveBadge').isDisabled());
        assert.equal(
          await p.evaluate(() => localStorage.getItem('tf_lang')),
          'en'
        );
        await p.locator('#settingsCancel').click();
        await p.reload();
        assert.equal(
          await p.locator('[data-v5="looks"]').textContent(),
          'Settings'
        );
      }
    );
    await check(
      'Immediate language saving never saves an unrelated theme draft; backups and Cancel keep the new language',
      async () => {
        const skin = await p.evaluate(() => v5State.skin);
        await p.locator('[data-v5="looks"]').click();
        await p.locator('[data-skin="bubble"]').click();
        await p.locator('#soundClick').click();
        const sound = await p.evaluate(() => settingsBaseline.cfg.soundClick);
        await p.locator('#langToggleBtn').click();
        assert.equal(await p.evaluate(() => buildSnapshot().lang), 'tr');
        assert.equal(await p.evaluate(() => buildSnapshot().play.skin), skin);
        assert.equal(
          await p.evaluate(
            () => JSON.parse(localStorage.getItem('tf_cfg')).soundClick
          ),
          sound
        );
        assert(!(await p.locator('#saveBadge').isDisabled()));
        await p.locator('#settingsCancel').click();
        assert.equal(await p.evaluate(() => v5State.skin), skin);
        assert.equal(await p.evaluate(() => cfg.soundClick), sound);
        await p.reload();
        assert.equal(await p.locator('html').getAttribute('lang'), 'tr');
        assert.equal(await p.evaluate(() => v5State.skin), skin);
      }
    );
    await check(
      'A language storage failure leaves the previous language and pending settings intact',
      async () => {
        await p.locator('[data-v5="looks"]').click();
        await p.locator('[data-skin="sunny"]').click();
        await p.evaluate(() => {
          window.oldSet = Storage.prototype.setItem;
          let once = true;
          Storage.prototype.setItem = function (k, v) {
            if (k === 'tf_lang' && once) {
              once = false;
              throw new DOMException('Full', 'QuotaExceededError');
            }
            return window.oldSet.call(this, k, v);
          };
        });
        await p.locator('#langToggleBtn').click();
        assert.equal(await p.locator('html').getAttribute('lang'), 'tr');
        assert.equal(
          await p.evaluate(() => localStorage.getItem('tf_lang')),
          'tr'
        );
        assert.equal(await p.evaluate(() => v5State.skin), 'sunny');
        assert(await p.evaluate(() => settingsDirty));
        await p.evaluate(() => (Storage.prototype.setItem = window.oldSet));
        await p.locator('#settingsCancel').click();
      }
    );
    await check(
      'Adventure exposes time, word, unlimited, hard mode, settings and the shared typing options',
      async () => {
        await p.locator('#enterStory').click();
        await p.locator('[data-v5="adventures"]').click();
        await p.locator('[data-adventure="gece"]').click();
        for (const sel of [
          '#configBar',
          '#storyActions',
          '#storyOptionsToggle',
          '[data-hardmode]',
          '[data-mode="time"]',
          '[data-mode="words"]',
          '[data-mode="zen"]',
        ])
          assert(await p.locator(sel).isVisible(), sel);
        assert(!(await p.locator('#settingsBtn').isDisabled()));
        await options();
        const text = await p.evaluate(() => v5Run.words.join(' '));
        assert(text.includes('@'));
        assert(text.includes('3') && text.includes('7'));
        assert(!/[.,;!?]/.test(text));
        assert(/[A-ZÇĞİÖŞÜ]/.test(text));
      }
    );
    await check(
      'A ten-word round never unlocks a whole chapter; continue and reload resume exactly',
      async () => {
        await p.locator('[data-mode="words"]').click();
        await p.locator('[data-val="10"]').click();
        assert.equal(await p.evaluate(() => state.words.length), 10);
        const expected = await p.evaluate(() => v5Run.words.slice(10, 20));
        await complete();
        assert.equal(
          await p.evaluate(() => v5State.adventures.gece.completed),
          false
        );
        assert.equal(
          await p.evaluate(() => v5LastResult.sourceFinished),
          false
        );
        await p.locator('#redoTest').click();
        await complete();
        assert.equal(
          await p.evaluate(() => v5State.practice[v5PracticeKey()].offset),
          10
        );
        await p.locator('#nextTest').click();
        assert.deepEqual(await p.evaluate(() => state.words), expected);
        await p.locator('#homeBtn').click();
        await p.reload();
        await p.locator('#enterStory').click();
        await p.locator('[data-v5="adventures"]').click();
        await p.locator('[data-adventure="gece"]').click();
        assert.deepEqual(await p.evaluate(() => state.words), expected);
      }
    );
    await check(
      'Timed partial rounds preserve chapter progress without unlocking decisions; finishing all text unlocks them',
      async () => {
        await p.locator('[data-mode="time"]').click();
        await p.locator('[data-val="60"]').click();
        await p.evaluate(() => {
          startTimerIfNeeded();
          for (let i = 0; i < 3; i++) {
            for (const c of state.words[state.currentIndex]) handleChar(c);
            if (state.currentInput) handleSpace();
          }
          state.startTime = Date.now() - 60000;
          finishTest();
        });
        assert(await p.evaluate(() => v5LastResult.completed));
        assert.equal(
          await p.evaluate(() => v5State.adventures.gece.completed),
          false
        );
        await p.locator('#nextTest').click();
        assert.equal(await p.evaluate(() => v5Run.offset), 13);
        await p.locator('[data-mode="zen"]').click();
        await complete();
        assert(await p.evaluate(() => v5State.adventures.gece.completed));
        await p.locator('#nextTest').click();
        assert(await p.locator('[data-node="station"]').isVisible());
        await p.locator('[data-node="station"]').click();
        assert.equal(await p.evaluate(() => v5Run.offset), 0);
      }
    );
    await check(
      'Changing app language preserves the adventure text and persists on exit',
      async () => {
        const before = await p.evaluate(() => state.words);
        await p.locator('#settingsBtn').click();
        await p.locator('#langToggleBtn').click();
        assert.equal(await p.evaluate(() => v5Run.lang), 'tr');
        assert.deepEqual(await p.evaluate(() => state.words),before);
        assert.equal(await p.evaluate(() => buildSnapshot().textLang), 'tr');
        await p.locator('#settingsClose').click();
        await p.locator('#homeBtn').click();
        assert.equal(await p.locator('html').getAttribute('lang'), 'en');
        assert.equal(await p.evaluate(() => buildSnapshot().lang), 'en');
      }
    );
    await check(
      'Message stories use the selected characters and reveal only the current message across short rounds',
      async () => {
        await p.locator('#enterStory').click();
        await p.locator('[data-v5="chats"]').click();
        await p.locator('#v5Dialog [data-text-picker] select').selectOption('en');
        await p.locator('[data-chat="asansor"]').click();
        await p.locator('[data-mode="words"]').click();
        await p.locator('[data-val="10"]').click();
        const full = await p.evaluate(() => v5Run.words);
        assert(full.includes('37'));
        assert(full.join(' ').includes('@'));
        assert(
          await p.evaluate(() =>
            [...wordWrap.querySelectorAll('.word')]
              .filter((w) => !w.hidden)
              .every(
                (w) =>
                  Number(w.dataset.wi) + (v5Run.offset || 0) <
                  v5Run.messages[0].end
              )
          )
        );
        await complete();
        assert.equal(
          await p.evaluate(() => v5State.chats.includes('en|asansor')),
          false
        );
        await p.locator('#nextTest').click();
        assert.equal(await p.evaluate(() => v5Run.offset), 10);
        await p.locator('[data-mode="zen"]').click();
        await complete();
        assert(await p.evaluate(() => v5State.chats.includes('en|asansor')));
      }
    );
    await check(
      'History previews and downloads the selected old result using its own metrics and date without changing the last result',
      async () => {
        await p.evaluate(() => {
          window.lastResultBefore = JSON.stringify(v5LastResult);
          const h = loadHistory();
          h[0] = {
            ...h[0],
            date: '2025-02-03T12:00:00Z',
            wpm: 87,
            acc: 96,
            elapsed: 60,
            correctChars: 435,
            completed: false,
          };
          saveHistoryArr(h);
          window.drawn = [];
          window.origFill = CanvasRenderingContext2D.prototype.fillText;
          CanvasRenderingContext2D.prototype.fillText = function (t, ...a) {
            window.drawn.push(String(t));
            return window.origFill.call(this, t, ...a);
          };
        });
        await p.locator('#historyBtn').click();
        await p.locator('.hist-row').last().click();
        assert.equal(await p.locator('#historyDetailPanel canvas').count(), 0);
        assert.equal(await p.evaluate(() => window.drawn.length), 0);
        assert(await p.locator('#hdShareCard').evaluate(b => b === b.parentElement.lastElementChild));
        await p.locator('#hdShareCard').click();
        const drawn = await p.evaluate(() => window.drawn);
        for (const label of ['87', '96%', '435', 'Ended early', '03/02/2025'])
          assert(drawn.includes(label), label);
        const download = p.waitForEvent('download');
        await p.locator('#v5PNG').click();
        const data = fs.readFileSync(await (await download).path());
        assert.equal(data.readUInt32BE(16), 1200);
        assert.equal(data.readUInt32BE(20), 750);
        assert(
          await p.evaluate(
            () => JSON.stringify(v5LastResult) === window.lastResultBefore
          )
        );
        await p.locator('#v5Close').click();
        await p.screenshot({
          path: 'test-results/screenshots/history-card-5.3.0.png',
          animations: 'disabled',
        });
        await p.locator('#histDetailCloseBtn').click();
      }
    );
    await check(
      'Legacy history cards never invent completion or missing character counts; new progress survives backup',
      async () => {
        await p.evaluate(() => {
          window.drawn = [];
          openHistoryDetail({
            wpm: 42,
            acc: 90,
            date: '2024-01-02T12:00:00Z',
            elapsed: 30,
            mode: 'old',
          });
        });
        await p.locator('#hdShareCard').click();
        const drawn = await p.evaluate(() => window.drawn);
        await p.locator('#v5Close').click();
        assert(drawn.includes('Past session'));
        assert(drawn.includes('—'));
        await p.locator('#histDetailCloseBtn').click();
        assert(
          await p.evaluate(() => {
            const snap = buildSnapshot(),
              before = JSON.stringify(snap.play.practice);
            applySnapshot(snap);
            return before === JSON.stringify(v5State.practice);
          })
        );
        assert(
          await p.evaluate(() => {
            const snap = buildSnapshot();
            snap.play.practice = {
              'en|chat|asansor|chat': { offset: -1, signature: 'x' },
            };
            try {
              validateSnapshot(snap);
              return false;
            } catch {
              return true;
            }
          })
        );
      }
    );
    await check(
      'No script errors in the new settings, narrative and history flows',
      async () => assert.deepEqual(errors, [])
    );
    fs.writeFileSync(
      'test-results/features53-results.json',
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
