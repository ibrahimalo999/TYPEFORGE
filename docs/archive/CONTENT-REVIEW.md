# İçerik incelemesi — 4.0.0

Yeni kaynakların tamamı Türkçe olarak ayrı ayrı yazıldı: 24 tür × (10 standart + 10 uyarlanabilir) = 480. Her metin giriş, gelişme ve sonuç taşıyan kısa bir anlatıdır. En kısa yeni kaynak 39 kelimedir. Uyarlanabilir metinlerde olay örgüsü kaynakta bulunur; `{{details}}` konumuna eklenen işaret/rakam açıklamaları ayrı hikâye sayılmaz.

Orijinal 336 kaynak birebir korunur. Bunların 240'ı normal hikâye, 96'sı önceki özel harf kaynaklarıdır. Yeni normal havuz 480, uyarlanabilir havuz 240 metindir. Eski 96 özel harf kaynağı dosyada korunur; yeni Harf Antrenmanı bunlardan hikâye üretmez. Toplam 816 kaynak ifadesi bu ayrımı kapsar.

Kaynak denetimi: benzersiz kimlik, birebir metin tekrarı, yeni başlık çakışması, tür/kip başına sayı, metin uzunluğu ve detay konumu. Yeni 480 metnin başlıkları kendi içinde ve eski kaynaklara karşı benzersizdir. Eski kaynakların kendi aralarındaki iki “Son Kontrol” başlığı değiştirilmedi.

Editoryal karşılaştırmada “Kuru Şemsiye” yeni metni eski hikâyeyle aynı ipucunu kullandığından tamamen değiştirilerek “İki Farklı Zımba” yazıldı. Yapay güneşle başlayan bilim kurgu metni de daha bağımsız bir olay örgüsü olan “Yanlış Gezegenin Yağmuru” ile değiştirildi. Yeni iki metindeki başlık çakışması giderildi.

`scripts/audit-content.py`, yeni kaynakları eski ve yeni metinlerle sözcük ikilileri üzerinden karşılaştırır. `content-audit.json` içindeki en yakın 20 çiftin olayları okundu. Ortak tema ve belge açma kalıpları bulunsa da kalan çiftler aynı metnin isim/rakam değiştirilmiş sürümleri değildir. Bu otomatik benzerlik ölçümü edebî özgünlüğün matematiksel kanıtı olarak sunulmaz.

Uyarlanabilir hikâyelerde mektup, çizelge, harita, form, ekran, defter, sergi etiketi, iş kartı, araştırma notu veya kayıt için uygun bir sahne vardır. Seçilen özel işaretler o sahnede adres, dosya yolu, etiket, açıklama, para birimi, formül veya kayıt numarası bağlamında gösterilir. Tarih türündeki uyarlanabilir hikâyeler günümüz araştırma çerçevesinde kurulur. Haber türündeki yeni metinler kurgu olarak belirtilir. Bütün işaretler birlikte seçilirse belge açıklaması uzar; kısa süreli bir çalışma tüm hikâyeyi göstermeyebilir.

Test edilen seçimler: bütün 240 uyarlanabilir kaynakta bütün işaretler + seçili rakamlar; her tek işaret/parantez çifti; bağlamlar arasında ikili ve karma işaret kümeleri; 1023 boş olmayan rakam alt kümesinin tamamı farklı kaynaklara dağıtılarak; her kaynakta her tek rakam. Ayrıca her gerçek oluşturma işleminde yasak işaret/rakam ve eksik seçim denetimi yapılır. Bütün olası işaret/rakam çarpımlarının tek tek tüketildiği iddia edilmez.
