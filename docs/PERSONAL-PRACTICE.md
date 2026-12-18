[Proje](../README.md) · [Kullanım kılavuzu](README.md) · [Teknik kılavuz](DEVELOPMENT.md) · [8.2.0 HTML dosyasını indir](https://github.com/ibrahimalo999/TYPEFORGE/releases/download/v8.2.0/TypeForge-8.2.0.html)

# Kişisel çalışma ve ölçüm raporu

18 Aralık 2026 · TypeForge 8.2.0

Bu çalışma, hız testinden sonra neye odaklanabileceğinizi gösterir. Öneriyi atlayabilir, farklı bir hedef seçebilir veya aynı testi tekrar yapabilirsiniz. Hedef kaydı ve süre analizi isteğe bağlıdır. Çevrimdışı denemek için yukarıdaki HTML dosyasını indirip tarayıcınızda açın.

<p>
  <img src="screenshots/typeforge-coach.png" width="255" alt="Örnek mobil sonuç, 40 net WPM ve yüzde 96 doğruluk. Öneri, a ve ş arasındaki geçişe odaklanıyor.">
  <img src="screenshots/typeforge-timing.png" width="490" alt="Örnek süre haritasında a ile ş arasındaki 12 geçişin ortancası 460 ms, genel ortanca 200 ms.">
</p>

Görsellerdeki örnekler yapay test verisidir. Uygulama hangi parmağınızı kullandığınızı veya tuşa ne kadar kuvvet uyguladığınızı ölçmez.

## Takvim neden değişti?

Aynı koşullarda günde iki test ürettik. Sabit yerel bitiş günü 18 Aralık 2026, metin Türkçe, süre 60 saniye ve iki yazım kuralı da açık. Hızlar 30 ile 89 WPM arasında birer birer artıyor. Her tur hatasız.

| Ölçüm | Test ayrıntısı | Grafiğe giren test | Dolu gün | Ortalama net WPM |
| --- | ---: | ---: | ---: | ---: |
| [Önceki uygulama](https://github.com/ibrahimalo999/TYPEFORGE/tree/4932cb62cd208fbd6360dfa5e13c6a857cee4a83) | 40 | 40 | 20 | 69,5 |
| Beklenen | 40 | 60 | 30 | 59,5 |
| Yeni takvim modeli, tek HTML ve çevrimdışı PWA | 40 | 60 | 30 | 59,5 |

Eksik on gün, bu örnekte ortalamayı 10 WPM yüksek gösteriyordu. Yeni modelde 7 ve 30 günlük görünüm aynı yerel kaynağı okur. Test başına net hızların ortalaması alınır. Doğruluk, toplam doğru karakterin toplam karaktere oranıdır. Test yapılmayan günler boş kalır. Günlük ortak yarışın Türkiye saatiyle yenilenmesi değişmedi.

Ayrıntı listesi her dil, kural, puan sürümü ve süre grubu için son 40 testi ve gerekiyorsa daha eski rekoru tutar. Takvim, son 35 yerel gün için her testi ayrı bir `t-{date}-{seed}` kimliğiyle saklar. Yedekteki `calendarV1` kaydı gün, zaman, grup, karakter, kalan hata ve varsa günlük test etiketini içerir. Kimlikler doğrulandıktan sonra birleştirilir. Aynı kimlikte çelişki varsa içe aktarma durur. Eski yedekteki görünür testler taşınır. Kayıp günler uydurulmaz. Tam kapsama ulaşılamadığında **Kısmi geçmiş** görünür.

## Yedi adımda değişenler

| Adım | Değişiklik ve kaynak | Kabul kanıtı |
| --- | --- | --- |
| 01 · TF-01 | [Takvim modeli](../src/calendar-model.js) ve [yerel saklama](../src/calendar-storage.js) ayrıldı. [Günlük test](../src/challenges.js), [takvim](../src/insights.js) ve yedekler aynı kaydı kullanıyor. | [Takvim testleri](../tests/calendar.cjs) T01–T03 |
| 02 · TF-03 | [Öneri başlangıcı ve çıkışı](../src/app.template.html), [ayarlar](../src/preferences.js) ve [yedek](../src/v5.js) kalıcı tercihi koruyor. Seçili harfler ve diziler çalışma kopyası kullanıyor. | [Tercih testleri](../tests/temporary.cjs) T07 |
| 03 · TF-02, TF-05 | [Sonuç](../src/pace.js) ve [profil](../src/profile.js) yerel rekoru ve sıralama koşullarını ayırıyor. Düzeltilen konum, silme sayısı ve kalan hata ayrı gösteriliyor. [Puan sürümleri](../src/pace-model.js) korundu. | [Puan testi](../tests/scoring.cjs) ve [SQLite testi](../tests/profile-server.cjs) T04, T05, T09 |
| 04 · TF-04, TF-14 | [Tuş özeti](../src/key-model.js), dil, sürüm ve tekrar filtrelerini son 40 kaydı seçmeden önce uygular. Tüm turlar ve yalnız antrenman ayrı etiketlidir. API anahtarında sekme tercihi, adres onayı ve silme eklendi. | [Tuş ve anahtar testi](../tests/key-policy.cjs), [sınır durumları](../tests/boundaries.cjs) |
| 05 · TF-06, TF-07, TF-13 | [Süre modeli](../src/timing-model.js), [saklama](../src/timing.js) ve [giriş akışı](../src/mobile.js) ayrıldı. Zamanlama puan saatinden bağımsızdır. | [Süre testi](../tests/timing.cjs) T06, T08 |
| 06 · TF-08, TF-09 | [İçerik seçimi](../src/practice-plan.js) ve [çalışma ekranı](../src/practice-ui.js) çevrimdışı çalışır. Özel alıştırmalar yarışa, puan tablosuna ve XP hesabına girmez. | [Görev testi](../tests/guided.cjs) T07, T08 |
| 07 · TF-10, TF-11, TF-12 | [Hedefler ve Q ipucu](../src/coaching.js), [ana ekran](../src/v5-home.html), [görünüm](../src/studio.css), [harita](../src/next.css), [çeviri](../src/i18n-en.txt) ve [güncelleme](../pwa/sw.js) birlikte ele alındı. | [Mobil görünüm](../tests/coaching.cjs) ve [PWA güncellemesi](../tests/pwa-resume.cjs) T10 |

[Derleyici](../scripts/embed-training.cjs) kaynakları tek HTML’ye ekler. Yeni senaryolar [normal test zincirindedir](../package.json). Sunucuya gönderilen alanlar için [mevcut liste](../src/profile-api.js) korunmuştur. Sunucu sıralama sorgusunda ve yarış kodunda değişiklik yoktur.

## Karar kuralları

- **Hız testi.** Beş karakter bir standart kelimedir. Brüt WPM, karakter sayısı × 12 / saniye. Net WPM, sıfır ile (karakter sayısı − 5 × kalan hata) × 12 / saniye değerinin büyüğüdür. Düzeltilen hata yalnızca zaman alır. Aynı konumdaki birden çok silme tek düzeltilmiş konum olabilir. Grafikteki on saniyelik noktalar baştan itibaren birikimli net hızı gösterir. Hikâye ve antrenmanda ham hız ve doğruluk silinen girişleri de kapsar.
- **Sıralama.** Görünür profil ve açık katılım gerekir. Son 300 eşitlenmiş oturuma hikâyeler ve antrenmanlar da dahildir. Her dilde v3 standart 60 saniye, en fazla 1.500 karakter ve en az bir doğru karakter gerekir. Hesap içinde net hız, doğruluk, sonra eski tarih belirleyicidir. İlk 50 gösterilir. Sonuçlar cihazda üretilir ve doğrulanmaz.
- **Tuş sırası.** En az 10 gözlemli tuşlar önce gelir. Ardından hata sayısı / (gözlem + 5) dikkate alınır. Haritada en çok üç harf, antrenmanda rakam ve semboller dahil en çok beş öneri görünür. Hız ölçümü ve hata haritası ayrı sekmelerdedir.
- **Süre ve hata.** Aynı dil, giriş türü ve görev grubunda en az üç tamamlanmış tur ve 60 temiz geçiş aranır. 30–2.000 ms aralığındaki değerler 5 ms dilimlerine ayrılır. Harfte 12, çiftte 8 süre ve en az iki tur gerekir. Ortanca hem genel ortancanın 1,35 katına ulaşmalı hem 60 ms daha yavaş olmalıdır. En az iki turda 20 fırsat, üç hata ve %10 hata oranı birlikte gerçekleşirse doğruluk önceliklidir. Bunlar pilot eşikleridir.
- **Çalışma.** 60 saniye ölçüm, 90 saniye kelime, 90 saniye bağlam, 60 saniye yeni metin. Uygun sonuçtan da devam edilebilir. Eşleştirilmiş ölçümde farklı cümleler yaklaşık uzunluk, sözcük sayısı, noktalama ve hedef sıklığına göre eşlenir. Gösterim sırası dönüşümlüdür. Zorluk eşitliği ve kalıcı öğrenme ancak kullanım çalışmasıyla değerlendirilebilir.
- **Hedef.** Beş uygun testin ortanca net hızı ve karakter ağırlıklı doğruluğu birlikte izlenir. Örneğin 46, 49, 48, 52 ve 50 WPM için ortanca 49, 60 hedefine kalan 11 WPM’dir. Farklı giriş türleri ve tekrarlar bu gruba eklenmez.

## Kabul sonuçları

| Test | Beklenen | Gözlenen |
| --- | --- | --- |
| T01 | Takvim ayrıntı sınırından bağımsız olmalı. | 60 test, 30 gün ve 59,5 WPM. Eski rekorlu örnekte 41 ayrıntı kaldı. Günlük etiket listeden düşse de puanı bulundu. |
| T02 | Çakışan iki yedek ve iki sekme kayıt kaybetmemeli. | 20 + 20 kayıttan 10 ortak kimlikle 30 kaldı. Tekrar yüklemede artmadı. İki sekmede iki yeni test ile 32 oldu. |
| T03 | Bozuk veri, çelişki, boyut ve kota hatası önceki geçmişi korumalı. | Bozuk JSON, 16 MB üzeri girdi, çelişkili kimlik ve yapay kota hatası reddedildi. Önceki 30 satır korundu. |
| T04 | 32 davet eşleşmesi ve 250 karakterde 10 yanlış örneği korunmalı. | 2 dil × 4 süre × 4 ayar eşleşti. 60 saniyede 50 brüt, 40 net, %96. v1 ve v2 kendi hesaplarıyla okundu. |
| T05 | Silme ve düzeltme ayrılmalı. | Tekrarlı düzeltme ve boşluk üzerinden silmede üç silme, bir düzeltilen konum, bir kalan hata. Tamamı silinen test saklanmadı. |
| T06 | Sadece temiz geçişler sayılmalı. | 100, 300, 760 ms dizisinde `ba` 200 ms ve `aş` 460 ms. Odak, IME, otomatik tekrar ve 2.500 ms duraklama ikinci ölçümü engelledi. Puan değişmedi. |
| T07 | Türkçe I ayrımı, dil, tercih ve kelime sınırı korunmalı. | TR `Iİıi` → `ıiıi`, EN `Ii` → `ii`. `şapka` elendi, `taş` kabul edildi. Beş hedefte çeşitlilik denetlendi. İptal, bitiş ve yenilemede 90 saniye ile seçili tuşlar korundu. |
| T08 | Yanlış hesaba veya iki kez gönderim olmamalı. | Yerel testte misafir kuyruğu boş. A çevrimdışıyken B’ye geçişte sıfır, A’ya dönüşte tek gönderim. Gerçek hesap yerine denetimli test yanıtları kullanıldı. Özel paragraf depoya ve yedeğe girmedi. |
| T09 | Profil, arkadaşlık, silme ve 300 sınırı korunmalı. | Geçici SQLite hesabında 60 WPM, 299 antrenmandan sonra listede kaldı. 300’üncüde çıktı. Gizli profil listelenmedi. Hesap silinince sunucu kayıtları temizlendi. |
| T10 | Çevrimdışı başlatma, klavye, yön ve güncelleme çalışmalı. | Chromium’da 320 ve 375 piksel, yatay görünüm ve %200 CSS büyütme kontrol edildi. `İğde, ışık, şişe` bir kez işlendi. Bir silme bir harf çıkardı. Yeni servis çalışanı turu bölmedi. Güncelleme kabul edilince sayfa yenilendi. Fiziksel Android, iOS ve ekran okuyucu testi yapılmadı. |

## Gizlilik ve güvenli geri dönüş

**Verilerin sınırı.** Takvimde en fazla 10.000 kısa kayıt, süre analizinde en fazla 40 tur ve tur başına 1.200 konum tutulur. Süre özetleri ayrıca boyutla sınırlıdır. Ham tuş dizisi, olay zaman çizelgesi veya kullanıcı paragrafı bu özetlere yazılmaz. Sayılar ve harf çiftleri de kişisel olabileceğinden ortak cihazlarda kendi tarayıcı profilinizi kullanın. **Süre verilerini sil** kalıcı ölçümleri kaldırır. **Tuş geçişlerini analiz et** kapalıysa yeni ölçüm eklenmez.

**API anahtarı.** Çevrimdışı pratik için gerekmez. Yeni anahtarın varsayılanı yalnızca bu sekmedir. Kalıcı saklamayı siz seçerseniz anahtar tarayıcı depolamasında kalır. Bu bir parola kasası değildir. Adres değiştiğinde anahtarı yeni adrese göndermeden önce onay istenir. **Anahtarı sil** ile kaldırabilirsiniz. Testlerde gerçek anahtar veya dış üretim servisi kullanılmadı.

**Eski sürüme dönüş.**

1. Açık turu bitirin. Tam JSON yedeğini indirin ve eski yedeğinizi saklayın. Tarayıcı verilerini silmeyin. Yerel süre verileri, cihaz hedefi ve ders adımı JSON yedeğinde bulunmaz.
2. Önceki uygulamayı denemek için [8.1.0 HTML dosyasını](https://github.com/ibrahimalo999/TYPEFORGE/releases/download/v8.1.0/TypeForge-8.1.0.html) ayrı bir dosyada ve tercihen ayrı bir tarayıcı profilinde açın. Yeni yedeğinizin tek kopyasının üzerine kaydetmeyin. Eski sürüm yeni yerel alanları okuyamaz.
3. Önceki sürümü kaynaklardan derlemek için `v8.1.0` etiketini ayrı bir çalışma dizininde açın. Ana dalın geçmişini değiştirmeyin. Tarayıcı depolamasını veya hesap verilerini sıfırlamak gerekmez. Bu çalışmada sunucu şeması değişmedi.
4. Yeni sürüme dönerken yedeği doğrulayın. Bir kimlik çakışırsa diğer sağlam kopyayı deneyin. Kotada önce yedek alın, ardından yeterli alanı olan bir profilde deneyin. Birleştirme kaybolmuş günleri geri getiremez.

## Doğrulama ortamı

Yerel araçlar Node.js 24.22, Python 3.12 ve Chromium. Depodaki iş akışı Node.js 22 ve Chrome kullanır. [GitHub Actions](https://github.com/ibrahimalo999/TYPEFORGE/actions/workflows/verify.yml) her gönderim için ayrı sonuç üretir. [8.2.0 doğrulama kaydı](https://github.com/ibrahimalo999/TYPEFORGE/releases/download/v8.2.0/verification.json) sürüm paketine dahildir.

```sh
npm ci
npm run build
npm test
npm run audit:content
node tests/standalone.cjs
python3 scripts/release.py --check-file
```

Son komut temiz commit’i geçici bir dizine çıkarır, bağımlılıkları kurar, derleme ve testleri çalıştırır, içerik denetimi ve dosya karşılaştırması yapar. Tek dosyanın doğrudan `file://` kontrolü için GitHub Actions sonucuna bakın. Bulut bilgisayarındaki Chromium yerel dosya gezinmesini yönetici ilkesiyle engelledi. Yerel tarayıcı senaryoları ağ erişimi kapalı HTML ve yerel HTTP üzerinden yapıldı.

İlk doğrulamada sekmeler arası eşitleme, kaldırılmış bir sonucu önbelleğe geri koydu. Yazılacak bir fark olmadığında belleği değiştiren adım kaldırıldı. [Hız testi senaryoları](../tests/pace.cjs) ve iki sekme testi ardından ayrı ayrı geçti. Başka bir kontrolde iptal edilen API saklama tercihinin sonraki kaydı etkilediği görüldü. İptal artık kayıtlı sekme tercihini de geri yüklüyor.

## Pilot için karar notu

Uygulama henüz gerçek kullanıcıların hızını artırdığı iddiasında bulunmuyor. Önerilen değerlendirme iki hafta, 30–50 gönüllü ve hesap zorunluluğu olmayan bir web denemesidir. Türkçe Q ve İngilizce metin çalışanlar ile başka hız testlerini düzenli kullananları ayrı izleyin. Bu çalışma kapsamında katılımcı çağrısı, veri toplama, ücret veya reklam başlatılmadı.

| Soru | Gönüllü gözleminde kullanılacak ölçü |
| --- | --- |
| İlk test anlaşılır mı? | Açanlar içinde yardım almadan ilk testi tamamlayanların oranı |
| Öneri anlaşılır mı? | Öneriyi görenlerden gerekçeyi kendi cümlesiyle anlatabilenlerin ve başlayanların ayrı oranları |
| Tekrar kullanılıyor mu? | İlk turdan sonraki yedi günde başka bir gün tekrar çalışanların oranı |
| Fark yeni metne taşınıyor mu? | Farklı günlerde, eşleşmiş yeni metinlerle net WPM ve doğruluk farkı. Yarım bırakanlar da raporlanır. |

### Kaynak ve dağıtım envanteri

| Varlık | Depodaki dayanak | Yayından önce kontrol |
| --- | --- | --- |
| Kod ve arayüz | [Kaynaklar](../src/) ve [TypeForge Kişisel Kullanım Lisansı 1.0](../LICENSE) | Hak sahipliği ve üçüncü taraf koşulları |
| Simgeler ve görseller | [SVG yolları](../src/icons.js), [WebP görselleri](../src/art/) ve [PWA simgeleri](../pwa/) | Kaynak ve izin kayıtlarını ayrı doğrulayın. Dosyanın depoda olması hak sahipliği kanıtı sağlamaz. |
| Ses | [Web Audio üretimi](../src/app.template.html) | Haricî kayıt eklenirse kullanım izni |
| Yazı tipi | [Inter ve SIL OFL 1.1](../src/fonts/OFL.txt) | Bildirimi çevrimdışı dosyada koruyun. |
| Öyküler ve metinler | [Türkçe ve İngilizce kaynaklar](../content/), [hız testi metinleri](../src/passages.json), [TR](../src/v5-content.json) ve [EN](../src/v5-content-en.json) | İçerik kökeni ile editoryal ve kullanım haklarını gözden geçirin. Kullanıcı metinlerini dağıtıma eklemeyin. |

Canlı yarış, sınav provası ve grup paneli ayrı karar gerektirir. İsim veya dağıtım değişikliğinden önce benzer adları, marka kayıtlarını, alan adını, barındırma koşullarını, mağaza hesabının test gerekliliklerini, veri beyanını ve hesap silme yolunu yayının yapılacağı gün tekrar inceleyin. Bu rapor bir marka veya mağaza uygunluk kararı vermez.
