# Üçüncü ara teslim — 4.0.0-dev.03

3 Kasım 2026. Kaynak: kullanıcının son gönderdiği `originals/TypeForge-336-hikaye.html`. SHA256: `9f60766ea04cc70128f1da4011580767c714c52b8acd0b8cf9c9b29f521f2ec2`. 24 türde 240 normal + 96 özel = 336 kaynak hikâye birebir korunuyor. Önceki raporlar `PROGRESS-dev01.md` ve `PROGRESS-dev02.md` içinde.

## Bu bölümde tamamlananlar

- Harf Antrenmanı’ndaki tek seçenekli “Metin biçimi: Kelime alıştırması” kaldırıldı. Bu bölüme başka metin biçimi eklenmedi.
- Alttaki “rakam ekle” düğmesi 0–9 seçim panelini açıyor. Her rakam ayrı seçilip kaldırılabiliyor. Üretimde yalnızca seçili rakamlar bulunuyor; seçilenlerin tamamı kullanılıyor.
- Üstte, zor modun yanındaki rakam düğmesi genel rastgele modu açıp kapatıyor. Rastgele mod ve belirli rakam seçimi birbirinin yerine geçiyor; üst düğme rastgele moda geçerken özel seçimi temizliyor. Tüm rakamların her çalışmada kullanılması zorunlu değil; miktar değişebiliyor.
- Rakamlar kelimeye yapıştırılmıyor, ayrı sayı ifadeleri olarak sunuluyor. Kelime sayısı modunda her ayrı sayı ifadesi bir konum sayılıyor. Harf uzunluğu sınırı sayı ifadelerine uygulanmıyor. Seçilmeyen rakama vurgu verilirse seçim hatası gösteriliyor.
- Vurgu olmayan çalışmalarda önce gerçek kelimelerden kapsama kümesi kuruluyor. q/w/x için quiz, web, wifi, fax, max, wax, mix gibi tanınan kelimeler eklendi; bunlar kapsama veya açık vurgu gerektiğinde seçiliyor. Varsayılan uzunlukta tüm 32 harfle on oturumda yalnızca gerçek kelimeler ve oturum başına iki veya üç q/w/x içeren kelime doğrulandı.
- Vurgulu çalışmada gerçek kelimeler korunuyor; eksik hedefler için bütün satırı değiştirmek yerine az sayıda yapay kelimeyle tamamlama yapılıyor. En az 13 harfli seçimlerde satır başına en fazla iki, çalışma başına en fazla `max(2, ceil(konum sayısı × 0.10))` yapay kelime kabul ediliyor. Örneğin 60 konumda üst sınır altıdır. Bu sınırlar altında hedefler ve on farklı plan sağlanamıyorsa çalışma açıklamayla engelleniyor.
- Çok dar/ünsüz alfabelerde gerçek kelime olanağı kısıtlı olduğundan yapay kelime oranı daha yüksek olabilir. Kullanılan yapay kelime sayısı ekranda belirtiliyor. Harf kapsamı ilk 40 konumda, vurgu her ölçülen gerçek satırda korunuyor.
- “En çok zorlandığın 5 karakter” alanı eklendi. Harfler, noktalama, rakamlar ve seçilebilir semboller kapsanıyor. Yalnızca son 40 Harf Antrenmanı sonucunun mevcut dildeki yeni karşılaşma verileri kullanılıyor; Hikâye sonuçları dahil edilmiyor.
- Karşılaşma, yazılan hedef karakter konumudur. Aynı konumdaki tekrar denemeler karşılaşmayı artırmıyor; ilk yanlış silip düzeltmeyle kaybolmuyor. Bir konum en fazla bir yanlış sayılıyor. Zor modda art arda reddedilen girişler de aynı kurala uyuyor. Eski ham tuş/yanlış sayımları ve WPM hesapları ayrıca korunuyor.
- Analizde en az 10 karşılaşmalı karakterler önce sıralanıyor; kalan yerler daha az verili karakterlerle doldurulabiliyor ve “az veri” yazıyor. Hata oranı, karşılaşma ve yanlış sayısı birlikte gösteriliyor. Kullanıcı karakterleri seçip bunlara satır başına iki tekrar hedefiyle antrenman başlatabiliyor.
- Eski sonuçlar gerçek karşılaşma sayısı içermediğinden yeni analize dönüştürülmedi; geçmişte korunuyor. Yeni rakam ayarları ve karakter istatistikleri yedeğe dahil; eski açık/kapalı rakam ayarı taşınabiliyor.

## Doğrulama

Chromium ve yerel HTTP ile 39 kontrol: `tests/smoke.cjs` 12, `tests/training.cjs` 13, `tests/refinements.cjs` 14. Son koşular JSON raporlarında, görseller `docs/screenshots/` içinde.

Kontroller; 336 hikâyenin birebir korunması, mevcut bölüm/geçmiş/ayar/tekrar/yedek akışları, gerçek satır hedefleri, yoğun v×10/o×10/p×10 için çeşitlilik ve yapay kelime sınırı, /×7 ve 3×4, genişletilen süresiz tampon, pencere/yazı boyutu değişimi, seçili rakamlar, bağımsız sayı ifadeleri, genel rastgele mod, tüm 32 harfte gerçek kelimeler, üç harf sınırında q için sınırlı yapay tamamlama, yeni istatistiklerin düzeltme/zor mod davranışı, Hikâye verisinin dışlanması, 40 sonuç sınırı ve hedefli çalışmayı içeriyor.

Önceki testler, yoğun vurgu çeşitliliğinde rastlantısal başarısızlık ve dar alfabede çeşitlilik sorunu yakaladı; kelime adayları, satır içi sıralama ve plan araması düzeltildi. Analiz testi, çelişen eski ayar alanlarının Hikâye kaydını yanlışlıkla dahil edebildiğini yakaladı; açık bölüm bilgisine öncelik verildi. Görsel kontrolde eski kalan harf sayacı düzeltildi. Son kontroller bu düzeltmelerden sonra tamamlandı.

## Kalan kapsam ve sınırlar

- Hikâye bölümünde sembol/noktalama seçeneklerinin doğal bağlamda kapsanması ve üç durumlu rakam seçimi henüz yapılmadı. Bu paketteki yeni rakam paneli Harf Antrenmanı içindir.
- 480 yeni hikâye eklenmedi; toplam 336, hedef 816. Hikâyede Yeni metin / kaldığın yerden devam ayrımı ve günlük hedef/tekrar senaryolarının kapsamlı doğrulaması bekliyor.
- Gerçek Gemini çağrısı, hesap bulutu, dosya sistemi otomatik yedeği, diğer tarayıcılar ve doğrudan file:// açılışı bu ortamda test edilmedi. Tarayıcı politikası nedeniyle testler aynı tek HTML üzerinden yerel HTTP kullanıyor.
- Tüm olası seçimler tüketilerek sınanmadı. Dar alan, kısa kelime sınırı ve yoğun vurgu bir arada olduğunda üretici açıkça reddedebilir. Bu, matematiksel imkânsızlık iddiası değildir.
- Sabit sürede kapsama garantisi verilen metne aittir; kullanıcının süre dolmadan tüm karakterlere ulaşacağı garanti edilmez.
- Yeni HTML dosyasında eski geçmiş görünmezse eski sürümden JSON yedeği alıp yeni sürüme yükleyin; tarayıcı yerel dosyaların depolamasını ayrı tutabilir.

## Sonraki bölüm

Kullanıcı “devam” dediğinde Hikâye bölümünün doğal sembol/rakam seçeneklerine geç; ardından içerik paketleri. Mevcut checkout’u kullan; kullanıcı istemedikçe yeni worktree oluşturma. Aktif çalışmada yaklaşık her 15 dakikada commit/push yapıp uzak SHA’yı doğrula. Her bölüm sonunda açılabilir tek HTML, tüm kaynaklar, orijinaller, test raporları ve ilerleme notlarından oluşan ZIP teslim et; sonraki bölüm için “devam” bekle.
