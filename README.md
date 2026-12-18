[**TypeForge’u tarayıcıda dene ↗**](https://typeforge.kendi-m-3436.chatgpt.site/) · Herkese açık · Hesap veya kurulum gerekmez.

# TypeForge 8.1.0

[HTML dosyasını indir](https://github.com/ibrahimalo999/TYPEFORGE/raw/refs/heads/main/TypeForge.html) · [Sürüm paketleri](https://github.com/ibrahimalo999/TYPEFORGE/releases) · [Kullanım lisansı](LICENSE)

TypeForge ile Türkçe veya İngilizce yazma hızınızı ölçün, belirli tuşları çalışın ya da bir hikâyeyi yazarak ilerleyin. Tarayıcıda hemen başlayabilir veya `TypeForge.html` dosyasını indirip çevrimdışı açabilirsiniz. Misafir sonuçları kullandığınız tarayıcıda saklanır. İsterseniz çevrimiçi bir profil açarak yeni sonuç özetlerinizi eşitleyebilirsiniz.

| Hız testi | Örnek sonuç |
| --- | --- |
| ![Ana sayfada dil ve süre seçimi](docs/screenshots/typeforge-home.png) | ![Doğruluk, net hız ve zaman grafiği](docs/screenshots/typeforge-result.png) |

## Kullanım ve lisans

**[TypeForge Kişisel Kullanım Lisansı](LICENSE)** · Tüm hakları saklıdır.

Dosyaları inceleyebilir, resmî sitede uygulamayı deneyebilir ve değiştirilmemiş sürümü kendi cihazınızda kişisel, ticari olmayan kullanım için indirip çalıştırabilirsiniz.

Yazılı izin olmadan değiştirme, dağıtma ve yeniden yayımlama yasaktır. Uygulamayı kendi adınızla veya başka bir adla Google Play’e, App Store’a, bir web sitesine ya da başka bir platforma yükleyemezsiniz. Ücretsiz sunmak veya kaynak göstermek bu kuralları değiştirmez.

Kanuni istisnalar, [GitHub Hizmet Koşulları](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) kapsamındaki platform hakları ve [Inter yazı tipinin lisansı](src/fonts/OFL.txt) saklıdır.

## 8.1.0 — Net hız ve ilk açılış

- **Net WPM** artık tüm modlarda düzeltilmemiş hataları hesaba katar. Telefonda ve bilgisayarda `ş` yerine `s`, `ç` yerine `c` veya `ğ` yerine `g` yazmak birer hatadır. İngilizce metinler, boşluklar ve noktalama işaretleri için de aynı kural geçerlidir.
- **Hesaplama** için yazılı kalan karakter sayısını beşe bölün. Her düzeltilmemiş hata için bir kelime çıkarın ve kalan sayıyı dakika cinsinden süreye bölün. Net hız sıfırın altına inmez. Silip düzelttiğiniz hatanın cezası kalkar. Zor modda reddedilen tuş metne eklenmez.
- **Örnek** olarak bir dakikada 250 karakter yazıp 10 hata bıraktığınızda brüt hızınız **50 WPM**, net hızınız **40 WPM**, doğruluğunuz **%96** olur. İki dakikada tek hatanın etkisi 0,5 WPM, 30 saniyede 2 WPM’dir. Antrenman ve hikâyelerde ham hız ve doğruluk, düzeltmeden önceki tuş vuruşlarını da içerir.
- **Geçmiş ve yarışlar** eski puanlarınızı korur. Yeni rekorlar, yarışlar ve sıralama yeni hesapla ölçülür. TF6.1 ve TF6.2 yarış bağlantılarını açarak aynı metni yeni kurallarla yazabilirsiniz.
- **Web’de ilk açılış** sırasında önce **Misafir olarak devam et** seçeneğini, sonra dilinizi seçin. Misafir sonuçlarınız bu tarayıcıda kalır. Aynı sekmede sayfayı yenilediğinizde seçiminiz korunur. Doğrudan Google girişi henüz etkin değil. Mevcut çevrimiçi profilinize profil menüsünden OpenAI ile erişebilirsiniz. İndirilen HTML dosyası çevrimdışı çalışmaya devam eder.

## 8.0.1 — Telefonda turu bitirme

- Dar ekranda klavye kapanırken **Turu bitir** düğmesine yapılan ilk dokunuşun kaybolması düzeltildi. Bitirilen antrenman profilin Geçmiş sekmesinde görünür.
- Profilin gizli başlaması, farklı cihazlardaki düzenleme çakışmaları ve çevrimiçi profilin silinmesi için ek kontroller eklendi.

## 8.0.0 — Profil, geçmiş ve arkadaşlar

Ana sayfanın sağ üstündeki **profil simgesini** açın. Profil, Geçmiş, Arkadaşlar ve Sıralama sekmeleri aynı pencerede.

- **Ad ve soyad** isteğe bağlıdır. Birçok kişi aynı adı taşıyabilir. **@kullanıcı adı** tek bir hesaba aittir. 3–30 karakter kullanın. İngilizce harfler, rakamlar, alt çizgi ve arada tek nokta geçerlidir. Büyük harf ve Türkçe karakterler sadeleştirilir. Örneğin `İpek.42` ve `ipek.42` aynı addır.
- **Fotoğraf** için JPG, PNG veya WebP seçebilirsiniz. Uygulama en fazla 8 MB boyutundaki dosyayı cihazda kareye kırpar ve 192 × 192 piksel JPEG olarak kaydeder. Baş harflerinizi, bir simgeyi veya XP ile açılan çerçeveleri de kullanabilirsiniz.
- **Giriş** isteğe bağlıdır. [Çevrimiçi sürümde](https://typeforge.kendi-m-3436.chatgpt.site/?tf=profile) **Giriş yap** seçeneği OpenAI’nin giriş ekranını açar. Kullanılabilir giriş yöntemlerini bu ekran belirler. TypeForge şifrenizi almaz. Kullanıcı adınızı seçip **Profili kaydet** düğmesine basın. Misafir profili ve indirilen HTML cihazda çalışır.
- **Geçmiş** hız testlerini, hikâyeleri ve tuş antrenmanlarını birlikte gösterir. Kaydedilen çevrimiçi profiliniz ve yeni sonuç özetleriniz cihazlar arasında eşitlenir. Hesap en son 300 özeti saklar. Eski sonuçları taşımak için **Geçmiş → Hesapla eşitleme → Bu cihazdaki sonuçları ekle** seçeneğini kullanın. Tarayıcıdaki yerel kayıtlar çıkış yaptığınızda da cihazda kalır. Ortak cihazlarda yalnızca size ait sonuçları aktarın.
- **Arkadaşlar** bölümünde kullanıcı adıyla arayın. İki kişi birbirini takip ettiğinde arkadaş olur. Profilinizin bağlantısını paylaşmak ve takip etmek için profilinizi herkese açın. Gizli profile dönmek takip bağlantılarını kaldırır.
- **Sıralama** yalnızca katılmayı seçen açık profilleri gösterir. Her dilde son 300 kayıttan standart 60 saniyelik en iyi sonuç alınır. Net hız eşitliğinde doğruluk belirleyicidir. Dünya ve arkadaş listelerinde ilk 50 kişi görünür. Puanları cihaz ölçer, bağımsız doğrulama yapılmaz.
- **Gizlilik** için profil ve sıralama başlangıçta kapalıdır. Açık profilde adınız, soyadınız, kullanıcı adınız, fotoğrafınız, XP ve takip sayılarınız görünür. Geçmişiniz, e-postanız ve yazdığınız metinler yayımlanmaz. Profilin altındaki **Profili sil** seçeneği çevrimiçi profili, takipleri ve eşitlenen sonuçları siler. Yerel kopyalar ayrıca yönetilir.

<p>
  <img src="docs/screenshots/typeforge-profile.png" width="290" alt="Örnek mobil profil ve kullanıcı adı">
  <img src="docs/screenshots/typeforge-timeline.png" width="290" alt="Profil içindeki Geçmiş sekmesinde örnek hız testi">
</p>

## 7.0.0 — Günün testi, arkadaş yarışları ve kişisel gelişim

- **Günün testi** her dilde aynı standart metni ve 60 saniyelik süreyi kullanır. Türkiye saatiyle gece yarısında yenilenir.
- **Arkadaşına meydan oku** ile sonucu WhatsApp’ta paylaşabilir veya yarış bağlantısını kopyalayabilirsiniz. Arkadaşınız aynı metni aynı ayarlarla yazar. İkinizin on saniye aralıklarla ölçülen net hızları tek grafikte görünür. Bağlantı metin numarasını, kuralları, sonucu ve hız örneklerini içerir. Adınız ve yazdığınız karakterler eklenmez. Puanlar cihazda hesaplanır ve doğrulanmaz.
- **Gelişimim** seçili dil, süre ve yazım ayarındaki hız testlerini son 7 veya 30 gün için gösterir. Günlük hız testlerin ortalamasıdır. Doğruluk hesabı karakter sayısına göre ağırlıklıdır.
- **Tuş haritası** seçili dilde harf verisi bulunan son 40 turdan yararlanır. Bir tuşa dokunarak o tuşun ve standart Q düzeninde önerilen parmağın hata oranını görün. Parmak kullanımı doğrudan ölçülmez. En çok zorlandığınız üç harfle 30 saniyelik antrenman başlatabilirsiniz.
- **Mobil kullanım** için metne veya **Klavyeyi aç** düğmesine dokunun. Hikâye ve tuş alıştırmalarını **Turu bitir** ile sonlandırabilirsiniz.
- **Telefona kurma** için [TypeForge’u açın](https://typeforge.kendi-m-3436.chatgpt.site/) ve alttaki **Uygulamayı yükle** seçeneğini kullanın. Android Chrome’da menüden **Ana ekrana ekle**, iPhone’da Safari’den **Paylaş → Ana Ekrana Ekle** seçilebilir. İlk açılışta internet gerekir. Çevrimdışı kopya hazır olduğunda yerleşik metinleri ve testleri internetsiz kullanabilirsiniz. Paylaşım ve isteğe bağlı çevrimiçi hizmetler için bağlantı gerekir.

## 6.4.0 — Test süresi, bağımsız dil seçimi ve yeni hikâyeler

- Hız testinde **30, 60, 90 veya 120 saniye** seçebilirsiniz. İlk açılışta 120 saniye seçilidir. Sayaç ilk karakterle başlar. WPM, grafik ve sonuç kartı seçtiğiniz süreyi kullanır.
- Rekorlar her süre, metin dili ve yazım ayarı için ayrı tutulur. Arkadaşınız yarış kodunu açtığında aynı metni aynı sürede yazar. Eski kayıtlar ve kodlar 120 saniye olarak açılır.
- **Ayarlar → Uygulama dili** menülerin ve düğmelerin dilini değiştirir. **Metin dili** yazacağınız içeriği ve antrenman klavyesini belirler. Örneğin İngilizce arayüzde Türkçe hikâye yazabilirsiniz. İlk açılışta iki dil aynı seçilir. Sonraki tercihleriniz ayrı ayrı kaydedilir.
- Ana sayfada, kütüphanede, hikâye listelerinde ve yazmaya başlamadan önce çalışma ekranında metin dilini seçebilirsiniz. Hız testine girince veya alıştırmaya ilk karakteri yazınca seçim gizlenir. Arkadaş ve rekor yarışlarında metin dili sabittir.
- **Yol ayrımı** ve **Yazışmalar** bölümlerine 17’şer yeni kısa hikâye eklendi. Her dilde 20 macera, 80 farklı son ve 20 yazışma var. Yazışmalarda toplam 168 Türkçe ve 160 İngilizce mesaj bulunuyor. Başlığa veya türe göre arayabilirsiniz. Kaldığınız yer ve keşfettiğiniz sonlar her dilde ayrı saklanır.

## 6.3.2 — Sonuç kartına ad ekleme

- Profilinizde ad yoksa **Karta adımı ekle** kutusuna dokunup adınızı veya takma adınızı yazabilirsiniz. Kayıtlı bir adınız varsa **Profil adımı ekle** seçeneği bu adı getirir.
- Yazdığınız ad önizlemede ve indirdiğiniz PNG’de görünür. Karttaki değişiklikler profilinizi etkilemez. İşareti kaldırarak adı gizleyebilirsiniz. Her kart başlangıçta adsız açılır.

## 6.3.1 — Sabit kelime sayacı ve daha okunaklı sonuç kartları

- **Kelime sayacı.** Yol ayrımı ve Yazışmalar bölümlerinde sayaç yalnızca kelime tamamlandığında ilerler. Uygulama, tarayıcıdan metni otomatik çevirmemesini ister. Böylece yazma hedefleri, süreler ve klavye harfleri seçtiğiniz dilde kalır. Dili Ayarlar bölümünden değiştirebilirsiniz.
- **Kaldığınız yer.** Yarım kalan bölümlerde ilerlemeniz korunur. Bitirdiğiniz bir bölümü veya yazışmayı yeniden başlattığınızda ilk kelimeden başlarsınız.
- **Sonuç kartı.** Net WPM ve doğruluk oranı aynı büyüklükte görünür. Başlıklar daha belirgin, ham WPM ise grafiğin altında daha küçük yazıyla gösterilir. Eski kayıtlarda ham hız bilgisi yoksa bu değer gösterilmez. Karttan puanlama sürümü kaldırıldı. Puan hesabı ve kart arka planları korundu.

## 6.3.0 — Hareketli sonuçlar ve yeni paylaşım kartları

- **Sonuçlar ve geçmiş.** Hız testi, hikâye ve tuş antrenmanında bir sonucu açtığınızda WPM ve doğruluk kısa bir animasyonla sıfırdan yükselir. Grafik soldan sağa çizilir. Geçmişteki başka bir tura geçtiğinizde animasyon o turun değerleriyle yeniden başlar.
- **Sonuç kartını aç.** Geçmişte bir tur seçtiğinizde önce puanları, grafiği ve hata ayrıntılarını görürsünüz. En alttaki **Sonuç kartını aç** düğmesiyle önizlemeyi açıp **Kutup**, **Füzyon** veya **Alev** renklerini seçebilirsiniz. Kart, yeterli hız ölçümü varsa o turun grafiğini içerir. PNG görsel cihazınızda 1200 × 750 piksel olarak hazırlanır. Profil adı yalnızca siz seçerseniz eklenir.
- **Hız testi.** İmleç harfler arasında kayar, satırlar yumuşak geçer. Yazarken başlık geri planda kalır. Kişisel rekor kırdığınızda kısa bir kutlama görürsünüz. Süre ve TF6.2 puanlaması aynıdır.
- **Hareket yoğunluğu.** Ana sayfa, hikâye kütüphanesi, geçmiş ve kart önizlemesinde yeni geçişler var. **Ayarlar → Görünüm ve ses → Hareket yoğunluğu** bölümünden Canlı, Dengeli veya Sakin seçeneklerini kullanabilirsiniz. Sakin modda veya cihazın hareket azaltma tercihi açıkken puanlar ve grafik doğrudan görünür.

## 6.2.0 — Karakter bazlı hız testi ve daha büyük göstergeler

- **Boşlukta takılma düzeltildi.** Hız testinde boşluk yerine bir harf yazarsanız o konum tek hata sayılır. Küçük kırmızı işaret hatalı boşluğu gösterir. Sonraki tuş doğrudan yeni kelimenin ilk harfine gider. Arka arkaya yanlış yazsanız bile imleç ilerler. **Backspace** ile önceki kelimeye dönebilirsiniz.
- **Puanlama değişti.** Her tuş metindeki tek bir konuma karşılık gelir. Hatalar birbirinden bağımsız sayılır. Bir harf hatası artık tüm kelimenin puanını götürmez. Süre dolduğunda son kelimenin yazılmış kısmı da sayılır. Silinen karakterler puana girmez.
- **Sonuçlar ayrıntılandı.** Doğru ve toplam karakter sayısını, kalan hataları, düzeltilen hataları ve silme sayısını görebilirsiniz. Aynı konumda birden fazla denemeden sonra doğru yazarsanız tek düzeltme sayılır. Düzeltmeler ek puan kaybettirmez.
- **Göstergeler büyüdü.** Canlı WPM ve doğruluk değerleri, ana sayfadaki istatistikler, sonuçlar, geçmiş, yarış karşılaştırmaları ve PNG kartları daha büyük yazıyla gösterilir. Antrenman ve hikâyede de göstergeler büyüdü. Bu iki bölümün puanlaması korundu.
- **Tek dosyalık dağıtım** artık gömülü Inter yazı tipinin telif bildirimini ve SIL Open Font License 1.1 metnini de içerir. Bu lisans yazı tipini kapsar.
- **Eski kayıtlar korundu.** Önceki sonuçlar geçmişte “Eski puanlama” etiketiyle açılır. Yeni rekorlar ve yarışlar karakter bazlı **TF6.2** kurallarını kullanır. Eski bir TF6.1 kodu aynı metni açar. Arkadaşınızla yeni puanları karşılaştırmak için tur sonunda yeni kodu paylaşın.

### 6.2 sürümündeki eski puanlama

Boşluk ve noktalama dahil beş karakter bir standart kelimedir. WPM dakikadaki standart kelime sayısını gösterir. Hesapta 30 saniye 0,5 dakika, 60 saniye 1 dakika, 90 saniye 1,5 dakika ve 120 saniye 2 dakika olarak kullanılır. Örneğin iki dakikada 600 karakter yazıp dört hata bıraktığınızda 596 doğru karakteriniz olur.

| Gösterge | Hesap | Örnek sonuç |
| --- | --- | --- |
| Brüt hız | Yazılı kalan karakter sayısı ÷ 5 ÷ dakika | 60 WPM |
| Net hız | Doğru karakter sayısı ÷ 5 ÷ dakika | 59,6 WPM |
| Doğruluk | Doğru karakter sayısı ÷ yazılı kalan karakter sayısı × 100 | %99,3 |

## 6.1.0 — Kısa açıklamalar

- Ana sayfa, hikâye kütüphanesi, antrenman ve ayarlara 15 bilgi simgesi eklendi. Daire içindeki **i** simgesi küçük bir açıklama açar. Kapatmak için dışarı dokunun, kapatma düğmesini kullanın veya **Esc** tuşuna basın.
- **Yol ayrımı** ve **Yazışmalar** kendi örnekleriyle açıklanır. **Hız testi** açıklamasında puanlamayı ve mevcut ayarlarınıza göre biçimlenen örnek metni açabilirsiniz.
- Deneme adresi README’nin ilk satırına eklendi. Derleme bu bağlantıyı korur ve başlıktaki sürümü `package.json` ile eşitler.

## 6.0.0 — Hız testi, tuş antrenmanı ve hikâye kütüphanesi

- **Hız testi** ilk karakterle başlar. Bu sürümde süre 120 saniyeydi. 6.4.0 ile birlikte süreyi seçebilirsiniz. Büyük harf ve noktalama başlangıçta açıktır. İki ayarın dört birleşimi ve her dil için ayrı rekor tutulur. **Test performansı** seçili koşulları, **Tüm testler** ise her grupta son 40 testi ve kişisel rekoru gösterir. **Geçmiş** bölümünden antrenman, hikâye ve hız testi kayıtlarına ulaşabilirsiniz.
- Ana sayfa, dil seçimi ve hikâye kütüphanesi yenilendi. Klavye, kitap görselleri ve Inter yazı tipi tek HTML dosyasına gömüldü. Ana sayfadan açılan geçmiş paneli ve klavye odağı düzeltildi.
- **Tuş antrenmanı** Türkçe Q ve İngilizce QWERTY için sağ ve sol el kısayolları kazandı. **Hikâye kütüphanesi** klasik öyküleri, seçimli **Yol ayrımı** maceralarını ve **Yazışmalar** bölümünü bir araya getirdi. Türkçe deneme hikâyeleri genişletildi.
- Hız testi için her dilde 14 özgün paragraf eklendi. İlk Türkçe havuzda 610 kelime, 70 büyük harf ve 87 noktalama işareti bulunur. Rakam ve özel sembol çalışmaları tuş antrenmanındadır.
- **Arkadaşla yarış** ve **Rekorunla yarış** aynı metni aynı ayarlarla tekrar açar. Sonuçlar PNG olarak indirilebilir. Arkadaşlar farklı zamanlarda yarışabilir. Net hız eşitse doğruluk belirleyicidir. Çevrimdışı yarış kodları kopyalama hatalarını denetler, kimlik doğrulaması yapmaz. TF5 antrenman kodları desteklenir.
- **Eski hesaplama** 6.0 ve 6.1 sürümlerinde her hatalı kelime için beş karakter düşüyor, sürenin sonunda tamamlanmamış kelimeyi saymıyordu. Bu yöntem 6.2.0 ile değişti.

## 5.4 — Hikâyede devam, boşluk ve okuma konforu

- Ana sayfada **Geçmiş** girişi önceki turları ve sonuç kartlarını açar.
- Nokta ve virgülden sonra boşluk yazılır. Sayı ve adreslerin içindeki işaretler korunur.
- Klasik hikâye süre sonunda veya Esc ile bitince tamamlanan kelimelerden devam eder. Yazım seçenekleri değiştiğinde de aynı kaynak konumu korunur; metnin kalan kısmı yeni seçeneklere uyarlanır.
- Seçimli macera ve mesaj hikâyelerinde seçenek değişince tamamlanan kaynak konumu korunur.
- İlk dil seçimi kayıtlı dil yoksa kullanıcıyı bekler; kartlarda odak ve üzerine gelme tepkisi vardır.
- Hikâye yazım seçeneklerinde yazı boyutu ve satır aralığı ayarı bulunur. Hikâye kartları uzunluk ve kayıtlı ilerlemeyi gösterir.
- Klasik, seçimli ve mesaj biçimlerinden birer örnek hikâye genişletildi. Kütüphanenin geri kalanının editoryal yenilenmesi ayrı içerik çalışmasıdır.

## 5.3 — Ortak hikâye ayarları ve geçmiş kartları

- Sağ üst giriş **Ayarlar / Settings**. Dil değişikliği anında kaydedilir; diğer ayarlarda **Kaydet** gerekir. Dil seçmek bekleyen ses veya görünüm değişikliklerini kaydetmez.
- **Mesaj hikâyesi** ve **Yolunu seç** içinde de yazım seçenekleri, süre/kelime/sınırsız çalışma ve zor mod bulunur. Kısa turdan sonra **Hikâyeye devam** kaldığınız kelimeden sürdürür; seçimler ancak bölüm gerçekten bitince açılır.
- **Geçmiş** ayrıntısında seçilen turun sonuç kartını görün ve PNG olarak indirin. Eski kayıtlarda bulunmayan bilgiler boş veya bilinmiyor olarak gösterilir.
- Dil ve bölüm bazlı devam konumları yedeğe dahildir. Yazım seçenekleri metni değiştirdiğinde aynı bölüm baştan başlar.

## 5.2 — Daha açık akış ve yenilenen sonuç kartı

- Ana ekranda **Harf Antrenmanı** ve **Hikâye**. Klasik hikâyeler, seçimli maceralar ve mesaj hikâyeleri aynı kütüphanede; yarım kalan klasik hikâyenin adıyla devam seçeneği.
- Antrenmanda harf seçimi, süre ve Başlat önde. Vurgu, uzunluk, harf biçimi, özel semboller ve seçili rakamlar **Ayrıntılı ayarlar** içinde. Başlat yazma alanına odaklanır; hazırlık başlığından seçimler yeniden açılır.
- Hikâyede **Yazım seçenekleri** noktalama, rakam ve harf biçimini birlikte önizler; Uygula ile geçerli olur. Mesaj hikâyelerinde yazılacak metinde yalnızca mevcut mesaj görünür.
- Ana ekran ve çalışma alanı aynı **Ayarlar** panelini kullanır. Dil anında, diğer değişiklikler Kaydet ile kalıcılaşır; Vazgeç, kapat, Escape ve panel dışına tıklama kaydedilmemiş değişiklikleri geri alır.
- Sonuçlarda yeni antrenman/hikâyeye devam önde; grafik ve hata ayrıntıları açılır bölümde. Hatalı karakter içeren antrenmanın ardından hedefli çalışmaya geçilebilir.
- **1200 × 750 PNG kartı** yeniden tasarlandı. Inter fontu HTML'ye gömülüdür; kart çevrim dışı üretilir. Hız, doğruluk, süre, doğru karakter sayısı ve tamamlanma durumu ayrı gösterilir; profil adı isteğe bağlıdır.

## 5.1 — İngilizce arayüz, içerik ve açık kayıt durumu

- **Kaydedildi** düğmesi soluk ve pasiftir. Ayarlarda değişiklik yapınca **Kaydet** dolu ve etkin olur; başarılı kayıttan sonra tekrar soluklaşır. Kayıt hatasında önceki ayarlar korunur ve tekrar deneme açık kalır. Klasik tema önizlemesi Kaydet öncesinde kalıcı görünümü değiştirmez.
- Başlangıçta İngilizce seçildiğinde ana ekran, ayarlar, seçenek adları, hata/yardım metinleri, geçmiş, profil, yarış ve sonuç kartları İngilizce olur. 5.3 itibarıyla ayarlardan dil değişimi anında kalıcılaşır.
- **24 türde 240 İngilizce hikâye** (her türde 10), İngilizce harf alıştırmaları, üç maceranın 21 sahnesi ve üç sohbetin 24 mesajı hazırdır. İngilizce hikâyeler de noktalama, özel sembol, rakam, küçük/normal/karışık harf ve devam seçeneklerini destekler. Türkçe ve İngilizce hikâye konumları ayrı tutulur.
- Türkçe 816 kaynak korunur; İngilizce eklemeyle standart kütüphanede **1056 kaynak** vardır. İngilizce hikâyelerin normal ve uyarlanmış görünümleri aynı 240 kaynağa dayanır; iki kez sayılmaz.

## 5.0 — Klavye sende. Ritmi yakala.

- Renkli ana ekran, hareketli karakter ve kartlar; yazma sırasında sabit metin, doğru tuşlarla akış göstergesi.
- **Altı görünüm paketi:** Orbit, Bubblegum, Lagoon, Sunny Side, After Hours, Retro Wave. Tema, imleç ve ses paketi birlikte değişir; ses kendi isteğinizle açılır. Canlı / dengeli / sakin hareket ve sistemin hareket azaltma tercihi desteklenir.
- **Üç seçimli macera:** Gece Yarısı Mesajı, Yanlışlıkla Müdür, Bulutların Üstündeki Sinyal. Toplam 21 sahne ve 12 farklı son. Tamamlanan bölüm ve keşfedilen sonlar kaydedilir; 5.3 itibarıyla yarım bölüm tamamlanan son kelimeden devam eder.
- **Üç mesaj hikâyesi:** Asansördeki Paket, Grubun Adı Değişti, Yarım Kalan Şarkı. Yazdıkça konuşmanın sonraki mesajı açılır.
- **Kendi rekorunla yarış:** Önceki turunuzun gerçek zaman/karakter izi; aynı metin, dil ve zor mod. Son 12 farklı metnin en iyi izleri cihazda tutulur.
- **Arkadaş meydan okuması:** Turdan kod veya TXT oluşturun; arkadaşınız kodu açıp aynı hedefte çalışsın. Sonuçta hız ve doğruluk yan yana görünür. Ayrı zamanlarda çalışır; canlı oda veya sunucu gerektirmez. Paylaşılan metin ya da süre bitince tur biter.
- **PNG sonuç kartı:** 1200 × 750 görsel, isteğe bağlı profil adı ve kazanılan çerçeve.
- **Yerel profil, XP ve günlük görevler:** En az 25 doğru karakter ve 2 saniyelik tamamlanan turlar XP kazandırır. Aynı metnin aynı gün tekrarı ve tekrar modu ek XP vermez. 100/500 XP ile çerçeveler açılır. Eski geçmişe sahte XP eklenmez.
- Profil, görünüm, yarış izleri ve hikâye yolları mevcut JSON yedeğine dahildir. Eski yedekler kullanılabilir. Ana ekrandan **Yedeğimi indir** ile kopya alınabilir.

Standart hikâye kütüphanesindeki **816 kaynak korunur**: 720 aktif hikâye (480 normal + 240 uyarlanabilir) ve arşivdeki 96 eski özel harf metni. Yeni interaktif sahneler ve mesaj hikâyeleri bu sayıya dahil değildir. Türkçe/İngilizce antrenman, noktalama/rakam seçimi, varsayılan küçük harf ve nokta/virgül sonrası boşluksuz yazma davranışı korunur.

## 4.1.1 yazma görünümü ve boşluklar

- Türkçe ve İngilizce Harf Antrenmanı'nda boşluk yerine yazılan yanlış harf, ilgili boşluğun üstünde kırmızı bir kutuda görünür. Hedef kelimelerle üst üste binmez; ölçülen satırların kelime dağılımı değişmez.
- Hikâye günlük hedefi/seri rozeti yalnız Hikâye bölümünde görünür; antrenmanda kaldırılmıştır.
- İki bölümde de yalnız **nokta ve virgülden sonra boşluk yoktur**: `geldi,gördü.Sonra gitti!`. Bu sınırlarda boşluk tuşuna basmadan sonraki kelimeye geçilir. Diğer noktalama sınırlarının boşluğu korunur; sayı ve adres içindeki işaretler ayrılmaz. Geri silme, otomatik geçilen nokta/virgül sınırından önceye dönebilir.

## 4.1.0 harf biçimi

Hikâye düğmelerinin yanında **Harf biçimi** seçimi bulunur: **küçük harf** (varsayılan), **normal** (kaynağın cümle başlarını ve özel adlarını korur), **karışık** (daha fazla büyük harf). Noktalama seçimi harf biçimini değiştirmez. Seçim kaydedilir ve JSON yedeğine alınır. Karışık metnin harf düzeni devam/tekrar sırasında değişmez.

## Tamamlanan güncelleme

- Ayrı **Hikâye** ve **Harf Antrenmanı** girişleri; zaman, kelime ve zen çalışmaları.
- **24 türde 816 kaynak:** 336 eski kaynak korunur; 240 yeni standart ve 240 ayrı uyarlanabilir hikâye eklenir. Normal seçimde tür başına 20, manuel işaret veya rakam kullanımında tür başına 10 uyarlanabilir hikâye vardır. Eski 96 özel harf kaynağı arşiv olarak korunur; yeni antrenman hikâye üretmez.
- Hikâyede **Temel noktalamalar / Manuel seçim**, özel semboller; rakamlar için **kapalı / genel / belirli rakamlar**. Seçili noktalama seçeneğine tekrar tıklamak noktalamayı kapatır. Gereksiz ana onay kutusu yoktur.
- Özel işaretler hikâyenin içindeki ileti, harita veya kayıt sahnesine yerleşir. Seçilenlerin tamamı tam hikâyede bulunur; seçilmeyenler yazma metnine eklenmez. Yaş, tarih ve miktarların değeri değiştirilmez.
- **Yeni metin** ve **Kaldığım yerden devam** ayrıdır. Aynı kaynak hikâye aynı gün günlük hedefi ikinci kez artırmaz; tekrar antrenmanı ilerleme kazandırmaz.
- Antrenmanda ilk 40 konumda harf kapsamı, gerçek görüntülenen satır başına vurgu ve en az on farklı çalışma planı doğrulanır. Sağlanamayan seçimler açık bir açıklamayla engellenir.
- Antrenmanda ayrı 0–9 seçimi ve üstte genel rastgele rakam düğmesi; sayılar kelimelere yapıştırılmaz. Gerçek kelimeler önceliklidir; gerektiğinde sınırlı yapay tamamlama belirtilir.
- Son 40 antrenmandan en çok zorlanılan 5 karakter, hata oranı ve örnek sayısı; seçilen karakterlerle hedefli çalışma.
- Önceki ayarlar, geçmiş, grafikler, tekrar, JSON yedekleme ve İngilizce harf antrenmanı korunur. API anahtarı yedeğe alınmaz.

Yeni HTML dosyasında eski geçmiş görünmezse eski sürümden JSON yedeği alıp yeni sürüme yükleyin. Tarayıcı farklı dosya adreslerini ayrı depolama alanlarında tutabilir.

Kabul kontrolü ve doğrulama sınırları: [docs/PROGRESS.md](docs/PROGRESS.md). İçerik incelemesi: [docs/CONTENT-REVIEW.md](docs/CONTENT-REVIEW.md). Başlangıç dosyası `originals/TypeForge-336-hikaye.html` içinde değişmeden korunur.

## Geliştirme

| Yol | Kullanım |
| --- | --- |
| `src/app.template.html`, `src/` | Ana sayfa iskeleti, yazma motorları, görünüm, çeviri ve interaktif içerik kaynakları |
| `content/genres/`, `content/en/` | Düzenlenebilir hikâye metinleri |
| `scripts/`, `tests/` | Derleme, paketleme, içerik denetimi ve tarayıcı kontrolleri |
| `TypeForge.html` | Tarayıcıda açılabilen tek dosya. Kaynak değişince yeniden derlenip aynı commit’e eklenir. |
| `build/`, `test-results/`, `dist/` | Sırasıyla üretilen ara veriler, güncel test kanıtları ve doğrulanmış teslim dosyaları |
| `originals/`, `docs/`, `releases/` | İlk HTML dosyaları, geçmiş teslim kayıtları ve 5.1.0’a kadar olan ZIP arşivleri |

Geliştirme ortamında Node.js 22.16 veya üzeri, npm ve Python 3.12 kullanılabilir. Tarayıcı testleri `CHROMIUM_PATH`, Linux sistem Chromium’u veya Playwright Chromium’u ile çalışır. Playwright tarayıcısı gerekirse `npx playwright install chromium` ile kurulur.

```sh
npm ci
npm run build
npm test
npm run audit:content
```

`npm test` önce uygulamayı derler. Test takımları klavye girişini, içerik seçeneklerini, eski yedekleri, hata istatistiklerini ve diğer kullanıcı akışlarını yerel HTTP üzerinden sınar. Tarayıcıya kurulabilen sürüm `npm run build` ile `build/web/` altına yazılır. Kurulum ve çevrimdışı önbellek için HTTPS veya localhost gerekir. Yarış bağlantıları herkese açık TypeForge sitesini açar. İndirilen dosyadan çevrimdışı açılış, yazma ve dil kaydını da denemek için `node tests/standalone.cjs` çalıştırılır. Bu kontrol tarayıcının yerel HTML açılışına izin verdiği bir ortam gerektirir.

### Çalışma ve kesintiden devam

1. Her güncellemenin beklenen davranışını ve nasıl sınanacağını tanımla. İşe `main` üzerinden kısa ömürlü bir dal açarak başla.
2. Anlamlı bir adım bitince ve aktif çalışmada en geç 15 dakikada bir değişiklikleri bu dala commit edip push et. Uzun bir kontrol öncesinde mevcut ilerlemeyi gönder. Ara commit mesajında tamamlanan işi, kontrol durumunu ve sıradaki adımı belirt.
3. Gönderimden sonra `git rev-parse HEAD` ile `git ls-remote origin refs/heads/DAL_ADI` çıktısındaki commit kimliğini karşılaştır. Kesinti sonrası uzak dalı ve son commit mesajını okuyarak devam et.
4. Pull request’te değişikliği ve sınama sonucunu özetle. GitHub’ın ilgili commit için başarılı bir doğrulama gösterdiğini kontrol et. Bir dal gönderiminden sonra çalışma oluşmadıysa `gh workflow run verify.yml --ref DAL_ADI` ile başlat, sonuçtaki commit kimliğini doğrula ve başarılı olunca birleştir.

### Profil hizmeti

`npm run build` ayrıca `build/worker/server/index.js` ve `build/worker/drizzle/` üretir. Web sürümü Sites üzerinde bir Worker ve `DB` adlı D1 veritabanı kullanır. Kimliği barındırma katmanı doğrular. Worker yalnızca bu katmanın sağladığı `oai-authenticated-user-id` başlığını kabul eder. Bu başlığı dışarıdan alan, doğrulanmamış bir sunucuda çalıştırmayın. Kullanıcı adı tekilliğini veritabanı uygular. Özel veriler ve oturum yanıtları çevrimdışı önbelleğe alınmaz.

`node tests/profile-server.cjs` geçici bir SQLite veritabanında erişim, çakışma, sıralama ve silme davranışını sınar. `node tests/profiles.cjs` derlenmiş Worker ve test kimlikleriyle iki tarayıcıda kayıt ve eşitleme akışını denetler. Canlı hesap oluşturmaz.

### Doğrulanmış paket ve sürüm

Her yeni sürümde deneme bağlantısını ilk satırda tutun. Yeni özellikleri, değişen kuralları ve düzeltilen hataları sürüm numarasıyla en üste ekleyin. Önceki notları koruyun ve ana README ile geliştirme dalındaki README’yi birlikte güncelleyin. Metin havuzu, sıralama veya puanlama değişirse yarış kodu sürümünü de güncelleyin.

`python3 scripts/release.py --check-file` mevcut commit’i geçici, temiz bir klasöre açar. Bağımlılıkları kilit dosyasından kurar, HTML’yi sıfırdan üretir ve sürüm kontrolündeki kopyayla karşılaştırır. Testleri, içerik incelemesini ve envanteri o kopyada çalıştırır. `dist/` altında sürümlü HTML, kaynak ZIP’i, SHA-256 listesi ve kaynak commit’i belirten `verification.json` oluşur. Yerel dosya açılışını engelleyen ortamlarda `python3 scripts/release.py` HTTP kontrollerini çalıştırır ve atlanan dosya kontrolünü manifeste yazar.

GitHub Actions dal güncellemelerinde ve pull request’lerde tam doğrulama çalıştırır. Yeni ürün sürümü teslim edileceğinde `package.json` sürümüyle eşleşen bir Git etiketi (örneğin `v5.4.0`) gönderilir. Etiket üzerindeki doğrulama başarıyla bittiğinde aynı HTML, ZIP ve doğrulama kayıtları GitHub Releases’a yüklenir.
