# TypeForge 5.1.0

Tek dosyalık yazma pratiği uygulaması. `TypeForge.html` dosyasını indirip tarayıcıda açın. Kullanım için Node.js, API anahtarı veya kaynak klasörlerinin kurulumu gerekmez.

## 5.1 — İngilizce arayüz, içerik ve açık kayıt durumu

- **Kaydedildi** düğmesi soluk ve pasiftir. Ayarlarda değişiklik yapınca **Kaydet** dolu ve etkin olur; başarılı kayıttan sonra tekrar soluklaşır. Kayıt hatasında önceki ayarlar korunur ve tekrar deneme açık kalır. Klasik tema önizlemesi Kaydet öncesinde kalıcı görünümü değiştirmez.
- Başlangıçta İngilizce seçildiğinde ana ekran, ayarlar, seçenek adları, hata/yardım metinleri, geçmiş, profil, yarış ve sonuç kartları İngilizce olur. Ayarlardan dil değişimi anında önizlenir; Kaydet ile kalıcılaşır.
- **24 türde 240 İngilizce hikâye** (her türde 10), İngilizce harf alıştırmaları, üç maceranın 21 sahnesi ve üç sohbetin 24 mesajı hazırdır. İngilizce hikâyeler de noktalama, özel sembol, rakam, küçük/normal/karışık harf ve devam seçeneklerini destekler. Türkçe ve İngilizce hikâye konumları ayrı tutulur.
- Türkçe 816 kaynak korunur; İngilizce eklemeyle standart kütüphanede **1056 kaynak** vardır. İngilizce hikâyelerin normal ve uyarlanmış görünümleri aynı 240 kaynağa dayanır; iki kez sayılmaz.

## 5.0 — Klavye sende. Ritmi yakala.

- Renkli ana ekran, hareketli karakter ve kartlar; yazma sırasında sabit metin, doğru tuşlarla akış göstergesi.
- **Altı görünüm paketi:** Orbit, Bubblegum, Lagoon, Sunny Side, After Hours, Retro Wave. Tema, imleç ve ses paketi birlikte değişir; ses kendi isteğinizle açılır. Canlı / dengeli / sakin hareket ve sistemin hareket azaltma tercihi desteklenir.
- **Üç seçimli macera:** Gece Yarısı Mesajı, Yanlışlıkla Müdür, Bulutların Üstündeki Sinyal. Toplam 21 sahne ve 12 farklı son. Tamamlanan bölüm ve keşfedilen sonlar kaydedilir; yarım bölüm yeniden açılırken baştan başlar.
- **Üç mesaj hikâyesi:** Asansördeki Paket, Grubun Adı Değişti, Yarım Kalan Şarkı. Yazdıkça konuşmanın sonraki mesajı açılır.
- **Kendi rekorunla yarış:** Önceki turunuzun gerçek zaman/karakter izi; aynı metin, dil ve zor mod. Son 12 farklı metnin en iyi izleri cihazda tutulur.
- **Arkadaş meydan okuması:** Turdan kod veya TXT oluşturun; arkadaşınız kodu açıp aynı hedefte çalışsın. Sonuçta hız ve doğruluk yan yana görünür. Ayrı zamanlarda çalışır; canlı oda veya sunucu gerektirmez. Paylaşılan metin ya da süre bitince tur biter.
- **PNG sonuç kartı:** 1200 × 750 görsel, isteğe bağlı profil adı ve kazanılan çerçeve.
- **Yerel profil, XP ve günlük görevler:** En az 25 doğru karakter ve 2 saniyelik tamamlanan turlar XP kazandırır. Aynı metnin aynı gün tekrarı ve tekrar modu ek XP vermez. 100/500 XP ile çerçeveler açılır. Eski geçmişe sahte XP eklenmez.
- Profil, görünüm, yarış izleri ve hikâye yolları mevcut JSON yedeğine dahildir. Eski yedekler kullanılabilir. Ana ekrandan **Yedeğimi indir** ile kopya alınabilir.

Standart hikâye kütüphanesindeki **816 kaynak korunur**: 720 aktif hikâye (480 normal + 240 uyarlanabilir) ve arşivdeki 96 eski özel harf metni. Yeni interaktif sahneler ve mesaj hikâyeleri bu sayıya dahil değildir. Türkçe/İngilizce antrenman, noktalama/rakam seçimi, varsayılan küçük harf ve nokta/virgül sonrası boşluksuz yazma davranışı korunur.

## 4.1.1 yazma görünümü ve boşluklar

- Türkçe ve İngilizce Harf Antrenmanı'nda boşluk yerine yazılan yanlış harf, ilgili boşluğun üstünde kırmızı bir kutuda görünür. Hedef kelimelerle üst üste binmez; ölçülen satırların kelime dağılımı değişmez.
- Hikâye günlük hedefi/seri rozeti yalnız Hikâye bölümünde görünür; antrenmanda kaldırılmıştır.
- İki bölümde de yalnız **nokta ve virgülden sonra boşluk yoktur**: `geldi,gördü.Sonra gitti!`. Bu sınırlarda boşluk tuşuna basmadan sonraki kelimeye geçilir. Diğer noktalama sınırlarının boşluğu korunur; sayı ve adres içindeki işaretler ayrılmaz. Geri silme, otomatik geçilen nokta/virgül sınırından önceye dönebilir.

## 4.1.0 harf biçimi

Hikâye düğmelerinin yanında **Harf biçimi** seçimi bulunur: **küçük harf** (varsayılan), **normal** (kaynağın cümle başlarını ve özel adlarını korur), **karışık** (daha fazla büyük harf). Noktalama seçimi harf biçimini değiştirmez. Seçim kaydedilir ve JSON yedeğine alınır. Karışık metnin harf düzeni devam/tekrar sırasında değişmez.

## Tamamlanan güncelleme

- Ayrı **Hikâye** ve **Harf Antrenmanı** girişleri; zaman, kelime ve zen çalışmaları.
- **24 türde 816 kaynak:** 336 eski kaynak korunur; 240 yeni standart ve 240 ayrı uyarlanabilir hikâye eklenir. Normal seçimde tür başına 20, manuel işaret veya rakam kullanımında tür başına 10 uyarlanabilir hikâye vardır. Eski 96 özel harf kaynağı arşiv olarak korunur; yeni antrenman hikâye üretmez.
- Hikâyede **Temel noktalamalar / Manuel seçim**, özel semboller; rakamlar için **kapalı / genel / belirli rakamlar**. Seçili noktalama seçeneğine tekrar tıklamak noktalamayı kapatır. Gereksiz ana onay kutusu yoktur.
- Özel işaretler hikâyenin içindeki ileti, harita veya kayıt sahnesine yerleşir. Seçilenlerin tamamı tam hikâyede bulunur; seçilmeyenler yazma metnine eklenmez. Yaş, tarih ve miktarların değeri değiştirilmez.
- **Yeni metin** ve **Kaldığım yerden devam** ayrıdır. Aynı kaynak hikâye aynı gün günlük hedefi ikinci kez artırmaz; tekrar antrenmanı ilerleme kazandırmaz.
- Antrenmanda ilk 40 konumda harf kapsamı, gerçek görüntülenen satır başına vurgu ve en az on farklı çalışma planı doğrulanır. Sağlanamayan seçimler açık bir açıklamayla engellenir.
- Antrenmanda ayrı 0–9 seçimi ve üstte genel rastgele rakam düğmesi; sayılar kelimelere yapıştırılmaz. Gerçek kelimeler önceliklidir; gerektiğinde sınırlı yapay tamamlama belirtilir.
- Son 40 antrenmandan en çok zorlanılan 5 karakter, hata oranı ve örnek sayısı; seçilen karakterlerle hedefli çalışma.
- Önceki ayarlar, geçmiş, grafikler, tekrar, JSON yedekleme ve İngilizce harf antrenmanı korunur. API anahtarı yedeğe alınmaz.

Yeni HTML dosyasında eski geçmiş görünmezse eski sürümden JSON yedeği alıp yeni sürüme yükleyin. Tarayıcı farklı dosya adreslerini ayrı depolama alanlarında tutabilir.

Kabul kontrolü ve doğrulama sınırları: [docs/PROGRESS.md](docs/PROGRESS.md). İçerik incelemesi: [docs/CONTENT-REVIEW.md](docs/CONTENT-REVIEW.md). Başlangıç dosyası `originals/TypeForge-336-hikaye.html` içinde değişmeden korunur.

## Geliştirici doğrulaması

Node.js, Playwright 1.62.1 ve sistem Chromium'u kullanılır:

```sh
npm ci
npm run build
npm test
npm run audit:content
node tests/inventory.cjs TypeForge.html docs/final-inventory.json
python3 scripts/release.py
```

115 kontrol dokuz test takımında çalışır. Raporlar `docs/*results.json`, ekran görüntüleri `docs/screenshots/` içindedir. Testler yerel HTTP sunucularını kendileri açıp kapatır. Yönetilen tarayıcı `file://` erişimini engellediğinden aynı tek HTML yerel HTTP üzerinden sınanmıştır. İngilizce API isteği sahte yanıtla doğrulanmıştır; gerçek hesap bulutu/Gemini bağlantısı ve otomatik dosya yedeği bu ortamda uçtan uca doğrulanmamıştır.

`src/training-engine.js`, `src/story-options.js`, `src/v5.js`, `src/v5.css`, `src/v5-home.html`, `src/v5-content.json`, `src/v5-content-en.json`, `src/i18n.js`, `src/i18n-en.txt`, `src/english-engine.js`, `content/en/stories.txt` ve `content/genres/` kaynakları `npm run build` ile tek HTML içine gömülür. Hikâye metinlerini JSON veya HTML yerine tür dosyalarında düzenleyin. `scripts/release.py`, HTML ile kaynak ZIP'ini `/workspace/outputs/` altına, ZIP'in GitHub kopyasını `releases/` altına yazar ve içerik bütünlüğünü doğrular.

Çalışma sürdürülürse mevcut checkout'u kullanın. Kullanıcının talimatı aktif çalışmada yaklaşık her 15 dakikada commit ve push yapılması, uzak dal SHA'sının doğrulanmasıdır. Son talimat tüm güncellemeyi tamamlamaktı; önceki ara bölüm sonunda dur kuralı bu teslim için uygulanmadı.
