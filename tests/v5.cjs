const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  http = require('node:http'),
  launchChromium = require('../scripts/launch-chromium.cjs');
const checks = [],
  errors = [];
const server = http.createServer((q, r) => {
  r.setHeader('Content-Type', 'text/html;charset=utf-8');
  r.end(fs.readFileSync('TypeForge.html'));
});
async function test(name, fn) {
  await fn();
  checks.push(name);
  console.log('PASS ' + name);
}
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await launchChromium();
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      acceptDownloads: true,
    });
    await context.route('**/*', (route) =>
      route.request().url().startsWith('http://127.0.0.1:')
        ? route.continue()
        : route.abort()
    );
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    page.on('pageerror', (e) => errors.push(e.message));
    const url = 'http://127.0.0.1:' + server.address().port;
    await page.goto(url);
    await page.locator('[data-lang="tr"]').click();
    await page.locator('#langGate').waitFor({ state: 'hidden' });
    async function complete() {
      return page.evaluate(() => {
        startTimerIfNeeded();
        state.startTime = Date.now() - 10000;
        let guard = 0;
        while (state.status !== 'finished' && guard++ < 2000) {
          const word = state.words[state.currentIndex];
          if (!word) throw Error('Missing target');
          for (const ch of word.slice(state.currentInput.length))
            handleChar(ch);
          if (state.status !== 'finished' && state.currentInput) handleSpace();
        }
        if (state.status !== 'finished') throw Error('Did not finish');
        return {
          wpm: v5LastResult.wpm,
          acc: v5LastResult.acc,
          xp: v5State.xp,
          words: state.words.length,
        };
      });
    }
    await test('Studio home has real empty states and no horizontal overflow at desktop or phone widths', async () => {
      assert.equal(
        await page.locator('.preview-tag').textContent(),
        JSON.parse(fs.readFileSync('package.json')).version
      );
      assert.equal(await page.locator('#v5XP').textContent(), '0 XP');
      for (const width of [1440, 768, 390]) {
        await page.setViewportSize({ width, height: 1000 });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth
          )
        );
      }
      await page.screenshot({
        path: 'test-results/screenshots/v5-home-mobile.png',
        animations: 'disabled',
      });
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.screenshot({
        path: 'test-results/screenshots/v5-home-desktop.png',
        animations: 'disabled',
      });
    });
    await test('Profile accepts a Turkish nickname, saves an avatar and survives a fresh page', async () => {
      await page.locator('[data-v5="profile"]').first().click();
      await page.locator('#v5Name').fill('İpek & Şule');
      await page.locator('[data-avatar="✿"]').click();
      await page.locator('#v5ProfileSave').click();
      await page.reload();
      assert.match(
        await page.locator('#v5Greeting').textContent(),
        /İpek & Şule/
      );
      assert.equal(await page.locator('#v5Avatar').textContent(), '✿');
    });
    await test('All six appearance bundles change the canvas, sound pack and caret without enabling sound', async () => {
      await page.locator('[data-v5="looks"]').first().click();
      const sound = await page.evaluate(() => cfg.soundClick);
      for (const id of [
        'bubble',
        'lagoon',
        'sunny',
        'night',
        'retro',
        'orbit',
      ]) {
        await page.locator('[data-skin="' + id + '"]').click();
        assert.deepEqual(
          await page.evaluate(() => {
            const s = V5_SKINS.find((s) => s.id === v5State.skin);
            return [
              getComputedStyle(document.documentElement)
                .getPropertyValue('--bg')
                .trim() === s.bg,
              cfg.soundPack === s.sound,
              cfg.caretStyle === s.caret,
            ];
          }),
          [true, true, true]
        );
      }
      assert.equal(await page.evaluate(() => cfg.soundClick), sound);
      await page.locator('#v5Motion').selectOption('calm');
      assert.equal(
        await page
          .locator('.tf-hero .tf-board')
          .evaluate((e) => getComputedStyle(e).animationName),
        'none'
      );
      await page.locator('#saveBadge').click();await page.locator('#settingsClose').click();
      await page.reload();
      assert.equal(await page.evaluate(() => v5State.motion), 'calm');
    });
    await test('Dialogs trap focus, Escape closes them and typing does not start a hidden exercise', async () => {
      await page.locator('[data-v5="friends"]').click();
      await page.locator('#v5Code').fill('TF5.invalid');
      await page.keyboard.press('Tab');
      assert(
        await page.evaluate(
          () => document.activeElement.closest('#v5Dialog') !== null
        )
      );
      assert.equal(await page.evaluate(() => state.startTime), 0);
      await page.keyboard.press('Escape');
      assert.equal(
        await page.locator('#v5Dialog').evaluate((e) => e.open),
        false
      );
    });
    await test('All branching stories have four reachable distinct endings each and choices are locked before completion', async () => {
      const data = await page.evaluate(() => V5_CONTENT.adventures);
      const endings = [];
      for (const s of data) {
        assert.equal(Object.keys(s.nodes).length, 7);
        for (const choice of s.nodes.start.choices)
          for (const end of s.nodes[choice.next].choices)
            endings.push(s.nodes[end.next].text);
      }
      assert.equal(data.length, 20);
      assert.equal(new Set(endings).size, data.length * 4);
      await page.locator('#enterStory').click();await page.locator('[data-v5="adventures"]').click();
      await page.locator('[data-adventure="gece"]').click();
      assert.equal(await page.locator('#configBar').isVisible(), true);
      assert.equal(await page.locator('[data-v5="choose"]').count(), 0);
      assert.equal(
        await page.evaluate(() => v5State.adventures.gece.completed),
        false
      );
    });
    await test('Completing an adventure awards XP and daily quests once; the chosen next scene is saved', async () => {
      const r = await complete();
      assert(r.xp >= 60);
      assert.deepEqual(
        await page.evaluate(() => v5State.days[v5Day()].done),
        [0, 1, 2]
      );
      await page.locator('#nextTest').click();
      await page.locator('[data-node="station"]').click();
      assert.equal(await page.evaluate(() => v5Run.node), 'station');
      await page.locator('#homeBtn').click();
      await page.reload();
      await page.locator('#enterStory').click();await page.locator('[data-v5="adventures"]').click();
      await page.locator('[data-adventure="gece"]').click();
      assert.equal(await page.evaluate(() => v5Run.node), 'station');
      await complete();
      await page.locator('#nextTest').click();
      await page.locator('[data-node="box"]').click();
      await complete();
      assert.deepEqual(
        await page.evaluate(() => v5State.adventures.gece.endings),
        ['box']
      );
      assert(
        await page.evaluate(
          () => v5El('results').getBoundingClientRect().left > 100
        )
      );
      await page.screenshot({
        path: 'test-results/screenshots/v5-result.png',
        animations: 'disabled',
      });
    });
    await test('Replaying the same scene never grants duplicate XP or duplicate endings', async () => {
      const xp = await page.evaluate(() => v5State.xp);
      await page.locator('#redoTest').click();
      await complete();
      assert.equal(await page.evaluate(() => v5State.xp), xp);
      assert.deepEqual(
        await page.evaluate(() => v5State.adventures.gece.endings),
        ['box']
      );
      await page.locator('#homeBtn').click();
    });
    await test('All branching paths produce their own ending through the actual typing engine', async () => {
      const data = await page.evaluate(() => V5_CONTENT.adventures);
      for (const s of data) {
        for (const c of s.nodes.start.choices) {
          await page.evaluate(({ id, node }) => v5Adventure(id, node), {
            id: s.id,
            node: c.next,
          });
          await complete();
          for (const end of s.nodes[c.next].choices) {
            await page.evaluate(({ id, node }) => v5Adventure(id, node), {
              id: s.id,
              node: end.next,
            });
            await complete();
          }
        }
        assert.equal(
          await page.evaluate(
            (id) => v5State.adventures[id].endings.length,
            s.id
          ),
          4
        );
      }
      await page.locator('#homeBtn').click();
    });
    await test('Chat messages advance only with typed progress and completing all eight messages persists', async () => {
      await page.locator('#enterStory').click();await page.locator('[data-v5="chats"]').click();
      await page.locator('[data-chat="asansor"]').click();
      assert.equal(
        await page.locator('#v5ChatStrip').getAttribute('data-index'),
        '0'
      );
      await page.evaluate(() => {
        const end = v5Run.messages[0].end;
        startTimerIfNeeded();
        state.startTime = Date.now() - 5000;
        while (state.currentIndex < end) {
          const w = state.words[state.currentIndex];
          for (const c of w) handleChar(c);
          if (state.currentInput) handleSpace();
        }
        v5Tick();
      });
      assert.equal(
        await page.locator('#v5ChatStrip').getAttribute('data-index'),
        '1'
      );
      await page.screenshot({
        path: 'test-results/screenshots/v5-chat.png',
        animations: 'disabled',
      });
      await complete();
      assert(await page.evaluate(() => v5State.chats.includes('asansor')));
      await page.locator('#homeBtn').click();
    });
    await test('Ghost races load the exact recorded target and rules and move using stored progress samples', async () => {
      await page.locator('[data-v5="ghost"]').click();
      await page.locator('[data-race]').first().click();
      const r = await page.evaluate(() => ({
        target: state.words,
        old: v5Run.opponent.words,
        mode: cfg.mode,
        oldMode: v5Run.opponent.mode,
        hard: cfg.hardMode,
        oldHard: v5Run.opponent.hardMode,
        trace: v5Run.opponent.trace,
      }));
      assert.deepEqual(r.target, r.old);
      assert.equal(r.mode, r.oldMode);
      assert.equal(r.hard, r.oldHard);
      assert(r.trace.length >= 2);
      await page.evaluate(() => {
        startTimerIfNeeded();
        state.startTime = Date.now() - 5000;
        v5Tick();
      });
      assert.notEqual(
        await page.locator('#v5Ghost').evaluate((e) => e.style.left),
        'calc(0% - 6px)'
      );
      await complete();
      assert.match(
        await page.locator('#v5ResultNote').textContent(),
        /Önceki turun/
      );
      await page.locator('#homeBtn').click();
    });
    await test('Challenge code round-trips Turkish text, punctuation, numeric rules and optional nickname', async () => {
      const r = await page.evaluate(() => {
        const r = {
          words: ['ışık,', 'şimdi.', '42', 'hello!', '<etiket>', 'a>b'],
          lang: 'tr',
          mode: 'time',
          timeVal: 30,
          hardMode: true,
          wpm: 48,
          acc: 97,
          elapsed: 30,
          name: 'İpek',
          trace: [],
        };
        return { source: r, decoded: v5Decode(v5Encode(r)) };
      });
      for (const k of [
        'words',
        'lang',
        'mode',
        'timeVal',
        'hardMode',
        'wpm',
        'acc',
        'elapsed',
        'name',
      ])
        assert.deepEqual(r.decoded[k], r.source[k]);
    });
    await test('Malformed or oversized challenge codes are rejected before replacing an exercise', async () => {
      const codes = await page.evaluate(() => [
        'TF5.invalid',
        'bad',
        'TF5.' + 'x'.repeat(200001),
        ...[
          {
            v: 1,
            type: 'challenge',
            words: ['a'],
            lang: 'tr',
            mode: 'words',
            timeVal: 0,
            hardMode: false,
            wpm: -1,
            acc: 100,
            elapsed: 30,
          },
          {
            v: 1,
            type: 'challenge',
            words: [null],
            lang: 'tr',
            mode: 'words',
            timeVal: 0,
            hardMode: false,
            wpm: 20,
            acc: 100,
            elapsed: 30,
          },
        ].map((o) => 'TF5.' + btoa(JSON.stringify(o))),
      ]);
      await page.locator('[data-v5="friends"]').click();
      const before = await page.evaluate(() => state.words.slice());
      for (const code of codes) {
        await page.locator('#v5Code').fill(code);
        await page.locator('#v5Join').click();
        assert((await page.locator('#v5CodeError').textContent()).length > 0);
        assert.deepEqual(await page.evaluate(() => state.words), before);
      }
      await page.locator('#v5Close').click();
      await page.evaluate(() =>
        v5Start({
          kind: 'friend',
          title: 'Güvenli metin',
          words: ['<svg/onload=alert(1)>', 'a>b'],
          lang: 'tr',
          mode: 'words',
          timeVal: 0,
          hardMode: false,
        })
      );
      assert.equal(await page.locator('#word-wrap svg').count(), 0);
      assert.match(await page.locator('#word-wrap').textContent(), /<svg/);
      await page.locator('#homeBtn').click();
    });
    await test('Two independent devices exchange a challenge and compare real speed and accuracy', async () => {
      const code = await page.evaluate(() => v5Encode(v5State.runs.at(-1)));
      const other = await browser.newPage({
        viewport: { width: 1366, height: 1000 },
      });
      other.on('pageerror', (e) => errors.push(e.message));
      await other.goto(url);
      await other.locator('[data-lang="tr"]').click();
      await other.locator('[data-v5="friends"]').click();
      await other.locator('#v5Code').fill(code);
      await other.locator('#v5Join').click();
      assert.equal(await other.evaluate(() => v5Run.kind), 'friend');
      assert.deepEqual(
        await other.evaluate(() => state.words),
        await page.evaluate(() => v5State.runs.at(-1).words)
      );
      await other.evaluate(() => {
        startTimerIfNeeded();
        state.startTime = Date.now() - 15000;
        while (state.status !== 'finished') {
          const w = state.words[state.currentIndex];
          for (const c of w) handleChar(c);
          if (state.currentInput) handleSpace();
        }
      });
      assert.match(
        await other.locator('#v5ResultNote').textContent(),
        /Sen:.*WPM.*doğruluk/
      );
      await other.close();
    });
    await test('Shared timed targets stay finite and cannot append a repeated copy of the source', async () => {
      await page.evaluate(() => {
        v5Start({
          kind: 'friend',
          title: 'Test',
          words: ['merhaba', 'dünya'],
          lang: 'tr',
          mode: 'time',
          timeVal: 30,
          hardMode: false,
          opponent: { wpm: 40, acc: 100 },
        });
      });
      await complete();
      assert.equal(await page.evaluate(() => state.words.length), 2);
      assert.equal(await page.evaluate(() => state.status), 'finished');
      await page.locator('#homeBtn').click();
    });
    await test('Narrative activities share the standard duration and case preferences after reload', async () => {
      await page.evaluate(() => {
        cfg.section = 'training';
        cfg.mode = 'time';
        cfg.timeVal = 60;
        cfg.storyCase = 'mixed';
        saveCfg();
        v5Adventure('robot', 'start');
      });
      assert.equal(
        await page.evaluate(
          () => JSON.parse(localStorage.getItem(CFG_KEY)).section
        ),
        'story'
      );
      assert.equal(
        await page.evaluate(() => buildSnapshot().cfg.storyCase),
        'mixed'
      );
      await page.reload();
      assert.equal(await page.evaluate(() => cfg.section), 'story');
      assert.equal(await page.evaluate(() => cfg.timeVal), 60);
      assert.equal(await page.evaluate(() => v5Run), null);
    });
    await test('PNG cards download as 1200 by 750 pixels and nickname inclusion is opt-in', async () => {
      await page.evaluate(() => { v5State.name = 'İpek & Şule'; v5Save(); v5Adventure('gece', 'start'); });
      await complete();
      await page.locator('[data-v5="share"]').click();
      assert.equal(await page.locator('#v5CardName').isChecked(), false);
      await page.locator('#v5CardName').check();
      const download = page.waitForEvent('download');
      await page.locator('#v5PNG').click();
      const d = await download;
      await d.saveAs('test-results/screenshots/v5-share-card.png');
      const b = fs.readFileSync('test-results/screenshots/v5-share-card.png');
      assert.equal(b.subarray(1, 4).toString(), 'PNG');
      assert.equal(b.readUInt32BE(16), 1200);
      assert.equal(b.readUInt32BE(20), 750);
      await page.locator('#v5Close').click();
      await page.locator('#homeBtn').click();
    });
    await test('Backup restores profiles, XP, settings, race traces and branching progress together', async () => {
      const result = await page.evaluate(() => {
        const backup = buildSnapshot(),
          expected = JSON.stringify(backup.play);
        v5State = v5Default();
        v5Save();
        applySnapshot(backup);
        return {
          same: JSON.stringify(v5State) === expected,
          persisted:
            JSON.stringify(JSON.parse(localStorage.getItem(V5_KEY))) ===
            expected,
          hasSecret: JSON.stringify(backup).includes('AIza'),
        };
      });
      assert.deepEqual(result, {
        same: true,
        persisted: true,
        hasSecret: false,
      });
      await page.reload();
      assert.equal(await page.evaluate(() => v5State.name), 'İpek & Şule');
      assert(
        await page.evaluate(
          () => Array.isArray(v5State.adventures.gece.endings)
        )
      );
    });
    await test('Invalid play snapshots and quota failures leave the previous profile and settings intact', async () => {
      const r = await page.evaluate(() => {
        const before = JSON.stringify(buildSnapshot()),
          bad = buildSnapshot();
        bad.play.xp = -1;
        let rejected = false;
        try {
          applySnapshot(bad);
        } catch (e) {
          rejected = true;
        }
        const unchanged = JSON.stringify(buildSnapshot()) === before,
          storage = localStorage.getItem(V5_KEY),
          next = buildSnapshot();
        next.play.name = 'should roll back';
        next.cfg.timeVal = 123;
        const previousTime = cfg.timeVal,
          original = Storage.prototype.setItem;
        let once = true,
          quota = false;
        Storage.prototype.setItem = function (k, v) {
          if (k === V5_KEY && once) {
            once = false;
            throw new DOMException('quota', 'QuotaExceededError');
          }
          return original.call(this, k, v);
        };
        try {
          applySnapshot(next);
        } catch (e) {
          quota = true;
        } finally {
          Storage.prototype.setItem = original;
        }
        return {
          rejected,
          unchanged,
          quota,
          profile: localStorage.getItem(V5_KEY) === storage,
          time: cfg.timeVal === previousTime,
          name: v5State.name,
        };
      });
      assert.deepEqual(r, {
        rejected: true,
        unchanged: true,
        quota: true,
        profile: true,
        time: true,
        name: 'İpek & Şule',
      });
    });
    await test('Legacy backups remain usable without discarding the play profile', async () => {
      assert(
        await page.evaluate(() => {
          const b = buildSnapshot(),
            name = v5State.name;
          delete b.play;
          applySnapshot(b);
          applySnapshot(loadHistory());
          return v5State.name === name;
        })
      );
    });
    await test('Reduced motion is respected and the completed app has no browser JavaScript errors', async () => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.evaluate(() => {
        v5State.motion = 'lively';
        v5ApplyLook();
      });
      assert.equal(
        await page
          .locator('.tf-hero .tf-board')
          .evaluate((e) => getComputedStyle(e).animationName),
        'none'
      );
      assert.deepEqual(errors, []);
    });
    fs.writeFileSync(
      'test-results/v5-results.json',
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
  process.exitCode = 1;
  server.close();
});
