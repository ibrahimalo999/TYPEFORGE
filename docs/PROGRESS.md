# TypeForge 5.1.0 — İngilizce ve kayıt durumu

## Tamamlananlar

Kaydedildi düğmesi soluk ve pasiftir. Ayarlarda değişiklik yapınca Kaydet dolu ve etkin olur. Kaydet başarılı olursa yeniden soluklaşır. Ses, kaydırıcılar, dil ve API alanları bu akışa dahildir. Depolama hatasında eski kayıt korunur; bekleyen değişiklikler ve yeniden deneme düğmesi açık kalır. Klasik tema önizlemesi kaydedilmeden kalıcı görünümü veya yedekteki görünümü değiştirmez.

İngilizce seçiminde ana ekran, ayarlar, özellik adları, durum ve hata mesajları, yardım/erişilebilirlik etiketleri, geçmiş, profil, yarış, paylaşım ve PNG kartı İngilizce olur. Dil değişimi anında önizlenir, Kaydet ile kalıcılaşır. Türkçe bir arkadaş hedefi İngilizce arayüzde açılırsa hedef korunur; ana ekrana dönünce İngilizce çalışma sürer.

24 türde 240 özgün İngilizce hikâye eklendi; her türde on olay örgüsü vardır. Aynı kaynaklar hem normal hem özel karakterli görünümlerde kullanılır ve iki kez sayılmaz. Noktalama, özel sembol, rastgele/belirli rakam, küçük/normal/karışık harf, devam ve tekrar çalışır. Seçilen işaretler hikâyedeki belge veya mesaj bölümüne, sonundan önce yerleşir. Türkçe ve İngilizce hikâye konumları ayrı saklanır.

İngilizce harf antrenmanı İngilizce sözlüğü kullanır. Üç interaktif maceranın 21 sahnesi, 12 sonu ve seçimleri; üç mesaj hikâyesinin 24 mesajı İngilizceye çevrildi. İlerleme kimlikleri korundu. İsteğe bağlı API isteği seçilen dilde metin ister; eklenen metnin dili yedekte korunur. Anahtar yedeğe girmez ve kendiliğinden ağ isteği yapılmaz.

## Korunanlar

336 orijinal kaynak değişmeden korunur. Türkçe genişletmeyle 816 kaynak (480 normal, 240 uyarlanabilir, 96 eski özel harf arşivi), İngilizce eklemeyle toplam 1056 kaynak vardır. İnteraktif sahneler ve sohbetler bu sayıya dahil değildir. Önceki tasarım, profil/XP, yarışlar, hikâye seçenekleri, gerçek satır hedefleri, kapsam/vurgu denetimi, boşluk hatası görünümü ve yalnız nokta/virgül sonrasında boşluksuz yazma davranışı korunur.

## Doğrulama

Dokuz test takımında 115 kontrol geçti: önceki 98 kontrol ve 17 yeni dil/kayıt kontrolü. Yeni takım tüm ana ekranları, ayar kaydı/yeniden açılışı, kota hatasını, kaydedilmemiş tema önizlemesini, 240 İngilizce hikâyedeki işaretleri, 1023 dolu rakam alt kümesini, ayrı dil konumlarını, interaktif içerikleri, PNG indirmesini, geçmişi ve diller arası meydan okumayı kapsar. İngilizce API sözleşmesi sahte yanıtla doğrulandı; gerçek servise anahtar gönderilmedi.

Masaüstü 1440, tablet 768 ve telefon 390 piksel genişliğinde yatay taşma kontrol edildi. Uygulama fiziksel klavye içindir. Tarayıcı JavaScript hatası yoktur. Derlenmiş tek HTML yeniden gömüldüğünde SHA256 değişmez; gömülü JavaScript ayrıştırılır. Raporlar `docs/*results.json`, görüntüler `docs/screenshots/` içindedir. Görsellerdeki sonuç sayıları otomatik test turlarına aittir.

Ortamın Chromium politikası doğrudan `file://` açılışını engellediğinden aynı tek HTML yerel HTTP üzerinden sınandı. Dış ağ istekleri yeni özellik testlerinde engellendi. Diğer tarayıcılar, gerçek Gemini/hesap bulutu ve otomatik dosya yedeği canlı servislerle uçtan uca doğrulanmadı. Dosya adresi değişirse eski sürümden JSON yedeği alıp yeni sürüme yüklenebilir.

## Kaynak ve teslim

`content/en/stories.txt`, `src/english-engine.js`, `src/v5-content-en.json`, `src/i18n-en.txt` ve `src/i18n.js` İngilizce kaynaklardır. Mevcut Türkçe kaynaklarla `npm run build` tek HTML'yi üretir. `npm test` dokuz takımı çalıştırır. `TypeForge-5.1.0.html` uygulamadır; `TypeForge-5.1.0.zip` uygulamayı, tüm kaynakları, özgün dosyaları, testleri ve ilerleme notlarını içerir. SHA256 listesi ve ZIP bütünlüğü paketleme sırasında doğrulanır. Paketleme, kaynak commit'inin GitHub main dalına ulaşmış olmasını gerektirir; son teslim commit'i de ayrıca uzak SHA ile karşılaştırılır.
