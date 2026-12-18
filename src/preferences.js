// Language is an immediate preference. Other pending settings remain drafts.
function languagePreferences(prefs, lang) {
  const next = JSON.parse(JSON.stringify(prefs));
  next.lang = lang;
  next.manual.letters = lang === 'tr' ? [...ALPHA_SET_TR] : [];
  next.manual.symbols = [];
  const alphabet = new Set([
    ...(lang === 'tr' ? ALPHA_SET_TR : ALPHA_SET_EN),
    ...(lang === 'tr' ? 'qwx' : ''),
  ]);
  next.cfg.weights = Object.fromEntries(
    Object.entries(next.cfg.weights || {}).filter(
      ([c]) =>
        !LETTER_RE.test(c) ||
        alphabet.has(c.toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-US'))
    )
  );
  return next;
}
function syncTextLanguage() {
  v5El('langToggleBtn').textContent = interfaceLang() === 'tr' ? 'Türkçe' : 'English';
  for (const el of document.querySelectorAll('[data-text-picker]')) {
    if (!el.children.length) {
      el.innerHTML = `<label><span></span><select>
        <option value="tr"></option>
        <option value="en"></option>
      </select></label>`;
      el.querySelector('select').onchange = event => {
        if (!changeTextLanguage(event.target.value)) syncTextLanguage();
      };
    }
    el.querySelector('span').textContent = pt('Metin dili', 'Text language');
    const select = el.querySelector('select');
    select.options[0].textContent = pt('Türkçe', 'Turkish');
    select.options[1].textContent = pt('İngilizce', 'English');
    select.value = LANG;
    el.dataset.language = select.selectedOptions[0].textContent;
  }
}
function changeLanguageImmediately() {
  const lang = interfaceLang() === 'tr' ? 'en' : 'tr';
  if (!saveLanguage({tf_lang:lang, tf_text_lang:v5Return?.lang||LANG, tf_saved_at:String(Date.now())})) return false;
  UI_LANG = lang;
  updateTrainingPlan();
  v5RefreshHome();
  if (v5IsNarrative()) v5UpdateRunHead();
  tfLocalize();
  userTouched = true;
  scheduleBackups();
  setSaveBadge(settingsDirty || aiDirty ? 'dirty' : 'saved');
  return true;
}
function saveLanguage(writes) {
  const old = {};
  try {
    // Record the original language of pre-6.4 paths before either preference changes.
    if (legacyPaths) writes[V5_KEY] = JSON.stringify(legacyPaths);
    for (const key of Object.keys(writes)) old[key] = localStorage.getItem(key);
    for (const [key, value] of Object.entries(writes))
      localStorage.setItem(key, value);
    legacyPaths = null;
  } catch (e) {
    try {
      for (const key of Object.keys(old)) localStorage.removeItem(key);
      for (const [key, value] of Object.entries(old))
        if (value !== null) localStorage.setItem(key, value);
    } catch (_) {}
    v5Toast('Dil kaydedilemedi. Yeniden dene.');
    return false;
  }
  return true;
}
function changeTextLanguage(lang) {
  const dialog = v5El('v5Dialog');
  const browsing = dialog.open && dialog.querySelector('.story-filters');
  const inPractice = !v5El('appWorkspace').hidden && !browsing;
  if (!['tr','en'].includes(lang) || !v5El('pace').hidden ||
      (inPractice && (state.status !== 'waiting' || v5Return || state.replay))) return false;
  if (lang === LANG) return true;
  endTargetedPractice();
  const base = languagePreferences(settingsBaseline || settingsValues(), lang);
  if (!saveLanguage({
    tf_text_lang: lang,
    tf_cfg: JSON.stringify(base.cfg),
    tf_manual: JSON.stringify(base.manual),
    tf_saved_at: String(Date.now())
  })) return false;
  if (settingsBaseline) {
    settingsBaseline.lang = lang;
    settingsBaseline.manual = base.manual;
    settingsBaseline.cfg.weights = base.cfg.weights;
  }
  if (browsing && !v5El('appWorkspace').hidden) {
    openHome();
    openStoryLibrary();
  }
  applyLanguage(lang, false, false);
  userTouched = true;
  storyStartAction = 'resume';
  if (inPractice) {
    if (v5Run?.kind === 'adventure') {
      const story = V5_CONTENT.adventures.find(s => s.id === v5Run.id);
      const key = v5StoryKey(story.id);
      const progress = v5State.adventures[key] ||= {node:story.start,completed:false,endings:[]};
      v5Run.node = progress.node;
      v5Save();
    }
    syncUIFromCfg();
    startNewTest();
    wordWrap.focus({preventScroll:true});
  } else {
    if (!v5El('storyLibrary').hidden) openStoryLibrary();
    if (dialog.open && dialog.querySelector('[data-adventure]')) v5Adventures();
    if (dialog.open && dialog.querySelector('[data-chat]')) v5Chats();
    if (dialog.open) dialog.querySelector('select')?.focus({preventScroll:true});
  }
  scheduleBackups();
  return true;
}
