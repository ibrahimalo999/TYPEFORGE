[**TypeForge’u tarayıcıda dene ↗**](https://typeforge.kendi-m-3436.chatgpt.site/) · [HTML dosyasını indir (v8.1.0)](https://github.com/ibrahimalo999/TYPEFORGE/releases/download/v8.1.0/TypeForge-8.1.0.html) · [Kullanım kılavuzu](docs/README.md) · [Sürüm notları](CHANGELOG.md)

# TypeForge 8.1.0

TypeForge, Türkçe ve İngilizce klavye pratiği yapabileceğiniz bir web uygulaması. Yazma hızınızı ölçün, en sık hata yaptığınız tuşları çalışın veya bir hikâyenin sonunu seçimlerinizle belirleyin.

**İlk testiniz için** [uygulamayı açın](https://typeforge.kendi-m-3436.chatgpt.site/), **Misafir olarak devam et** seçeneğini ve dilinizi seçin. Süreyi ayarlayıp **Teste başla** düğmesine basın. Sayaç ilk karakteri yazdığınızda başlar.

[![TypeForge ana ekranında Türkçe hız testi, süre seçenekleri, tuş antrenmanı ve hikâye kütüphanesi](docs/screenshots/typeforge-home.png)](https://typeforge.kendi-m-3436.chatgpt.site/)

## 8.1.0 — Net hız ve ilk açılış

- **Net hız hesabı tüm yazma modlarında ortaklaştırıldı.** Düzeltilmemiş her hata, dakika hesabından önce toplamdan bir standart kelime düşürüyor. Örneğin bir dakikada 250 karakter ve 10 hata; 50 WPM ham hız, 40 WPM net hız ve %96 doğruluk sonucunu veriyor.
- Hız testi, günün testi, yarışlar, tuş antrenmanı, klasik hikâye, Yol ayrımı ve Yazışmalar aynı hesaplamayı kullanıyor. Yazarken düzeltilen hatanın hız cezası kalkıyor.
- Geçmiş sonuçların puanları korunuyor. Yeni rekorlar ve sıralama sonuçları güncel hesaplama ile ölçülüyor; eski yarış bağlantıları aynı metni yeni kurallarla açıyor.
- Web sürümünde ilk açılışta dil seçiminden önce **Misafir olarak devam et** seçeneği geliyor. Misafir sonuçları yalnızca kullanılan tarayıcıda saklanıyor; doğrudan Google girişi henüz etkin değil.
- Kurulum gerektirmeyen çevrimdışı sürüm [TypeForge-8.1.0.html](https://github.com/ibrahimalo999/TYPEFORGE/releases/download/v8.1.0/TypeForge-8.1.0.html) dosyasıyla kullanılabilir. Önceki sürümlerin notları [Sürüm notları](CHANGELOG.md) sayfasında korunuyor.

### Geliştirme dalında kişisel çalışma

Bu dalda [kişisel çalışma kılavuzu ve test raporu](docs/PERSONAL-PRACTICE.md) bulunuyor. Denemek için [bu dalın HTML dosyasını](TypeForge.html) indirin. Üstteki site ve sürüm bağlantıları yayımlanmış uygulamayı açar.

## Neyi çalışmak istersiniz?

| Hedefiniz | Nereden başlayabilirsiniz? |
| --- | --- |
| Hızınızı ölçmek | **Hız testi** ile 30, 60, 90 veya 120 saniye yazın. [Net hız ve doğruluğun nasıl hesaplandığını görün.](docs/README.md#puanlama) |
| Belirli tuşlarda hızlanmak | **Tuş antrenmanı** ile tek tek harfleri, rakamları veya yalnızca sağ ya da sol elinizi seçin. |
| Uzun metinlerde akıcılık kazanmak | **Hikâye kütüphanesi** içinde bir öyküyü yazın, **Yol ayrımı** ile bir maceraya yön verin veya **Yazışmalar** ile kısa diyalogları tamamlayın. |
| Bir arkadaşınızla yarışmak | Test sonunda **Arkadaşına meydan oku** ile bağlantı gönderin. [Aynı metni farklı zamanlarda yazıp sonuçlarınızı karşılaştırın.](docs/README.md#yarismak) |
| İlerlemenizi görmek | **Gelişimim** ekranında 7 veya 30 günlük grafiği inceleyin. Tuş haritasından zorlandığınız harflerle 30 saniyelik bir çalışma başlatın. |

## Telefonda ve çevrimdışı kullanım

- **Telefonda** siteyi tarayıcıdan açabilir veya [ana ekrana ekleyebilirsiniz](docs/README.md#kurulum).
- **Bilgisayarda** sayfanın başındaki HTML bağlantısıyla dosyayı indirin ve tarayıcıda açın. Ek kurulum gerekmez.
- **Misafir sonuçları** kullandığınız tarayıcıda kalır. Cihaz değiştirirken [yedek alabilir veya çevrimiçi profilinizi kullanabilirsiniz](docs/README.md#kayitlar).

## Destek ve lisans

Bir hata bulursanız [GitHub Issues](https://github.com/ibrahimalo999/TYPEFORGE/issues) üzerinden cihazınızı, tarayıcınızı ve hatayı tekrarlama adımlarını paylaşın. Bildirimler herkese açık olduğu için e-posta adresinizi ve yedek dosyanızı eklemeyin.

[TypeForge Kişisel Kullanım Lisansı](LICENSE), uygulamayı incelemenize ve değiştirmeden kişisel, ticari olmayan amaçlarla kullanmanıza izin verir. Değiştirmek, dağıtmak veya başka bir sitede ya da uygulama mağazasında yayımlamak için önceden yazılı izin gerekir. [Inter yazı tipi](src/fonts/OFL.txt) kendi lisansına tabidir.

[Proje sahibi](https://github.com/ibrahimalo999) · [Depo yapısı ve teknik belgeler](docs/DEVELOPMENT.md) · [Tüm sürümler](https://github.com/ibrahimalo999/TYPEFORGE/releases)
