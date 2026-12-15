function v5DrawCard(canvas, result, includeName = false) {
  if (result.pace) return paceDrawCard(canvas,result.pace,includeName);
  const x = canvas.getContext('2d');
  const english = interfaceLang() === 'en';
  const ink = '#191b1e',
    muted = '#646779',
    paper = '#f7f5f0',
    accent = '#ff8651';
  const text = (value, left, top, size, weight = 500, color = ink, width) => {
    x.fillStyle = color;
    x.font = `${weight} ${size}px Inter, sans-serif`;
    x.fillText(String(value), left, top, width);
  };
  const box = (left, top, width, height, radius, fill) => {
    x.fillStyle = fill;
    x.beginPath();
    x.roundRect(left, top, width, height, radius);
    x.fill();
  };
  x.fillStyle = paper;
  x.fillRect(0, 0, 1200, 750);
  box(48, 48, 47, 47, 14, ink);
  text('tf', 59, 81, 27, 750, paper);
  text('TypeForge', 109, 80, 27, 750);
  x.textAlign = 'right';
  text(
    english ? 'TYPING PRACTICE' : 'YAZMA ÇALIŞMASI',
    1148,
    78,
    16,
    600,
    muted
  );
  x.textAlign = 'left';
  text(
    result.completed == null
      ? english
        ? 'Past session'
        : 'Geçmiş tur'
      : result.completed
        ? english
          ? 'A little faster. A little further.'
          : 'Her turda bir adım ileri.'
        : english
          ? 'Every practice counts.'
          : 'Her çalışma bir adım.',
    52,
    165,
    30,
    600
  );
  box(48, 208, 1104, 310, 26, ink);
  text(english ? 'TYPING SPEED' : 'YAZMA HIZI', 84, 257, 17, 600, '#c5c8d6');
  const speed = String(result.wpm);
  text(speed, 78, 413, speed.length > 3 ? 136 : 155, 700, paper, 640);
  text(
    english ? 'words per minute' : 'kelime / dakika',
    86,
    468,
    19,
    500,
    '#c5c8d6'
  );
  box(766, 236, 358, 254, 20, accent);
  text(english ? 'ACCURACY' : 'DOĞRULUK', 796, 282, 17, 650);
  text(result.acc + '%', 791, 385, 82, 700, ink, 305);
  text(
    english ? 'Keep your rhythm.' : 'Ritmini koru.',
    797,
    446,
    18,
    500,
    '#322016'
  );
  text(english ? 'DURATION' : 'SÜRE', 54, 566, 14, 600, muted);
  text(
    result.elapsed.toFixed(1) + (english ? ' sec' : ' sn'),
    54,
    604,
    27,
    650
  );
  text(
    english ? 'CORRECT CHARACTERS' : 'DOĞRU KARAKTER',
    356,
    566,
    14,
    600,
    muted
  );
  text(result.correctChars ?? '—', 356, 604, 27, 650);
  text(english ? 'ROUND' : 'ÇALIŞMA', 770, 566, 14, 600, muted);
  text(
    result.completed == null
      ? english
        ? 'Past session'
        : 'Geçmiş tur'
      : result.completed
        ? english
          ? 'Completed'
          : 'Tamamlandı'
        : english
          ? 'Ended early'
          : 'Erken bitirildi',
    770,
    604,
    27,
    650
  );
  x.strokeStyle = '#dcdce0';
  x.lineWidth = 1;
  x.beginPath();
  x.moveTo(52, 642);
  x.lineTo(1148, 642);
  x.stroke();
  text(
    includeName && v5State.name
      ? v5State.name
      : english
        ? 'My pace. My progress.'
        : 'Kendi ritmim. Kendi gelişimim.',
    54,
    694,
    18,
    600,
    ink,
    760
  );
  x.textAlign = 'right';
  text(
    new Date(result.date || Date.now()).toLocaleDateString(
      english ? 'en-GB' : 'tr-TR'
    ),
    1146,
    694,
    16,
    500,
    muted
  );
  x.textAlign = 'left';
  if (v5State.frame !== 'plain') {
    x.strokeStyle = v5State.frame === 'nova' ? '#8471ca' : '#c2a06e';
    x.lineWidth = 6;
    x.strokeRect(12, 12, 1176, 726);
  }
}

function v5ShareCard(result = v5LastResult) {
  if (!result) return;
  result = JSON.parse(JSON.stringify(result));
  v5Open(
    'Sonuç kartın',
    `
    <p>Yazma çalışmanı paylaş. Görsel cihazında hazırlanır.</p>
    <canvas id="v5CardCanvas" width="1200" height="750" aria-label="Sonuç kartı önizlemesi"></canvas>
    <div class="v5-card-options">
      <label><input id="v5CardName" type="checkbox" ${v5State.name ? '' : 'disabled'}> Profil adımı ekle</label>
      <button class="v5-button primary" id="v5PNG">PNG olarak indir</button>
    </div>`
  );
  const canvas = v5El('v5CardCanvas');
  const draw = () => v5DrawCard(canvas, result, v5El('v5CardName').checked);
  const fonts = v5CardFonts();
  draw();
  fonts.then(() => {
    if (canvas.isConnected) draw();
  });
  v5El('v5CardName').onchange = draw;
  v5El('v5PNG').onclick = async () => {
    await fonts;
    draw();
    canvas.toBlob((blob) => {
      if (blob) v5Download(blob, 'TypeForge-sonuc.png');
      else v5Toast('Görsel oluşturulamadı. Yeniden dene.');
    }, 'image/png');
  };
}

function v5HistoryCard(entry) {
  const result = {
    wpm: entry.wpm,
    acc: entry.acc,
    elapsed: Number(entry.elapsed) || 0,
    correctChars: entry.correctChars,
    completed: typeof entry.completed === 'boolean' ? entry.completed : null,
    date: entry.date,
  };
  const canvas = v5El('hdCardCanvas');
  v5DrawCard(canvas, result);
  v5CardFonts().then(() => {
    if (canvas.isConnected && canvas.dataset.entry === entry.date)
      v5DrawCard(canvas, result);
  });
  canvas.dataset.entry = entry.date;
  v5El('hdShareCard').onclick = () => v5ShareCard(result);
}

function v5CardFonts() {
  return Promise.all([
    document.fonts.load('700 146px Inter', '0123456789'),
    document.fonts.load('600 30px Inter', 'Türkçe doğruluk çalışma'),
    document.fonts.load('500 18px Inter', v5State.name || 'TypeForge'),
  ]);
}
