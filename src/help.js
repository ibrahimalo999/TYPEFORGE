// Help triggers are siblings of the actions they describe. Opening a tip must
// never select a mode, change a draft setting, or start a round.
(() => {
  const topics = {
    test: ['Test kuralları'],
    friends: ['Arkadaşla yarış',
      'Testi bitirince sonuç kodunu arkadaşına gönder. Kodu açtığında aynı metni aynı ayarlarla yazar. Farklı saatlerde yarışabilirsiniz.',
      'Send a friend your result code after a test. They can type the same text with the same settings, even at a different time.'],
    practice: ['Tuş antrenmanı',
      'Örneğin sağ elini çalıştırmak için Sağ el seçeneğini kullan. Tek tek tuş ekleyip çıkarabilir, süre veya kelime hedefi belirleyebilirsin.',
      'Choose Right hand to practice just those keys. Add or remove individual keys, then set a time or word target.'],
    library: ['Hikâye kütüphanesi',
      'Uzun bir metin için Klasik öyküler’i, karar vermek için Yol ayrımı’nı, kısa diyaloglar için Yazışmalar’ı seç. Yarım kalan hikâyeye daha sonra dönebilirsin.',
      'Choose Classic stories for longer texts, Crossroads to make decisions, or Conversations for short dialogues. You can come back to a story later.'],
    classic: ['Klasik öyküler',
      'Bir tür seç ve öyküyü sırayla yaz. Süren dolarsa bir sonraki turda kaldığın kelimeden devam edebilirsin.',
      'Pick a genre and type the story in order. If time runs out, you can pick up at the same word next time.'],
    choice: ['Yol ayrımı',
      'Bölümü yazmayı bitirince seçimler açılır. Örneğin istasyona gidebilir ya da numarayı arayabilirsin. Her macerada dört farklı son var.',
      'Finish typing a chapter to unlock a choice. For example, go to the station or call the number. Each adventure has four possible endings.'],
    chat: ['Yazışmalar',
      '“Asansördeki koli kimin?” gibi hazır mesajları sırayla yaz. Her mesajı bitirdiğinde sıradaki açılır. Bu kurgusal sohbette yazdıkların kimseye gönderilmez.',
      'Type messages from a fictional conversation, such as “Did anyone order something?” Each one reveals the next. Nothing you type is sent to anyone.'],
    stats: ['Test performansı',
      'Beş karakter bir kelime sayılır. Düzeltilmeyen her hata toplamdan bir kelime düşürür. Doğruluk, metinle eşleşen karakterlerin yüzdesidir. Her süre, dil ve yazım ayarının ayrı rekoru vardır.',
      'Five characters count as one word. Each uncorrected error deducts one word from the total. Accuracy shows the percentage of matching characters. Each duration, language and rule combination has its own best score.'],
    ghost: ['Antrenman rekorunla yarış',
      'Önceki bir antrenmanını seçip aynı metni tekrar yaz. İlerleme çizgileri sayesinde hangi noktada eski hızını geçtiğini görebilirsin.',
      'Choose a previous practice round and type the same text again. The progress lines show when you pull ahead of your earlier pace.'],
    hard: ['Zor mod',
      'Yanlış tuşa bastığında imleç yerinde kalır. Devam etmek için doğru karakteri yaz. Bu mod özellikle doğruluk çalışmak için uygundur.',
      'A wrong key leaves the cursor in place. Type the correct character to move on. Use this mode to practice accuracy.'],
    unlimited: ['Süresiz çalışma',
      'Geri sayım ve kelime hedefi olmadan kendi hızında yaz. Turu bitirip sonucunu görmek için Esc tuşuna bas.',
      'Practice at your own pace without a countdown or word target. Press Esc to finish and see your result.'],
    options: ['Yazım seçenekleri',
      'Hikâyedeki büyük harfleri, noktalama işaretlerini ve rakamları ayarla. Örneğin yalnızca nokta ve virgülle çalışabilirsin. Metin boyutunu ve satır aralığını da buradan değiştir.',
      'Choose which capitals, punctuation marks and digits to type. For example, practice with just periods and commas. You can also adjust text size and line spacing.'],
    blind: ['Kör mod',
      'Çalışma metnini bulanıklaştırır. Kısa bir kelime grubunu ezberden yazmayı dene. Metni tekrar okumak için bu ayarı kapat.',
      'Blurs the practice text. Turn it off again when you want to read the text clearly.'],
    emphasis: ['Harf/sembol vurgulama',
      'Daha sık çalışmak istediğin bir karakteri seç. Örneğin “ş” için ×3 ayarlarsan her satırda en az üç “ş” görürsün.',
      'Pick a character to practice more often. For example, set “s” to ×3 for at least three occurrences per line.'],
    weak: ['Zorlandığım karakterler',
      'Son 40 antrenmandaki hatalarına göre en çok zorlandığın beş karakteri gör. Çalışmak istediklerini seçip onlara özel bir tur başlat.',
      'See up to five characters you missed most often in your last 40 practice rounds. Select the ones you want and start a focused round.'],
  };

  const dialog = v5El('v5Dialog');
  let anchor;
  function positionTip() {
    if (!anchor || !dialog.open) return;
    const rect = anchor.getBoundingClientRect();
    const { width, height } = dialog.getBoundingClientRect();
    const left = Math.min(rect.right, document.documentElement.clientWidth - 12) - width;
    const above = rect.top - height - 6;
    const limit = window.innerHeight - height - 12;
    const below = rect.bottom + 6;
    const top = below <= limit ? below : above >= 12 ? above : limit;
    dialog.style.left = Math.max(12, left) + 'px';
    dialog.style.top = Math.max(12, top) + 'px';
  }
  const resizeTip = new ResizeObserver(positionTip);
  dialog.addEventListener('close', () => {
    if (!anchor || dialog.open) return;
    resizeTip.disconnect();
    window.removeEventListener('resize', positionTip);
    anchor.setAttribute('aria-expanded', 'false');
    anchor = null;
    dialog.classList.remove('tf-info-pop');
    dialog.style.removeProperty('left');
    dialog.style.removeProperty('top');
    dialog.removeAttribute('aria-describedby');
  });

  for (const button of document.querySelectorAll('button[data-help]')) {
    const key = button.dataset.help;
    const [title, tr, en] = topics[key];
    const label = title + ' hakkında bilgi';
    I18N_EN[label] = 'About ' + I18N_EN[title];
    button.innerHTML = tfIcon('info');
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      anchor = button;
      button.focus({ preventScroll: true });
      button.setAttribute('aria-expanded', 'true');
      dialog.classList.add('tf-info-pop');
      dialog.setAttribute('aria-describedby', 'v5DialogBody');
      if (key === 'test') paceInfo();
      else v5Open(tfText(title), '<p>' + pt(tr, en) + '</p>');
      positionTip();
      resizeTip.observe(dialog);
      window.addEventListener('resize', positionTip);
    });
  }
  tfLocalize();
})();
