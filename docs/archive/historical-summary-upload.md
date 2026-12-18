# TypeForge — Proje Özeti ve Devam Talimatı

Bu dosya, TypeForge adlı tek-HTML-dosyalık Türkçe/İngilizce yazma hızı uygulaması üzerinde
önceki bir sohbette yapılan işin özetidir. Yeni sohbete hem güncel `TypeForge.html` dosyası
hem bu özet **ekli dosya olarak** verilmelidir. Buradaki her madde kullanıcıyla netleşmiş
kararlardır — tekrar sorulmasına gerek yok, aksi belirtilmedikçe değiştirilmemelidir.

## Uygulama nedir
Tek bir `.html` dosyası, hem claude.ai üzerinde "artifact" olarak yayınlanabiliyor hem de
kullanıcı bilgisayarına indirip tarayıcıda açabiliyor. Amaç: monkeytype benzeri bir yazma
hızı/doğruluk testi, Türkçe arayüzlü.

## ŞU ANDA UYGULAMADA VAR OLANLAR (tekrar yazılmasın, üzerine inşa edilsin)

- **Dil seçim ekranı**: ilk açılışta tüm ekranı kaplayan, Türkçe/İngilizce seçtiren bir kapı.
  Seçim `localStorage.tf_lang` içinde saklanır. `applyLanguage('tr'|'en')` fonksiyonu kelime
  listelerini, klavye düzenini ve alfabeyi değiştirir.
- **cfg nesnesi**: mode, timeVal, wordVal, punctuation, numbers, hardMode, weights,
  caretStyle, smoothCaret, soundClick, soundError, volume, liveWpm, liveAcc, showKeymap,
  blindMode, theme. `saveCfg()`/`loadCfg()` ile `localStorage.tf_cfg` içinde kalıcı.
- **Vurgu (ağırlık) motoru**: kullanıcı "özel harfler" panelinden bir harfe/sembole "xN" ağırlığı
  verebiliyor (örn. `/` x3). `LINE_CHARS=56`, `enforceBlock()`, `applyLineWeights()`,
  `makeLetterFactory()` fonksiyonları, metni ~56 karakterlik satır bloklarına bölüp her blokta
  hedef sayıya ulaşana kadar kelime değiştirerek çalışır. Node.js'te sayısal olarak doğrulanmış.
- **Kelime listeleri**: İngilizce `WORDS/WORDS2/WORDS3/WORDS_RARE` → `ALLW_EN`/`DICTIONARY_EN`.
  Türkçe `WORDS_TR/WORDS2_TR/WORDS3_TR/WORDS_RARE_TR` → `ALLW_TR`/`DICTIONARY_TR` (ğ ö ç ü ı ş
  karakterli gerçek kelimeler). Aktif olan `ALLW`/`DICTIONARY`/`ALPHA_SET` değişkenleri `let` ile
  tanımlı, `applyLanguage()` bunları değiştirir.
- **Türkçe büyük/küçük harf düzeltmesi**: JS'in varsayılan `toUpperCase/toLowerCase`'i İ/i ve
  I/ı çiftini yanlış eşliyor ("Turkish I problemi"). `charLower()`, `charUpper()`, `wordUpper()`,
  `capFirst()`, `lowerWord()` yardımcıları bunu doğru yapıyor. `LETTER_RE` hem İngilizce hem
  Türkçe harfleri tanıyan ortak regex.
- **Klavye düzenleri**: Özel harfler panelindeki tıklanabilir klavye (`MK_ROWS_EN`/`MK_ROWS_TR`)
  ve alttaki pratik rehberi klavyesi (`KROWS_EN`/`KROWS_TR`) — Türkçe modda gerçek Türkçe Q
  dizilimi (ğ ü ı ş ö ç eklenmiş).
- **Geçmiş sistemi**: `localStorage.typeforge_history_v1`, her oyun sonrası otomatik kayıt.
  Geçmiş panelinde WPM/doğruluk grafiği, oyun listesi, tek tek oyuna tıklayınca o oyunun tam
  sonuç ekranı (harf bazlı hata dökümü dahil) açılıyor. Dışa/içe aktarma (JSON dosya) var.
- **Arka plan görselleri**: Kod içinde üretilen SVG klavye deseni (ana ekran) ve grafik/saat
  deseni (geçmiş sekmesi arkası). Kullanıcı kendi fotoğrafını da yükleyebiliyor (canvas ile
  küçültülüp localStorage'a yazılıyor). Ayarlar panelinde "Arka Plan" bölümü.
- **Üç katmanlı kalıcı hafıza**: (1) `localStorage` — hızlı ama tarayıcı silerse gider.
  (2) Claude hesabına bağlı sunucu hafızası (`window.claude.use('db')`/`('user')`) — SADECE
  claude.ai'de yayınlanan artifact linkinde çalışır, indirilen dosyada çalışmaz. (3) Kullanıcının
  seçtiği bir yedek dosyasına otomatik yazma (File System Access API, sadece Chrome/Edge'de,
  sadece indirilen dosya modunda). Ayrıca elle "yedek al / geri yükle" JSON dosyası var.
  `buildSnapshot()`/`applySnapshot()`, `CFG_KEYS` listesi bu sistemin merkezinde.
- **Ayarlar paneli bölümleri**: Dil, Görünüm (tema/imleç), Ses, Görüntü (kör mod dahil — metni
  bulanıklaştırıp ezbere/dokunmadan yazma pratiği yaptırıyor), Arka Plan, Hafıza.

## ŞU ANDA EKSİK OLAN, SIRAYLA YAPILACAKLAR

Kullanıcı net bir sıra istedi: **önce FAZ 1, bitmeden FAZ 2'ye geçilmesin, FAZ 2 oturmadan
FAZ 3'e geçilmesin.** Her fazdan önce kullanıcıdan onay alınmalı, sora sora ilerlenmeli —
kullanıcı acele etmiyor, token/süre önemli değil, önemli olan doğru yapmak.

### FAZ 1 — Harf kapsama garantisi (HENÜZ BAŞLANMADI)
- Kapsam: **hem Türkçe hem İngilizce**, "özel harfler" modunda.
- Kural: kullanıcı N tane harf seçtiyse, o **oturumun tamamında** (tek ekranda değil, süre/kelime
  sayısı bitene kadar yazdığı tüm metinde) seçilen harflerin **hepsi en az bir kez** geçmeli.
- Çok kısa oturumlarda (örn. 10 saniye gibi çok az süre/kelime) bu kural uygulanmasın —
  fiziksel olarak sığmayabilir, kullanıcı bunu istemiyor.
- Zor/nadir harfler (q, z, j, ğ, ı gibi) metnin başına doğru yerleştirilsin ki yavaş yazan biri
  de süre dolmadan hepsine ulaşsın.
- Bu faz **yapay zekâ gerektirmiyor**, saf algoritma/kelime seçimiyle çözülecek.

### FAZ 2 — Yapay zekâ destekli anlamlı Türkçe metin (FAZ 1 bitmeden başlanmayacak)
- Kapsam: **sadece Türkçe**. İngilizce özel harfler modu şu anki (gerçek kelime listesinden
  rastgele seçim) haliyle kalacak, değiştirilmeyecek.
- Şart: çoğu/tüm harf seçiliyken metin **anlamlı** olsun (cümle değil ama bütün olarak anlamlı
  bir metin — rastgele kelime yığını değil). Az harf seçiliyse (örn. 10 harf) anlamlılık şartı
  yok, eski sistem kalsın.
- **Mimari karar**: Kullanıcının kendi ücretsiz Gemini API anahtarı kullanılacak. Uygulama açıkken
  (sekme açık, arka planda veya oyun sırasında) sessizce Gemini'den yeni metinler isteyip bir
  kütüphaneye (localStorage/IndexedDB) ekleyecek — kullanıcı HİÇBİR ZAMAN metin için beklemeyecek,
  her zaman önceden hazırlanmış bir metin kuyruktan anında verilecek.
  - Üretilen her metin kütüphaneye kaydedilir, en uzun süredir kullanılmayan önce gösterilir →
    zamanla tekrar neredeyse hiç olmaz.
  - Gemini'den gelen metni **basit JS kodu** denetler (ikinci bir yapay zekâ DEĞİL): seçilen
    harflerin hepsi var mı, uzunluk yeterli mi, Türkçe mi. Eksikse ya Gemini'den düzeltme
    istenir ya da kod eksik harfleri kısa gerçek kelimelerle tamamlar.
  - **Yedek havuz şart**: API anahtarı yoksa, internet yoksa veya Gemini hata verirse (örn. 503)
    uygulama ANINDA küçük, önceden hazır (kod içine gömülü) bir yedek metin havuzuna düşer.
    Kullanıcı asla "yükleniyor" ekranında beklemez.
  - Ağır vurgu isteklerinde (örn. `/` satır başına 10 kez) **öncelik sayıyı tutturmakta**,
    anlam elden geldiğince korunur (örn. "gün/gece" gibi doğal ikililer denenir), olmazsa
    kalan kısım rastgele dağıtılır.
- **Yeni ayar bölümü gerekiyor**: Ayarlar panelinde "Yapay Zekâ" diye yeni bir bölüm açılıp
  içine **API Endpoint**, **API Key** (şifre/password tipi input), **Model adı** metin kutuları
  eklenecek (önceki bir sohbette yapılan roleplay/hikâye uygulamasındaki ayar deseniyle aynı
  mantık). API anahtarı SADECE `localStorage`'da tutulacak — hesap hafızasına, otomatik yedek
  dosyasına veya dışa aktarılan JSON'a ASLA yazılmayacak (gizlilik).
- **Önemli kısıt**: Gemini çağrısı sadece **indirilen/standalone dosyada** çalışır. claude.ai
  üzerinde yayınlanan artifact linki dış sitelere ağ isteği atamıyor (CSP kısıtı) — o linkte
  her zaman yedek havuz kullanılmalı, hata değil.

### FAZ 3 — Metin türleri (FAZ 2'nin motoru oturmadan başlanmayacak)
- Tür listesi (kesinleşti, **yeni tür eklenmeyecek, zorluk seviyesi de eklenmeyecek**):
  dram, romantik, macera, aksiyon, bilim kurgu, fantastik, gerilim, hafif korku,
  polisiye/gizem, komedi, tarih, doğa ve bilim, teknoloji, günlük/mektup, felsefe,
  motivasyon, seyahat, yemek tarifi, spor, masal/fabl, haber, karışık (~22 tür).
- Her tür için **kod içine gömülü ~8 tohum metin** (Türkçe, özgün, telif sorunu olmayan)
  yazılacak — bu iş Claude tarafından (muhtemelen birkaç mesaja bölünerek) yapılacak, kullanıcı
  tek tek yazmayacak. Toplam ~175 metin civarı. Bu sayede API anahtarı hiç olmasa/çalışmasa bile
  uygulama tür başına makul çeşitlilikle çalışır.
  Gemini aktifken bu tohum metinlerin üzerine, türe göre etiketlenmiş şekilde kütüphane büyümeye
  devam eder.

## SABİTLENMİŞ KARARLAR (tekrar tartışılmasın)
1. Kapsama "ilk ekranda hepsi görünsün" değil, "oturum boyunca hepsine değinilsin" demek.
2. Çok kısa süre/kelime sayısında kapsama kuralı devreye girmez.
3. Ağır vurguda öncelik SAYI, ikinci öncelik anlam, en son çare rastgele dağıtım.
4. Tür listesine ekleme/çıkarma yok, zorluk seviyesi yok.
5. Az harf seçiliyken metin anlamlı olmak zorunda değil (eski rastgele sistem kalır).
6. Hiç sembol/rakam/noktalama seçilmemiş ve büyük harf tuşuna basılmamışsa → metin küçük harfli
   ve noktalamasız olur.
7. Anlamlı-metin + yapay zekâ işi SADECE Türkçe için. İngilizce dokunulmaz.
8. Yapay zekâ kısmı sadece indirilen dosyada çalışır, claude.ai linkinde yedek havuz kullanılır.
9. API anahtarı asla bulut/yedek/dışa aktarmaya karışmaz, sadece o tarayıcıda kalır.
10. Sıra: FAZ 1 → FAZ 2 → FAZ 3. Aradan atlanmaz, her fazdan önce kullanıcıya soru sorulup onay
    alınır.

## YENİ SOHBETTE İLK MESAJ NASIL OLMALI
Kullanıcı güncel `TypeForge.html` dosyasını ve bu özeti ekleyip şöyle bir şey yazabilir:
"Ekli TypeForge.html üzerinde çalışıyoruz, ekli özet dosyasını oku. Şu an FAZ 1'deyiz
(harf kapsama garantisi), onu yapalım." — Yeni sohbetteki Claude bu dosyayı okuyup doğrudan
FAZ 1'e başlamalı, baştan tasarım tartışmasına girmemeli (tasarım zaten yukarıda net).
