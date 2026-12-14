# Teslim raporu

Koloni 1.0.0, Windows x64 için yerel olarak derlendi. Kurulum gerektirmeden açılan EXE ve NSIS kurulum paketi üretildi.

- [Koloni.exe](../src-tauri/target/release/Koloni.exe)
- [Koloni_1.0.0_x64-setup.exe](../src-tauri/target/release/bundle/nsis/Koloni_1.0.0_x64-setup.exe)
- [Windows uygulamasının ekran görüntüsü](Koloni.png)
- [Windows uygulama ikonu](../src-tauri/icons/icon.ico)
- [İkonun kaynak çizimi](../public/branding/koloni.svg)

## Uygulama

Yuva kesitinde toprak katmanları, kökler, yüzey bitkileri, düzensiz kazılmış tüneller ve işlevlerine göre ayırt edilebilen odalar bulunur. Karıncalar görevlerine göre yuvada dolaşır, yüzeyden yiyecek toplar, depoya taşır, larva bakımına katılır veya kazı yapar. Yumurta gelişimi ve yiyecek stoku işçi sayısını etkiler. Kazı ve teslimat arttıkça yeni bağlantılar görünür ve odalar açılır.

Tünel ve oda biçimleri önceden tasarlanmış bir kesit ağından gelir. Yuva seçili deneyimle yeniden başlar. Tercihler ve pencere bilgileri cihazda saklanır. Pencere yeniden boyutlandırılabilir. Tam ekran ve sistem tepsisinden açma/gizleme işlevleri vardır. Ortam sesi yerel olarak sentezlenir.

Toprak kesiti simülasyonu ve ikon aynı zeytin yeşili, sıcak toprak tonları ve altın vurguları kullanır. İkon uygulama başlığına, Windows EXE kaynağına, kurulum paketine ve tepsiye bağlandı.

## Doğrulama

- TypeScript, Vite üretim derlemesi, Rust release derlemesi ve NSIS paketlemesi tamamlandı.
- Windows EXE açıldı. Yerel WebView oturumunda duraklatma, ×4 ve ×1 hızları, kraliçe odası seçimi, yakınlaştırma ve ortalama, yüzeye yiyecek bırakma, görünüm menüsü, ses tercihleri, tam ekran, odak görünümü ve yeni koloni akışı denendi.
- Masaüstündeki Koloni kısayolunun özel ikonu kullandığı ve uygulamayı açtığı doğrulandı.
- Sekiz tohumla 15'er dakikalık benzetim çalıştırıldı. Her koşuda işçiler depoya yiyecek teslim etti, çalışan nüfus arttı ve yuva son genişleme evresine ulaştı.
- Yeni bir makinede kurulum, sesin fiziksel çıkıştan dinlenmesi ve farklı donanımlarda FPS ölçümü yapılmadı.
