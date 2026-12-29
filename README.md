# Yuva

Akıllı ev web sitesi. Grafik Animasyon 1 dersinin finalinde Photoshop ile hazırlanan web ve mobil arayüzün çalışan hali. Türkçe ve İngilizce, telefon, tablet ve masaüstü uyumlu.

Yuva bir öğrenci tasarım projesidir, gerçek bir marka veya ürün değildir.

**Canlı adres:** https://yuva-akilli-ev-one.vercel.app

## Neler var

- **Mağaza:** ürün listesi (süzme), yedi ürün sayfası, tarayıcıda duran sepet
- **Çözümler, Destek, İletişim** (doğrulamalı form), Hakkımızda, Gizlilik, Çerezler, 404
- **Rehber:** kaynaklı 12 yazı ve 39 terimlik sözlük. Her yazının yanında konuyla ilgili çalışan bir uygulama ekranı durur
- **Yuva uygulaması:** örnek bir evi yöneten 19 ekran, bilgisayar ve telefon görünümü
- **Oda tasarla:** odayı 2D çizip 3D gezme aracı
- **Açık ve koyu tema:** üst menüdeki düğmeyle değişir. Seçim tarayıcıda durur, uygulama ekranlarında da geçerlidir

## Teknolojiler

- HTML, CSS ve JavaScript. Hazır tema, framework ya da paket kullanılmadı.
- Sayfaları kuran küçük bir Node.js betiği (`build.js`)
- Yazı tipleri: Space Grotesk ve Inter (SIL Open Font License), WOFF2
- Görseller: WebP

## Kurulum

Node.js 22 veya üstü yeterli, paket kurmak gerekmez.

```bash
npm run dev        # http://localhost:4820, dosya değişince yeniden kurar
npm run build      # siteyi public/ klasörüne kurar
npm run check      # taşma, dokunma alanı, başlık sırası, bağlantı, menü ve dil denetimi
npm run check:app  # uygulama ve Oda tasarla: hata, taşma, çevrilmemiş metin
npm run check:a11y # yazı kontrastı ve etiketler (açık ve koyu tema)
npm run check:seo  # başlık, açıklama, dil eşleri, JSON-LD ve site haritası
```

Denetimler için `npm run dev` açık olmalı ve bilgisayarda Chrome bulunmalıdır.

## Yayın

Site Vercel'de yayınlanır, ayarları `vercel.json` dosyasındadır. Site haritası, paylaşım görselleri ve dil bağlantıları gerçek adresi `VERCEL_PROJECT_PRODUCTION_URL` değişkeninden alır. Başka bir adres için `SITE_URL` verilir.

## Klasörler

| Yer | İçinde ne var |
|---|---|
| `src/css/1-tokens.css` | Stil rehberi: renk, yazı, boşluk ve köşe değerleri |
| `src/css/10-dark.css` | Koyu temanın renkleri |
| `src/components.js` | Bir kez yazılıp her sayfada kullanılan parçalar: menü, sayfa altı, buton, kart |
| `src/pages/` | Sayfalar. Her metnin Türkçesi ve İngilizcesi yan yana durur |
| `src/guides/` | 12 yazı ve sözlük, `tr` ve `en` klasörlerinde |
| `src/app/` | Uygulama ve Oda tasarla. Ekranlar Türkçe yazılır, `en.js` sözlüğü ile `dil.js` İngilizceye çevirir |
| `src/site.js` | Sayfa adresleri ve ortak veriler |
| `src/seo.js` | Arama ve paylaşım bilgileri: `sitemap.xml`, `robots.txt`, `llms.txt`, JSON-LD, Open Graph |
| `design/` | Tasarımdaki yazı tipleri ve fotoğraflar |
| `tools/` | Yazı tipi ve görsel küçültme, deneme sunucusu, denetim |

## Görsel kaynakları

Ana sayfa, ürün ve iletişim fotoğrafları Unsplash'ten, çekenleri Hakkımızda sayfasında yazıyor. Yazılardaki fotoğraflar Wikimedia Commons'tan alındı. Adları, çekenleri ve lisansları `design/photo-credits.json` dosyasında ve sitedeki Hakkımızda sayfasında. Oda tasarla'daki yüzey ve eşya modelleri Poly Haven'dan (CC0).
