const fs = require('node:fs');
const assert = require('node:assert/strict');

const read = (path) => fs.readFileSync(path, 'utf8');
const embedded = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
const json = (path) => embedded(JSON.parse(read(path)));

const { version } = JSON.parse(read('package.json'));
assert.match(version, /^\d+\.\d+\.\d+$/);
const tryLink = '[**TypeForge’u tarayıcıda dene ↗**](https://typeforge.kendi-m-3436.chatgpt.site/) · Herkese açık · Hesap veya kurulum gerekmez.';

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
    read('src/pace-model.js'),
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

// Keep the entry point stable across releases. Only replace our own link and heading.
const previous = read('README.md');
const body = previous.replace(/^\[\*\*TypeForge’u tarayıcıda dene ↗\*\*\]\(.*?\).*\r?\n(?:\r?\n)?/, '')
  .replace(/^# TypeForge [\d.]+$/m, '# TypeForge ' + version);
const readme = tryLink + '\n\n' + body;
if (previous !== readme) fs.writeFileSync('README.md', readme);
