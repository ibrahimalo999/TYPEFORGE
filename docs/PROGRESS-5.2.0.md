# TypeForge 5.2.0 — Akış ve sonuç kartı

## Amaç ve kapsam

On parmak yazma hızını geliştirmek için iki kullanım yolunu belirginleştirmek: seçili karakterlerle antrenman ve okuyarak hikâye pratiği. Ana ekrandaki eşit ağırlıklı seçim sayısı azaltıldı. Ayrıntılı ayarlar korunarak daha sonra açılabilir hale getirildi. Bu düzenleme öğrenme hızında ölçülmüş bir artış iddiası taşımaz; bunun değerlendirilmesi kullanıcı oturumları ve zaman içindeki ilerleme verileri gerektirir.

## Uygulanan değişiklikler

- İki ana giriş; üç hikâye biçimi için ortak kütüphane ve adı görünen devam kartı.
- Antrenman hazırlığı yazma alanının önünde. Gelişmiş kontroller açılır; Başlat hazırlığı kapatıp metne odaklanır. Dar ekranlarda doğal kaydırma devam eder.
- Hikâye noktalama, rakam ve harf biçimi tek taslakta; noktalama için açık Kapalı / Temel / Manuel seçimi. İptal mevcut metni değiştirmez.
- Mesaj hikâyeleri hedef kelimelerin indekslerini ve hata geçmişini korurken gelecek mesajları gizler. Önceki noktalama sınırına geri silme mevcut motor kurallarını izler.
- Görünüm paketleri ve ayrıntılı ayarlar tek panelde. Kalıcılaştırma açık Kaydet ile; diğer kapanışlar iptal eder. Yedek ve otomatik profil kaydı, kaydedilmemiş görünüm/hareket önizlemesini dışarı taşımaz.
- Sonuçlarda devam eylemi önde, grafik ve karakter ayrıntıları açılır, paylaşım ikincil. Hata içeren antrenman sonuçları mevcut istatistiklerden hedefli çalışmaya bağlanır.
- Yeni PNG tasarımı, gömülü Inter Latin ve Latin Extended fontları. Lisans `src/fonts/OFL.txt` içinde. Görsel oluşturma ve indirme sunucuya veri göndermez.

## Doğrulama

`npm test` on takımı çalıştırır. `tests/ux52.cjs` iki girişli gezinmeyi, 1366×768 ekranda Başlat erişimini, ayar önizleme/iptal/kayıt akışını, hikâyeye devamı, gelecek mesajların gizlenmesini ve çevrim dışı PNG indirmesini kapsar. Önceki takımlar yeni gezinme ve açık noktalama seçimine uyarlandı; motorun doğruluk, satır vurgusu, geçmiş ve yedek kontrolleri korunur.

Sürümün kesin kontrol sayısı ve kaynak commit'i yayımlanan `verification.json` içindedir. GitHub Actions temiz kaynak kopyasından derler, test eder, içerik denetimini ve `file://` çevrim dışı açılışını çalıştırır. Test edilen HTML ve kaynak ZIP'i aynı iş akışı yayımlar.

## Devam edecek değerlendirme

Gerçek kullanıcılarla ilk antrenmana ulaşma, bir karakter grubunu seçme, hikâyeye devam etme ve kart indirme görevlerini gözlemlemek gerekir. Küçük/normal/karışık harf ve nokta/virgül sonrası boşluk davranışı önceki sürümle aynıdır; bu kurallar ayrı ürün kararı gerektirir.
