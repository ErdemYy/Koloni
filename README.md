<div align="center">

# Koloni

### Living Ant Colony Simulator

Koloni, yeraltı kesitini yaşayan bir ekosistem gibi izleyebileceğin, Tauri ve React ile geliştirilmiş Windows masaüstü simülasyonudur.

[![Windows](https://img.shields.io/badge/platform-Windows-2563eb?style=flat-square&logo=windows)](https://github.com/ErdemYy/Koloni/releases)
[![Tauri](https://img.shields.io/badge/Tauri-2-24c8db?style=flat-square&logo=tauri)](https://tauri.app/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)

</div>

![Koloni yeraltı kesiti](docs/Koloni.png)

## Genel bakış

Koloni, küçük bir koloninin yüzey ile yuva arasındaki günlük ritmini gözlemleme deneyimi sunar. İşçiler yiyecek arar, bulduklarını depoya taşır, larvalara bakar ve yeni bağlantılar açar. Kraliçe ana odada kalır, yumurtalar zamanla gelişir ve koloni teslimat ile kazı ilerledikçe büyür.

## Özellikler

- Prosedürel toprak kesiti, kökler, taşlar, otlar ve yüzey kaynakları
- Hedef odaklı işçi davranışları ve yiyecek taşıma döngüsü
- Kraliçe, larva, yiyecek deposu, dinlenme ve kazı odaları
- Doğal, Gözlem, Gece, Belgesel ve Odak görünümleri
- Yüzeye yiyecek bırakma, karınca/oda seçme, yakınlaştırma ve kaydırma
- ×0,5, ×1, ×2, ×4 hızları, duraklatma ve yerel ayar saklama
- Web Audio ile düşük yoğunluklu ambient ortam sesi
- Windows sistem tepsisi, tam ekran ve pencere durumu hatırlama
- Arayüzle uyumlu özgün Koloni ikonu ve NSIS kurulum paketi

## Windows'ta çalıştırma

- [Koloni.exe](src-tauri/target/release/Koloni.exe) dosyasını doğrudan aç.
- Kurulum paketi için [NSIS çıktı klasörüne](src-tauri/target/release/bundle/nsis) bak.
- Masaüstü uygulaması Windows WebView2 Runtime kullanır.

Son yayın çıktısı `src-tauri/target/release/` altında oluşturulur. GitHub Actions ile yayınlanan paketler için Releases sekmesini kullan.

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

## Proje yapısı

| Dizin | Sorumluluk |
| --- | --- |
| `src/simulation` | Koloni varlıkları, davranışlar, arazi ve Canvas çizimi |
| `src/App.tsx` | Masaüstü arayüzü, kontroller ve gözlem paneli |
| `src/Scene.tsx` | Kamera, yakınlaştırma, kaydırma ve animasyon döngüsü |
| `src-tauri` | Windows pencere kabuğu, tepsi, ikon ve paketleme |
| `docs` | Mimari, final raporu ve ekran görüntüsü |

## Yayın akışı

GitHub deposu herkese açıktır. `Publish Koloni` workflow'u GitHub sunucularında her gün çalışır ve 17 Aralık 2026 tarihinde `scheduled/koloni-release` dalını `main` ile birleştirir. Bu akış bilgisayarın açık olmasını gerektirmez. Planın ayrıntıları ve doğrulama notları [FINAL_REPORT.md](docs/FINAL_REPORT.md) içinde bulunur.

## Yayın akışı

GitHub deposu, bilgisayar kapalıyken de çalışabilen GitHub Actions akışıyla hazırlanmıştır. Projenin tam kaynak kodu `scheduled/koloni-release` dalında tutulur. `Publish Koloni` workflow'u her gün kontrol eder ve 17 Aralık 2026'da bu dalı `main` ile birleştirir. İşlem tamamlandığında Actions geçmişinden doğrulanabilir.

Bu tarih tek seferlik yayın kapısıdır. Workflow'u GitHub Actions sayfasından elle çalıştırmak, tarih gelmeden yalnızca bekleme durumunu raporlar.
