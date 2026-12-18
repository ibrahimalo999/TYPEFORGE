[Ana sayfa](../README.md) · [Kullanım kılavuzu](README.md) · [Sürüm notları](../CHANGELOG.md) · [Doğrulama çalışmaları](https://github.com/ibrahimalo999/TYPEFORGE/actions/workflows/verify.yml)

# TypeForge teknik kılavuzu

Bu belge kaynakları inceleyenler ve sürüm hazırlayan proje sorumluları içindir. Uygulamayı kullanmak için [tek HTML dosyası](https://github.com/ibrahimalo999/TYPEFORGE/releases/latest) yeterlidir. Kaynakları değiştirme ve dağıtma koşulları [lisansta](../LICENSE) açıklanır.

## Dosyalar nasıl bağlanıyor?

[Derleme komutu](../package.json) önce Türkçe ve İngilizce hikâyeleri hazırlar. [HTML oluşturucu](../scripts/embed-training.cjs), kaynakları ve görselleri [şablondaki](../src/app.template.html) ilgili bölümlere yerleştirir. Üretilen [TypeForge.html](../TypeForge.html) tek başına çalışır. Web sürümü de aynı dosyadan üretilir.

| Dizin | İşlevi |
| --- | --- |
| [src/](../src/) | Uygulama arayüzü, yazma motorları, profil ve görseller. Hız hesabı [pace-model.js](../src/pace-model.js), test ekranı [pace.js](../src/pace.js) içindedir. |
| [content/](../content/) | Türkçe tür dosyaları ve İngilizce hikâyeler. Seçimli hikâye ve yazışma kaynakları [Türkçe](../src/v5-content.json) ve [İngilizce](../src/v5-content-en.json) olarak ayrıdır. |
| [pwa/](../pwa/) | Web’e eklenen açılış ekranı, simgeler, uygulama bildirimi ve çevrimdışı önbellek. |
| [server/](../server/) ve [drizzle/](../drizzle/) | Web isteklerini karşılayan Worker ve profil veritabanının şeması. |
| [scripts/](../scripts/) ve [tests/](../tests/) | Derleme, içerik denetimi, paketleme ve otomatik testler. |
| [docs/screenshots/](screenshots/) | Güncel belgelerde kullanılan uygulama görüntüleri. |
| [docs/archive/](archive/) | Eski ilerleme kayıtları, içerik raporları, ekran görüntüleri ve test çıktıları. Bu dosyalardaki sürüm ve yollar kayıt tarihine aittir. |
| [originals/](../originals/) ve [releases/](https://github.com/ibrahimalo999/TYPEFORGE/tree/main/releases) | İlk HTML dosyaları ve 5.1.0’a kadarki ZIP arşivleri. Yeni paketler [GitHub Releases](https://github.com/ibrahimalo999/TYPEFORGE/releases) sayfasında bulunur. |

### Kişisel çalışma modülleri

[Uygulama ve kabul raporu](PERSONAL-PRACTICE.md) takvim geçişini, yedek birleşimini, ölçüm eşiklerini ve geri dönüş yolunu açıklar. `calendar-model.js` ve `calendar-storage.js` takvim hesaplarını tarayıcı erişiminden ayırır. `key-model.js` iki hata görünümünü besler. `timing-model.js` süreleri işler, `timing.js` yalnızca izin verilen yerel özetleri saklar. `practice-plan.js` ile `practice-ui.js` kelime ve cümle oturumlarını yönetir. `coaching.js` hedefi, tabloyu ve Q ipucunu çizer. Derleme sırasını [şablon oluşturucu](../scripts/embed-training.cjs) belirler.

## Yerel doğrulama

Node.js 22.16 veya üzeri, npm ve Python 3.12 kullanın. Tarayıcı testleri önce `CHROMIUM_PATH` değerine, ardından Linux’ta `/usr/bin/chromium` yoluna bakar. İkisi de yoksa Playwright tarayıcısı gerekir. Gerekirse bağımlılıkları kurduktan sonra `npx playwright install chromium` çalıştırın.

```sh
npm ci
npm run build
npm test
npm run audit:content
node tests/standalone.cjs
```

- `npm run build`, kökteki HTML dosyasını ve README’nin üst bağlantılarını, sürüm başlığını ve yenilik özetini günceller. Kurulabilir web uygulaması `build/web/`, sunucu paketi `build/worker/` altında oluşur. Önbellek ve kurulum için HTTPS veya localhost gerekir.
- `npm test` önce derlemeyi yineler. Tarayıcı testleri yazmayı, dil seçeneklerini, mobil kullanımı, geçmişi, yedekleri, yarışları ve profilleri kapsar. Test çıktıları `test-results/` altına yazılır.
- `npm run audit:content` hikâye kaynaklarını denetler. `node tests/standalone.cjs` indirilen HTML’nin yerel dosya olarak açılışını, yazmayı ve dil kaydını kontrol eder.

### Çevrimiçi profil

Web sürümünde Sites, Worker’a doğrulanmış kullanıcı kimliğini iletir. [Worker](../server/worker.mjs) yalnızca güvenilir barındırma katmanının sağladığı `oai-authenticated-user-id` başlığını kullanır. İstemcinin bu başlığı kendisinin belirleyebildiği bir sunucuya kurmayın. Kullanıcı adlarının benzersizliğini `DB` adlı D1 veritabanı sağlar. Özel yanıtlar çevrimdışı önbelleğe girmez.

`node tests/profile-server.cjs` geçici SQLite veritabanında erişimi, ad çakışmalarını, sıralamayı ve silmeyi sınar. `node tests/profiles.cjs` derlenmiş Worker ve test kimlikleriyle iki tarayıcı arasında eşitlemeyi kontrol eder. Canlı hesap oluşturulmaz.

## Belge ve sürüm bakımı

| Değişiklik | Güncellenecek yer |
| --- | --- |
| Uygulamanın amacı, ilk kullanım veya temel özellikler | [Ana README](../README.md) |
| Menü yolları, puanlama, gizlilik veya kullanım adımları | [Kullanım kılavuzu](README.md) ve gerekiyorsa [ekran görüntüleri](screenshots/) |
| Derleme, sunucu veya dağıtım süreci | Bu teknik kılavuz |
| Yeni ürün sürümü | [package.json](../package.json), [package-lock.json](../package-lock.json) ve [CHANGELOG.md](../CHANGELOG.md) |

1. `main` üzerinden kısa ömürlü bir dal açın. Beklenen davranışı ve kontrol yöntemini belirleyin. Anlamlı adımları kaydedip uzak dala gönderin. Kesinti sonrası `git rev-parse HEAD` ile `git ls-remote origin refs/heads/DAL_ADI` sonuçlarını karşılaştırın.
2. `npm version X.Y.Z --no-git-tag-version` ile paket ve kilit dosyalarını birlikte güncelleyin. `CHANGELOG.md` içindeki ilk sürüm başlığını `## X.Y.Z — Başlık` biçiminde yazın. Altına kullanıcıyı etkileyen değişiklikleri kısa, tek satırlık maddelerle ekleyin. İlk üç madde ana README’ye otomatik aktarılır. Önceki sürümleri koruyun. Yarış metinleri, sırası veya puanlama değiştiğinde eski yarış kodlarıyla uyumluluğu gözden geçirin.
3. `npm run build` ile üretilen HTML’yi ve README’yi kontrol edin. İlk satırdaki indirme adresi yeni etiketin HTML dosyasına yönelir. Ana başlığı ve `latest-release` işaretleri arasındaki özeti elle düzenlemeyin. Kaynakları ve üretilen dosyaları aynı commit’e ekleyin. Yalnızca belge değiştiğinde yeni bir uygulama sürümü gerekmez.
4. Temiz bir çalışma kopyasında `python3 scripts/release.py --check-file` çalıştırın. [Paketleyici](../scripts/release.py) commit’i geçici dizine açar, kilit dosyasından bağımlılıkları kurar, HTML’yi yeniden üretip karşılaştırır. Testleri, içerik denetimini ve envanteri çalıştırır. Yerel dosya açılışının engellendiği ortamlarda `--check-file` olmadan çalıştırırsanız atlanan kontrol doğrulama kaydında belirtilir.
5. Değişiklikleri ve testleri özetleyin. [GitHub Actions](../.github/workflows/verify.yml) dal ve pull request gönderimlerini doğrular. Çalışma başlamazsa `gh workflow run verify.yml --ref DAL_ADI` komutunu kullanın. Birleştirmeden önce doğru commit’in doğrulandığını kontrol edin.
6. Ürün sürümünü yayımlamak için doğrulanmış commit’e `vX.Y.Z` etiketi verin. Etiket sürümü paketle eşleştiğinde iş akışı, değişiklik kaydındaki ilk bölümü GitHub sürüm açıklaması olarak kullanır. `dist/` altından sürümlü HTML, kaynak ZIP’i, `SHA256SUMS.txt` ve `verification.json` yayımlanır. `RELEASE.md` açıklamayı hazırlamak içindir. Son olarak ilk satırdaki indirme bağlantısını ve canlı sitenin sürümünü doğrulayın. Site dağıtımı ayrıca yapılır.
