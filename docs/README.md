[TypeForge’u aç ↗](https://typeforge.kendi-m-3436.chatgpt.site/) · [Ana sayfa](../README.md) · [Sürüm notları](../CHANGELOG.md) · [Teknik belgeler](DEVELOPMENT.md)

# TypeForge kullanım kılavuzu

[Kurulum](#kurulum) · [Dil](#dil) · [Puanlama](#puanlama) · [Antrenman](#antrenman) · [Kişisel çalışma](#kisisel-calisma) · [Yarış](#yarismak) · [Profil ve yedekler](#kayitlar)

## Kurulum

Hız testi, tuş antrenmanı ve hikâyeler için hesap gerekmez. Web’de **Misafir olarak devam et** seçeneğiyle başlayın. İndirdiğiniz HTML dosyasında doğrudan dil seçimi açılır.

| Nerede kullanacaksınız? | Ne yapmalısınız? |
| --- | --- |
| Android | Chrome’da [siteyi](https://typeforge.kendi-m-3436.chatgpt.site/) açın. **Uygulamayı yükle** düğmesini veya tarayıcı menüsündeki **Ana ekrana ekle** seçeneğini kullanın. |
| iPhone veya iPad | Safari’de **Paylaş → Ana Ekrana Ekle** yolunu izleyin. |
| Bilgisayar | [Son sürümün](https://github.com/ibrahimalo999/TYPEFORGE/releases/latest) **Assets** bölümünden `.html` ile biten dosyayı indirin ve tarayıcıda açın. ZIP paketi gerekmez. |

Ana ekrana eklediğiniz uygulamayı ilk kez internete bağlıyken açın. Tarayıcı çevrimdışı kopyayı kaydettikten sonra yerleşik testleri ve öyküleri internetsiz kullanabilirsiniz. Çevrimiçi profil, eşitleme ve sıralama için bağlantı gerekir.

Telefonda klavye açılmazsa metne veya **Klavyeyi aç** düğmesine dokunun. Antrenmanı ya da hikâyeyi erken sonlandırmak için **Turu bitir** düğmesini kullanın.

## Dil

**Ayarlar → Uygulama dili** menülerin dilini belirler. **Metin dili** yazacağınız metni ve antrenman klavyesini belirler. Örneğin menüleri İngilizce bırakıp Türkçe bir öykü yazabilirsiniz.

Metin dilini hız testine girmeden veya alıştırmanın ilk karakterini yazmadan önce değiştirin. Yarışlarda iki kişinin de aynı metni yazması için dil ve ayarlar sabittir.

## Puanlama

Hız testinde **WPM**, dakikadaki standart kelime sayısıdır. Boşluk ve noktalama dahil her beş karakter bir standart kelime sayılır. İsterseniz teste başlamadan önce büyük harf ve noktalamayı ayrı ayrı kapatabilirsiniz. Standart testte ikisi de açıktır.

Aşağıdaki örnekte bir dakikada 250 karakter yazıldı ve 10 hata kaldı.

| Gösterge | Hesap | Örnek sonuç |
| --- | --- | --- |
| Brüt hız | Metinde kalan karakter sayısı ÷ 5 ÷ dakika | 50 WPM |
| Net hız | (Metinde kalan karakter sayısı ÷ 5 − kalan hata sayısı) ÷ dakika | 40 WPM |
| Doğruluk | Doğru karakter sayısı ÷ metinde kalan karakter sayısı × 100 | %96 |

![60 saniyelik örnek hız testi. 240 doğru karakter, 10 hata, 40 net WPM ve yüzde 96 doğruluk](screenshots/typeforge-result.png)

- Beklenen `ş` yerine `s` yazmak bir hatadır. Aynı kural boşluklar ve noktalama işaretleri için de geçerlidir. **Backspace** ile silip düzelttiğiniz hata net hızınızı düşürmez.
- Tek bir düzeltilmemiş hata 30 saniyede 2 WPM, 60 saniyede 1 WPM, 120 saniyede 0,5 WPM düşürür. Net hız sıfırın altına inmez.
- Hikâyelerde ve tuş antrenmanında net hız aynı kurala uyar. Bu modlarda ham hız ve doğruluk, düzeltmeden önceki tuş vuruşlarını da hesaba katar.
- Rekorları karşılaştırırken aynı dili, süreyi ve yazım seçeneklerini seçin. **Eski puanlama** etiketli kayıtlar kendi dönemlerinin hesabını korur.

## Antrenman

**Belirli tuşları çalışmak için** ana sayfada **Tuş antrenmanı** bölümünü açın. Örneğin **Sağ el** ile başlayıp seçime tek tek harf ekleyebilir, süre veya kelime hedefi koyabilirsiniz. **Zor mod** açıksa doğru karakteri yazana kadar imleç ilerlemez.

**Hangi tuşlara çalışacağınıza karar vermek için** birkaç turdan sonra **Gelişimim** bölümünü açın. Tuş haritası son 40 uygun turu inceler. Bir harfi seçince hata oranını ve standart Q klavyede önerilen parmağı görürsünüz. Uygulama hangi parmağınızı kullandığınızı ölçmez. **Çalış** düğmesiyle en çok zorlandığınız harflere odaklanan 30 saniyelik bir tur başlatabilirsiniz.

<a name="kisisel-calisma"></a>

### Kişisel çalışma

**Gelişimim** ekranında isteğe bağlı **Tuş geçişlerini analiz et** seçeneğini açın. Aynı metin dili, giriş türü ve çalışma türünde en az üç tur tamamlayın. Sistem yeterli örnek bulursa sonuçta tek bir çalışma önerir. **Süre** sekmesindeki tabloda her harfin ve harf çiftinin ortancasını ve örnek sayısını görebilirsiniz. Süre analizini durdurmak ile cihazdaki ölçümleri silmek ayrı işlemlerdir.

**Önerilen çalışma → Başka hedef seç** yolundan kendi harf çiftinizi de yazabilirsiniz. Örneğin `aş` için önce bir dakika ölçüm yapın, ardından 90 saniye kelime ve 90 saniye cümle çalışın. Son dakikada farklı bir metinle yeniden ölçün. Tamamlanan adımlar aynı tarayıcıda kalır. **Kendi metnimle çalış** seçeneğiyle kısa bir paragrafı yalnızca o tur için kullanabilirsiniz.

**Hız ve doğruluk hedefim** bölümünde önce ana ekrandan seçtiğiniz test ayarlarını kontrol edin. Örneğin Türkçe standart 60 saniye ve fiziksel klavye için 60 WPM ve %97 seçin. Hedef, son beş uygun testinizin ortanca hızına ve toplam karakterler üzerinden hesaplanan doğruluğa bakar. Başka süre, dil veya giriş türü seçerseniz kendi grubunuza döndüğünüzde hedef yeniden görünür.

**Takvim** son 35 yerel günün test özetlerinden 7 veya 30 günü gösterir. **Kısmi geçmiş**, eski veride bazı günlerin eksik olabileceğini bildirir. Takviminiz JSON yedeğine girer. Süre dağılımları, özel çalışma adımları, cihaz hedefi ve isteğe bağlı API anahtarı yedeğe girmez. Yerel geçmişi tamamen silmeniz test ayrıntılarını, takvimi, yerel analizleri, çalışma adımlarını ve hedefinizi de kaldırır. Çevrimiçi hesap silme ayrı bir işlemdir.

[Ayrıntılı kurallar, ölçüm örneği ve test raporu](PERSONAL-PRACTICE.md)

### Hikâye kütüphanesi

**Metin içinde pratik yapmak için** hikâye kütüphanesini açın.

| Bölüm | Nasıl ilerler? |
| --- | --- |
| Klasik öyküler | 24 türden bir öykü seçin. Süreniz bittiğinde daha sonra kaldığınız kelimeden devam edebilirsiniz. |
| Yol ayrımı | Bölümü tamamlayınca seçenekler açılır. Kararınız hikâyenin hangi sona gideceğini belirler. |
| Yazışmalar | Her mesajı yazınca sıradaki açılır. Konuşma kurgusaldır ve kimseye mesaj gönderilmez. |

<a name="yarismak"></a>
## Arkadaşınızla yarışın

1. Hız testini bitirin ve **Arkadaşına meydan oku** düğmesine basın.
2. Bağlantıyı kopyalayın veya WhatsApp üzerinden gönderin. Arkadaşınız bağlantıyı açınca aynı metni, süreyi ve yazım kurallarını kullanır.
3. Arkadaşınız turu tamamladığında iki hız eğrisini birlikte görür. Net hız eşitse doğruluk belirleyicidir.

Aynı anda çevrimiçi olmanız gerekmez. Bağlantı, metin numarasını, test ayarlarını, sonucu ve hız örneklerini içerir. Adınız ve yazdığınız karakterler bağlantıya eklenmez. Puanlar cihazda hesaplanır ve bağımsız olarak doğrulanmaz.

**Günün testi** her dil için ortak bir 60 saniyelik test sunar. Metin Türkiye saatiyle gece yarısında yenilenir. Sadece görsel paylaşmak isterseniz **Sonuç kartını aç** düğmesine basın, renkleri seçin ve PNG dosyasını indirin. Profil adını eklemek isteğe bağlıdır.

<a name="kayitlar"></a>
## Profil, geçmiş ve yedekler

**Cihaz değiştirmeden önce** ana sayfanın altından **Yedeğimi indir** seçeneğiyle JSON dosyasını kaydedin. Yeni cihazda **Yedekten geri yükle** ile kendi dosyanızı seçin. Tarayıcı, indirdiğiniz HTML dosyasını ve web sitesini ayrı yerlerde saklayabilir. Tarayıcı verilerini temizlemeden önce de yedek alın.

**Çevrimiçi profil** için [profil menüsünde](https://typeforge.kendi-m-3436.chatgpt.site/?tf=profile) **Giriş yap** düğmesi OpenAI giriş ekranını açar. Ad ve soyad isteğe bağlıdır. Kullanıcı adınız benzersiz olmalıdır. Örneğin `İpek.42` ve `ipek.42` aynı kullanıcı adıdır. Profili kaydettiğinizde yeni sonuçlarınızın özetleri eşitlenir.

<p>
  <img src="screenshots/typeforge-profile.png" width="265" alt="Mobil profil ekranında ad, soyad ve kullanıcı adı alanları">
  <img src="screenshots/typeforge-timeline.png" width="265" alt="Profil geçmişinde hız testi, antrenman ve hikâye filtreleri">
</p>

- **Geçmiş** bölümünden test, antrenman ve hikâye sonuçlarını açabilirsiniz. Hesapta son 300 özet saklanır. Eski yerel sonuçlar için **Geçmiş → Hesapla eşitleme → Bu cihazdaki sonuçları ekle** yolunu izleyin. Ortak cihazlarda yalnızca kendi sonuçlarınızı aktarın.
- **Gizlilik** ayarlarında profil ve sıralama başlangıçta kapalıdır. Profilinizi açarsanız adınız, soyadınız, fotoğrafınız, kullanıcı adınız, XP ve takip sayılarınız görünür. Geçmişiniz, e-postanız ve yazdığınız metinler yayımlanmaz.
- **Arkadaşlar** bölümünde kullanıcı adıyla arayın. İki açık profil birbirini takip ettiğinde arkadaş olur. Gizli profile döndüğünüzde takip bağlantıları kaldırılır.
- **Sıralama** için herkese açık profilinizde katılımı etkinleştirin. Her dilde standart 60 saniyelik en iyi uygun sonucunuz esas alınır. Dünya ve arkadaş listelerinde ilk 50 kişi görünür.
- **Profili sil** işlemi çevrimiçi profilinizi, takiplerinizi ve eşitlenen sonuçlarınızı siler. Cihazınızdaki yerel kayıtlar kalır.

Sorun devam ederse [hata bildirimlerine](https://github.com/ibrahimalo999/TYPEFORGE/issues) göz atın. Herkese açık bildirimlerde kişisel bilgi, yarış bağlantısı veya yedek dosyası paylaşmayın.
