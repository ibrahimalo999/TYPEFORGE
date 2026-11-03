# 4.0 içerik çalışması — sürüyor

Kullanıcının son talimatı: bütün kalan kapsamı bitirene kadar devam et; önceki bölüm sonunda dur kuralı bu çalışma için kaldırıldı. Yaklaşık 15 dakikada bir GitHub yedeği devam ediyor.

Şu an `content/genres/` içinde ilk 22 tür için toplam 440 yeni kaynak hikâye yazıldı: tür başına 10 standart ve 10 ayrı, işaret/rakam seçeneklerine uyarlanabilir olay örgüsü. Henüz uygulamaya gömülmediler. Hedef 480 yeni kaynak; orijinal 336 değişmeyecek. Uyarlanabilir metinlerde `{{details}}`, hikâyenin içindeki bir belge veya iletiye ait seçili detayların yeridir; yeni hikâye sayısını artırmak için varyasyon üretmekte kullanılmaz.

Sonraki iş: kalan 2 tür, seçime göre özel hikâye havuzu, gömme betiği, içerik/uyarlama testleri, tüm regresyonlar, nihai tek HTML ve kaynak ZIP.

İlk içerik denetimi geçti: tür başına 10 standart + 10 uyarlanabilir, benzersiz kimlik/metin, en az 39 kelime. `node scripts/build-library.cjs --partial` kaynak JSON’u hazırlıyor; nihai derleme 24 tür tamamlanmadan kabul edilmiyor. İlk 40 kaynak GitHub `b71ad8e771b46bbed59e5d8dbe9d1466857af06a` ile doğrulandı.

320 kaynak denetimi geçti: 16 türün her birinde 10 standart + 10 uyarlanabilir metin, en kısa metin 39 kelime. Önceki 180 kaynak GitHub `90736f2801eb8b724507d6d247b14e5a1a00e9a8` ile doğrulandı.

440 kaynak denetimi geçti: 22 tür tamamlandı; son iki tür distopya ve şehir efsanesi. Önceki 320 kaynak GitHub `a526fa5a5664721a927f2adb99a2c60c0d8ef43b` ile doğrulandı.
