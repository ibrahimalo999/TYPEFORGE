# Dev.03 — ara kayıt

3 Kasım 2026: Kullanım limiti nedeniyle kesilen çalışmaya devam edildi. Çalışma dosyaları korunmuş durumda; henüz son teslim değildir.

Yapılan değişiklikler: tek seçenekli metin biçimi kaldırıldı; ayrı rakam seçimi ve genel rastgele mod ayrıldı; sayılar ayrı sözcük konumları olarak üretiliyor; q/w/x için tanınan kelimeler eklendi; gerçek kelimeler korunarak sınırlı yapay tamamlama uygulanıyor; son 40 antrenmandan karakter analizi ve seçili karakterlerle çalışma eklendi.

Önceki kontrol: 12 temel regresyon geçti. Yeni testler kelime üreticisinin dar alfabe çeşitliliği ve yoğun vurgu rastlantısallığı üzerinde düzeltme gerektirdi. Son kaynak değişikliklerinin üç test takımıyla birlikte doğrulanması sürüyor. Eski JSON sonuçları son kaynak halinin tamamının geçtiği anlamına gelmez.

Sıradaki işler: `npm test`, gerekli düzeltmeler, görsel kontrol, ilerleme raporu, tek HTML ve tam kaynak ZIP, son commit/push ve uzak SHA doğrulaması. 336 orijinal hikâye korunuyor; 480 yeni hikâye ve hikâye seçenekleri sonraki bölümde.

Son durum: bu ara kayıt tamamlandı; nihai davranışlar, 39 kontrol ve kalan kapsam `PROGRESS.md` içinde.
