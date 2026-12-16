/* TypeForge 5: local-first play layer. No network, account, or external asset required. */
const V5_KEY = 'tf_v5';
const V5_SKINS = [
  {
    id: 'orbit',
    name: 'Graphite',
    bg: '#101113',
    surface: '#1b1d20',
    ink: '#f6f6f7',
    muted: '#a9acb4',
    accent: '#ff7846',
    purple: '#ff9263',
    sound: 'pop',
    caret: 'line',
  },
  {
    id: 'bubble',
    name: 'Bubblegum',
    bg: '#f9edf6',
    surface: '#f1dfee',
    ink: '#38243e',
    muted: '#78637d',
    accent: '#9439a5',
    purple: '#9a53c3',
    sound: 'yumuşak',
    caret: 'block',
  },
  {
    id: 'lagoon',
    name: 'Lagoon',
    bg: '#10262a',
    surface: '#19383e',
    ink: '#e4fff4',
    muted: '#96b8bb',
    accent: '#83efd2',
    purple: '#a8b4ff',
    sound: 'yumuşak',
    caret: 'line',
  },
  {
    id: 'sunny',
    name: 'Sunny Side',
    bg: '#fff6e4',
    surface: '#f1e5ce',
    ink: '#3c2e26',
    muted: '#7f6e5b',
    accent: '#a64e17',
    purple: '#a065b4',
    sound: 'klasik',
    caret: 'underline',
  },
  {
    id: 'night',
    name: 'After Hours',
    bg: '#131a32',
    surface: '#202a48',
    ink: '#edf0ff',
    muted: '#a1add2',
    accent: '#a8beff',
    purple: '#deabfb',
    sound: 'mekanik',
    caret: 'line',
  },
  {
    id: 'retro',
    name: 'Retro Wave',
    bg: '#251922',
    surface: '#382735',
    ink: '#fff0e2',
    muted: '#c2a1b3',
    accent: '#ffbd7f',
    purple: '#fa94c4',
    sound: 'daktilo',
    caret: 'block',
  },
];
const V5_AVATARS = ['✦', '✿', '⚡', '☾', '◈', '☻'];
function v5Default() {
  return {
    v: 1,
    name: '',
    avatar: '✦',
    skin: 'orbit',
    motion: 'lively',
    xp: 0,
    days: {},
    awards: [],
    runs: [],
    languageProgress: true,
    adventures: {},
    chats: [],
    practice: {},
    tests: [],
    frame: 'plain',
  };
}
function v5Hash(s) {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
function v5Day() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function v5Finite(n, min, max) {
  return Number.isFinite(n) && n >= min && n <= max;
}
function v5ValidateRun(r) {
  if (
    !r ||
    !Array.isArray(r.words) ||
    !r.words.length ||
    r.words.length > 1500 ||
    r.words.some(
      (w) =>
        typeof w !== 'string' ||
        !w.length ||
        w.length > 100 ||
        /[\s\x00-\x1f]/.test(w)
    ) ||
    r.words.join(' ').length > 40000
  )
    throw Error('Metin biçimi veya uzunluğu geçersiz.');
  if (
    !['tr', 'en'].includes(r.lang) ||
    !['time', 'words', 'zen'].includes(r.mode) ||
    !Number.isInteger(r.timeVal) ||
    r.timeVal < 0 ||
    r.timeVal > 1800 ||
    typeof r.hardMode !== 'boolean'
  )
    throw Error('Meydan okuma ayarları geçersiz.');
  if (
    !v5Finite(r.wpm, 0, 3000) ||
    !v5Finite(r.acc, 0, 100) ||
    !v5Finite(r.elapsed, 0.3, 86400)
  )
    throw Error('Sonuç bilgisi geçersiz.');
  if (
    r.name !== undefined &&
    (typeof r.name !== 'string' ||
      r.name.length > 24 ||
      /[\x00-\x1f]/.test(r.name))
  )
    throw Error('Profil adı geçersiz.');
  const trace = Array.isArray(r.trace) ? r.trace : [];
  if (
    trace.length > 1201 ||
    trace.some(
      (p, i) =>
        !Array.isArray(p) ||
        p.length !== 2 ||
        !v5Finite(p[0], 0, 86400000) ||
        !Number.isInteger(p[1]) ||
        p[1] < 0 ||
        p[1] > 50000 ||
        (i && p[0] < trace[i - 1][0])
    )
  )
    throw Error('Yarış izi geçersiz.');
  return {
    id: v5Hash(
      JSON.stringify([r.words, r.lang, r.mode, r.timeVal, r.hardMode])
    ),
    words: r.words.slice(),
    lang: r.lang,
    mode: r.mode,
    timeVal: r.timeVal,
    hardMode: r.hardMode,
    wpm: r.wpm,
    acc: r.acc,
    elapsed: r.elapsed,
    name: r.name || '',
    trace: trace.map((p) => p.slice()),
  };
}
function v5StoryKey(id,lang=LANG) {
  return lang === 'en' ? 'en|' + id : id;
}
function v5Validate(raw, legacyLang=LANG) {
  if (
    !raw ||
    raw.v !== 1 ||
    typeof raw.name !== 'string' ||
    raw.name.length > 24 ||
    /[\x00-\x1f]/.test(raw.name) ||
    !V5_AVATARS.includes(raw.avatar) ||
    !['classic', ...V5_SKINS.map((s) => s.id)].includes(raw.skin) ||
    !['lively', 'balanced', 'calm'].includes(raw.motion) ||
    !Number.isInteger(raw.xp) ||
    raw.xp < 0 ||
    raw.xp > 100000000
  )
    throw Error('Oyun profili geçersiz.');
  const p = v5Default();
  Object.assign(p, {
    name: raw.name,
    avatar: raw.avatar,
    skin: raw.skin,
    motion: raw.motion,
    xp: raw.xp,
  });
  if (
    !raw.days ||
    typeof raw.days !== 'object' ||
    Array.isArray(raw.days) ||
    Object.keys(raw.days).length > 400
  )
    throw Error('Günlük görevler geçersiz.');
  for (const [day, d] of Object.entries(raw.days)) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      !d ||
      !Array.isArray(d.done) ||
      d.done.some((n) => ![0, 1, 2].includes(n))
    )
      throw Error('Görev kaydı geçersiz.');
    p.days[day] = { done: [...new Set(d.done)] };
  }
  if (
    !Array.isArray(raw.awards) ||
    raw.awards.length > 1000 ||
    raw.awards.some((x) => typeof x !== 'string' || x.length > 100) ||
    !Array.isArray(raw.runs) ||
    raw.runs.length > 12
  )
    throw Error('İlerleme kaydı geçersiz.');
  p.awards = raw.awards.slice();
  p.runs = raw.runs.map(v5ValidateRun);
  if (
    !raw.adventures ||
    typeof raw.adventures !== 'object' ||
    Array.isArray(raw.adventures)
  )
    throw Error('Macera kaydı geçersiz.');
  for (const [id, a] of Object.entries(raw.adventures)) {
    const story = V5_CONTENT.adventures.find((s) => s.id === id.replace(/^en[|]/,''));
    if (
      !story ||
      !a ||
      !Object.hasOwn(story.nodes,a.node) ||
      typeof a.completed !== 'boolean' ||
      !Array.isArray(a.endings) ||
      a.endings.some((n) => !Object.hasOwn(story.nodes,n) || story.nodes[n].choices.length)
    )
      throw Error('Macera yolu geçersiz.');
    p.adventures[raw.languageProgress ? id : v5StoryKey(id,legacyLang)] = {
      node: a.node,
      completed: a.completed,
      endings: [...new Set(a.endings)],
    };
  }
  if (
    !Array.isArray(raw.chats) ||
    raw.chats.some((id) => typeof id !== 'string' || !V5_CONTENT.chats.some((c) => c.id === id.replace(/^en[|]/,'')))
  )
    throw Error('Sohbet kaydı geçersiz.');
  p.chats = [...new Set(raw.languageProgress ? raw.chats : raw.chats.map(id => v5StoryKey(id,legacyLang)))];
  p.practice = v5ValidatePractice(raw.practice);
  p.tests = paceValidateHistory(raw.tests);
  p.frame = ['plain', 'spark', 'nova'].includes(raw.frame)
    ? raw.frame
    : 'plain';
  if ((p.frame === 'spark' && p.xp < 100) || (p.frame === 'nova' && p.xp < 500))
    p.frame = 'plain';
  return p;
}
let v5State, legacyPaths = null;
try {
  const raw = JSON.parse(localStorage.getItem(V5_KEY));
  v5State = raw ? v5Validate(raw) : v5Default();
  if (raw && !raw.languageProgress) legacyPaths = v5Snapshot();
} catch (e) {
  v5State = v5Default();
}
let v5Run = null,
  v5Return = null,
  v5Starting = false,
  v5Trace = [],
  v5TraceStep = 250,
  v5LastTrace = -1,
  v5LastResult = null,
  v5LastRun = null,
  v5ToastTimer = null,
  v5LastFocus = null;
const V5_ARROW =
  '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
const v5El = (id) => document.getElementById(id),
  v5Safe = escapeHTML;
function v5Snapshot() {
  return JSON.parse(JSON.stringify(v5State));
}
function v5Save() {
  v5State.days = Object.fromEntries(
    Object.entries(v5State.days)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-365)
  );
  v5State.awards = v5State.awards.slice(-1000);
  try {
    const saved = v5Snapshot();
    if (settingsDirty && settingsBaseline?.play) {
      saved.skin = settingsBaseline.play.skin;
      saved.motion = settingsBaseline.play.motion;
    }
    localStorage.setItem(V5_KEY, JSON.stringify(saved));
    legacyPaths = null;
    localStorage.setItem('tf_saved_at', String(Date.now()));
    scheduleBackups();
    return true;
  } catch (e) {
    v5Toast('Cihazın depolama alanı dolu. Yedeğini indirerek ilerlemeni koru.');
    return false;
  }
}
function v5Restore(p) {
  if (p) { v5State = v5Validate(p); legacyPaths = null; }
  v5ApplyLook();
  v5RefreshHome();
}
function v5Toast(message) {
  const el = v5El('v5Toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(v5ToastTimer);
  v5ToastTimer = setTimeout(() => el.classList.remove('show'), 4000);
}
function v5Download(blob, name) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function v5ApplyLook() {
  const skin = V5_SKINS.find((s) => s.id === v5State.skin) || V5_SKINS[0],
    root = document.documentElement;
  for (const [key, value] of Object.entries({
    bg: skin.bg,
    surface: skin.surface,
    ink: skin.ink,
    muted: skin.muted,
    accent: skin.accent,
    purple: skin.purple,
    line: skin.bg[1] === 'f' ? '#24172c20' : '#ffffff18',
  }))
    root.style.setProperty('--v5-' + key, value);
  if (v5State.skin !== 'classic')
    for (const [key, value] of Object.entries({
      bg: skin.bg,
      'sub-alt': skin.surface,
      sub: skin.muted,
      text: skin.ink,
      main: skin.accent,
      caret: skin.accent,
      error: skin.bg[1] === 'f' ? '#bf274b' : '#ff718c',
    }))
      root.style.setProperty('--' + key, value);
  document.body.dataset.v5Motion = v5State.motion;
  document.body.dataset.v5Frame = v5State.frame;
  document.body.classList.toggle('v5-default-bg', !getBg('tf_bg_main'));
}
function v5RefreshHome() {
  const p = v5State,
    day = p.days[v5Day()] || { done: [] },
    level = 1 + Math.floor(p.xp / 100);
  v5El('v5Avatar').textContent = p.avatar;
  v5El('v5Avatar').hidden = p.avatar === '✦';
  v5El('v5Level').textContent = 'Seviye ' + level;
  v5El('v5XP').textContent = p.xp + ' XP';
  v5El('v5XPBar').style.width = (p.xp % 100) + '%';
  v5El('v5NextLevel').textContent =
    'Sonraki seviyeye ' + (100 - (p.xp % 100)) + ' XP';
  v5El('v5Greeting').textContent = p.name
    ? p.name
    : 'Günlük hedefler';
  v5El('v5QuestDate').textContent = new Date().toLocaleDateString(
    interfaceLang() === 'tr' ? 'tr-TR' : 'en-US',
    { day: 'numeric', month: 'long' }
  );
  v5El('v5Quests').innerHTML = [
    'Bir tur tamamla',
    '%95 doğruluğu yakala',
    '50 doğru karakter yaz',
  ]
    .map(
      (t, i) =>
        `<div class="v5-quest ${day.done.includes(i) ? 'done' : ''}">${day.done.includes(i) ? '✓ TAMAM' : '✧ +15 XP'}<b>${t}</b></div>`
    )
    .join('');
  const best = p.runs
    .filter((r) => r.trace.length > 1)
    .sort((a, b) => b.wpm - a.wpm)[0];
  v5El('v5GhostHint').textContent = best
    ? `${best.wpm} WPM · %${best.acc} doğruluk. Sıradaki hamle senin.`
    : '';
}
function v5Open(title, body) {
  const d = v5El('v5Dialog');
  if (!d.open) v5LastFocus = document.activeElement;
  v5El('v5DialogTitle').textContent = title;
  v5El('v5DialogBody').innerHTML = body.replaceAll('↗', V5_ARROW);
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  v5El('v5Close').focus();
}
function v5Close() {
  v5El('v5Dialog').close();
  if (v5LastFocus?.isConnected && !v5LastFocus.closest('[hidden]'))
    v5LastFocus.focus({ preventScroll: true });
}
function v5Looks() {
  openSettings();
}
let settingsReturnFocus = null;
function renderAppearanceChoices() {
  v5El('appearanceChoices').innerHTML = V5_SKINS.map(
    (s) =>
      `<button class="v5-theme" data-skin="${s.id}" aria-pressed="${v5State.skin === s.id}" style="background:${s.surface};color:${s.ink}"><span class="v5-swatches"><i style="background:${s.accent}"></i><i style="background:${s.purple}"></i></span>${s.name}</button>`
  ).join('');
  v5El('v5Motion').value = v5State.motion;
  v5El('appearanceChoices')
    .querySelectorAll('[data-skin]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          beginSettingsEdit();
          const skin = V5_SKINS.find((s) => s.id === b.dataset.skin);
          v5State.skin = skin.id;
          cfg.soundPack = skin.sound;
          cfg.caretStyle = skin.caret;
          applyTheme();
          syncUIFromCfg();
          renderAppearanceChoices();
          v5El('appearanceChoices')
            .querySelector(`[data-skin="${skin.id}"]`)
            .focus();
        })
    );
}
function openSettings() {
  settingsReturnFocus = document.activeElement;
  renderAppearanceChoices();
  v5El('settingsPanel').classList.add('show');
  v5El('overlay').classList.add('show');
  v5El('welcome').inert = true;
  v5El('appWorkspace').inert = true;
  v5El('settingsPanel').scrollTop = 0;
  v5El('settingsClose').focus();
}
function cancelSettings() {
  if (settingsDirty && settingsBaseline) {
    const b = settingsBaseline;
    Object.assign(cfg, b.cfg);
    importManual(b.manual);
    settingsDraftBg = {};
    settingsDirty = false;
    settingsBaseline = null;
    if (b.play) {
      v5State.skin = b.play.skin;
      v5State.motion = b.play.motion;
    }
    applyLanguage(b.lang, true, false);
    syncUIFromCfg();
    applyTheme();
    applyBackgrounds();
    startNewTest();
    tfLocalize();
  }
  settingsDirty = false;
  settingsBaseline = null;
  settingsDraftBg = {};
  aiDirty = false;
  const a = aiCfg();
  v5El('aiEp').value = a.ep || AI_DEF_EP;
  v5El('aiKey').value = a.key || '';
  v5El('aiModel').value = a.model || AI_DEF_MODEL;
  setSaveBadge('saved');
  v5El('settingsPanel').classList.remove('show');
  v5El('overlay').classList.remove('show');
  v5El('welcome').inert = false;
  v5El('appWorkspace').inert = v5El('appWorkspace').hidden;
  if (settingsReturnFocus?.isConnected)
    settingsReturnFocus.focus({ preventScroll: true });
}
function resetStoryLibrary() {
  v5El('homeChoices').hidden = false;
  v5El('storyLibrary').hidden = true;
}
function openStoryLibrary() {
  v5El('homeChoices').hidden = true;
  v5El('storyLibrary').hidden = false;
  const genre = cfg.genre === 'rastgele' ? 'karışık' : cfg.genre || 'karışık';
  const cur = aiProg().cursor[LANG === 'en' ? 'en|' + genre : genre];
  const entry = cur && aiStories(genre).find((e) => aiId(e) === cur.id);
  v5El('libraryResume').hidden = !(
    entry &&
    cur.pos > 0 &&
    cur.pos < aiStoryRender(entry).total
  );
  if (entry)
    v5El('libraryResumeTitle').textContent =
      (entry.title || entry.s || entry.t.split(/[.!?]/)[0].slice(0, 100)) + ' · %' + Math.min(100, Math.round(cur.pos / aiStoryRender(entry).total * 100));
  v5El('libraryBack').focus();
}
function v5MaskChat() {
  if (!document.body.classList.contains('v5-run') || v5Run?.kind !== 'chat')
    return;
  const m =
    v5Run.messages.find(
      (m) => state.currentIndex + (v5Run.offset || 0) < m.end
    ) || v5Run.messages.at(-1);
  wordWrap
    .querySelectorAll('.word')
    .forEach(
      (word, i) =>
        (word.hidden =
          i + (v5Run.offset || 0) < m.start || i + (v5Run.offset || 0) >= m.end)
    );
}
function continuePractice() {
  if (v5IsNarrative()) {
    v5ContinueNarrative();
    return;
  }
  if (!v5Run && !isTraining()) storyStartAction = 'resume';
  startNewTest();
}
function v5Profile() {
  const h = loadHistory().filter((r) => !r.replay),
    best = h.reduce((m, r) => Math.max(m, r.wpm), 0);
  v5Open(
    'Burada kendin ol.',
    `<div class="v5-stat-grid"><div><b>${1 + Math.floor(v5State.xp / 100)}</b>seviye</div><div><b>${h.length ? best : '—'}</b>en iyi WPM</div><div><b>${h.length}</b>kayıtlı tur</div></div><label class="v5-field" for="v5Name">Sana ne diyelim? <small>İsteğe bağlı · en fazla 24 karakter</small></label><input id="v5Name" type="text" maxlength="24" value="${v5Safe(v5State.name)}" autocomplete="nickname"><p class="v5-field">Profil işaretin</p><div class="v5-avatars">${V5_AVATARS.map((a) => `<button data-avatar="${a}" aria-label="${a} profil işareti" aria-pressed="${a === v5State.avatar}">${a}</button>`).join('')}</div><p class="v5-field">Kazandığın çerçeveler</p><div class="v5-row"><button class="v5-button" data-frame="plain">Sade</button><button class="v5-button" data-frame="spark" ${v5State.xp < 100 ? 'disabled' : ''}>✧ Kıvılcım · 100 XP</button><button class="v5-button" data-frame="nova" ${v5State.xp < 500 ? 'disabled' : ''}>✦ Nova · 500 XP</button></div><p>Seçili: ${v5State.frame === 'plain' ? 'Sade' : v5State.frame === 'spark' ? 'Kıvılcım' : 'Nova'}. XP için turu en az 25 doğru karakter ve 2 saniyeyle tamamla. Doğruluk ve günlük görevler ek XP kazandırır. Aynı metni aynı gün tekrarlamak ek XP vermez.</p><button class="v5-button primary" id="v5ProfileSave">Profili kaydet</button>`
  );
  let avatar = v5State.avatar;
  v5El('v5DialogBody')
    .querySelectorAll('[data-avatar]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          avatar = b.dataset.avatar;
          v5El('v5DialogBody')
            .querySelectorAll('[data-avatar]')
            .forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        })
    );
  v5El('v5ProfileSave').onclick = () => {
    v5State.name = v5El('v5Name')
      .value.trim()
      .replace(/[\x00-\x1f]/g, '')
      .slice(0, 24);
    v5State.avatar = avatar;
    v5Save();
    v5RefreshHome();
    v5Close();
    v5Toast('Profilin hazır. Tam senlik.');
  };
  v5El('v5DialogBody')
    .querySelectorAll('[data-frame]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          v5State.frame = b.dataset.frame;
          v5Save();
          v5ApplyLook();
          v5Toast('Çerçeven değişti. Sonuç kartında da görünecek.');
        })
    );
}
function storyPicker(kind) {
  const count = V5_CONTENT[kind].length;
  const intro = kind === 'adventures'
    ? pt(`${count} macera, her birinde dört farklı son. Bölümü yaz, sonra yolunu seç.`,
         `${count} adventures, each with four endings. Type a chapter, then choose your path.`)
    : pt(`${count} yazışma. Her mesajı yazdığında sıradaki açılır.`,
         `${count} conversations. Type each message to reveal the next.`);
  const hint = pt('Başlık veya tür ara','Search by title or genre');
  return `<p>${intro}</p><div class="story-filters"><div data-text-picker></div>
    <input type="search" placeholder="${hint}" aria-label="${hint}"></div>
    <p id="storyEmpty" hidden>${pt('Eşleşen hikâye yok.','No matching stories.')}</p>`;
}
function bindStoryPicker() {
  syncTextLanguage();
  const root = v5El('v5DialogBody');
  root.querySelector('input[type="search"]').oninput = event => {
    const normalize = s => s.toLocaleLowerCase(LANG).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
    const query = normalize(event.target.value.trim());
    let found = 0;
    for (const row of root.querySelectorAll('.v5-pick')) {
      row.hidden = !normalize(row.querySelector('[data-story-copy]').textContent).includes(query);
      if (!row.hidden) found++;
    }
    v5El('storyEmpty').hidden = found > 0;
  };
}
function v5Adventures() {
  v5Open(
    'Bir karar. Başka bir son.',
    `${storyPicker('adventures')}<div class="v5-list">${V5_CONTENT.adventures
      .map((s) => {
        const p = v5State.adventures[v5StoryKey(s.id)];
        return `<button class="v5-pick" data-adventure="${s.id}"><span>${s.icon}</span><div><div data-story-copy lang="${LANG}"><strong>${s.title}</strong><small>${s.genre} · ${s.description}</small></div><small>${p ? `${p.endings.length}/4 ${interfaceLang() === 'en' ? 'endings found · resume chapter' : 'son keşfedildi · kaldığın bölümü aç'}` : (interfaceLang() === 'en' ? '3 chapters' : '3 bölüm')} · ${v5Words(s.nodes[p?.node || s.start].text).length} ${interfaceLang() === 'en' ? 'words in this chapter' : 'kelimelik bölüm'}${v5State.practice[[LANG, 'adventure', s.id, p?.node || s.start].join('|')] ? (interfaceLang() === 'en' ? ' · progress saved' : ' · ilerleme kayıtlı') : ''}</small></div><b>↗</b></button>`;
      })
      .join('')}</div>`
  );
  bindStoryPicker();
  v5El('v5DialogBody')
    .querySelectorAll('[data-adventure]')
    .forEach((b) => (b.onclick = () => v5Adventure(b.dataset.adventure)));
}
function v5Words(text) {
  return text
    .toLocaleLowerCase(LANG === 'tr' ? 'tr-TR' : 'en-US')
    .trim()
    .split(/\s+/);
}
function v5Adventure(id, node) {
  const s = V5_CONTENT.adventures.find((s) => s.id === id);
  if (!s) return;
  let p = v5State.adventures[v5StoryKey(id)] || {
    node: s.start,
    completed: false,
    endings: [],
  };
  if (node) {
    p.node = node;
    p.completed = false;
  } else if (p.completed) {
    v5AdventureChoices(s, p);
    return;
  }
  v5State.adventures[v5StoryKey(id)] = p;
  v5Save();
  const scene = s.nodes[p.node];
  v5Start({
    kind: 'adventure',
    id,
    node: p.node,
    title: s.title,
    words: v5Words(scene.text),
    lang: LANG,
    mode: 'words',
    timeVal: 0,
    hardMode: false,
  });
}
function v5AdventureChoices(s, p) {
  const scene = s.nodes[p.node];
  v5Open(
    scene.choices.length ? 'Hikâye şimdi sana bakıyor.' : 'Bir sona ulaştın. ✦',
    `<p data-story-copy lang="${LANG}">${v5Safe(scene.text)}</p><div class="v5-list">${scene.choices.map((c) => `<button class="v5-pick" data-node="${c.next}"><div><strong data-story-copy lang="${LANG}">${v5Safe(c.label)}</strong><small>Bu seçim bir sonraki bölümü değiştirir.</small></div><b>↗</b></button>`).join('')}</div>${scene.choices.length ? '' : `<p>${p.endings.length}/4 farklı son keşfedildi. Başka bir karar, başka bir hikâye.</p><button class="v5-button primary" id="v5AgainAdventure">Başka bir yol dene</button>`}`
  );
  v5El('v5DialogBody')
    .querySelectorAll('[data-node]')
    .forEach((b) => (b.onclick = () => v5Adventure(s.id, b.dataset.node)));
  if (v5El('v5AgainAdventure'))
    v5El('v5AgainAdventure').onclick = () => v5Adventure(s.id, s.start);
}
function v5Chats() {
  v5Open(
    'Sohbetin tam ortasındasın.',
    `${storyPicker('chats')}<div class="v5-list">${V5_CONTENT.chats.map((s) => `<button class="v5-pick" data-chat="${s.id}"><span>${s.icon}</span><div><div data-story-copy lang="${LANG}"><strong>${s.title}</strong><small>${s.genre} · ${s.description}</small></div><small>${v5State.chats.includes(v5StoryKey(s.id)) ? '✓ Tamamlandı · yeniden oku' : s.messages.length + (interfaceLang() === 'en' ? ' messages · ' : ' mesaj · ') + s.messages.reduce((n,m)=>n+v5Words(m[1]).length,0) + (interfaceLang() === 'en' ? ' words' : ' kelime')}</small></div><b>↗</b></button>`).join('')}</div>`
  );
  bindStoryPicker();
  v5El('v5DialogBody')
    .querySelectorAll('[data-chat]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          const s = V5_CONTENT.chats.find((s) => s.id === b.dataset.chat);
          let pos = 0;
          const messages = s.messages.map(([name, text]) => {
            const words = v5Words(text),
              m = { name, text, start: pos, end: pos + words.length };
            pos += words.length;
            return m;
          });
          v5Start({
            kind: 'chat',
            id: s.id,
            title: s.title,
            words: s.messages.flatMap((m) => v5Words(m[1])),
            messages,
            lang: LANG,
            mode: 'words',
            timeVal: 0,
            hardMode: false,
          });
        })
    );
}
function v5LeaveRun() {
  if (!v5Run) return;
  v5Run = null;
  document.body.classList.remove('v5-run', 'v5-narrative');
  v5El('storyNew').textContent = 'Yeni metin';
  closeStoryOptions();
  v5El('v5RunHead').hidden = true;
  if (v5Return) {
    Object.assign(cfg, v5Return.cfg);
    applyLanguage(v5Return.lang, true, false);
    v5Return = null;
    saveCfg();
    syncUIFromCfg();
  }
  v5El('settingsBtn').disabled = false;
}
function v5Start(run) {
  v5Close();
  if (state.status === 'running') finishTest();
  v5LeaveRun();
  const narrative = run.kind === 'adventure' || run.kind === 'chat';
  v5Return = narrative
    ? null
    : { cfg: JSON.parse(JSON.stringify(cfg)), lang: LANG };
  v5Run = JSON.parse(JSON.stringify(run));
  v5Starting = true;
  try {
    applyLanguage(run.lang, true, false);
    cfg.section = 'story';
    if (!narrative) {
      cfg.mode = run.mode;
      cfg.wordVal = run.words.length;
      cfg.timeVal = run.timeVal;
      cfg.hardMode = run.hardMode;
      cfg.blindMode = false;
    }
    // enterSection starts the round and builds the header once.
    enterSection('story');
    v5El('settingsBtn').disabled = !narrative;
  } finally {
    v5Starting = false;
  }
}
function v5UpdateRunHead() {
  const el = v5El('v5RunHead');
  el.hidden = !v5Run;
  if (!v5Run) return;
  const r = v5Run;
  v5El('sectionBadge').textContent =
    r.kind === 'ghost'
      ? 'Rekor yarışı'
      : r.kind === 'friend'
        ? 'Meydan okuma'
        : r.kind === 'chat'
          ? 'Mesaj hikâyesi'
          : 'Seçimli macera';
  el.innerHTML = `<strong${v5IsNarrative() ? ` data-story-copy lang="${LANG}"` : ''}>${v5Safe(r.title)}</strong><span>${r.kind === 'adventure' ? 'Bölümü bitir, yolunu seç.' : r.kind === 'chat' ? 'Mesajı yaz, konuşma ilerlesin.' : `Aynı metin · ${r.mode === 'time' && r.timeVal ? r.timeVal + ' saniye' : r.words.length + ' kelime'} · ${r.hardMode ? 'zor mod' : 'normal mod'}`}</span>${r.kind === 'ghost' ? '<div class="v5-race-track"><i id="v5Me"></i><b id="v5Ghost"></b></div><div class="v5-race-label"><span>● Sen</span><span id="v5RaceLabel">● Önceki turun</span></div>' : ''}${r.kind === 'chat' ? '<div id="v5ChatStrip" class="v5-chat-strip" data-story-copy lang="${LANG}" aria-label="Konuşma"></div>' : ''}`;
  if (v5IsNarrative()) {
    const unit = interfaceLang() === 'en' ? 'words' : 'kelime';
    el.insertAdjacentHTML(
      'beforeend',
      `<small id="v5NarrativeProgress" class="practice-note" translate="no"><span id="v5WordCount"></span> / ${r.words.length} ${unit}</small>`
    );
    v5UpdateWordCount();
  }
  v5Tick();
}
function v5Capture() {
  if (state.status !== 'running' || !state.startTime) return;
  const ms = Date.now() - state.startTime;
  if (v5LastTrace >= 0 && ms - v5LastTrace < v5TraceStep) return;
  v5LastTrace = ms;
  v5Trace.push([ms, textMetrics().correct]);
  if (v5Trace.length > 1200) {
    v5Trace = v5Trace.filter((_, i) => i % 2 === 0);
    v5TraceStep *= 2;
  }
}
function v5Tick() {
  if (v5El('appWorkspace').hidden) return;
  v5Capture();
  const r = v5Run;
  if (!r) return;
  if (r.kind === 'ghost' && v5El('v5Me')) {
    const trace = r.opponent.trace,
      ms = state.startTime ? Date.now() - state.startTime : 0,
      total = exerciseText(r.words).length;
    let old = [0, 0],
      next = null;
    for (const p of trace) {
      if (p[0] > ms) {
        next = p;
        break;
      }
      old = p;
    }
    const other = next
        ? old[1] +
          ((next[1] - old[1]) * (ms - old[0])) / Math.max(1, next[0] - old[0])
        : old[1],
      own = textMetrics().correct;
    v5El('v5Me').style.width = Math.min(100, (own / total) * 100) + '%';
    v5El('v5Ghost').style.left =
      `calc(${Math.min(100, (other / total) * 100)}% - 6px)`;
    v5El('v5RaceLabel').textContent =
      Math.round(own - other) >= 0
        ? Math.round(own - other) + ' karakter öndesin'
        : Math.round(other - own) + ' karakter geridesin';
  }
  if (r.kind === 'chat' && v5El('v5ChatStrip')) {
    const i = Math.min(
      r.messages.length - 1,
      r.messages.findIndex(
        (m) => state.currentIndex + (v5Run.offset || 0) < m.end
      ) < 0
        ? r.messages.length - 1
        : r.messages.findIndex(
            (m) => state.currentIndex + (v5Run.offset || 0) < m.end
          )
    );
    const strip = v5El('v5ChatStrip');
    if (strip.dataset.index !== String(i)) {
      strip.dataset.index = i;
      strip.innerHTML = r.messages
        .slice(Math.max(0, i - 1), i + 1)
        .map(
          (m, n, a) =>
            `<div class="v5-bubble ${n === a.length - 1 ? 'current' : ''}"><b>${v5Safe(m.name)}</b>${v5Safe(m.text)}</div>`
        )
        .join('');
    }
  }
}
function v5Ghosts() {
  const runs = v5State.runs
    .filter((r) => r.trace.length > 1)
    .sort((a, b) => b.wpm - a.wpm);
  v5Open(
    'Yarıştığın kişi: eski sen.',
    runs.length
      ? `<p>Önceki turundaki gerçek ilerleme iziyle yarış. Metin, süre ve zor mod aynı kalır. Hızın yanında doğruluğunu da karşılaştır.</p><div class="v5-list">${runs.map((r, i) => `<button class="v5-pick" data-race="${i}"><span>↯</span><div><strong>${r.wpm} WPM · %${r.acc} doğruluk</strong><small>${r.lang.toUpperCase()} · ${r.mode === 'time' && r.timeVal ? r.timeVal + ' saniye' : r.words.length + ' kelime'} · ${r.hardMode ? 'zor mod' : 'normal'} · ${v5Safe(r.words.slice(0, 7).join(' '))}…</small></div><b>↗</b></button>`).join('')}</div>`
      : '<p>Henüz bir yarış izin yok. En az 25 doğru karakterle bir tur bitir; son 12 farklı metnindeki en iyi iz burada saklansın.</p><button class="v5-button primary" id="v5FirstRun">İlk turumu başlat</button>'
  );
  if (v5El('v5FirstRun'))
    v5El('v5FirstRun').onclick = () => {
      v5Close();
      enterSection('training');
    };
  v5El('v5DialogBody')
    .querySelectorAll('[data-race]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          const r = runs[+b.dataset.race];
          v5Start({
            ...r,
            kind: 'ghost',
            title: 'Kendi rekorunun peşinde',
            opponent: r,
          });
        })
    );
}
function v5Encode(run) {
  const r = v5ValidateRun(run);
  delete r.trace;
  const bytes = new TextEncoder().encode(
    JSON.stringify({ v: 1, type: 'challenge', ...r })
  );
  let binary = '';
  for (let i = 0; i < bytes.length; i += 16384)
    binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return 'TF5.' + btoa(binary);
}
function v5Decode(code) {
  if (
    typeof code !== 'string' ||
    code.length > 200000 ||
    !code.trim().startsWith('TF5.')
  )
    throw Error('TF5. ile başlayan bir TypeForge meydan okuma kodu yapıştır.');
  let o;
  try {
    o = JSON.parse(
      new TextDecoder('utf-8', { fatal: true }).decode(
        Uint8Array.from(atob(code.trim().slice(4)), (c) => c.charCodeAt(0))
      )
    );
  } catch (e) {
    throw Error('Kod eksik veya bozuk. Tamamını yeniden kopyala.');
  }
  if (o.v !== 1 || o.type !== 'challenge')
    throw Error('Bu meydan okuma sürümü desteklenmiyor.');
  return v5ValidateRun(o);
}
function v5Friends() {
  const run = v5LastRun || v5State.runs[v5State.runs.length - 1];
  v5Open(
    'Arkadaşla yarış',
    `<p>Bir test bitirip kodunu gönder veya arkadaşının koduyla aynı metni aynı kurallarla yaz. İkiniz de kendi zamanınızda yarışabilirsiniz.</p><div id="paceInvite"></div>${run ? '<button class="v5-button primary" id="v5MakeCode">Son antrenmanımı paylaş</button>' : ''}<label class="v5-field" for="v5Code">Arkadaşından gelen kod</label><textarea id="v5Code" placeholder="TF6.… / TF5.…" spellcheck="false" maxlength="200000"></textarea><p id="v5CodeError" class="v5-error" role="alert"></p><div class="v5-row"><button class="v5-button primary" id="v5Join">Meydan okumayı aç</button><button class="v5-button" id="v5ImportCode">Kod dosyası seç</button><input type="file" accept=".txt,text/plain" id="v5CodeFile" hidden></div>`
  );
  paceInvite();
  if (v5El('v5MakeCode')) v5El('v5MakeCode').onclick = () => v5ShareCode(run);
  v5El('v5Join').onclick = () => {
    try {
      const code = v5El('v5Code').value.trim();
      if (code.startsWith('TF6.') || code.startsWith(RACE_URL)) return paceJoin(code);
      const r = v5Decode(code);
      v5Start({
        ...r,
        kind: 'friend',
        title: r.name ? r.name + ' ile meydan okuma' : 'Arkadaş meydan okuması',
        opponent: r,
      });
    } catch (e) {
      v5El('v5CodeError').textContent = e.message;
    }
  };
  v5El('v5ImportCode').onclick = () => v5El('v5CodeFile').click();
  v5El('v5CodeFile').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 200000) {
      v5El('v5CodeError').textContent = 'Kod dosyası çok büyük.';
      return;
    }
    v5El('v5Code').value = await file.text();
  };
}
function v5ShareCode(run) {
  const code = v5Encode({ ...run, name: v5State.name });
  v5Open(
    'Sıra arkadaşında. ↗',
    `<p>Bu kod yalnızca metni, test kurallarını, tur sonucunu ve profil adını içerir. Arkadaşın “Meydan okumayı aç” alanına yapıştırabilir.</p><textarea id="v5Outgoing" readonly aria-label="Paylaşılacak meydan okuma kodu"></textarea><div class="v5-row"><button class="v5-button primary" id="v5CopyCode">Kodu kopyala</button><button class="v5-button" id="v5DownloadCode">Kod dosyasını indir</button></div>`
  );
  v5El('v5Outgoing').value = code;
  v5El('v5CopyCode').onclick = async () => {
    try {
      await navigator.clipboard.writeText(code);
      v5Toast('Kod kopyalandı.');
    } catch (e) {
      v5El('v5Outgoing').focus();
      v5El('v5Outgoing').select();
      v5Toast('Kodu seçtim. Ctrl+C ile kopyalayabilirsin.');
    }
  };
  v5El('v5DownloadCode').onclick = () =>
    v5Download(
      new Blob([code], { type: 'text/plain;charset=utf-8' }),
      'TypeForge-meydan-okuma.txt'
    );
}
function v5Celebrate() {
  if (
    v5State.motion === 'calm' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  for (let i = 0; i < (v5State.motion === 'lively' ? 24 : 10); i++) {
    const el = document.createElement('i');
    el.className = 'v5-confetti';
    el.style.setProperty(
      '--c',
      ['#ff7846', '#ff9263', '#ff9fcb', '#ffb58d'][i % 4]
    );
    el.style.setProperty('--x', 12 + Math.random() * 76 + 'vw');
    el.style.setProperty('--delay', Math.random() * 0.3 + 's');
    document.body.append(el);
    setTimeout(() => el.remove(), 2400);
  }
}
function v5OnFinish(r) {
  const finishedWords = state.currentIndex >= state.words.length,
    completed =
      finishedWords ||
      (cfg.mode === 'time' &&
        cfg.timeVal > 0 &&
        r.elapsed >= cfg.timeVal - 0.15) ||
      ((cfg.mode === 'zen' || (cfg.mode === 'time' && cfg.timeVal === 0)) &&
        r.correctChars >= 25 &&
        r.elapsed >= 2),
    eligible =
      completed && r.correctChars >= 25 && r.elapsed >= 2 && !state.replay;
  if (state.startTime)
    v5Trace.push([Math.round(r.elapsed * 1000), r.correctChars]);
  const sourceFinished = !v5IsNarrative()
    ? finishedWords
    : (v5Run.offset || 0) + state.currentIndex >= v5Run.words.length;
  v5LastResult = {
    ...r,
    wpmSamples: state.wpmSamples.slice(),
    completed,
    sourceFinished,
    date: new Date().toISOString(),
  };
  v5CommitNarrative();
  if (lastTestReplay && v5IsNarrative())
    lastTestReplay.narrative = JSON.parse(JSON.stringify(v5Run));
  v5UpdateFlow();
  let run = null;
  if (
    r.correctChars >= 25 &&
    r.elapsed >= 2 &&
    state.words.length <= 1500 &&
    cfg.timeVal <= 1800
  ) {
    try {
      run = v5ValidateRun({
        words: state.words,
        lang: LANG,
        mode: cfg.mode,
        timeVal: cfg.timeVal,
        hardMode: state.hardModeActive === true,
        wpm: r.wpm,
        acc: r.acc,
        elapsed: r.elapsed,
        trace: v5Trace.slice(-1201),
        name: v5State.name,
      });
    } catch (e) {}
  }
  let earned = 0,
    newBest = false;
  const day = v5Day(),
    d = v5State.days[day] || { done: [] };
  if (run && completed && !state.replay) {
    const old = v5State.runs.find((x) => x.id === run.id);
    newBest = !!old && run.wpm > old.wpm && run.acc >= old.acc;
    if (!old || newBest) {
      v5State.runs = v5State.runs
        .filter((x) => x.id !== run.id)
        .concat(run)
        .slice(-12);
    }
    v5LastRun = run;
  }
  if (eligible && run) {
    const award = day + ':' + run.id;
    if (!v5State.awards.includes(award)) {
      earned =
        10 +
        Math.round(r.acc / 10) +
        Math.min(20, Math.floor(r.correctChars / 25));
      v5State.awards.push(award);
      [true, r.acc >= 95, r.correctChars >= 50].forEach((ok, i) => {
        if (ok && !d.done.includes(i)) {
          d.done.push(i);
          earned += 15;
        }
      });
      v5State.days[day] = d;
      v5State.xp += earned;
    }
  }
  if (v5Run?.kind === 'adventure' && sourceFinished && !state.replay) {
    const p = v5State.adventures[v5StoryKey(v5Run.id)];
    p.completed = true;
    const s = V5_CONTENT.adventures.find((s) => s.id === v5Run.id);
    if (!s.nodes[p.node].choices.length && !p.endings.includes(p.node))
      p.endings.push(p.node);
  }
  if (
    v5Run?.kind === 'chat' &&
    sourceFinished &&
    !state.replay &&
    !v5State.chats.includes(v5StoryKey(v5Run.id))
  )
    v5State.chats.push(v5StoryKey(v5Run.id));
  v5Save();
  v5RefreshHome();
  v5RenderResult({
    earned,
    newBest,
    finishedWords: sourceFinished,
    completed,
    run,
  });
  if (newBest || earned >= 50) v5Celebrate();
}
function v5RenderResult(info) {
  const r = v5LastResult,
    head = v5El('v5ResultTop');
  head.innerHTML = `${info.newBest ? 'Kendi rekorunu geçtin! ✦' : info.completed ? 'Bu tur senin. ✦' : 'Güzel bir başlangıç.'}<span>${info.earned ? '+' + info.earned + ' XP' : state.replay ? 'Tekrar turu' : 'Seviye ' + (1 + Math.floor(v5State.xp / 100))}</span>`;
  let note = info.earned
    ? 'Doğru tuşların ve günlük görevlerin ilerlemene eklendi.'
    : info.completed
      ? 'Aynı metnin tekrarında hızını ve doğruluğunu geliştirmeye devam edebilirsin.'
      : 'XP ve bölüm ilerlemesi için turu tamamla.';
  if (v5Run?.opponent) {
    const o = v5Run.opponent;
    note = `Sen: ${r.wpm} WPM · %${r.acc} doğruluk. ${v5Run.kind === 'ghost' ? 'Önceki turun' : o.name || 'Arkadaşın'}: ${o.wpm} WPM · %${o.acc} doğruluk. ${info.completed ? '' : 'Bu tur erken bitirildi; süreler farklı olabilir.'}`;
  }
  v5El('v5ResultNote').textContent = note;
  v5El('v5ResultActions').innerHTML =
    `<button data-v5="share">${V5_ARROW} Sonuç kartı</button>${info.run && info.completed ? '<button data-v5="challenge-result">⚑ Arkadaşıma meydan oku</button>' : ''}${v5Run?.kind === 'adventure' && info.finishedWords ? '<button data-v5="choose">Hikâyeye devam →</button>' : ''}<button data-v5="home">Ana sayfa</button>`;
  v5El('nextTest').textContent =
    v5Run?.kind === 'adventure' && info.finishedWords
      ? 'Hikâyeye devam →'
      : v5IsNarrative() && !r.sourceFinished
        ? 'Hikâyeye devam →'
        : v5Run
          ? 'Yeniden çalış →'
          : isTraining()
            ? 'Yeni antrenman →'
            : 'Hikâyeye devam →';
  v5El('nextTest').onclick = null;
  if (v5Run?.kind === 'adventure' && info.finishedWords)
    v5El('v5ResultActions').querySelector('[data-v5="choose"]')?.remove();
  if (
    isTraining() &&
    Object.values(state.characterStats || {}).some((x) => x.errors > 0)
  ) {
    const weak = document.createElement('button');
    weak.textContent = 'Zorlandığım karakterleri çalış';
    weak.onclick = () => {
      aiRefreshWeak();
      aiToggleTrainer();
    };
    v5El('v5ResultActions').prepend(weak);
  }
}
function v5Action(action) {
  if (action === 'history') openHistory();
  else if (action === 'looks') v5Looks();
  else if (action === 'profile') v5Profile();
  else if (action === 'adventures') v5Adventures();
  else if (action === 'chats') v5Chats();
  else if (action === 'ghost') v5Ghosts();
  else if (action === 'friends') v5Friends();
  else if (action === 'quick')
    enterSection(cfg.section === 'training' ? 'training' : 'story');
  else if (action === 'share') v5ShareCard();
  else if (action === 'challenge-result' && v5LastRun) v5ShareCode(v5LastRun);
  else if (action === 'choose' && v5Run?.kind === 'adventure')
    v5AdventureChoices(
      V5_CONTENT.adventures.find((s) => s.id === v5Run.id),
      v5State.adventures[v5StoryKey(v5Run.id)]
    );
  else if (action === 'home') openHome();
  else if (action === 'backup')
    v5Download(
      new Blob([JSON.stringify(buildSnapshot(), null, 2)], {
        type: 'application/json',
      }),
      'TypeForge-yedek-' + v5Day() + '.json'
    );
}
const v5OriginalSaveCfg = saveCfg;
saveCfg = function () {
  const ok = v5OriginalSaveCfg();
  if (v5Return && !restoringSnapshot) {
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(v5Return.cfg));
      localStorage.setItem('tf_text_lang', v5Return.lang);
    } catch (e) {
      v5Toast('Ayarlar kaydedilemedi. Yedeğini indir.');
      return false;
    }
  }
  return ok;
};
const v5OriginalLimited = limitedWords;
limitedWords = function () {
  return !!v5Run || v5OriginalLimited();
};
let v5Flow = 0;
function v5UpdateFlow() {
  const el = v5El('v5Flow');
  if (!el) return;
  el.classList.toggle('show', v5Flow >= 10 && state.status === 'running');
  el.lastChild.textContent = 'Akış · ' + v5Flow;
  document
    .querySelector('.top')
    .classList.toggle('v5-in-flow', v5Flow >= 20 && state.status === 'running');
}
const v5OriginalTrack = trackKeystroke;
trackKeystroke = function (expected, actual) {
  v5OriginalTrack(expected, actual);
  v5Flow = expected !== undefined && expected === actual ? v5Flow + 1 : 0;
  v5UpdateFlow();
};
// Explicit bridges keep the original engine's geometry, story filters and error accounting intact.
const v5OriginalGen = genWords;
genWords = function (count, first) {
  if (v5Run) {
    aiSQ.active = false;
    aiSQ.segs = [];
    return v5IsNarrative() ? v5NarrativeWords() : v5Run.words.slice();
  }
  return v5OriginalGen(count, first);
};
const v5OriginalStart = startNewTest;
startNewTest = function (replay) {
  v5Flow = 0;
  v5UpdateFlow();
  v5Trace = [[0, 0]];
  v5TraceStep = 250;
  v5LastTrace = -1;
  if (v5IsNarrative() && replay?.narrative)
    v5Run = JSON.parse(JSON.stringify(replay.narrative));
  v5OriginalStart(replay);
  if (v5Run) {
    document.body.classList.add('v5-run');
    v5UpdateRunHead();
    v5NarrativeUI();
    v5MaskChat();
    positionCaret();
    autoScroll();
  } else if (v5El('v5RunHead')) v5El('v5RunHead').hidden = true;
};
const v5OriginalEnter = enterSection;
enterSection = function (section) {
  if (!v5Starting) v5LeaveRun();
  v5OriginalEnter(section);
};
const v5OriginalHome = openHome;
openHome = function () {
  v5OriginalHome();
  resetStoryLibrary();
  v5LeaveRun();
  v5RefreshHome();
};
// The pre-existing home listener captured the original function; cleanup runs after it.
v5El('homeBtn').addEventListener('click', () => {
  resetStoryLibrary();
  v5LeaveRun();
  v5RefreshHome();
});
const v5OriginalTheme = applyTheme;
applyTheme = function () {
  v5OriginalTheme();
  v5ApplyLook();
};
const v5OriginalBackgrounds = applyBackgrounds;
applyBackgrounds = function () {
  v5OriginalBackgrounds();
  document.body.classList.toggle('v5-default-bg', !getBg('tf_bg_main'));
};
const v5OriginalSnapshot = buildSnapshot;
buildSnapshot = function () {
  const s = v5OriginalSnapshot();
  s.play = v5Snapshot();
  if (v5Return) {
    s.cfg = JSON.parse(JSON.stringify(v5Return.cfg));
    s.lang = v5Return.lang;
  }
  return s;
};
const v5OriginalValidate = validateSnapshot;
validateSnapshot = function (raw) {
  const s = v5OriginalValidate(raw);
  if (s.play !== undefined) s.play = v5Validate(s.play,s.textLang||s.lang);
  return s;
};
const v5OriginalShow = showResults;
showResults = function (r) {
  v5OriginalShow(r);
  v5OnFinish(r);
};
const v5OriginalApply = applySnapshot;
applySnapshot = function (raw) {
  const s = validateSnapshot(raw);
  v5LeaveRun();
  v5OriginalApply(raw);
  if (s.play) v5Restore(s.play);
  v5RefreshHome();
};
const flow = document.createElement('span');
flow.id = 'v5Flow';
flow.className = 'v5-flow';
flow.innerHTML = '<i></i><span></span>';
document.querySelector('.top-btns').before(flow);
const runHead = document.createElement('div');
runHead.id = 'v5RunHead';
runHead.className = 'v5-run-head';
runHead.hidden = true;
v5El('configBar').before(runHead);
const resultTop = document.createElement('div');
resultTop.id = 'v5ResultTop';
resultTop.className = 'v5-result-top';
v5El('results').prepend(resultTop);
const resultNote = document.createElement('p');
resultNote.id = 'v5ResultNote';
resultNote.className = 'v5-result-note';
v5El('results').append(resultNote);
const resultActions = document.createElement('div');
resultActions.id = 'v5ResultActions';
resultActions.className = 'v5-result-actions';
v5El('results').append(resultActions);
v5El('v5Close').onclick = v5Close;
v5El('v5Dialog').addEventListener('click', (e) => {
  if (e.target === v5El('v5Dialog')) {
    const b = e.target.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      v5Close();
  }
});
document.addEventListener(
  'keydown',
  (e) => {
    if (!v5El('v5Dialog').open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      v5Close();
    }
    e.stopImmediatePropagation();
  },
  true
);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v5]');
  if (b) v5Action(b.dataset.v5);
});
document.querySelectorAll('.theme-sw').forEach((b) =>
  b.addEventListener(
    'click',
    () => {
      beginSettingsEdit();
      v5State.skin = 'classic';
    },
    true
  )
);
v5El('v5Dialog').addEventListener('cancel', (e) => {
  e.preventDefault();
  v5Close();
});
setInterval(v5Tick, 200);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) v5RefreshHome();
});
applyTheme();
v5RefreshHome();

// The shared settings panel is available on the home screen as well as in practice.
document.body.append(v5El('overlay'), v5El('historyPanel'), v5El('historyDetailPanel'), v5El('settingsPanel'));
v5El('settingsPanel').setAttribute('role', 'dialog');
v5El('settingsPanel').setAttribute('aria-modal', 'true');
v5El('settingsPanel').setAttribute('aria-label', 'Ayarlar');
v5El('settingsClose').onclick = cancelSettings;
v5El('settingsCancel').onclick = cancelSettings;
v5El('v5Motion').onchange = (e) => {
  beginSettingsEdit();
  v5State.motion = e.target.value;
  v5ApplyLook();
};
v5El('libraryBack').onclick = () => {
  resetStoryLibrary();
  v5El('enterStory').focus();
};
v5El('libraryResume').onclick = () => {
  storyStartAction = 'resume';
  enterSection('story');
};
document.addEventListener(
  'keydown',
  (e) => {
    if (!v5El('settingsPanel').classList.contains('show')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      cancelSettings();
    } else if (e.key === 'Tab') {
      const buttons = [
        ...v5El('settingsPanel').querySelectorAll(
          'button,input,select,a[href]'
        ),
      ].filter((el) => !el.disabled && el.getClientRects().length);
      const first = buttons[0],
        last = buttons.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  },
  true
);

document.querySelector('.v5-nav .tf-brand').onclick = (e) => {
  e.preventDefault();
  resetStoryLibrary();
  v5El('enterTraining').focus();
};
