# 4.0 içerik çalışması — sürüyor

Kullanıcının son talimatı: bütün kalan kapsamı bitirene kadar devam et; önceki bölüm sonunda dur kuralı bu çalışma için kaldırıldı. Yaklaşık 15 dakikada bir GitHub yedeği devam ediyor.

Şu an `content/genres/` içinde ilk 9 tür için toplam 180 yeni kaynak hikâye yazıldı: tür başına 10 standart ve 10 ayrı, işaret/rakam seçeneklerine uyarlanabilir olay örgüsü. Henüz uygulamaya gömülmediler. Hedef 480 yeni kaynak; orijinal 336 değişmeyecek. Uyarlanabilir metinlerde `{{details}}`, hikâyenin içindeki bir belge veya iletiye ait seçili detayların yeridir; yeni hikâye sayısını artırmak için varyasyon üretmekte kullanılmaz.

Sonraki iş: kalan 15 tür, seçime göre özel hikâye havuzu, gömme betiği, içerik/uyarlama testleri, tüm regresyonlar, nihai tek HTML ve kaynak ZIP.

İlk içerik denetimi geçti: tür başına 10 standart + 10 uyarlanabilir, benzersiz kimlik/metin, en az 39 kelime. `node scripts/build-library.cjs --partial` kaynak JSON’u hazırlıyor; nihai derleme 24 tür tamamlanmadan kabul edilmiyor. İlk 40 kaynak GitHub `b71ad8e771b46bbed59e5d8dbe9d1466857af06a` ile doğrulandı.
