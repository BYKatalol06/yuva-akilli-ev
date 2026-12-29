// Panel sayfası: adresteki #ada göre doğru ekranı açar, bilgisayar ve telefon görünümünü yönetir.
{
  // [adres, telefon ekranı, web ekranı, telefon listesindeki adı, grup]
  const ROUTES = [
    ['panel', 'Mobile-Home', 'Main', 'Ana sayfa', 'Günlük kullanım'],
    ['odalar', 'Mobile-Rooms', 'Web-Rooms', 'Odalar', 'Günlük kullanım'],
    ['oda', 'Mobile-Room', 'Web-Rooms', 'Oda', 'Günlük kullanım'],
    ['isik', 'Mobile-Light', 'Web-Rooms', 'Işık', 'Günlük kullanım'],
    ['klima', 'Mobile-Climate', 'Web-Rooms', 'Klima', 'Günlük kullanım'],
    ['enerji', 'Mobile-Energy', 'Web-Energy', 'Enerji', 'Günlük kullanım'],
    ['otomasyon', 'Mobile-Automations', 'Web-Automations', 'Otomasyonlar', 'Otomasyon'],
    ['otomasyon-duzenle', 'Mobile-Automation', 'Web-Automations', 'Otomasyon kurma', 'Otomasyon'],
    ['etkinlik', 'Mobile-Activity', 'Web-Activity', 'Etkinlik', 'Otomasyon'],
    ['guvenlik', 'Mobile-Security', 'Web-Security', 'Güvenlik', 'Güvenlik'],
    ['kamera', 'Mobile-Camera', 'Web-Security', 'Kamera', 'Güvenlik'],
    ['acil-durum', 'Mobile-Alert', 'Web-Alert', 'Acil durum', 'Güvenlik'],
    ['baglanti', 'Mobile-Offline', 'Web-Connection', 'Bağlantı', 'Güvenlik'],
    ['bildirimler', 'Mobile-Notifications', 'Main', 'Bildirimler', 'Güvenlik'],
    // Bir web ekranı birden çok adrese bağlıysa ilk satır geçerlidir; ayarlar bu yüzden kurulumdan önce
    ['ayarlar', 'Mobile-Profile', 'Web-Settings', 'Profil ve ayarlar', 'Kurulum ve hesap'],
    ['giris', 'Mobile-Login', 'Main', 'Giriş yap', 'Kurulum ve hesap'],
    ['kurulum', 'Mobile-Onboarding', 'Web-Settings', 'İlk kurulum', 'Kurulum ve hesap'],
    ['bos-ev', 'Mobile-Empty', 'Main', 'Henüz cihaz yok', 'Kurulum ve hesap'],
    ['cihaz-ekle', 'Mobile-AddDevice', 'Web-Rooms', 'Cihaz ekleme', 'Kurulum ve hesap']
  ];
  const $ = id => document.getElementById(id);
  const narrow = matchMedia('(max-width: 859px), (max-height: 500px)');
  let view = null;
  try { view = sessionStorage.getItem('yuva-gorunum'); } catch (e) {}
  if (!view) view = narrow.matches ? 'mobil' : 'web';

  const slugOf = name => (ROUTES.find(r => r[1] === name) || ROUTES.find(r => r[2] === name) || ROUTES[0])[0];
  // Adres "#oda" ya da görünümü de seçen "#telefon/oda", "#bilgisayar/odalar" olabilir
  const slugNow = () => location.hash.replace(/^#((telefon|bilgisayar)\/)?/, '');
  const current = () => ROUTES.find(r => r[0] === slugNow()) || ROUTES[0];
  const save = () => { try { sessionStorage.setItem('yuva-gorunum', view); } catch (e) {} };
  function takeView() {
    const m = location.hash.match(/^#(telefon|bilgisayar)\//);
    if (!m) return;
    view = m[1] === 'telefon' ? 'mobil' : 'web';
    save();
    // Seçim yapıldı, adres sadeleşsin ki sonradan görünüm değiştirilirse yenileyince geri dönmesin
    try { history.replaceState(null, '', '#' + slugNow()); } catch (e) {}
  }
  let after = null;

  const groups = [...new Set(ROUTES.map(r => r[4]))];
  $('liste').innerHTML = `<a href="${APP.planner}">${T('Oda tasarla')}</a>` + groups.map(g => `<h2>${T(g)}</h2>` + ROUTES.filter(r => r[4] === g).map(r => `<a href="#${r[0]}">${T(r[3])}</a>`).join('')).join('');
  $('ekran-sec').innerHTML = `<option value="oda-tasarla">${T('Oda tasarla')}</option>` + groups.map(g => `<optgroup label="${T(g)}">` + ROUTES.filter(r => r[4] === g).map(r => `<option value="${r[0]}">${T(r[3])}</option>`).join('') + '</optgroup>').join('');

  function render() {
    const r = current(), name = view === 'mobil' ? r[1] : r[2];
    document.body.dataset.view = view;
    document.querySelectorAll('[data-view]').forEach(b => b !== document.body && b.setAttribute('aria-pressed', b.dataset.view === view));
    document.querySelectorAll('#liste a').forEach(a => a.getAttribute('href') === '#' + r[0] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('ekran-sec').value = r[0];
    const [file, title] = APP.related[r[0]];
    $('ilgili').href = file; $('ilgili').textContent = APP.relatedLabel + title;
    // Görünüm değişince temiz bir kutu: telefon ve web ekranlarının ölçüleri farklı
    if ($('kutu').dataset.kind !== view) { const k = $('kutu').cloneNode(false); if ($('kutu')._screen) $('kutu')._screen.stop(); $('kutu').replaceWith(k); k.dataset.kind = view; }
    Yuva.open($('kutu'), name, {
      page: view === 'web',
      link: to => { const n = to.replace(/(-Dark)?\.dc\.html.*$/, ''); return n.startsWith('#') ? n : '#' + slugOf(n); },
      onGo(next, jump) {
        const slug = slugOf(next);
        after = jump;
        if (slugNow() === slug || (!location.hash && slug === 'panel')) render(); else location.hash = slug;
      }
    }).then(() => {
      document.title = T(Yuva.screens[name].title.replace(/^Web · |^Mobil · /, '')) + ' | ' + APP.name;
      if (after) { after(); after = null; }
    }, () => { $('kutu').textContent = T('Ekran yüklenemedi. Sayfayı yenileyin.'); });
  }

  // Üst çubuktaki tema düğmesi, Ayarlar ekranındaki seçimle hep aynı durumu gösterir
  const showTheme = () => $('tema').setAttribute('aria-pressed', Yuva.isDark());
  $('tema').onclick = () => Yuva.setTheme(!Yuva.isDark(), true);
  new MutationObserver(showTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  showTheme();

  addEventListener('hashchange', () => { takeView(); scrollTo(0, 0); render(); });
  $('ekran-sec').addEventListener('change', e => {
    // Oda tasarlama ayrı bir sayfadır; geri dönülünce liste eski ekranı göstersin
    if (e.target.value === 'oda-tasarla') { e.target.value = current()[0]; location.href = APP.planner; } else location.hash = e.target.value;
  });
  document.querySelector('.switch').addEventListener('click', e => {
    if (!e.target.dataset.view) return;
    view = e.target.dataset.view;
    save();
    render();
  });
  takeView();
  render();
}
