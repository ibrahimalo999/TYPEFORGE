# 4.1.1 — son düzeltmeler, test aşamasında

Kullanıcı üç değişiklik istedi: Türkçe/İngilizce Harf Antrenmanı'nda boşluk yerine yazılan yanlış harfin sonraki kelimeyle üst üste binmemesi; antrenmanda hikâye hedefinin kaldırılması; iki bölümde yalnız nokta ve virgülden sonraki boşluğun kaldırılması.

Kodda: ölçülen antrenman satırlarında hata harfine alan ayrıldı; hikâye rozeti antrenmanda gizlenip temizleniyor; nokta/virgül ile biten kelimeler arasında boşluk gösterilmiyor ve yazarken otomatik geçiliyor. Geri silme, otomatik geçilmiş sınırı geri alabiliyor. Kaynak kelimeler ayrı tutuluyor; satır hedefleri, kelime uzunluğu ve kaynak konumları korunuyor. Diğer noktalama sınırları boşluk istemeyi sürdürüyor.

Hedefli tarayıcı testi ve mevcut test takımları tamamlanacak. Henüz son teslim değildir. Yeni test `tests/typing-boundaries.cjs` içinde. Son paket ve manifest testler tamamlandıktan sonra hazırlanacak.
