const fs = require('node:fs');
const assert = require('node:assert/strict');

const read = (path) => fs.readFileSync(path, 'utf8');
const embedded = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
const json = (path) => embedded(JSON.parse(read(path)));

const { version } = JSON.parse(read('package.json'));
assert.match(version, /^\d+\.\d+\.\d+$/);
const lock = JSON.parse(read('package-lock.json'));
assert.equal(lock.version, version, 'Update package-lock.json with the release version');
assert.equal(lock.packages[''].version, version, 'Update the root package in package-lock.json');
const download = `https://github.com/ibrahimalo999/TYPEFORGE/releases/download/v${version}/TypeForge-${version}.html`;
const navigation = [
  '[**TypeForge’u tarayıcıda dene ↗**](https://typeforge.kendi-m-3436.chatgpt.site/)',
  `[HTML dosyasını indir (v${version})](${download})`,
  '[Kullanım kılavuzu](docs/README.md)',
  '[Sürüm notları](CHANGELOG.md)',
].join(' · ');

const translations = Object.fromEntries(
  read('src/i18n-en.txt').trim().split('\n').map((line) => {
    const separator = line.indexOf('|||');
    assert(separator > 0, 'Invalid translation row');
    return [line.slice(0, separator), line.slice(separator + 3)];
  })
);

const sections = {
  FONT_LICENSE: 'Inter (embedded WOFF2)\nCopyright 2016 The Inter Project Authors (https://github.com/rsms/inter)\n' +
    read('src/fonts/OFL.txt').trim(),
  ICONS: read('src/icons.js'),
  HOME: read('src/v5-home.html'),
  V5_STYLE: read('src/fonts.css').replace(/url\(fonts\/(.*?)\)/g, (_, name) => 'url(data:font/woff2;base64,' + fs.readFileSync('src/fonts/' + name).toString('base64') + ')') + '\n' + read('src/v5.css') + '\n' +
    read('src/profile.css') + '\n' + read('src/next.css') + '\n' + read('src/studio.css').replace(/url\(art\/(.*?)\)/g, (_, name) =>
      'url(data:image/webp;base64,' + fs.readFileSync('src/art/' + name).toString('base64') + ')'),
  TRAINING_ENGINE: read('src/training-engine.js'),
  STORY_OPTIONS: read('src/story-options.js'),
  STORY_LIBRARY: 'const TF_STORY_EXPANSION = ' + json('build/story-library.json') + ';',
  ENGLISH_STORIES: 'const TF_EN_STORIES = ' + json('build/english-stories.json') + ';\n' + read('src/english-engine.js'),
  UI_LANGUAGES: 'const I18N_EN = ' + embedded(translations) + ';\n' + read('src/i18n.js') + '\n' + read('src/pace.js') + '\n' + read('src/help.js') + '\n' + read('src/challenges.js') + '\n' + read('src/insights.js') + '\n' + read('src/mobile.js') + '\n' + read('src/profile-api.js') + '\n' + read('src/profile.js'),
  V5_PLAY: [
    'const V5_CONTENT_TR = ' + json('src/v5-content.json') + ';',
    'const V5_CONTENT_EN = ' + json('src/v5-content-en.json') + ';',
    "const V5_CONTENT = new Proxy(V5_CONTENT_TR,{get(target,key){return (LANG==='en'?V5_CONTENT_EN:target)[key];}});",
    'const PACE_BANK = ' + json('src/passages.json') + ';',
    read('src/key-model.js'), read('src/timing-model.js'), read('src/timing.js'),
    read('src/practice-plan.js'), read('src/practice-ui.js'), read('src/coaching.js'), read('src/pace-model.js'), read('src/calendar-model.js'), read('src/calendar-storage.js'),
    read('src/v5.js'),
    read('src/share-card.js'),read('src/preferences.js'),read('src/practice-stories.js'),
  ].join('\n'),
};

// Ship the repository terms with every offline copy.
sections.PROJECT_LICENSE = read('LICENSE').trim();
assert(!sections.PROJECT_LICENSE.includes('-->'), 'Invalid license comment');
const remaining = new Set(Object.keys(sections));
const html = read('src/app.template.html').replace(/@@TYPEFORGE:(\w+)@@/g, (_, key) => {
  assert(remaining.delete(key), 'Unknown or repeated template section: ' + key);
  return sections[key];
}).replaceAll('{{VERSION}}', version);
assert.equal(remaining.size, 0, 'Missing template sections: ' + [...remaining].join(', '));
fs.writeFileSync('TypeForge.html', html);

// Keep the public README in sync with the same changelog entry as the release page.
const entries = read('CHANGELOG.md').split(/^## /m).slice(1);
const prefix = version + ' — ';
assert(entries[0]?.startsWith(prefix), 'Start CHANGELOG.md with ## ' + prefix + 'Title');
assert.equal(entries.filter(entry => entry.startsWith(prefix)).length, 1, 'Duplicate release notes');
const [heading, ...lines] = entries[0].trim().split(/\r?\n/);
const highlights = lines.filter(line => line.startsWith('- ')).slice(0, 3);
assert(heading.slice(prefix.length).trim() && highlights.length, 'Missing release title or bullets');

const previous = read('README.md');
const section = /<!-- latest-release:start -->[\s\S]*?<!-- latest-release:end -->/g;
assert.equal(previous.match(section)?.length, 1, 'Expected a single README release section');
const title = /^# TypeForge[^\n]*$/gm;
assert.equal(previous.match(title)?.length, 1, 'Expected a single TypeForge heading');
const body = previous.replace(/^\[\*\*TypeForge’u tarayıcıda dene ↗\*\*\].*\r?\n\s*/, '')
  .replace(title, '# TypeForge ' + version)
  .replace(section, () => [
    '<!-- latest-release:start -->', '## ' + heading, '', ...highlights, '<!-- latest-release:end -->',
  ].join('\n'));
const readme = navigation + '\n\n' + body;
if (previous !== readme) fs.writeFileSync('README.md', readme);
