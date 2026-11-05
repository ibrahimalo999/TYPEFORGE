# TypeForge 5.0.0 — renkli oyun alanı

## Tamamlananlar

Ana ekran büyük renkli kartlar, özgün CSS karakteri, tuş illüstrasyonları, fareyi izleyen kart ışığı ve duyarlı yerleşimle yenilendi. Harfler yazma sırasında yer değiştirmez. Doğru tuş serisi üst alanda küçük bir akış göstergesine dönüşür. Sonuçlar ortalanır, kısa ekranlarda kaydırılabilir ve ana eylemler grafikten önce gelir.

Altı görünüm paketi tema, imleç ve ses paketini birleştirir. Ses otomatik açılmaz. Canlı/dengeli/sakin hareket seçimi ve işletim sisteminin hareket azaltma ayarı korunur. Kullanıcının yüklediği arka plan silinmez; eski tema paleti de kullanılabilir.

Üç seçimli macera 21 özgün sahne ve 12 ayrı son içerir. Kullanıcı bir sahneyi bitirmeden seçim açılmaz. Dal seçimi, bitirilen bölüm ve keşfedilen sonlar kaydedilir. Yarım sahne yeniden açıldığında baştan başlar. Üç mesaj hikâyesi sekizer mesajla tamamlanır; konuşma yazma ilerlemesine göre açılır. Bu içerikler küçük harf ve temel noktalama kullanır; standart hikâye tercihlerinin üzerine yazılmaz.

Kendi rekoruyla yarış, kaydedilen zaman/doğru karakter örneklerini oynatır. Eski geçmişten uydurma iz çıkarılmaz. En fazla 12 farklı metnin en iyi turu saklanır; daha yüksek hızın rekor sayılması için doğruluğun da düşmemesi gerekir. Kodla meydan okuma aynı hedef, dil, süre ve zor modu taşır; ayrı bir cihazda açılabilir. Sunuculu canlı yarış yoktur. Sonuçta iki hız ve doğruluk gösterilir; erken bitirilen tur belirtilir. Hedef metin biterse süre dolmadan tur tamamlanır ve metin tekrar eklenmez.

PNG kartları 1200 × 750 pikseldir; ad eklemek varsayılan olarak kapalıdır. Yerel profil, avatar, XP, 100/500 XP çerçeveleri ve günlük üç görev çalışır. XP için tamamlanan turda en az 25 doğru karakter ve 2 saniye gerekir. Aynı metin/kurallar aynı gün ikinci kez ödül vermez; tekrar modu ilerleme kazandırmaz. Geçmişe geriye dönük uydurma XP eklenmez.

JSON yedeği görünümü, profili, XP'yi, görevleri, yarış izlerini, macera ve sohbet ilerlemesini içerir. Doğrulama yazmadan önce yapılır; depolama hatasında mevcut ayarlar ve profil geri alınır. Eski yedekler kullanılabilir. Meydan okuma kodu profil adı, hedef ve tur sonucunu taşır; API anahtarı veya tüm geçmişi taşımaz.

## Korunan uygulama

336 orijinal kaynak birebir korunur. 480 önceki genişletmeyle toplam 816 kaynak (480 normal, 240 uyarlanabilir, 96 eski özel harf arşivi) vardır. Yeni interaktif içerikler ayrı kaynak dosyasındadır. Standart tür başına 20 normal/10 uyarlanabilir hikâye, tüm işaret/rakam davranışları, küçük/normal/karışık harf, Türkçe/İngilizce antrenman, gerçek satır ölçümü, kapsam/vurgu kontrolü ve boşluk hata kutuları korunur. Yalnız virgül/noktadan sonraki boşluklar kaldırılmıştır; antrenmanda hikâye sayacı yoktur.

## Doğrulama

98 tarayıcı kontrolü: önceki 78 kontrol ve 20 yeni uçtan uca kontrol. Yeni kontroller gerçek yazma motoruyla tüm 12 sona ulaşmayı, iki bağımsız tarayıcıda kod paylaşımını, profil/tema yeniden açılışını, PNG boyutunu, eski yedek uyumluluğunu, bozuk kod reddini ve depolama hatasında geri almayı kapsar. Raporlar `docs/*results.json` içindedir. Ekran görüntüleri `docs/screenshots/` altındadır; sonuç görsellerindeki sayılar otomatik test turlarına aittir.

Masaüstü 1440, tablet 768 ve telefon 390 piksel genişliklerinde yatay taşma denetlendi. Telefon menüleri duyarlıdır; yazma uygulaması fiziksel klavye için tasarlanmıştır. Yeni özellikler için ağ veya sunucu kullanılmaz; testte dış istekler engellenmiştir.

Bu ortam Chromium'un doğrudan `file://` erişimini engellediğinden aynı tek HTML yerel HTTP üzerinden doğrulandı. Diğer tarayıcılar, eski Gemini/hesap bulutu bağlantıları ve otomatik dosya yedeği bu sürümde canlı servislerle uçtan uca doğrulanmadı. Dosya adresi değişirse tarayıcı depolaması ayrı olabilir; eski dosyadan JSON yedeği alıp yenisine yüklemek desteklenir.

Yarış kayıtları 1500 kelime/40000 karakter, süreli modda 30 dakika ve 1201 iz örneğiyle sınırlıdır. Daha uzun standart çalışmalar devam eder ancak yarış kaydı oluşturulmayabilir. Cihazda saklanan veri ayrıca JSON olarak indirilebilir; yalnız yerel depolama uzak yedek sayılmaz.

## Kaynak ve teslim

`src/v5-home.html`, `src/v5.css`, `src/v5.js`, `src/v5-content.json` kaynakları `scripts/embed-training.cjs` ile HTML'ye gömülür. Uygulama hâlâ tek HTML'dir; dış yazı tipi, resim veya paket indirmez. `npm run build` yeniden üretir; `npm test` doğrular.

`TypeForge-5.0.0.html` uygulamadır. `TypeForge-5.0.0.zip` HTML, tüm kaynaklar, özgün dosyalar, testler ve notları kapsar. ZIP SHA256 listesini içerir. Paket betiği kaynak commit'inin GitHub'a ulaştığını, test raporlarını, 816 kaynak envanterini ve dosya bütünlüğünü doğrular. Son teslim commit'i ayrıca uzak SHA ile karşılaştırılır.
