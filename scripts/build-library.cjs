const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const names = [
  'dram',
  'romantik',
  'macera',
  'aksiyon',
  'bilim kurgu',
  'fantastik',
  'gerilim',
  'hafif korku',
  'polisiye/gizem',
  'komedi',
  'tarih',
  'doğa ve bilim',
  'teknoloji',
  'günlük/mektup',
  'felsefe',
  'motivasyon',
  'seyahat',
  'yemek tarifi',
  'spor',
  'masal/fabl',
  'haber',
  'psikolojik',
  'distopya',
  'şehir efsanesi',
];
const contexts = new Set([
  'message',
  'ledger',
  'map',
  'form',
  'terminal',
  'notebook',
  'exhibit',
  'workshop',
  'research',
  'registry',
]);
const partial = process.argv.includes('--partial'),
  files = fs
    .readdirSync('content/genres')
    .filter((f) => f.endsWith('.txt'))
    .sort(),
  all = [];
if (!partial) assert.equal(files.length, 24, 'All 24 genres must be authored');
for (const file of files) {
  const index = Number(file.slice(0, 2)) - 1,
    genre = names[index];
  assert(genre, 'Unknown genre file ' + file);
  const count = { N: 0, A: 0 };
  const lines = fs
    .readFileSync(path.join('content/genres', file), 'utf8')
    .trim()
    .split(/\r?\n/);
  for (const [lineIndex, line] of lines.entries()) {
    const fields = line.split('|'),
      kind = fields.shift();
    assert(kind === 'N' || kind === 'A', file + ': invalid kind');
    const context = kind === 'A' ? fields.shift() : undefined;
    assert.equal(fields.length, 2, file + ': invalid fields');
    const [title, text] = fields;
    const n = ++count[kind];
    assert(title && text);
    if (kind === 'A') {
      assert(contexts.has(context));
      assert.equal(
        text.split('{{details}}').length - 1,
        1,
        file + ': missing detail location'
      );
    } else assert(!text.includes('{{details}}'));
    const words = text.replace('{{details}}', '').trim().split(/\s+/).length;
    assert(
      words >= 35,
      file + ':' + (lineIndex + 1) + ' story too short: ' + words
    );
    all.push({
      id:
        'tf-v4-' +
        String(index + 1).padStart(2, '0') +
        '-' +
        (kind === 'N' ? 'normal' : 'adaptive') +
        '-' +
        String(n).padStart(2, '0'),
      genre,
      scope: kind === 'N' ? 'normal' : 'adaptive',
      title,
      text,
      ...(context ? { context } : {}),
    });
  }
  assert.deepEqual(
    count,
    { N: 10, A: 10 },
    file + ' must have ten standard and ten adaptive stories'
  );
}
assert.equal(new Set(all.map((e) => e.id)).size, all.length);
assert.equal(new Set(all.map((e) => e.text)).size, all.length);
fs.mkdirSync('build', { recursive: true });
fs.writeFileSync(
  'build/story-library.json',
  JSON.stringify(all, null, 2) + '\n'
);
const report = {
  builtAt: new Date().toISOString(),
  complete: files.length === 24,
  newSources: all.length,
  newStandard: all.filter((e) => e.scope === 'normal').length,
  newAdaptive: all.filter((e) => e.scope === 'adaptive').length,
  perGenre: Object.fromEntries(
    names.map((g) => [
      g,
      {
        standard: all.filter((e) => e.genre === g && e.scope === 'normal')
          .length,
        adaptive: all.filter((e) => e.genre === g && e.scope === 'adaptive')
          .length,
      },
    ])
  ),
  minimumWords: Math.min(
    ...all.map(
      (e) => e.text.replace('{{details}}', '').trim().split(/\s+/).length
    )
  ),
};
fs.writeFileSync(
  'build/content-build.json',
  JSON.stringify(report, null, 2) + '\n'
);
console.log(
  JSON.stringify({
    newSources: report.newSources,
    genres: files.length,
    minimumWords: report.minimumWords,
    complete: report.complete,
  })
);
