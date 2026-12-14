# Mimari

| Bileşen | Sorumluluk |
| --- | --- |
| `src/simulation/colony.ts` | İşçi görevleri, tünel grafiği, eğri boyunca hareket, yiyecek, yumurta ve büyüme |
| `src/simulation/terrain.ts` | Tepeler, toprağın tabakaları, kökler, taşlar ve yüzey dokusu |
| `src/simulation/exhibit.ts` | Tüneller, oda işaretleri, karıncalar, ortam parçacıkları, görünüm modları ve isabet testi |
| `src/Scene.tsx` | Canvas yaşam döngüsü, kamera, işaretçi ve animasyon |
| `src/App.tsx` | Kontroller, seçim ayrıntıları, koloni bilgileri ve ayarlar |
| `src/ambient.ts` ve `src/settings.ts` | Sentezlenmiş ses, kullanıcı tercihleri ve güvenli varsayılanlar |
| `src-tauri` | Windows penceresi, pencere durumu, sistem tepsisi, yetkiler ve paketleme |

## Simülasyon

Yuva, odalar ve eğri tünellerden oluşan yönsüz bir grafiktir. Çalışan işçiler rol ve durumlarına göre bir hedef seçer. Yüzeye çıkan toplayıcılar varışta bir yiyecek parçası ayırır. Stok ancak toplayıcı depoya döndüğünde artar. Larvalar, belirli bir gelişim süresi ve stok maliyetinden sonra yeni işçilere dönüşebilir. Kazı ve teslimat birlikte ilerledikçe yeni bağlantılar açılır.

## Çizim ve durum

Tohumlanmış prosedürel arazi bir kez çizilir. Açık tüneller ve odalar, koloni evresi değiştiğinde statik katmana yeniden çizilir. Canlı varlıklar hareketli katmandadır. Arayüz sayacı animasyon döngüsünden daha seyrek yenilenir. Canvas çözünürlüğü ekran ölçeğini en fazla 2× kullanır. Belge gizlenince çizim ve simülasyon adımı atlanır.

Tercihler WebView yerel deposunda saklanır ve yüklenirken tek tek doğrulanır. Pencere durumu Tauri eklentisiyle tutulur. Koloni varlıkları bellekte yaşar ve uygulama açıldığında seçili deneyim yeniden başlar. Ortam sesi, Web Audio üzerinden yerel olarak sentezlenir.

## Görsel kimlik

Başlıktaki logo, uygulama kısayolu, Windows pencere ikonu ve sistem tepsisi aynı kesit işaretini kullanır. İşaret, arayüzün zeytin yeşili tonunu, sahnenin toprak katmanlarını ve oda ağının dallanan geometrisini taşır. Kaynak SVG, Windows ICO ve PNG boyutlarının üretim girdisidir. Arazi, karınca çizimleri ve sesler uygulama kodunda üretilir.
