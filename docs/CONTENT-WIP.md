# 4.0 içerik bütünleştirmesi — test aşamasında

Kullanıcının son talimatı: bütün kapsamı tamamla ve ilerlemeyi hemen GitHub'a gönder. Önceki bölüm sonunda dur kuralı bu çalışma için kaldırıldı. Yaklaşık 15 dakikalık GitHub yedekleri devam ediyor.

24 türün her biri için 10 yeni standart ve 10 ayrı uyarlanabilir hikâye yazıldı: 480 yeni kaynak. Orijinal 336 kaynak korundu. Yeni kaynaklar `content/genres/`, derlenmiş JSON `src/story-library.json` içinde. Hikâyeler tek HTML'ye gömüldü. Normal havuz tür başına 20, manuel işaret/rakam havuzu 10 kaynak kullanıyor.

Uyarlanabilir metinlerde `{{details}}`, hikâyenin içinde açılan belge veya iletiye ait seçili detayların yeridir. Bu detay varyasyonları yeni kaynak hikâye sayılmaz. Devam konumunun hesaplanması, tür sayacı ve havuz değiştirme kodu güncellendi.

Kaynak denetimi geçti: 24 türde 10+10, benzersiz kimlik ve metin, en kısa yeni metin 39 kelime. Son bütünleştirmenin tarayıcı/regresyon testleri henüz yapılmadı; bu ara yedek tamamlanmış teslim değildir.

Sıradaki işler: içerik ve uyarlama testleri, eski test beklentilerini yeni sayılara uyarlama, regresyonların tamamı, açıklayıcı notla kabul kontrolü, nihai HTML ve kaynak ZIP. Önceki 440 kaynak GitHub `36452ba982d78d0fd42e63c26ad4dbbe09703c9f` ile doğrulandı.
