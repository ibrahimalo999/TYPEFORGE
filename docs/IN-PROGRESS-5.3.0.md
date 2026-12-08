# TypeForge 5.3.0 devam kaydı

Dal: `feat/typeforge-5.3`. Kullanıcı isteği: Ayarlar/Settings adı, dili anında kaydetme, mesaj hikâyesi ve seçimli macerada klasik yazım/çalışma seçenekleri, geçmiş kayıtlarına sonuç kartı.

Uygulama kaynakları güncellendi. `src/preferences.js` dil için ayrı atomik kayıt uygular; diğer ayar taslakları korunur. `src/practice-stories.js` metin seçeneklerini ortak hikâye motoruyla işler, süre/kelime sınırları için dil ve bölüm bazlı devam konumu tutar. Kısa turun bitmesi tüm bölümün tamamlandığı anlamına gelmez. Geçmiş kartları eski kaydın tarihini ve ölçümlerini kullanır; tamamlanma bilgisi olmayan eski kayıtta durum uydurulmaz.

`tests/features53.cjs` yeni akışları kapsar. Tam test çalıştırması ve görsel kontrol sürüyor. Sonraki adımlar: tüm testleri tamamla, temiz kaynak üzerinden GitHub Actions doğrulaması, PR ile main'e birleştirme, `v5.3.0` etiketiyle HTML/ZIP yayını ve indirilen dosyaların SHA256 kontrolü.

Git kimliği depoya özel `İBRAHİM ALO <338689221+ibrahimalo999@users.noreply.github.com>`. Çalışmayı en geç 15 dakikada bir GitHub'a kaydet; uzak SHA'yı doğrula.
