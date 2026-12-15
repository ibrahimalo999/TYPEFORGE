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
function changeLanguageImmediately() {
  const lang = interfaceLang() === 'tr' ? 'en' : 'tr';
  const base = languagePreferences(settingsBaseline || settingsValues(), lang);
  const writes = {
    tf_lang: lang,
    tf_cfg: JSON.stringify(base.cfg),
    tf_manual: JSON.stringify(base.manual),
    tf_saved_at: String(Date.now()),
  };
  const old = {};
  try {
    for (const key of Object.keys(writes)) old[key] = localStorage.getItem(key);
    for (const [key, value] of Object.entries(writes))
      localStorage.setItem(key, value);
  } catch (e) {
    try {
      for (const key of Object.keys(old)) localStorage.removeItem(key);
      for (const [key, value] of Object.entries(old))
        if (value !== null) localStorage.setItem(key, value);
    } catch (_) {}
    v5Toast('Dil kaydedilemedi. Yeniden dene.');
    return false;
  }
  if (state.status === 'running') finishTest();
  if (settingsBaseline) {
    settingsBaseline.lang = lang;
    settingsBaseline.manual = base.manual;
    settingsBaseline.cfg.weights = base.cfg.weights;
  }
  applyLanguage(lang, false, false);
  UI_LANG = lang;
  paceStats();
  if (v5Return) {
    v5Return.lang = lang;
    v5Return.cfg.weights = base.cfg.weights;
  }
  if (v5IsNarrative()) {
    v5Run.lang = lang;
    v5Run.offset = 0;
    v5Run.signature = null;
    storyStartAction = 'resume';
  }
  userTouched = true;
  syncUIFromCfg();
  startNewTest();
  tfLocalize();
  scheduleBackups();
  setSaveBadge(settingsDirty || aiDirty ? 'dirty' : 'saved');
  return true;
}
