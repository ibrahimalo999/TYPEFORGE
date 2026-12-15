[**TypeForge’u tarayıcıda dene ↗**](https://typeforge.kendi-m-3436.chatgpt.site) · Şimdilik yalnızca site sahibi erişebilir.

# TypeForge 6.1.0

Tek dosyalık yazma pratiği uygulaması. `TypeForge.html` dosyasını indirip tarayıcıda açın. Kullanım için Node.js, API anahtarı veya kaynak klasörlerinin kurulumu gerekmez.

## 6.1 — Kısa açıklamalar

- Bir kartın sağ üstündeki daire içindeki **i** simgesine dokunarak nasıl çalıştığını öğrenin. Açıklamayı okumak tur başlatmaz ve ayarları değiştirmez. Dışarı dokunarak, kapatma düğmesiyle veya **Esc** ile geri dönün.
- **Yol ayrımı** ve **Yazışmalar** kendi örnekleriyle açıklanır. **Hız testi** açıklamasında puanlamayı ve mevcut ayarlarınıza göre biçimlenen örnek metni açabilirsiniz.
- Deneme adresi tüm sürümler için sabittir. Derleme, README’nin ilk satırındaki bağlantıyı korur ve başlıktaki sürümü `package.json` ile eşitler. Siteye erişim şimdilik sahibine aittir.

## 6.0 — Hız testi, tuş antrenmanı ve hikâye kütüphanesi

- **Hız testi** ilk karakterle başlar ve 120 saniye sürer. Büyük harf ve noktalama başlangıçta açıktır. İki ayarın dört birleşimi ve her dil için ayrı rekor tutulur. **Test performansı** seçili koşulları, **Tüm testler** ise her grupta son 40 testi ve kişisel rekoru gösterir. **Geçmiş** antrenman ve hikâye turlarına ayrılmıştır.
- **Tuş antrenmanı** içinde Türkçe Q ve İngilizce QWERTY düzeni için sağ ve sol el kısayolları bulunur. **Hikâye kütüphanesi** klasik öykülere, seçimli Yol ayrımı maceralarına ve Yazışmalar bölümüne açılır.
- İlk sürümdeki 14 Türkçe paragrafta 610 kelime, 70 büyük harf ve 87 noktalama işareti var. Rakamlar ve özel semboller tuş antrenmanında çalışılır. Metin havuzunda her dil için 14 özgün paragraf bulunur.
- Testte kelimeler arasına bir boşluk yazın. Backspace ile önceki kelimeye de dönebilirsiniz. Fazla karakterler hız kazandırmaz. Süre bitince yarım kalan son kelime sayılmaz. Esc ile yarıda bırakılan testler kaydedilmez.
- **Net hız** hesabında boşluklar ve noktalama dahil beş karakter bir standart kelimedir. Hatalı kalan her kelime için beş karakter düşülür. Kalan karakter sayısı beşe ve süreye (dakika) bölünür. Doğruluk net hızın brüt hıza oranıdır. Antrenmanın önceki puanlama yöntemi korunur.
- **Arkadaşla yarış** için sonuç kartından TF6 kodunu paylaşın. Kod, metin sırasını belirleyen sayı, dil, sürüm, yazım ayarları, karakter ve hatalı kelime sayılarını taşır. İki oyuncu aynı metni ayrı zamanlarda yazar. Net hız eşitse doğruluk belirleyicidir. Kodun sağlama toplamı kopyalama hatalarını yakalar. Çevrimdışı skorlar kimlik veya sınav doğrulaması sunmaz. TF5 antrenman kodları hâlâ açılır.
- `src/passages.json` ve `src/pace-model.js` birlikte TF6.1 metnini ve puanını belirler. Metin havuzunu, sıralama algoritmasını veya puanlamayı değiştirirken yeni bir kod sürümü kullanın. Uygulamanın görselleri ve Inter yazı tipi tek HTML içinde gömülüdür.

## 5.4 — Hikâyede devam, boşluk ve okuma konforu

- Ana sayfada **Geçmiş** girişi önceki turları ve sonuç kartlarını açar.
- Nokta ve virgülden sonra boşluk yazılır. Sayı ve adreslerin içindeki işaretler korunur.
- Klasik hikâye süre sonunda veya Esc ile bitince tamamlanan kelimelerden devam eder. Yazım seçenekleri değiştiğinde de aynı kaynak konumu korunur; metnin kalan kısmı yeni seçeneklere uyarlanır.
- Seçimli macera ve mesaj hikâyelerinde seçenek değişince tamamlanan kaynak konumu korunur.
- İlk dil seçimi kayıtlı dil yoksa kullanıcıyı bekler; kartlarda odak ve üzerine gelme tepkisi vardır.
- Hikâye yazım seçeneklerinde yazı boyutu ve satır aralığı ayarı bulunur. Hikâye kartları uzunluk ve kayıtlı ilerlemeyi gösterir.
- Klasik, seçimli ve mesaj biçimlerinden birer örnek hikâye genişletildi. Kütüphanenin geri kalanının editoryal yenilenmesi ayrı içerik çalışmasıdır.

## 5.3 — Ortak hikâye ayarları ve geçmiş kartları

- Sağ üst giriş **Ayarlar / Settings**. Dil değişikliği anında kaydedilir; diğer ayarlarda **Kaydet** gerekir. Dil seçmek bekleyen ses veya görünüm değişikliklerini kaydetmez.
- **Mesaj hikâyesi** ve **Yolunu seç** içinde de yazım seçenekleri, süre/kelime/sınırsız çalışma ve zor mod bulunur. Kısa turdan sonra **Hikâyeye devam** kaldığınız kelimeden sürdürür; seçimler ancak bölüm gerçekten bitince açılır.
- **Geçmiş** ayrıntısında seçilen turun sonuç kartını görün ve PNG olarak indirin. Eski kayıtlarda bulunmayan bilgiler boş veya bilinmiyor olarak gösterilir.
- Dil ve bölüm bazlı devam konumları yedeğe dahildir. Yazım seçenekleri metni değiştirdiğinde aynı bölüm baştan başlar.

## 5.2 — Daha açık akış ve yenilenen sonuç kartı

- Ana ekranda **Harf Antrenmanı** ve **Hikâye**. Klasik hikâyeler, seçimli maceralar ve mesaj hikâyeleri aynı kütüphanede; yarım kalan klasik hikâyenin adıyla devam seçeneği.
- Antrenmanda harf seçimi, süre ve Başlat önde. Vurgu, uzunluk, harf biçimi, özel semboller ve seçili rakamlar **Ayrıntılı ayarlar** içinde. Başlat yazma alanına odaklanır; hazırlık başlığından seçimler yeniden açılır.
- Hikâyede **Yazım seçenekleri** noktalama, rakam ve harf biçimini birlikte önizler; Uygula ile geçerli olur. Mesaj hikâyelerinde yazılacak metinde yalnızca mevcut mesaj görünür.
- Ana ekran ve çalışma alanı aynı **Ayarlar** panelini kullanır. Dil anında, diğer değişiklikler Kaydet ile kalıcılaşır; Vazgeç, kapat, Escape ve panel dışına tıklama kaydedilmemiş değişiklikleri geri alır.
- Sonuçlarda yeni antrenman/hikâyeye devam önde; grafik ve hata ayrıntıları açılır bölümde. Hatalı karakter içeren antrenmanın ardından hedefli çalışmaya geçilebilir.
- **1200 × 750 PNG kartı** yeniden tasarlandı. Inter fontu HTML'ye gömülüdür; kart çevrim dışı üretilir. Hız, doğruluk, süre, doğru karakter sayısı ve tamamlanma durumu ayrı gösterilir; profil adı isteğe bağlıdır.

## 5.1 — İngilizce arayüz, içerik ve açık kayıt durumu

- **Kaydedildi** düğmesi soluk ve pasiftir. Ayarlarda değişiklik yapınca **Kaydet** dolu ve etkin olur; başarılı kayıttan sonra tekrar soluklaşır. Kayıt hatasında önceki ayarlar korunur ve tekrar deneme açık kalır. Klasik tema önizlemesi Kaydet öncesinde kalıcı görünümü değiştirmez.
- Başlangıçta İngilizce seçildiğinde ana ekran, ayarlar, seçenek adları, hata/yardım metinleri, geçmiş, profil, yarış ve sonuç kartları İngilizce olur. 5.3 itibarıyla ayarlardan dil değişimi anında kalıcılaşır.
- **24 türde 240 İngilizce hikâye** (her türde 10), İngilizce harf alıştırmaları, üç maceranın 21 sahnesi ve üç sohbetin 24 mesajı hazırdır. İngilizce hikâyeler de noktalama, özel sembol, rakam, küçük/normal/karışık harf ve devam seçeneklerini destekler. Türkçe ve İngilizce hikâye konumları ayrı tutulur.
- Türkçe 816 kaynak korunur; İngilizce eklemeyle standart kütüphanede **1056 kaynak** vardır. İngilizce hikâyelerin normal ve uyarlanmış görünümleri aynı 240 kaynağa dayanır; iki kez sayılmaz.

## 5.0 — Klavye sende. Ritmi yakala.

- Renkli ana ekran, hareketli karakter ve kartlar; yazma sırasında sabit metin, doğru tuşlarla akış göstergesi.
- **Altı görünüm paketi:** Orbit, Bubblegum, Lagoon, Sunny Side, After Hours, Retro Wave. Tema, imleç ve ses paketi birlikte değişir; ses kendi isteğinizle açılır. Canlı / dengeli / sakin hareket ve sistemin hareket azaltma tercihi desteklenir.
- **Üç seçimli macera:** Gece Yarısı Mesajı, Yanlışlıkla Müdür, Bulutların Üstündeki Sinyal. Toplam 21 sahne ve 12 farklı son. Tamamlanan bölüm ve keşfedilen sonlar kaydedilir; 5.3 itibarıyla yarım bölüm tamamlanan son kelimeden devam eder.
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

## Geliştirme

| Yol | Kullanım |
| --- | --- |
| `src/app.template.html`, `src/` | Ana sayfa iskeleti, yazma motorları, görünüm, çeviri ve interaktif içerik kaynakları |
| `content/genres/`, `content/en/` | Düzenlenebilir hikâye metinleri |
| `scripts/`, `tests/` | Derleme, paketleme, içerik denetimi ve tarayıcı kontrolleri |
| `TypeForge.html` | Tarayıcıda açılabilen tek dosya. Kaynak değişince yeniden derlenip aynı commit’e eklenir. |
| `build/`, `test-results/`, `dist/` | Sırasıyla üretilen ara veriler, güncel test kanıtları ve doğrulanmış teslim dosyaları |
| `originals/`, `docs/`, `releases/` | İlk HTML dosyaları, geçmiş teslim kayıtları ve 5.1.0’a kadar olan ZIP arşivleri |

Geliştirme ortamında Node.js 22, npm ve Python 3.12 kullanılabilir. Tarayıcı testleri `CHROMIUM_PATH`, Linux sistem Chromium’u veya Playwright Chromium’u ile çalışır. Playwright tarayıcısı gerekirse `npx playwright install chromium` ile kurulur.

```sh
npm ci
npm run build
npm test
npm run audit:content
```

`npm test` önce uygulamayı derler. On üç test takımı klavye girişini, içerik seçeneklerini, eski yedekleri, hata istatistiklerini ve diğer kullanıcı akışlarını yerel HTTP üzerinden sınar. İndirilen dosyadan çevrimdışı açılış, yazma ve dil kaydını da denemek için `node tests/standalone.cjs` çalıştırılır. Bu kontrol tarayıcının yerel HTML açılışına izin verdiği bir ortam gerektirir.

### Çalışma ve kesintiden devam

1. Her güncellemenin beklenen davranışını ve nasıl sınanacağını tanımla. İşe `main` üzerinden kısa ömürlü bir dal açarak başla.
2. Anlamlı bir adım bitince ve aktif çalışmada en geç 15 dakikada bir değişiklikleri bu dala commit edip push et. Uzun bir kontrol öncesinde mevcut ilerlemeyi gönder. Ara commit mesajında tamamlanan işi, kontrol durumunu ve sıradaki adımı belirt.
3. Gönderimden sonra `git rev-parse HEAD` ile `git ls-remote origin refs/heads/DAL_ADI` çıktısındaki commit kimliğini karşılaştır. Kesinti sonrası uzak dalı ve son commit mesajını okuyarak devam et.
4. Pull request’te değişikliği ve sınama sonucunu özetle. GitHub’ın ilgili commit için başarılı bir doğrulama gösterdiğini kontrol et. Bir dal gönderiminden sonra çalışma oluşmadıysa `gh workflow run verify.yml --ref DAL_ADI` ile başlat, sonuçtaki commit kimliğini doğrula ve başarılı olunca birleştir.

### Doğrulanmış paket ve sürüm

`python3 scripts/release.py --check-file` mevcut commit’i geçici, temiz bir klasöre açar. Bağımlılıkları kilit dosyasından kurar, HTML’yi sıfırdan üretir ve sürüm kontrolündeki kopyayla karşılaştırır. Testleri, içerik incelemesini ve envanteri o kopyada çalıştırır. `dist/` altında sürümlü HTML, kaynak ZIP’i, SHA-256 listesi ve kaynak commit’i belirten `verification.json` oluşur. Yerel dosya açılışını engelleyen ortamlarda `python3 scripts/release.py` HTTP kontrollerini çalıştırır ve atlanan dosya kontrolünü manifeste yazar.

GitHub Actions dal güncellemelerinde ve pull request’lerde tam doğrulama çalıştırır. Yeni ürün sürümü teslim edileceğinde `package.json` sürümüyle eşleşen bir Git etiketi (örneğin `v5.4.0`) gönderilir. Etiket üzerindeki doğrulama başarıyla bittiğinde aynı HTML, ZIP ve doğrulama kayıtları GitHub Releases’a yüklenir.
