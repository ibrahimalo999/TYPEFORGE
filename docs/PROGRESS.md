# TypeForge 4.0.0 — tamamlanan güncelleme

4 Kasım 2026. Kullanıcının son talimatıyla açıklayıcı notun onaylanan güncelleme kapsamı ve sonraki düzeltme istekleri tamamlandı. Eski ara teslim notları `PROGRESS-dev*.md` içinde tarihsel kayıt olarak korunur; güncel durumu bu dosya anlatır.

## Kapsam ve kabul kontrolü

| İstek | Sonuç ve doğrulama |
| --- | --- |
| İki ayrı kullanım bölümü | Hikâye ve Harf Antrenmanı girişleri, bölüm göstergesi; zaman/kelime/zen korunur. Temel regresyon testleri. |
| Antrenmanda kelime pratiği | Hikâye ve tür seçimi kapalı; tek seçenekli Metin biçimi ayarı kaldırıldı. Gerçek kelime önceliği ve q/w/x desteği. Dar alfabe/yapay tamamlama açıkça belirtilir. |
| İlk 40 kelimede kapsam | Seçili harfler, kısa oturumda oturum bitmeden, diğerlerinde ilk 40 konumda doğrulanır. Seçilmemiş harf eklenmez. Antrenman ve iyileştirme testleri. |
| Gerçek satıra göre vurgu | DOM üzerinden ölçülen satırlar, yazı boyutu ve genişlik değişimleri; y×7, v×10/o×10/p×10, /×7 ve rakam hedefleri. On farklı plan ve kapsam doğrulanmadan çalışma başarılı sayılmaz. |
| En zayıf 5 karakter | Yalnızca son 40 Harf Antrenmanı sonucu, mevcut dil; karşılaşma/hata oranı ve az veri etiketi. Silip düzeltmek ilk hatayı silmez. Hedefli çalışma düğmesi. |
| Hikâye işaret seçenekleri | Yalnız Temel/Manuel seçenekleri; fazladan onay kutusu yok. Seçili seçeneğe yeniden tıklayarak kapatma. Manuel seçimde yalnız seçilenler, tamamı tam hikâyede. Özel semboller olay içindeki belge/ileti sahnesinde anlamlandırılır. |
| Hikâyede üç rakam durumu | Kapalı, genel, belirli rakamlar. Genel kullanım kontrollü sayı+birim dönüşümü; seçili kümenin tamamı ve yalnız o küme. Kaynak sayı değerleri gerekiyorsa yazıya çevrilerek korunur. |
| Noktalama yerleşimi | Nokta/virgül boşluğu, kesme, parantez, e-posta, ondalık ve tarih örnekleri doğrulandı. Temel mod kaynak nesir noktalamasını korur. Kapalı/kısıtlı metin tam imlalı diye sunulmaz. |
| İçerik genişletme | 336 orijinal + 240 yeni standart + 240 yeni uyarlanabilir = 816 kaynak. 24 türün her birinde 20 normal veya seçimli kullanımda 10 ayrı uyarlanabilir metin. API gerekmez. |
| Önceki davranışlar | Kaydet düğmesinin normal kaydırması ve durumu; Türkçe karakter ayrımı; WPM/düzeltme; geçmiş, grafik/sonuç, tekrar, ayar ve JSON yedekleme. Yeni metin/devam ayrımı. Günlük hedefin çift sayılmaması. API anahtarının yedekten dışlanması. |

## Son içerik bütünleştirmesi

480 yeni hikâye ayrı ayrı yazıldı. `content/genres/` kaynak metinlerini, `src/story-library.json` derlenmiş içerikleri içerir. Eski `TF_STORY_PACK` 336 kaynakla birebir korunur. Orijinal dosyanın SHA256 değeri `9f60766ea04cc70128f1da4011580767c714c52b8acd0b8cf9c9b29f521f2ec2`.

Normal havuzda 480 hikâye bulunur. Manuel işaret veya açık rakam seçimi, tür başına on özel olay örgüsünden oluşan 240 metinlik havuzu açar. Eski 96 özel harf kaynağı korunmuştur; toplam 816'nın tamamının aynı anda normal havuzda olduğu iddia edilmez. Uyarlama varyasyonları kaynak sayısına eklenmez.

Hikâyeye ait belge/ileti bağlamında adres, etiket, dosya yolu, alan, para birimi, formül veya kayıt numarası eklenir. Hikâyenin sonucu bu sahneden sonra devam eder. Uygula, mevcut hikâye yeni havuzda bulunuyorsa onu baştan açar; yoksa seçimlerine uygun yeni bir hikâye açar. Devam konumu eklenen detaylarda da saklanır. Tür paneli gerçek havuz sayısını gösterir.

## Doğrulama

Beş test takımının tamamı geçti: **63 kontrol** (12 temel, 13 antrenman, 14 iyileştirme, 14 hikâye seçenekleri, 10 yeni kütüphane). Chromium, aynı HTML ve yerel HTTP kullanıldı. Test raporları:

- `smoke-results.json`, `training-results.json`, `refinement-results.json`
- `story-options-results.json`, `library-results.json`
- `final-inventory.json`, `content-build.json`, `content-audit.json`

Yeni içerik testleri: 216 tür/kip havuzu, 240 tam uyarlanmış hikâye, 7.440 tekli işaret/parantez seçimi, 4.890 ikili/karma işaret denemesi, 3.423 rakam denemesi. Rakam denemeleri 1023 boş olmayan alt kümenin tamamını farklı kaynaklara dağıtarak ve 240 kaynağın her birinde on tek rakamı kapsar. Tüm işaret/rakam çarpımlarının tüketildiği iddia edilmez; her gerçek oluşturma işleminde de seçilen/yasak karakter denetimi uygulanır.

Kaynakların kimlik/metin benzersizliği ve başlıkları denetlendi. Eskiye fazla benzeyen iki yeni anlatı yeniden yazıldı; en yakın sözcük benzerliği çiftleri okundu. Ayrıntılar `CONTENT-REVIEW.md` içinde. Otomatik test edebî doğallığı tek başına kanıtlamaz.

## Kullanım sınırları

- Seçili hikâye işaret/rakam kapsamı tam metne aittir. Kısa/süreli oturumda kullanıcı tümüne ulaşmayabilir. Çok sayıda özel işaret seçilince belge açıklaması uzar.
- Çok dar harf seçimi, kısa kelime ve yüksek vurgu birleşiminde antrenman açıkça reddedilebilir. Bu, matematiksel imkânsızlık iddiası değildir. 13 ve üzeri harfte yapay tamamlama satır başına en çok iki ve oturumda `max(2, ceil(konum × 0.10))` ile sınırlıdır.
- Rakam dönüşümü kontrollü Türkçe kalıplara dayanır; genel bir dil modeli veya evrensel TDK denetleyicisi değildir. Dışarıdan/API ile eklenen serbest içerik ayrıca editoryal kontrol gerektirir.
- Gerçek Gemini servisi, hesap bulutu, otomatik dosya yedeği, diğer tarayıcılar ve doğrudan file:// açılışı bu ortamda uçtan uca test edilmedi. Çevrimdışı temel hikâye/antrenman ve JSON yedek akışları test edildi.
- Yerel dosya adresi değişince tarayıcının geçmiş alanı farklı olabilir; eski sürümden JSON yedeği alıp yenisine yüklemek desteklenir.

## Teslim ve yedek

`TypeForge-4.0.0.html` tek başına uygulamadır. `TypeForge-4.0.0.zip`, HTML, tüm içerik/kod kaynakları, orijinaller, testler ve güncel notları içerir. Paket üretimi ZIP bütünlüğünü ve HTML eşleşmesini denetler; dosya SHA256 listesi ZIP içinde bulunur.

İlk son-bütünleştirme yedeği GitHub'da `6f11e6bfa7311012b9ab67aea1d4b469f96a490d` ile doğrulandı. Son teslim commit'i ayrıca gönderilip uzak SHA ile karşılaştırılacak; sonucu son kullanıcı mesajı bildirir. Çalışma alanındaki kopya veya yalnız yerel commit, uzak yedek olarak sayılmaz.
