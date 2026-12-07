const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  http = require('node:http'),
  launchChromium = require('../scripts/launch-chromium.cjs');
const checks = [],
  errors = [],
  server = http.createServer((q, r) => {
    r.setHeader('content-type', 'text/html;charset=utf-8');
    r.end(fs.readFileSync('TypeForge.html'));
  });
async function check(name, fn) {
  await fn();
  checks.push(name);
  console.log('PASS ' + name);
}
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await launchChromium();
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      acceptDownloads: true,
    });
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errors.push(e.message));
    const url = 'http://127.0.0.1:' + server.address().port;
    await p.route('**/*', (route) =>
      route.request().url().startsWith(url) ? route.continue() : route.abort()
    );
    await p.goto(url);
    await p.locator('[data-lang="en"]').click();
    await p.locator('#langGate').waitFor({ state: 'hidden' });
    async function complete() {
      await p.evaluate(() => {
        startTimerIfNeeded();
        state.startTime = Date.now() - 10000;
        let guard = 0;
        while (state.status !== 'finished' && guard++ < 2000) {
          const w = state.words[state.currentIndex];
          for (const c of w.slice(state.currentInput.length)) handleChar(c);
          if (state.currentInput && state.status !== 'finished') handleSpace();
        }
        if (state.status !== 'finished') throw Error('Incomplete fixture');
      });
    }
    async function untranslated() {
      return p.evaluate(() => {
        tfLocalize();
        const w = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT
        );
        let n,
          out = [];
        while ((n = w.nextNode())) {
          const el = n.parentElement;
          if (
            !el ||
            el.closest(
              'script,style,#word-wrap,#manualKeyboard,#keymap,#langGate'
            )
          )
            continue;
          const s = n.textContent.trim();
          if (/[çğıöşüÇĞİÖŞÜ]/.test(s)) out.push(s);
        }
        for (const el of document.querySelectorAll(
          '[title],[placeholder],[aria-label]'
        )) {
          if (el.closest('#langGate')) continue;
          for (const key of ['title', 'placeholder', 'aria-label']) {
            const s = el.getAttribute(key) || '';
            if (/[çğıöşüÇĞİÖŞÜ]/.test(s)) out.push(s);
          }
        }
        return [...new Set(out)];
      });
    }
    await check(
      'English selection localizes home, all six feature dialogs and their accessibility labels',
      async () => {
        assert.equal(await p.locator('html').getAttribute('lang'), 'en');
        assert.match(await p.title(), /Stories and Letter Training/);
        assert.match(
          await p.locator('#welcomeTitle').textContent(),
          /Own the keys/
        );
        for (const action of [
          'looks',
          'profile',
          'adventures',
          'chats',
          'ghost',
          'friends',
        ]) {
          await p.evaluate((a) => v5Action(a), action);
          assert.deepEqual(await untranslated(), [], action);
          await p.locator(action==='looks'?'#settingsClose':'#v5Close').click();
        }
        await p.screenshot({
          path: 'test-results/screenshots/english-home-5.1.0.png',
          animations: 'disabled',
        });
      }
    );
    await check(
      'Save is faded and disabled until an edit, becomes solid and enabled, then returns to saved',
      async () => {
        await p.locator('#enterTraining').click();
        await p.locator('#settingsBtn').click();
        const b = p.locator('#saveBadge');
        assert(await b.isDisabled());
        assert.equal(await b.textContent(), 'Saved ✓');
        assert(
          (await b.evaluate((e) => parseFloat(getComputedStyle(e).opacity))) <
            0.6
        );
        const before = await p.evaluate(() => localStorage.getItem(CFG_KEY));
        await p.locator('#soundError').click();
        await p.waitForFunction(
          () =>
            parseFloat(
              getComputedStyle(document.getElementById('saveBadge')).opacity
            ) > 0.95
        );
        assert(!(await b.isDisabled()));
        assert.equal(await b.textContent(), 'Save');
        assert.equal(
          await p.evaluate(() => localStorage.getItem(CFG_KEY)),
          before
        );
        await b.click();
        assert(await b.isDisabled());
        await p.waitForFunction(
          () =>
            parseFloat(
              getComputedStyle(document.getElementById('saveBadge')).opacity
            ) < 0.6
        );
        assert.equal(await b.textContent(), 'Saved ✓');
        assert.equal(
          await p.evaluate(
            () => JSON.parse(localStorage.getItem(CFG_KEY)).soundError
          ),
          await p.evaluate(() => cfg.soundError)
        );
      }
    );
    await check(
      'Sliders, sound packs and API fields mark changes as pending; saving persists them',
      async () => {
        for (const id of ['volume', 'bgDim']) {
          await p.locator('#' + id).fill(id === 'volume' ? '36' : '65');
          await p.locator('#' + id).dispatchEvent('input');
          assert(!(await p.locator('#saveBadge').isDisabled()));
          await p.locator('#saveBadge').click();
        }
        await p.locator('#soundPackBtn').click();
        assert(!(await p.locator('#saveBadge').isDisabled()));
        await p.locator('#saveBadge').click();
        await p.locator('#aiModel').fill('test-model');
        assert(!(await p.locator('#saveBadge').isDisabled()));
        await p.locator('#saveBadge').click();
        assert.equal(
          await p.evaluate(
            () => JSON.parse(localStorage.getItem('tf_ai')).model
          ),
          'test-model'
        );
        assert.deepEqual(await untranslated(), []);
      }
    );
    await check(
      'A failed save preserves stored settings and keeps a bright retry action',
      async () => {
        const before = await p.evaluate(() => localStorage.getItem(CFG_KEY));
        await p.locator('#liveAcc').click();
        await p.evaluate(() => {
          window.tfSet = Storage.prototype.setItem;
          window.tfFail = true;
          Storage.prototype.setItem = function (k, v) {
            if (k === CFG_KEY && window.tfFail) {
              window.tfFail = false;
              throw new DOMException('quota', 'QuotaExceededError');
            }
            return window.tfSet.call(this, k, v);
          };
        });
        await p.locator('#saveBadge').click();
        await p.evaluate(() => (Storage.prototype.setItem = window.tfSet));
        assert.equal(
          await p.evaluate(() => localStorage.getItem(CFG_KEY)),
          before
        );
        assert(!(await p.locator('#saveBadge').isDisabled()));
        assert.match(
          await p.locator('#settingsSaveStatus').textContent(),
          /Could not save/
        );
        await p.locator('#saveBadge').click();
        assert(await p.locator('#saveBadge').isDisabled());
      }
    );
    await check(
      'Unsaved classic-theme previews do not overwrite the saved appearance or backup',
      async () => {
        const original = await p.evaluate(() => v5State.skin);
        await p.locator('.theme-sw').nth(1).click();
        assert.equal(await p.evaluate(() => v5State.skin), 'classic');
        assert.equal(
          await p.evaluate(() => JSON.parse(localStorage.getItem(V5_KEY)).skin),
          original
        );
        assert.equal(
          await p.evaluate(() => buildSnapshot().play.skin),
          original
        );
        await p.reload();
        await p.locator('#enterTraining').click();
        assert.equal(await p.evaluate(() => v5State.skin), original);
        await p.locator('#settingsBtn').click();
        await p.locator('.theme-sw').nth(1).click();
        await p.locator('#saveBadge').click();
        await p.reload();
        assert.equal(await p.evaluate(() => v5State.skin), 'classic');
        assert.equal(await p.evaluate(() => cfg.theme), 1);
      }
    );
    await check(
      'Language switches every interface surface and persists only when Save is pressed',
      async () => {
        await p.locator('#enterStory').click();await p.locator('#enterClassic').click();
        await p.locator('#settingsBtn').click();
        await p.locator('#langToggleBtn').click();
        assert.equal(await p.locator('#saveBadge').textContent(), 'Kaydet');
        assert.equal(await p.locator('html').getAttribute('lang'), 'tr');
        assert.equal(
          await p.evaluate(() => localStorage.getItem('tf_lang')),
          'en'
        );
        assert.equal(await p.evaluate(() => buildSnapshot().lang), 'en');
        await p.locator('#saveBadge').click();
        await p.reload();
        assert.equal(await p.locator('html').getAttribute('lang'), 'tr');
        await p.locator('#enterStory').click();await p.locator('#enterClassic').click();
        await p.locator('#settingsBtn').click();
        await p.locator('#langToggleBtn').click();
        assert.equal(await p.locator('#saveBadge').textContent(), 'Save');
        await p.locator('#saveBadge').click();
        await p.reload();
        assert.equal(await p.locator('html').getAttribute('lang'), 'en');
      }
    );
    await check(
      'English Story opens complete English narratives and all 24 genre choices',
      async () => {
        await p.locator('#enterStory').click();await p.locator('#enterClassic').click();
        const r = await p.evaluate(() => ({
          count: TF_EN_STORIES.length,
          genres: AI_GENRES.map((g) => aiStories(g).length),
          source: aiSQ.segs[0].e,
          words: state.words,
          case: cfg.storyCase,
        }));
        assert.equal(r.count, 240);
        assert(r.genres.every((n) => n === 10));
        assert.equal(r.source.language, 'en');
        assert(r.source.t.split(/\s+/).length >= 30);
        assert(!/[ğışİ]/.test(r.words.join(' ')));
        assert.equal(r.case, 'lower');
        assert(await p.locator('#storyActions').isVisible());
        await p.locator('#genreBtn').click();
        assert.match(
          await p.locator('[data-g="bilim kurgu"]').textContent(),
          /science fiction/
        );
        await p.locator('[data-g="bilim kurgu"]').click();
        assert.deepEqual(await untranslated(), []);
      }
    );
    await check(
      'All 240 English stories preserve their endings with every symbol and selected digits',
      async () => {
        const n = await p.evaluate(() => {
          cfg.storyPunctuation = 'manual';
          cfg.storySymbols = SYMBOLS_LIST.slice();
          cfg.storyNumberMode = 'selected';
          cfg.storyDigits = ['3', '4', '7', '9'];
          for (const e of TF_EN_STORIES) {
            const r = storyRender(e),
              text = r.w.join(' ');
            if (SYMBOLS_LIST.some((c) => !text.includes(c)))
              throw Error('Missing symbol ' + e.id);
            if (/[012568]/.test(text)) throw Error('Wrong digit');
            if (r.tok.some((n, i) => i && n < r.tok[i - 1]))
              throw Error('Unstable positions');
            if (text.includes('{{details}}') || /[ğışİ]/.test(text))
              throw Error('Wrong language');
            const last = e.t.split(' ').at(-1).toLowerCase();
            if (!text.endsWith(last)) throw Error('Ending changed ' + e.id);
          }
          return TF_EN_STORIES.length;
        });
        assert.equal(n, 240);
      }
    );
    await check(
      'Every symbol choice and all nonempty digit subsets work in English without leaking excluded characters',
      async () => {
        const counts = await p.evaluate(() => {
          let n = 0,
            d = 0;
          cfg.storyNumberMode = 'off';
          cfg.storyPunctuation = 'manual';
          const pairs = new Set(STORY_PAIRS.flat()),
            choices = SYMBOLS_LIST.filter((c) => !pairs.has(c))
              .map((c) => [c])
              .concat(STORY_PAIRS);
          for (const selected of choices) {
            cfg.storySymbols = selected;
            for (const e of TF_EN_STORIES) {
              const text = storyRender(e).w.join(' ');
              if (
                [...text].some(
                  (c) => !/[\p{L}\s]/u.test(c) && !selected.includes(c)
                )
              )
                throw Error('Excluded symbol');
              n++;
            }
          }
          cfg.storyPunctuation = 'basic';
          cfg.storyNumberMode = 'selected';
          for (let mask = 1; mask < 1024; mask++) {
            cfg.storyDigits = [...'0123456789'].filter(
              (_, i) => mask & (1 << i)
            );
            const text = storyRender(TF_EN_STORIES[mask % 240]).w.join(' ');
            if (
              cfg.storyDigits.some((c) => !text.includes(c)) ||
              [...text].some(
                (c) => /\d/.test(c) && !cfg.storyDigits.includes(c)
              )
            )
              throw Error('Digit projection');
            d++;
          }
          return { n, d };
        });
        assert(counts.n > 6000);
        assert.equal(counts.d, 1023);
      }
    );
    await check(
      'English punctuation, number dialogs and lowercase/normal/mixed casing remain independent',
      async () => {
        await p.evaluate(() => {
          cfg.storyPunctuation = 'off';
          cfg.storyNumberMode = 'off';
          cfg.storyCase = 'lower';
          startNewTest();
          syncUIFromCfg();
        });
        await p.locator('#storyOptionsToggle').click();
        await p.locator('[name="storyPunctuation"][value="basic"]').check();
        await p.locator('#storyOptionsApply').click();
        assert(
          await p.evaluate(() =>
            state.words.every((w) => w === w.toLowerCase())
          )
        );
        if(!await p.locator('#storyOptionsPanel').isVisible())await p.locator('#storyOptionsToggle').click();await p.locator('#storyCase').selectOption('normal');await p.locator('#storyOptionsApply').click();
        assert(await p.evaluate(() => /[A-Z]/.test(state.words.join(' '))));
        if(!await p.locator('#storyOptionsPanel').isVisible())await p.locator('#storyOptionsToggle').click();await p.locator('#storyCase').selectOption('mixed');await p.locator('#storyOptionsApply').click();
        const story = await p.evaluate(() => ({
          id: aiSQ.segs[0].id,
          words: storyRender(aiSQ.segs[0].e).w,
        }));
        await p.evaluate(() => {
          storyStartAction = 'restart';
          startNewTest();
        });
        assert.equal(await p.evaluate(() => aiSQ.segs[0].id), story.id);
        assert.deepEqual(
          await p.evaluate(() => storyRender(aiSQ.segs[0].e).w),
          story.words
        );
        await p.locator('#storyOptionsToggle').click();
        assert.deepEqual(await untranslated(), []);
        await p.locator('#storyOptionsCancel').click();
        await p.screenshot({
          path: 'test-results/screenshots/english-story-5.1.0.png',
          animations: 'disabled',
        });
      }
    );
    await check(
      'Turkish and English story continuation positions remain separate and survive a backup',
      async () => {
        const r = await p.evaluate(() => {
          cfg.genre = 'dram';
          cfg.storyCase = 'lower';
          cfg.storyPunctuation = 'off';
          cfg.storyNumberMode = 'off';
          applyLanguage('en');
          enterSection('story');
          state.typedWords = state.words.slice(0, 7);
          state.currentIndex = 7;
          aiStoryCommit(7);
          const en = JSON.stringify(aiProg().cursor['en|dram']);
          applyLanguage('tr');
          enterSection('story');
          state.typedWords = state.words.slice(0, 3);
          state.currentIndex = 3;
          aiStoryCommit(3);
          const tr = JSON.stringify(aiProg().cursor.dram);
          applyLanguage('en');
          const backup = buildSnapshot();
          applySnapshot(backup);
          return {
            en: JSON.stringify(aiProg().cursor['en|dram']) === en,
            tr: JSON.stringify(aiProg().cursor.dram) === tr,
            language: LANG,
          };
        });
        assert.deepEqual(r, { en: true, tr: true, language: 'en' });
        await p.locator('#homeBtn').click();
      }
    );
    await check(
      'All interactive scenes and chats have English text and a choice opens the English next scene',
      async () => {
        const result = await p.evaluate(() => ({
          same: V5_CONTENT_EN.adventures.every(
            (s, i) =>
              JSON.stringify(Object.keys(s.nodes)) ===
              JSON.stringify(Object.keys(V5_CONTENT_TR.adventures[i].nodes))
          ),
          scenes: V5_CONTENT_EN.adventures.flatMap((s) =>
            Object.values(s.nodes).map((n) => n.text)
          ),
          messages: V5_CONTENT_EN.chats.flatMap((c) =>
            c.messages.map((m) => m[1])
          ),
        }));
        assert(result.same);
        assert.equal(result.scenes.length, 21);
        assert.equal(result.messages.length, 24);
        assert(
          result.scenes.concat(result.messages).every((t) => !/[ğışİ]/.test(t))
        );
        await p.locator('#enterStory').click();await p.locator('[data-v5="adventures"]').click();
        await p.locator('[data-adventure="gece"]').click();
        assert.equal(await p.evaluate(() => v5Run.lang), 'en');
        await complete();
        await p.locator('#nextTest').click();
        assert.match(
          await p.locator('[data-node="station"]').textContent(),
          /Go to the station/
        );
        await p.locator('[data-node="station"]').click();
        assert.match(await p.locator('#word-wrap').textContent(), /station/);
        await p.locator('#homeBtn').click();
        await p.locator('#enterStory').click();await p.locator('[data-v5="chats"]').click();
        await p.locator('[data-chat="asansor"]').click();
        assert.match(await p.locator('#v5ChatStrip').textContent(), /package/);
        await complete();
        assert.deepEqual(await untranslated(), []);
      }
    );
    await check(
      'English result cards, profile progress, race listings and challenge validation use English',
      async () => {
        await p.locator('[data-v5="share"]').click();
        assert.match(await p.locator('#v5DialogTitle').textContent(), /Share/);
        const event = p.waitForEvent('download');
        await p.locator('#v5PNG').click();
        assert.equal((await event).suggestedFilename(), 'TypeForge-result.png');
        await p.locator('#v5Close').click();
        await p.locator('#homeBtn').click();
        for (const action of ['profile', 'ghost', 'friends']) {
          await p.evaluate((a) => v5Action(a), action);
          if (action === 'friends') {
            await p.locator('#v5Code').fill('bad');
            await p.locator('#v5Join').click();
            assert.match(
              await p.locator('#v5CodeError').textContent(),
              /Paste a TypeForge/
            );
          }
          assert.deepEqual(await untranslated(), [], action);
          await p.locator('#v5Close').click();
        }
        await p.locator('#enterStory').click();await p.locator('#enterClassic').click();
        await p.locator('#historyBtn').click();
        assert.deepEqual(await untranslated(), []);
        await p.locator('.hist-row').first().click();
        assert.deepEqual(await untranslated(), []);
        await p.locator('#histDetailCloseBtn').click();
        await p.locator('#homeBtn').click();
      }
    );
    await check(
      'English letter training remains English and dynamic coverage and error messages are translated',
      async () => {
        await p.locator('#enterTraining').click();
        assert(
          await p.evaluate(() => state.words.every((w) => !/[çğıöşü]/i.test(w)))
        );
        await p.evaluate(() => {
          tfLocalize();
        });
        assert.deepEqual(await untranslated(), []);
        await p.evaluate(() => {
          manualState.letters = new Set(['a']);
          manualState.lenMin = 3;
          manualState.lenMax = 3;
          manualState.symbols = [];
          manualState.numberMode = 'off';
          manualState.numbers = false;
          cfg.weights = {};
          startNewTest();
        });
        await p.waitForFunction(() =>
          document
            .getElementById('trainingStatus')
            .textContent.startsWith('This selection')
        );
        assert(await p.evaluate(() => state.trainingBlocked));
        await p.locator('#homeBtn').click();
      }
    );
    await check(
      'Cross-language friend targets preserve the chosen interface language and return to English practice',
      async () => {
        await p.evaluate(() =>
          v5Start({
            kind: 'friend',
            title: 'Test',
            words: ['merhaba', 'dünya'],
            lang: 'tr',
            mode: 'words',
            timeVal: 0,
            hardMode: false,
          })
        );
        assert.equal(await p.locator('html').getAttribute('lang'), 'en');
        assert.equal(await p.evaluate(() => buildSnapshot().lang), 'en');
        await p.locator('#homeBtn').click();
        assert.equal(await p.evaluate(() => LANG), 'en');
        assert.equal(
          await p.evaluate(() => localStorage.getItem('tf_lang')),
          'en'
        );
      }
    );
    await check(
      'Optional English API requests ask for English and imported English stories stay separated after backup',
      async () => {
        const r = await p.evaluate(async () => {
          const original = fetch;
          let prompt = '';
          window.fetch = async (url, opts) => {
            prompt = JSON.parse(opts.body).contents[0].parts[0].text;
            return {
              ok: true,
              json: async () => ({
                candidates: [
                  {
                    content: {
                      parts: [
                        {
                          text:
                            TF_EN_STORIES[0].t +
                            ' Another note described the care that everyone had taken during the long and difficult season. They read it together before deciding what to do next.',
                        },
                      ],
                    },
                  },
                ],
              }),
            };
          };
          try {
            const count = await aiFetchTexts({
              ep: 'https://example.invalid',
              model: 'test',
              key: 'test',
            });
            const e = aiLib().find((x) => x.language === 'en');
            const s = buildSnapshot();
            applySnapshot(s);
            return {
              count,
              prompt,
              language: e?.language,
              preserved: aiLib().some((x) => x.language === 'en'),
              en: aiStories(e.g).some(
                (x) => x.language === 'en' && x.t === e.t
              ),
            };
          } finally {
            window.fetch = original;
          }
        });
        assert.equal(r.count, 1);
        assert.match(r.prompt, /Write three original English/);
        assert.equal(r.language, 'en');
        assert(r.preserved && r.en);
      }
    );
    await check(
      'Responsive English layout and both-language save states finish without browser errors',
      async () => {
        await p.evaluate(() => openHome());
        for (const width of [390, 768, 1440]) {
          await p.setViewportSize({ width, height: 1000 });
          assert(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth
            )
          );
        }
        assert.deepEqual(errors, []);
      }
    );
    fs.writeFileSync(
      'test-results/language-save-results.json',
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
