// Menüdeki "Arayüzler": uygulamanın bütün ekranları. [adres, Türkçe, İngilizce]; adresler src/app/panel.js ile aynıdır.
const desktop = [
  ['panel', 'Kontrol paneli', 'Control panel'], ['odalar', 'Odalar ve cihazlar', 'Rooms and devices'], ['otomasyon', 'Otomasyonlar', 'Automations'],
  ['enerji', 'Enerji', 'Energy'], ['guvenlik', 'Güvenlik', 'Security'], ['etkinlik', 'Etkinlik', 'Activity'],
  ['acil-durum', 'Acil durum', 'Emergency'], ['baglanti', 'Bağlantı durumu', 'Connection status'], ['ayarlar', 'Ayarlar', 'Settings']
];
const phone = [
  ['panel', 'Ana sayfa', 'Home'], ['odalar', 'Odalar', 'Rooms'], ['oda', 'Oda', 'Room'], ['isik', 'Işık', 'Light'], ['klima', 'Klima', 'Climate'],
  ['enerji', 'Enerji', 'Energy'], ['otomasyon', 'Otomasyonlar', 'Automations'], ['otomasyon-duzenle', 'Otomasyon kurma', 'Create automation'], ['etkinlik', 'Etkinlik', 'Activity'],
  ['guvenlik', 'Güvenlik', 'Security'], ['kamera', 'Kamera', 'Camera'], ['acil-durum', 'Acil durum', 'Emergency'], ['baglanti', 'Bağlantı', 'Connection'],
  ['bildirimler', 'Bildirimler', 'Notifications'], ['ayarlar', 'Profil ve ayarlar', 'Profile and settings'], ['giris', 'Giriş yap', 'Sign in'],
  ['kurulum', 'İlk kurulum', 'First setup'], ['bos-ev', 'Henüz cihaz yok', 'No devices yet'], ['cihaz-ekle', 'Cihaz ekleme', 'Add device']
];
module.exports = { desktop, phone };
