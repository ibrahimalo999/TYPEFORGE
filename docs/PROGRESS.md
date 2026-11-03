# Dördüncü ara teslim düzeltmesi — 4.0.0-dev.04.1

3 Kasım 2026. Bu bölüm Hikâye seçeneklerini tamamlar; içerik genişletme bölümü değildir. Kullanıcının son mesajındaki “Temel noktalamalar / Manuel seçim ve özel semboller” isteği esas alındı. Yeni yüklenen eski proje özeti `historical-summary-upload.md` olarak korundu. Özetteki eski faz ve sayı bilgileri, son onaylanan 336 → 816 planını veya tamamlanmış antrenman bölümünü geriye çevirmek için kullanılmadı.

## Tamamlananlar

- Hikâye bölümündeki noktalama düğmesi bir seçim paneli açıyor: **Temel noktalamalar** ve **Manuel seçim**. Fazladan “Noktalama kullan” kutusu kaldırıldı. Noktalamayı kapatmak için seçili Temel veya Manuel seçeneğe tekrar tıklanır; Uygula ile seçim kaydedilir. Temel mod metinde gereken mevcut nesir noktalamalarını koruyor; her hikâyeye bütün işaretleri zorla eklemiyor.
- Manuel seçimde noktalama ve özel semboller ayrı gruplar halinde sunuluyor. Yalnızca seçilen işaretler kullanılıyor; seçilenlerin tamamı uyarlanmış tam hikâyede bulunuyor. Parantez türleri çift halinde seçiliyor. Seçimler Uygula ile etkinleşiyor; Vazgeç mevcut metni ve tercihleri koruyor.
- Metinde olmayan özel işaretler için anlatının sonuna anlamlı bir arşiv çerçevesi ekleniyor: iletişim adresi, dosya yolu, katalog etiketi, alan adı, para birimi veya kayıt numarası gibi bağlamlar. Örneğin tarihî anlatı günümüzde arşive alınan bir belge olarak çerçevelenebiliyor. Ana olay örgüsü korunuyor; bu ekler yeni bağımsız hikâye sayılmıyor. Uyarlama yapıldığı başlıkta belirtiliyor.
- Rakam düğmesinde **Rakamlar kapalı / Genel kullanım / Belirli rakamları seç** seçenekleri var. 0–9 tek tek seçiliyor. Seçili rakamların tamamı kullanılıyor; seçilmemiş rakam yazma metnine sızmıyor. Uygun miktar bulunmadığında bir kayıt numarası kullanılıyor.
- Genel kullanım yalnızca açık sayı + birim kalıplarını dönüştürüyor. “Beş adım” → “5 adım”; “yüzü güldü”, “altı çizili” ve “yirmi beş” gibi bileşik sayının bir parçası körlemesine değiştirilmiyor. Bu, tüm Türkçe sayıları çözümleyen bir dil modeli değildir; tanınmayan miktar ifadeleri korunur.
- Kaynak yaş, tarih ve miktarlarının sayısal değeri seçime uydurmak için değiştirilmez. İzin verilmeyen rakamlar gerektiğinde yazıyla gösterilir. Test edilen örnekte 29 yaş, 24.11.2026 tarihi ve 12,5 metre değeri korunur. Nokta/virgül boşluğu, kesme, parantez, adres ve ondalık ifadeler ayrı ele alınır.
- Seçenekler uygulanınca mevcut hikâye yeni seçimlerle baştan açılır; bu davranış panelde açıkça yazıyor. **Yeni metin** ve **Kaldığım yerden devam** ayrı düğmelerdir. Hikâye bölümünde Tab ve üstteki yenileme düğmesi yeni metin açar. Antrenmanda yeniden başlatma davranışı korunur.
- Devam konumu kaynak kelime sırasına ve kullanılan seçeneklere bağlandı. Aynı seçeneklerle kalan hikâye sürdürülür. Metne sonradan eklenen arşiv notunun konumu da saklanır. Tamamlanan aynı kaynak hikâye aynı gün ikinci kez günlük hedefe yazılmaz; tekrar antrenmanı ilerleme kazandırmaz.
- Yeni tercihler, tamamlanma kayıtları ve devam bilgisi JSON yedeğine dahil. Önceki noktalama/rakam açık-kapalı ayarları taşınır. Antrenmanın özel rakam ve sembol seçimleri bağımsız kalır. İngilizce mevcut kelime pratiği olarak korunur.
- Kullanıcıya teslim edilen uygulama yine tek HTML’dir. Bakımı kolaylaştırmak için `src/story-options.js` kaynağı eklenmiştir; mevcut gömme betiği her iki motoru HTML’ye yerleştirir.

## Doğrulama

Dev.04.1 küçük arayüz düzeltmesi için 14 Hikâye kontrolü tekrar geçti. Mevcut kontrole seçili seçeneğe yeniden tıklayıp kapatma ve klavyedeki boşluk tuşuyla yeniden açma eklendi. Aşağıdaki 53 kontrolün tamamı dev.04 tesliminde çalıştırılmıştı; bu küçük düzeltmede diğer üç test takımı yeniden çalıştırılmadı.

Chromium ve yerel HTTP üzerinde **53 kontrol**: 12 temel regresyon, 13 antrenman motoru, 14 önceki iyileştirme, 14 yeni hikâye kontrolü. Raporlar `smoke-results.json`, `training-results.json`, `refinement-results.json`, `story-options-results.json` içindedir.

Hikâye kontrolü; iki noktalama seçeneğini, iptal/uygulama davranışını, özel sembolleri, parantez çiftlerini, rakam kiplerini, kaynak sayıları korumayı, 24 türde 240 normal hikâyenin tüm işaretler ve 3/4/7/9 ile uyarlanmasını, her işaretin tek başına seçimini, boşluk kurallarını, devam/yeni metin ayrımını, günlük ilerlemenin iki kez sayılmamasını, yedek/yeniden yükleme ve İngilizce/antrenman ayrımını kapsar. 336 orijinal kaynak hikâye önceki sürümle birebir karşılaştırılır.

İlk panel testinde kapalı durumdayken Temel seçeneğinin görsel olarak seçili olması etkinleştirmeyi engelledi; kapalı durumda iki radyo seçeneği de boş bırakılarak düzeltildi. Eski bağımsız rakam dönüştürücü yeni hikâye akışından kaldırıldı; aksi halde seçilmeyen rakam ekleyebilirdi. Görseller `docs/screenshots/story-punctuation-dev04.png` ve `story-digits-dev04.png` içinde.

## Sınırlar ve kalan kapsam

- Toplam kaynak hikâye sayısı hâlâ **336**: 240 normal + 96 eski özel harf hikâyesi. Her türe 10 yeni standart ve 10 ayrı uyarlanabilir olay örgüsü, toplam 480 yeni hikâye henüz eklenmedi. Hedef 816.
- Mevcut 24 türün her birinde 10 normal kaynak hikâye bu uyarlama sistemiyle kullanılabiliyor. Bütün işaret alt kümeleri ve bütün olası rakam alt kümeleri tüketilerek test edilmedi; tüm işaretler, işaretlerin tekli/çiftli seçimleri ve temsilî rakam kümeleri kontrol edildi.
- Seçilenlerin bulunması tam hikâye için geçerli; ilk 40 kelime veya her satır için değil. Kısa/süreli çalışmada kullanıcı işaretlerin bulunduğu bölüme ulaşmayabilir. Arşiv notları türün asıl olay örgüsüne ek bir çerçevedir; tüm kombinasyonların edebî doğallığı otomatik testle kanıtlanmış değildir.
- Noktalaması kapalı veya kısıtlı alıştırma, tam imlalı metinmiş gibi sunulmaz. Temel mod kaynak nesir noktalamasını korur; evrensel bir TDK dilbilgisi denetleyicisi eklenmedi.
- Rakam dönüştürme kontrollü kalıplarla sınırlı. Her olası sayısal gösterim, büyük sayı, yabancı biçim ve dışarıdan gelen serbest metin için dilsel doğruluk garantisi yoktur. API tarafından eklenen içerikler ayrıca editoryal denetim gerektirir.
- Gerçek Gemini çağrısı, hesap bulutu, otomatik dosya yedeği, diğer tarayıcılar ve doğrudan file:// açılışı bu ortamda test edilmedi. Aynı tek HTML, yerel HTTP ile sınandı.

## Sonraki bölüm

Kullanıcı “devam” dediğinde yeni içerik paketlerine başla: her tür için 10 yeni standart ve 10 ayrı uyarlanabilir hikâye. Aynı hikâyenin işaret/rakam değişikliklerini yeni kaynak olarak sayma. Tüm kaynakları ve test raporlarını her teslim ZIP’ine koy; yaklaşık her 15 dakikalık aktif çalışmada commit/push yapıp uzak SHA’yı doğrula. Bölüm sonunda teslim edip “devam” bekle. Mevcut checkout’u kullan; istenmeden yeni worktree oluşturma.
