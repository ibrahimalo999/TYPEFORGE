# GitHub checkpoint kayıtları

- `daed986`: ilk yüklenen HTML ve istek notu korunarak gönderildi.
- `b634580`: kullanıcı tarafından düzeltilen 336 hikâyeli orijinal gönderildi.
- `210653b`: dev.01 tamamlanmış ara paket gönderildi.
- `6e96064`: dev.02 ölçüm motoru ve ilk 12 antrenman kontrolü gönderildi; kısa oturum üretiminin optimizasyonu henüz sürüyordu. Sonraki değişiklikte sorun çözüldü ve 12 regresyon + 13 antrenman kontrolü geçti.

- `3e6f00c`: dev.02 tamamlanmış paket gönderildi ve uzak SHA doğrulandı.
- `9a21706`: kullanım limiti kesintisi sonrasında dev.03 kaynakları ve yeni testler ara kayıt olarak gönderildi; uzak SHA `9a21706b610ca69fc17e4582fede6fd4de1ace7c` ile doğrulandı.

- `a9aefbe`: dev.03 tamamlanmış paket GitHub’a gönderildi; uzak SHA `a9aefbee97e55f6d32d3c0d11b9d72e687e4ce0f` ile doğrulandı.

- `5e105d0`: dev.04 Hikâye seçenekleri ve paket gönderildi; uzak SHA `5e105d078a5a2d95c90222d79abbbbb2adb1bc00` ile doğrulandı.

Bu kayıtlar başarılı uzak gönderimlerden sonra yazıldı. Yerel dosyalar, tek başlarına uzak yedek olarak kabul edilmedi.

## 4 Kasım 2026 — son bütünleştirme

- 480 yeni kaynak ve uyarlanabilir havuzların ilk bütünleştirmesi `6f11e6bfa7311012b9ab67aea1d4b469f96a490d` ile GitHub'a gönderildi; uzak SHA doğrulandı.
- 63 kontrol geçti. 24 tür, toplam 816 kaynak, özel seçimlerde tür başına 10 ayrı olay örgüsü doğrulandı. Son envanterde JavaScript hatası yok.
- Tamamlanan kod, raporlar ve son paket ayrıca son teslim commit'lerinde korunur. Güncel kapsam `PROGRESS.md`, dosya manifesti `DELIVERY-4.0.0.json` içindedir.

## 4 Kasım 2026 — 4.1.0 harf biçimi

Hikâyede küçük/normal/karışık seçimi eklendi. Varsayılan küçük harf; noktalama harf durumunu değiştirmez. 7 yeni harf biçimi kontrolü ve 63 mevcut kontrol geçti. 816 kaynak korundu. Yeni tercihin yedeklenmesi, eski kayıtların taşınması, aynı metinde devam/tekrar ve antrenmandan bağımsızlık doğrulandı. Teslim manifesti `DELIVERY-4.1.0.json` içinde uzak kaynak commit'ini belirtir.

## 4 Kasım 2026 — 4.1.1 görünüm ve boşluk düzeltmeleri

Ara kaynaklar `5b8af77d4926e33383caa0a69ec23e1f76c71de5` ile GitHub'da doğrulandı. Son uygulamada hata harfi yatay boşluğu artırmadan üstteki kutuda gösterilir; yoğun vurgu senaryoları korunur. Nokta/virgül sonrası otomatik geçiş, geri silme ve WPM; antrenmanda hikâye rozetinin kaldırılması dahil 78 kontrol geçti. Son teslim manifesti `DELIVERY-4.1.1.json` içinde kaynak commit'ini belirtir.
