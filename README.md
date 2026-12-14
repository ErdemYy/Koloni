# Koloni

Koloni, bir karınca yuvasını canlı yeraltı kesiti olarak gösteren çevrimdışı Windows uygulamasıdır. Toplayıcıları, kraliçeyi, larva bakımını ve genişleyen tünel ağını izleyebilirsin.

## Windows'ta çalıştırma

- [Koloni.exe](src-tauri/target/release/Koloni.exe) dosyasını doğrudan aç.
- Kurulum paketi için [NSIS çıktı klasörüne](src-tauri/target/release/bundle/nsis) bak.
- Masaüstü uygulaması Windows WebView2 Runtime kullanır.

## Kontroller

- Kesitteki bir karıncayı veya odayı seçerek ayrıntılarını aç. Yuva ağı listesinden odalara da erişebilirsin.
- **Yiyecek bırak** seçeneğini açıp yüzeye tıkla. Toplayıcılar parçaları depoya götürür.
- Fare tekerleğiyle yakınlaş, sürükleyerek gezin veya nişangâh düğmesiyle kesiti ortala.
- Boşluk tuşuyla duraklat veya devam et. Kontrol çubuğunda ×0,5, ×1, ×2 ve ×4 hızları bulunur.
- Doğal, Gözlem, Gece ve Belgesel görünümleri kesitin renklerini ve bilgi katmanını değiştirir. Odak görünümü yan paneli gizler.
- **Yeni koloni** menüsünden beş başlangıç deneyiminden birini seç. Görünüm, ses, hız, deneyim, yakınlaştırma ve pencere bilgileri yerel olarak hatırlanır.

## Geliştirme

Tauri 2, Rust, React, TypeScript, Vite, Canvas 2D ve Web Audio kullanılır. Windows masaüstü derlemesi için Node.js, Rust MSVC, Microsoft C++ Build Tools ve WebView2 gerekir.

```powershell
npm ci
npm run tauri dev
npm run tauri build
```

`npm run dev` web arayüzünü tek başına açar. `npm run build` TypeScript denetimini ve web üretim derlemesini çalıştırır. `npm run tauri build -- --no-bundle` kurulum paketi oluşturmadan EXE üretir.

İkon kaynağı değiştiğinde şu komutu çalıştır:

```powershell
npm run tauri icon -- public/branding/koloni.svg
```

Teknik yapı için [mimari notlarına](docs/ARCHITECTURE.md) bak.

## Yayın akışı

GitHub deposu, bilgisayar kapalıyken de çalışabilen GitHub Actions akışıyla hazırlanmıştır. Projenin tam kaynak kodu `scheduled/koloni-release` dalında tutulur. `Publish Koloni` workflow'u her gün kontrol eder ve 17 Aralık 2026'da bu dalı `main` ile birleştirir. İşlem tamamlandığında Actions geçmişinden doğrulanabilir.

Bu tarih tek seferlik yayın kapısıdır. Workflow'u GitHub Actions sayfasından elle çalıştırmak, tarih gelmeden yalnızca bekleme durumunu raporlar.
