const fs = require('node:fs'),
  assert = require('node:assert/strict');
const rows = fs
  .readFileSync('content/en/stories.txt', 'utf8')
  .trim()
  .split('\n')
  .map((line, i) => {
    const [g, title, t] = line.split('|');
    assert(
      g && title && t && t.split('{{details}}').length === 2,
      'Story format ' + (i + 1)
    );
    assert(t.split(/\s+/).length >= 30, 'Story too short ' + title);
    return {
      id: 'tf-en-' + String(i + 1).padStart(3, '0'),
      g,
      title,
      t,
      k: 'h',
      language: 'en',
      scope: 'english',
      context: 'record',
      u: 0,
    };
  });
const counts = {};
for (const r of rows) counts[r.g] = (counts[r.g] || 0) + 1;
assert.equal(rows.length, 240);
assert.equal(Object.keys(counts).length, 24);
assert(Object.values(counts).every((n) => n === 10));
assert.equal(new Set(rows.map((r) => r.t)).size, 240);
fs.mkdirSync('build', { recursive: true });
fs.writeFileSync(
  'build/english-stories.json',
  JSON.stringify(rows, null, 2) + '\n'
);
fs.writeFileSync(
  'build/english-content.json',
  JSON.stringify(
    {
      count: rows.length,
      genres: counts,
      minimumWords: Math.min(...rows.map((r) => r.t.split(/\s+/).length)),
      generatedAt: new Date().toISOString(),
    },
    null,
    2
  ) + '\n'
);
console.log('240 English stories; ten original plots in each of 24 genres.');
