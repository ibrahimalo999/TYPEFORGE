# TypeForge 5.3.0 — Ortak hikâye seçenekleri ve geçmiş kartları

## Değişiklikler

- Ana ekrandaki panel girişi **Ayarlar / Settings** olarak adlandırıldı.
- Dil seçildiği anda kaydedilir. Diğer ayarlar Kaydet ile kalıcılaşır; dil değişikliği bekleyen görünüm veya ses taslağını kaydetmez. Vazgeç yeni dili korur. Depolama hatasında dil ve kayıt geri alınır, yeniden deneme mesajı gösterilir.
- Mesaj hikâyeleri ve seçimli maceralar klasik hikâyenin noktalama, özel sembol, rakam ve harf biçimi seçeneklerini kullanır. Süre, kelime, sınırsız çalışma ve zor mod açıktır. Klasik tür seçicisi yerine **Başka hikâye** aynı biçimin kütüphanesini açar.
- Kısa bir tur bitince bölüm tamamlanmış sayılmaz. Seçimli macerada yollar yalnız bölümün tüm metni yazılınca açılır; mesaj hikâyesinin gelecekteki mesajları gizli kalır. **Hikâyeye devam** sonraki kelimeden sürdürür. Dil ve bölüm bazlı konum JSON yedeğine dahildir. Seçenek değişikliği metni değiştirdiğinde aynı bölüm baştan başlar.
- Geçmiş ayrıntısında turun PNG kartı görünür ve indirilebilir. Kart seçilen kaydın hızını, doğruluğunu, süresini, tarihini ve varsa doğru karakter/tamamlanma verisini kullanır. Eksik eski veriler uydurulmaz. Güncel sonucun verileri başka bir turun kartına taşınmaz.

## Doğrulama

`npm test` on bir takımı çalıştırır. Yeni `tests/features53.cjs` dil kaydı/iptal/yenileme, depolama hatasında geri alma, iki hikâye biçiminde yazım seçenekleri, kısa turdan devam, bölüm kilidi, tekrarın ilerlemeyi iki kez artırmaması, dil değişimi, eski geçmiş verisi, PNG indirme ve yedek doğrulamasını kapsar. Önceki testler yeni açık kayıt kuralına ve hikâyelerin kullanıcı tercihlerine uymasına göre güncellendi.

GitHub Actions temiz commit üzerinden yeniden derleme, tüm testler, içerik denetimi ve gerçek `file://` açılışını çalıştırır. Yayımlanan `verification.json` kesin kontrol sayısını ve kaynak commit'ini belirtir; `SHA256SUMS.txt` HTML ve ZIP bütünlüğünü doğrular.

## Sınırlar

Bu sürüm klavye motorunun mevcut nokta/virgül sonrası boşluksuz yazma kuralını değiştirmez. Yeni seçeneklerin öğrenme hızına etkisi henüz kullanıcı çalışmasıyla ölçülmemiştir. İlerleme tamamlanan kelimeler üzerinden saklanır; yarım yazılan kelime devamda yeniden yazılır.
