# Yuva

Akıllı ev web sitesi. Grafik Animasyon 1 dersinin finalinde Photoshop ile hazırlanan web ve mobil arayüzün çalışan hali. Türkçe ve İngilizce, telefon, tablet ve masaüstü uyumlu.

Yuva bir öğrenci tasarım projesidir, gerçek bir marka veya ürün değildir.

**Canlı adres:** yayına alınınca eklenecek

## Teknolojiler

- HTML, CSS ve JavaScript. Hazır tema, framework ya da paket kullanılmadı.
- Sayfaları kuran küçük bir Node.js betiği (`build.js`)
- Yazı tipleri: Space Grotesk ve Inter (SIL Open Font License), WOFF2
- Görseller: WebP

## Kurulum

Node.js 22 veya üstü yeterli, paket kurmak gerekmez.

```bash
npm run dev      # http://localhost:4820, dosya değişince yeniden kurar
npm run build    # siteyi public/ klasörüne kurar
npm run check    # taşma, dokunma alanı, başlık sırası, menü ve dil denetimi (dev açıkken, Chrome gerekir)
```

## Klasörler

| Yer | İçinde ne var |
|---|---|
| `src/css/1-tokens.css` | Stil rehberi: renk, yazı, boşluk ve köşe değerleri |
| `src/components.js` | Bir kez yazılıp her sayfada kullanılan parçalar: menü, sayfa altı, buton, kart |
| `src/pages/` | Sayfalar. Her metnin Türkçesi ve İngilizcesi yan yana durur |
| `src/site.js` | Sayfa adresleri ve ortak veriler |
| `design/` | Tasarımdaki yazı tipleri ve fotoğraflar |
| `tools/` | Yazı tipi ve görsel küçültme, deneme sunucusu, denetim |
