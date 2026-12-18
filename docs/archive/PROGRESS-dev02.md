# İkinci ara teslim — 4.0.0-dev.02

## Kaynak ve korunmuş içerik

Başlangıç, kullanıcının son gönderdiği `originals/TypeForge-336-hikaye.html` dosyasıdır. SHA256: `9f60766ea04cc70128f1da4011580767c714c52b8acd0b8cf9c9b29f521f2ec2`. 24 tür, 240 normal + 96 özel harf = 336 kaynak hikâye birebir korunmuştur. İlk bölümün raporu `PROGRESS-dev01.md` içindedir.

## Bu bölümde tamamlananlar

- Antrenman için yeni kelime üreticisi: seçili alfabe dışından harf eklenmez; q/w/x Türkçe seçimlerde de kapsanır. Kelime uzunluğu harfler üzerinden uygulanır. Harfler ilk 40 kelimede, daha kısa kelime oturumlarında tüm oturum içinde kapsanır.
- Gerçek kelimelere öncelik verilir. Türkçe kelime havuzu mevcut hikâyelerdeki sözcüklerle genişletilir. Dar/ünsüz veya yoğun seçimlerde hece/yapay kelime kullanımı açıkça belirtilir.
- Kelimeler tarayıcı DOM'unda mevcut yazı stiliyle ölçülür. Sığan satırlar oluşturulur; ekrana yerleştikten sonra `offsetTop` ve sınır kutuları üzerinden satırlar tekrar sayılır. Her gerçek satır için harf, rakam ve seçili sembol hedefleri doğrulanır. Eski yaklaşık satır motoru yeni antrenman akışında kullanılmaz.
- Son satır dahil tüm satırlarda hedef aranır. Süresiz çalışmada yeni eklenen satırlar da ölçülür; eski metin korunur.
- Bir ayar birleşimi için on farklı plan hazırlanır. Kabul edilen planların kelime konumlarının en az %30'u birbirinden farklıdır. Yeterli çeşitlilik veya kapsam sağlanamıyorsa eksik metin başlatılmaz; açıklama gösterilir. Bu oran edebî özgünlük ölçümü değil, antrenman çeşitliliği kontrolüdür.
- Vurgulanmış fakat seçilmemiş harf/sembol ya da kapalı rakam için kullanıcıya açık seçim hatası verilir.
- Yazı/alan değişiminde hedefler tekrar doğrulanır. Mevcut yerleşim geçerli kalıyorsa devam edilir; bozuluyorsa çalışma durdurulur, Başlat ile yeniden ölçülür. Bu durumda yarım oturum otomatik sonuçlandırılmaz; ekranda durdurulduğu belirtilir.
- Yeni semboller seçim paneline eklendi. Antrenman tekrarı, satır sonlarını ve hedef ayarlarını da saklar.

## Doğrulama

`tests/smoke.cjs`: 12 regresyon kontrolü geçti. `tests/training.cjs`: 13 kontrol geçti. Son koşuların zamanları ve kontrol adları JSON raporlarında saklandı. Chromium, yerel HTTP ve sistem tarayıcısı kullanıldı.

Yeni kontroller: 32 harfin ilk 40 kelimede kapsanması; y×7 ve yoğun v×10/o×10/p×10 ayarlarında her gerçek satırın hedefi sağlaması ve on farklı oturum; /×7 ile 3×4; kısa oturumda kapsama; olanaksız kısa oturumda klavye ve zamanlayıcının engellenmesi; seçili olmayan hedeflerin reddi; tek biçimli metinde çeşitlilik reddi; yalnızca ünsüz seçimleri; pencere/yazı boyutu değişiminde denetim; süresiz tampon genişlemesi; çalışma hatası olmaması.

İlk regresyon koşusunda kısa oturum üretimi 6 saniyelik tarayıcı eylem sınırına takıldı. Aday kelime indeksleme ve örnekleme optimize edildi. Son bağımsız ölçümde 29 harfli 10 kelimelik çalışma 170 ms'de üretildi; üç saniye sınırı testte geçti. Farklı cihaz ve seçimlerde süre değişebilir. Önceki hata çözüldükten sonra iki test takımı da tekrar geçti.

## Kalan kapsam

- Harf, noktalama, rakam ve semboller için yeni en-zayıf-5 analizi ve bu karakterlerle doğrudan çalışma başlatma: sonraki bölüm. Eski düğme henüz devre dışı.
- Hikâye bölümünde seçili noktalama/sembollerin doğal bağlamda kapsanması ve üç durumlu rakam seçimi henüz yapılmadı.
- 480 yeni hikâye eklenmedi. Toplam hâlâ 336; hedef 816 kaynak hikâye.
- Hikâyede Yeni metin / kaldığın yerden devam ayrımı ve hikâye tekrarı/günlük hedef senaryolarının kapsamlı doğrulaması bekliyor.
- Gerçek Gemini çağrısı, hesap bulutu, kullanıcının dosya sistemi yedeği, diğer tarayıcılar ve doğrudan file:// açılışı bu ortamda test edilmedi.
- Sabit süreli oturumda garanti, verilen metnin ilk 40 kelimesine aittir; kullanıcının bu kelimelerin hepsini süre dolmadan yazacağı garanti edilemez.
- Tüm olası ayar kombinasyonları tüketilerek test edilmedi. Üretici bulamadığı birleşimleri dürüstçe reddeder; “matematiksel olarak imkânsız” diye genellemez.

## Sonraki adım ve çalışma düzeni

Kullanıcı “devam” dediğinde karakter istatistiklerini yalnızca antrenman sonuçları üzerinden kur. İlk yanlış silmeyle kaybolmasın; noktalama/rakam/semboller dahil olsun; az veri işaretlensin; seçerek yeni çalışma başlatılabilsin. Ardından hikâye seçenekleri ve içerik paketleri.

Yaklaşık her 15 dakikalık aktif çalışmada commit/push yap ve uzak SHA'yı doğrula. Her bölüm sonunda tek HTML, tüm kaynaklar, test raporları ve ilerleme notlarını içeren ZIP teslim et; “devam” gelmeden yeni bölüme geçme. Kullanıcı açıkça istemedikçe yeni worktree oluşturma.
