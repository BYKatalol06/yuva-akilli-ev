// Yazı sayfaları: çalışan telefon ekranı ve enerji yazısındaki hesap
{
  const phone = document.querySelector('.phone');
  new ResizeObserver(() => phone.style.setProperty('--s', phone.clientWidth / 390)).observe(phone);
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    Yuva.open(phone.firstElementChild, phone.dataset.screen).catch(() => { phone.firstElementChild.textContent = T('Ekran yüklenemedi. Sayfayı yenileyin.'); });
  }, { rootMargin: '300px' });
  near.observe(phone);

  const form = document.getElementById('hesap');
  if (form) {
    const fields = ['c-fatura', 'c-ay', 'c-fiyat'].map(id => document.getElementById(id)), out = document.getElementById('c-sonuc');
    const money = n => Math.round(n).toLocaleString(Dil.locale) + ' TL', years = n => n.toLocaleString(Dil.locale, { maximumFractionDigits: 1 });
    try { (JSON.parse(localStorage.getItem('yuva-hesap')) || []).forEach((v, i) => { fields[i].value = v; }); } catch (e) {}
    const calc = () => {
      const [bill, months, price] = fields.map(f => Number(f.value));
      try { localStorage.setItem('yuva-hesap', JSON.stringify(fields.map(f => f.value))); } catch (e) {}
      if (!(bill > 0) || !(months >= 1 && months <= 12) || !(price >= 0)) { out.textContent = T('Fatura sıfırdan büyük, ay sayısı 1 ile 12 arasında olmalı.'); return; }
      const low = bill * months * 0.10, high = bill * months * 0.12, a = years(price / high), b = years(price / low);
      const pays = !price ? 'Cihaz ücretsizse ilk aydan kazanırsınız.' : a === b ? `Cihaz kendini yaklaşık ${a} yılda öder.` : `Cihaz kendini ${a} ile ${b} yıl arasında öder.`;
      // Sayılar zaten sayfanın dilinde; yalnızca cümle çevrilir
      const say = Dil.on ? (!price ? 'If the device is free, you save from the first month.' : a === b ? `The device pays for itself in about ${a} years.` : `The device pays for itself in ${a} to ${b} years.`) : pays;
      out.innerHTML = `<b>${Dil.on ? `Between ${money(low)} and ${money(high)} a year` : `Yılda ${money(low)} ile ${money(high)} arası`}</b><span>${say}</span>`;
    };
    form.addEventListener('input', calc);
    form.addEventListener('submit', e => e.preventDefault());
    calc();
  }
}
