# TypeForge sürüm notları

[Uygulamayı aç ↗](https://typeforge.kendi-m-3436.chatgpt.site/) · [Kullanım kılavuzu](docs/README.md) · [Sürüm paketleri](https://github.com/ibrahimalo999/TYPEFORGE/releases) · [Ana sayfa](README.md)

Her başlık o sürümle gelen değişiklikleri anlatır. Güncel kurallar için [puanlama kılavuzuna](docs/README.md#puanlama), geçmişteki hesap örnekleri ve tüm eski notlar için [4.0.0–8.1.0 arşivine](https://github.com/ibrahimalo999/TYPEFORGE/blob/v8.1.0/README.md) bakabilirsiniz.

## 8.2.0 — Kişisel çalışma ve tuş analizi

- **Zorlandığınız harf çiftlerini bulun.** İsteğe bağlı süre analizi, hangi iki tuş arasında yavaşladığınızı gösterir. Ölçümler cihazınızda kalır.
- **Beş dakikalık bir çalışma yapın.** Örneğin `aş` geçişini önce ölçün, ardından kelime ve cümlelerde çalışın. Sonunda farklı bir metinle gelişiminizi karşılaştırın. Ara verirseniz son tamamladığınız adımdan devam edebilirsiniz.
- **Hız ve doğruluk hedefi belirleyin.** Aynı koşullarda yaptığınız son beş uygun testin ortanca net hızını ve toplam doğruluğunu hedefinizle karşılaştırın.
- Kendi metninizle çevrimdışı çalışabilirsiniz. Metin kaydedilmez. Bu alıştırmalar sıralamaya girmez ve kalıcı antrenman ayarlarınızı değiştirmez.
- 7 ve 30 günlük grafiklerde, çok test yaptığınızda eski günlerin kaybolmasına neden olan hata giderildi. Eski yedeklerde eksik günler varsa takvim bunu belirtir.
- Sonuç ekranı düzeltilen konumları, silme sayısını ve kalan hataları ayrı gösterir. Yerel rekor ile genel sıralamaya katılma koşulları açıklandı. Puanlama değişmedi.
- Tuş haritasına standart Q klavye için parmak önerileri eklendi. Telefonda yazarken ve uygulama güncellenirken çalışma adımlarının korunması iyileştirildi.

## 8.1.0 — Net hız ve ilk açılış

- Tüm yazma modlarında düzeltilmemiş her hata toplamdan bir standart kelime düşürüyor. Örneğin Türkçe metinde `ş` yerine `s` yazmak hem telefonda hem bilgisayarda net hızı etkiliyor. Silip düzelttiğiniz hata için kesinti yapılmıyor.
- Önceki kayıtların puanları korundu. Eski yarış bağlantılarını açarak aynı metni yeni kurallarla yazabilirsiniz.
- Web’de ilk açılışta dil seçiminden önce misafir seçeneği geliyor. Aynı sekmede sayfayı yenilediğinizde tercihiniz korunuyor.

## 8.0.1 — Telefonda turu bitirme

- Mobil klavye kapanırken **Turu bitir** düğmesine yapılan ilk dokunuşun kaybolması düzeltildi.
- Profil gizliliği, eşzamanlı düzenlemeler ve hesap verilerinin silinmesi için kontroller eklendi.

## 8.0.0 — Profil, geçmiş ve arkadaşlar

- İsteğe bağlı çevrimiçi profillere benzersiz kullanıcı adı, fotoğraf, arkadaşlar ve geçmiş sekmeleri eklendi.
- Son 300 sonuç özeti cihazlar arasında eşitlenebiliyor. Açık profiller standart 60 saniyelik testlerle sıralamaya katılabiliyor.

## 7.0.0 — Günün testi ve kişisel gelişim

- Günün testi, bağlantıyla arkadaş yarışı ve iki oyuncuyu karşılaştıran hız grafiği eklendi.
- Gelişimim ekranına 7 ve 30 günlük grafikler, tuş haritası ve zorlanılan harflerle kısa antrenman geldi.
- Dokunmatik klavyeyle yazma, ana ekrana ekleme ve çevrimdışı kullanım desteklendi.

## 6.4.0 — Test süresi ve dil seçimi

- Hız testine 30, 60, 90 ve 120 saniyelik süreler eklendi. Rekorlar her süre için ayrı tutuluyor.
- Arayüz ve metin dilleri birbirinden bağımsız seçilebiliyor. Her dildeki macera ve yazışma sayısı 20’şer hikâyeye çıktı.

## 6.3.2 — Sonuç kartına ad ekleme

- Profil adı olmayan kişiler de karta ad veya takma ad ekleyebiliyor. Karttaki değişiklikler profili etkilemiyor.

## 6.3.1 — Kelime sayacı ve kart okunaklılığı

- Yazışmalar ve Yol ayrımı bölümlerinde kelime sayacının ileri geri oynaması düzeltildi. Tamamlanan hikâyeler yeniden açıldığında ilk kelimeden başlıyor.
- Kartta net hız ve doğruluk eşit büyüklükte gösteriliyor. Puanlama sürümü kaldırıldı ve ham hız eklendi.

## 6.3.0 — Hareketli sonuçlar ve paylaşım kartları

- Sonuçlara ve geçmişe hareketli göstergeler ve grafikler eklendi. Hareketi azaltma tercihleri desteklendi.
- PNG önizlemesi **Sonuç kartını aç** düğmesine taşındı. Kutup, Füzyon ve Alev renkleri eklendi.

## 6.2.0 — Karakter bazlı hız testi

- Boşluk yerine başka bir karakter yazıldığında imlecin takılması düzeltildi. Son kelimenin yazılan bölümü de puana dahil edildi.
- Hız testi doğru karakterleri saymaya başladı. Bu sürümün net hız hesabı 8.1.0 ile değişti. WPM ve doğruluk göstergeleri büyütüldü.

## 6.1.0 — Uygulama içi yardım

- Mod ve ayarların yanına kısa açıklamalar, hız testine örnek metin ve puanlama bilgisi eklendi.

## 6.0.0 — Hız testi ve yeni ana ekran

- Türkçe ve İngilizce hız testi, yazım ayarlarına göre rekorlar ve çevrimdışı yarış kodları eklendi.
- Yeni ana ekranda hız testi, tuş antrenmanı ve hikâye kütüphanesi bir araya geldi. Sağ ve sol el kısayolları eklendi.

## 5.4.0 — Hikâyede devam ve okuma konforu

- Yazım seçenekleri değiştiğinde hikâyedeki konum korunuyor. Nokta ve virgülden sonra yeniden boşluk yazılıyor.
- Yazı boyutu ve satır aralığı ayarlarıyla ana ekrana Geçmiş girişi eklendi.

## 5.3.0 — Ortak hikâye ayarları ve geçmiş kartları

- Mesaj ve seçimli hikâyelere yazım seçenekleri, süre ve kelime hedefleri, süresiz çalışma ve zor mod geldi.
- Dil değişikliği anında kaydediliyor. Geçmişteki turlar için PNG kartı indirilebiliyor.

## 5.2.0 — Antrenman ayarları ve sonuçlar

- Harf seçimi ve süre öne çıkarıldı. Gelişmiş seçenekler ayrı bir panelde toplandı.
- Hikâye seçeneklerine önizleme geldi. Sonuç kartı yenilendi ve hatalı karakterlerle antrenman başlatma kolaylaştı.

## 5.1.0 — İngilizce arayüz ve hikâyeler

- İngilizce arayüz, 24 türde 240 İngilizce hikâye ve iki dil için ayrı ilerleme kayıtları eklendi.
- Ayarlar ekranında kaydedilmemiş değişiklikler daha görünür hâle geldi.

## 5.0.0 — Etkileşimli hikâyeler ve yarışlar

- Seçimli maceralar, mesaj hikâyeleri, arkadaşla ve kendi rekoruyla yarışma seçenekleri eklendi.
- Yerel profil, XP, günlük görevler, görünümler ve PNG kartları kullanıma sunuldu.

## 4.1.1 — Yazma görünümü ve boşluklar

- Hatalı boşlukların sonraki kelimeyle üst üste binmesi düzeltildi. Hikâye hedefleri antrenman ekranından kaldırıldı.

## 4.1.0 — Harf biçimi

- Hikâyelere küçük, normal ve karışık harf seçenekleri eklendi. Seçim yedeğe dahil edildi.

## 4.0.0 — Hikâye ve harf antrenmanı

- Hikâye ve antrenman bölümleri ayrıldı. Kütüphane 24 türe genişledi.
- Noktalama, özel karakter ve rakam seçimiyle zorlanılan karakterlere yönelik çalışma eklendi.
