# TypeForge 4.0.0-dev.04.1

Tek dosyalık yazma pratiği uygulaması. `TypeForge.html` dosyasını indirip tarayıcıda açın. Uygulamanın kullanımı için Node.js, API anahtarı veya kaynak klasörü kurulumu gerekmez. Bu sürüm, iki bölümlü mimariye geçişin dördüncü ara teslimidir; tamamlanmış 4.0.0 değildir.

## Bu paket

- Hikâye ve Harf Antrenmanı için ayrı giriş kartları ve bölüm göstergesi.
- Hikâyede yalnızca Temel noktalamalar / Manuel seçim; seçili seçeneğe yeniden tıklayarak kapatma; özel semboller ve kapalı/genel/seçili rakam kullanımı.
- Hikâyede Yeni metin ve Kaldığım yerden devam düğmeleri; aynı hikâyeyi aynı gün tekrar tamamlamak hedefi iki kez artırmaz.
- Her iki bölümde zaman, kelime ve zen seçenekleri.
- Antrenmanda hikâye üretimi kapalı; tür seçimi yalnızca Hikâye bölümünde görünür.
- İlk 40 kelimede seçili harf kapsamı, gerçek görüntülenen satır başına vurgu ve on farklı çalışma üretimi doğrulanır.
- Sağlanamayan seçimlerde test açık bir açıklamayla engellenir.
- Ayrı 0–9 seçim paneli; üst düğmeden genel rastgele rakam modu. Sayılar kelimelerden ayrı yazılır.
- Gerçek kelimeler öncelikli; q/w/x için seyrek tanınan kelimeler, gerektiğinde sayısı belirtilen sınırlı yapay tamamlama.
- Son 40 antrenmandan en çok zorlanılan 5 karakter ve seçilenlerle çalışma başlatma.
- Kullanıcının son gönderdiği 336 kaynak hikâyenin tamamı korunmuştur.
- Önceki `custom` modundaki ayarlar yeni bölüm yapısına taşınır.

İlerleme, sınırlar ve sonraki adım: [docs/PROGRESS.md](docs/PROGRESS.md).
Başlangıç dosyası: `originals/TypeForge-336-hikaye.html`.
İlk gönderilen daha eski dosya ayrıca `originals/TypeForge-uploaded-original.html` olarak korunmuştur; yeni geliştirme bu dosyayı esas almaz.

Yeni HTML dosyasında geçmişin görünmezse eski sürümden JSON yedeği alıp yeni sürüme yükleyin; tarayıcı farklı yerel dosyaları ayrı depolama alanlarında tutabilir.

## Geliştirici doğrulaması

Node.js ve Playwright 1.62.1 ile sistem Chromium'u kullanılır:

```sh
npm ci
npm run build:training
CHROMIUM_PATH=/usr/bin/chromium npm test
node tests/inventory.cjs originals/TypeForge-336-hikaye.html docs/baseline-inventory.json
```

Testler geçici yerel HTTP sunucusunu kendileri açıp kapatır. Yönetilen tarayıcı `file://` adreslerini engellediği için otomatik kontroller aynı HTML üzerinde yerel HTTP ile yapıldı; doğrudan dosya açılışı bu ortamda test edilmedi. Uygulamadaki CSS ve JavaScript dosyanın içine gömülüdür.

Test raporları: `docs/smoke-results.json` ve `docs/training-results.json` ve `docs/refinement-results.json` ve `docs/story-options-results.json`. Ekran görüntüleri: `docs/screenshots/`.

Antrenman motoru `src/training-engine.js`, hikâye seçenekleri `src/story-options.js` içindedir. Kaynak değişince `npm run build:training` çalıştırılarak kod tek HTML içine gömülür; kullanıcıya ayrıca JavaScript dosyası verilmesi gerekmez.

## Çalışmaya devam ederken

Mevcut checkout'u kullanın; kullanıcı istemedikçe Git worktree oluşturmayın. Önce `docs/PROGRESS.md` dosyasını okuyun. Kullanıcı, çalışma sırasında yaklaşık her 15 dakikada commit ve GitHub push yapılmasını istedi. Her gönderimde uzak dal SHA'sını yerel commit ile karşılaştırın; yalnızca yerel commit'i uzak yedek diye sunmayın. Her bölüm sonunda açılabilir HTML, kaynaklar ve ilerleme notlarından oluşan paket teslim edip kullanıcının “devam” talimatını bekleyin.
