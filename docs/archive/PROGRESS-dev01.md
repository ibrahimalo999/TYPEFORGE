# İlk ara teslim — 4.0.0-dev.01

## Esas alınan dosya

Kullanıcı, ilk dosyanın yerine sonradan gönderdiği `TypeForge-336-hikaye.html` dosyasının kullanılmasını istedi. Bu son talimat önceki dosya tercihinin yerini alır.

- SHA256: `9f60766ea04cc70128f1da4011580767c714c52b8acd0b8cf9c9b29f521f2ec2`
- Tarayıcıda doğrulanan sayım: 24 tür × (10 normal + 4 özel harf) = 336 kaynak metin.
- İlk yüklenen eski sürüm: 60 gömülü metin; yalnızca yedek olarak saklandı.
- Geçmiş sürüm anlatımı test kanıtı olarak kullanılmadı. Yeni başlangıç dosyasının sayımı `baseline-inventory.json` içindedir.

## Tamamlananlar

- Klavyeyle erişilebilir, iki kartlı giriş ekranı; bölüm seçimine geri dönüş.
- Hikâye / Harf Antrenmanı bilgisi test süresi türünden ayrıldı. İki bölümde de zaman, kelime ve zen modları kullanılabilir.
- Antrenman, mevcut kelime üreticisini kullanır; hikâye seçimi gizlidir ve tür değiştirme işlevi de bu bölümde kapalıdır.
- Bölüm bilgisi ayarlara, yedeklere ve yeni geçmiş kayıtlarına eklendi. Eski `custom` kayıtları içe aktarımda ve açılışta dönüştürülür.
- Giriş ekranında klavye kullanımı arkadaki testi başlatmaz. Bölümden çıkarken başlayan çalışma sonuçlandırılır.
- 336 kaynak metin ve kimlikleri birebir korundu.
- Eski zayıf harf hesaplamasının geçmiş filtresi yalnızca antrenman kayıtlarını kapsayacak şekilde sınırlandı; kapsamlı yeni analiz henüz tamamlanmadı.

## Gerçekleşen doğrulama

Chromium üzerinde `tests/smoke.cjs`: 12 kontrol geçti. Son çalıştırmanın saati ve kontrol adları `smoke-results.json` içindedir.

Kontroller: kaynak hikâyelerin birebir korunması; giriş ve klavye erişimi; 24 türün kullanılabilirliği; iki bölümde modlar; vurgusuz seçili alfabe ve kelime uzunluğu; c/ç, i/ı, o/ö, u/ü, g/ğ, s/ş ayrımları; silip düzeltince ilk hatanın kalması; WPM'nin tutulan doğru karakterlerden hesaplanması; sonuç/geçmiş/tekrar; antrenmanın hikâye ilerlemesini artırmaması; Kaydet durumunun ve normal kaydırmanın korunması; API anahtarının yedeğe girmemesi; yedek geri yükleme; eski özel harf modu göçü; İngilizce antrenman ve yeniden yüklemede ayarların korunması; JavaScript çalışma hatası olmaması.

Başlangıç denetimindeki `file://` engeli tarayıcı politikasıydı; doğrulama yerel HTTP üzerinden yapıldı. Unicode tuş testi Playwright'ın tanımadığı karakterler için DOM klavye olayına çevrildi. Bunlar çözülmüş test koşulu sorunlarıdır.

## Henüz tamamlanmayanlar / bilinen sınırlar

- Gerçek görüntülenen satır başına kesin vurgu garantisi henüz yok. Mevcut yaklaşık üretici ön sürüm olarak etiketlendi.
- İlk 40 kelime / çok kısa oturum / yoğun vurgu / 10 farklı üretim birleşimleri henüz tümüyle doğrulanmadı. Eski kapsama yaklaşımı hâlâ kullanılıyor.
- Tüm sembol/rakamları içeren yeni en-zayıf-5 analizi ve çalışma başlatma işlemi tamamlanmadı. Eski zayıf-harf antrenörünün yeni kelime üreticisiyle kapsamlı entegrasyonu sonraki bölümde yapılacak; henüz bağlı olmayan düğme bu ön sürümde açıkça devre dışıdır.
- Hikâyeler için seçili işaret garantisi ve üç durumlu rakam ayarı henüz yok.
- 480 yeni hikâye eklenmedi; mevcut toplam 336'dır, 816 değildir.
- Hikâyede “yeni metin” / “kaldığın yer” ayrımının tüm senaryoları ve hikâye tekrarlarında günlük hedef davranışının kapsamlı regresyonları sonraki bölümlerde doğrulanacak.
- Gerçek Gemini çağrısı, hesap bulutu, kullanıcının tarayıcısındaki otomatik dosya yedeği ve doğrudan `file://` açılışı test edilmedi. Bunlar çalışmış gibi sunulmaz.
- İngilizce seçili Hikâye bölümünde önceki kelime pratiği davranışı korunur ve Türkçe kütüphane açıklaması gösterilir; yeni hikâyeler Türkçe olacaktır.

## Sonraki bölüm

Önce antrenman üreticisini seçili karakterler, ilk 40 kelime, kelime uzunluğu ve gerçek tarayıcı satır ölçümleri üzerinden yeniden kur. Yoğun hedeflerde başarı/başarısızlık açık olsun; eksik hedefi başarılı göstermesin. Ardından karakter analizi, hikâye seçenekleri ve içerik paketlerine geç.

Kullanıcının belgeyle belirlediği düzene göre her ara teslim sonunda dur; “devam” gelmeden sonraki bölüme geçme. Çalışma sırasında en geç yaklaşık 15 dakikada commit/push yap; kaynak ve bitmemiş değişiklikleri de yedekle. Hiçbir kimlik bilgisi commit veya teslim paketine eklenmemeli.
