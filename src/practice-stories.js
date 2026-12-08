// Narrative sessions share classic-story options; races retain their fixed rules.
function v5IsNarrative() {
  return v5Run?.kind === 'adventure' || v5Run?.kind === 'chat';
}
function v5PracticeKey() {
  return [LANG, v5Run.kind, v5Run.id, v5Run.node || 'chat'].join('|');
}
function v5ValidatePractice(raw) {
  if (raw === undefined) return {};
  if (
    !raw ||
    typeof raw !== 'object' ||
    Array.isArray(raw) ||
    Object.keys(raw).length > 128
  )
    throw Error('Hikâye çalışma konumu geçersiz.');
  const clean = {};
  for (const [key, value] of Object.entries(raw)) {
    if (
      !/^(tr|en)\|(adventure|chat)\|[a-z0-9_-]+\|[a-z0-9_-]+$/.test(key) ||
      !value ||
      !Number.isInteger(value.offset) ||
      value.offset < 0 ||
      value.offset > 20000 ||
      typeof value.signature !== 'string' ||
      value.signature.length > 100 ||
      (value.source !== undefined && (!Number.isInteger(value.source) || value.source < 0 || value.source > 1000000))
    )
      throw Error('Hikâye çalışma konumu geçersiz.');
    clean[key] = { offset: value.offset, signature: value.signature };
    if (value.source !== undefined) clean[key].source = value.source;
  }
  return clean;
}
function v5NarrativeWords() {
  const r = v5Run;
  const render = (text, id) =>
    storyRender({
      id,
      k: 'h',
      language: LANG,
      context: 'message',
      t: text + ' {{details}}',
    });
  if (r.kind === 'adventure') {
    const s = V5_CONTENT.adventures.find((s) => s.id === r.id);
    r.title = s.title;
    const scene = render(s.nodes[r.node].text, r.id + '-' + r.node);
    r.words = scene.w;
    r.anchors = scene.tok;
  } else {
    const s = V5_CONTENT.chats.find((s) => s.id === r.id);
    r.title = s.title;
    r.words = [];
    r.anchors = [];
    r.messages = s.messages.map(([name, text], i) => {
      const projected = render(text, r.id + '-' + i),
        words = projected.w,
        start = r.words.length;
      r.words.push(...words);
      r.anchors.push(...projected.tok.map((token) => i * 100000 + token));
      return { name, text: exerciseText(words), start, end: r.words.length };
    });
  }
  r.lang = LANG;
  const signature = v5Hash(JSON.stringify([storyProfile(), r.words]));
  const saved = v5State.practice[v5PracticeKey()];
  const restart = storyStartAction === 'restart' || storyStartAction === 'new';
  const offset = restart ? 0 : saved?.source !== undefined
    ? r.anchors.findIndex((token) => token >= saved.source)
    : saved?.signature === signature ? saved.offset : 0;
  r.offset = offset >= 0 && offset < r.words.length ? offset : 0;
  r.signature = signature;
  storyStartAction = 'resume';
  const count =
    cfg.mode === 'words' && cfg.wordVal > 0 ? cfg.wordVal : r.words.length;
  return r.words.slice(r.offset, r.offset + count);
}
function v5CommitNarrative() {
  if (!v5IsNarrative() || state.replay) return;
  v5State.practice[v5PracticeKey()] = {
    offset: Math.min(
      v5Run.words.length,
      (v5Run.offset || 0) + state.currentIndex
    ),
    signature: v5Run.signature,
    source: v5Run.anchors[Math.min(v5Run.anchors.length - 1, (v5Run.offset || 0) + state.currentIndex)] ?? 0,
  };
}
function v5NarrativeUI() {
  const narrative = v5IsNarrative();
  document.body.classList.toggle('v5-narrative', narrative);
  if (!narrative) return;
  v5El('genreGrp').style.display = 'none';
  v5El('storyNew').textContent = 'Başka hikâye';
  v5El('restartBtn').title = 'Bölümü baştan başlat (Tab)';
  v5El('settingsBtn').disabled = false;
}
function v5ContinueNarrative() {
  if (v5Run.kind === 'adventure' && v5LastResult?.sourceFinished) {
    v5Action('choose');
    return;
  }
  storyStartAction = 'resume';
  startNewTest();
  wordWrap.focus();
}
function v5PickNarrative() {
  if (state.status === 'running') finishTest();
  if (v5Run.kind === 'adventure') v5Adventures();
  else v5Chats();
}
