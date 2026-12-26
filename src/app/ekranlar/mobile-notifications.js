// Mobil · Bildirimler — kaynak/ekranlar/Mobile-Notifications.dc.html dosyasından üretildi, elle değiştirmeyin.
Yuva.define("Mobile-Notifications", {
  title: "Bildirimler",
  actor: 'Siz telefondan',
  css: "\n.th{--bg:#F3F4F1;--card:#FFFFFF;--line:#E3E5E0;--line2:#EEF0EC;--tx:#15171C;--tx2:#3D424C;--mu:#5A606B;--tile:#F0F1EE;--tile2:#F8F9F7;--field:#D5D8D1;--off:#C4C8C0;--tint:#E8EEFF;--ink:#1B3FB0;--link:#2350D8;--wt:#FFF1DF;--wm:#B45309;--gt:#E4F4EA;--gn:#1D7A45;--rt:#FDECEA;--rd:#B42318;--oi:#8A4108;--rl:#F3C7C2;--inv:#15171C;--oninv:#FFFFFF;--hero:#15171C;--onc:#C7D3F5;--onw:#F0D49A;--pend:#9DB0EA;--shadow:rgba(0,0,0,.12)}\n.th.dk{--bg:#0F1115;--card:#1A1D23;--line:#2A2E36;--line2:#23272E;--tx:#F2F3F5;--tx2:#C9CDD4;--mu:#A3A9B4;--tile:#252931;--tile2:#20242B;--field:#3A3F48;--off:#4A4F59;--tint:#1E2A4D;--ink:#A9BCF8;--link:#8FA8F7;--wt:#3A2A15;--wm:#F0A24A;--gt:#173323;--gn:#5CC98A;--rt:#3A1C1A;--rd:#F26B5B;--oi:#F0B36B;--rl:#5A2A26;--inv:#F2F3F5;--oninv:#0F1115;--hero:#252A33;--onc:#2E3D6B;--onw:#5A4220;--pend:#4B5C8F;--shadow:rgba(0,0,0,.5);color-scheme:dark}\na{color:var(--link)}\n.ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}\nbutton,input{font:inherit;color:inherit}\nbutton:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--link);outline-offset:2px}\n.th *{scrollbar-width:none}\n.th *::-webkit-scrollbar{display:none}\n[role=switch]{position:relative}\n[role=switch]::after{content:\"\";position:absolute;inset:-8px -4px}\n",
  html: "<div class=\"th {{themeClass}}\" style=\"width:100%;height:100%;box-sizing:border-box;background:var(--bg);font-family:Inter,system-ui,sans-serif;color:var(--tx);display:flex;flex-direction:column;overflow:hidden\">\n  <div style=\"flex:1;min-height:0;overflow-y:auto;padding:20px 20px 24px;display:flex;flex-direction:column;gap:16px\">\n    <header style=\"display:flex;align-items:center;justify-content:space-between\">\n      <a href=\"{{L.MobileHome}}\" aria-label=\"Geri\" style=\"flex:none;width:44px;height:44px;border-radius:14px;background:var(--card);border:1px solid var(--line);color:var(--tx);display:flex;align-items:center;justify-content:center;box-sizing:border-box\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15 6l-6 6 6 6\"></path></svg></a>\n      <h1 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:19px;font-weight:600\">Bildirimler</h1>\n      <button type=\"button\" onClick=\"{{readAll}}\" style=\"height:44px;padding:0 4px;border:0;background:transparent;color:var(--link);font-size:13px;font-weight:600;cursor:pointer\">Tümünü okundu say</button>\n    </header>\n\n    <div role=\"tablist\" aria-label=\"Filtre\" style=\"display:flex;flex-wrap:wrap;gap:6px\">\n      <sc-for list=\"{{filters}}\" as=\"f\" hint-placeholder-count=\"4\">\n        <button type=\"button\" role=\"tab\" aria-selected=\"{{f.sel}}\" onClick=\"{{f.pick}}\" style=\"height:40px;padding:0 12px;border-radius:20px;border:1px solid {{f.border}};background:{{f.bg}};color:{{f.fg}};font-size:13px;font-weight:600;cursor:pointer\">{{f.label}}</button>\n      </sc-for>\n    </div>\n\n    <sc-for list=\"{{groups}}\" as=\"g\" hint-placeholder-count=\"2\">\n      <section style=\"display:flex;flex-direction:column;gap:8px\">\n        <h2 style=\"margin:0;font-size:13px;font-weight:600;color:var(--mu)\">{{g.title}}</h2>\n        <sc-for list=\"{{g.items}}\" as=\"n\" hint-placeholder-count=\"3\">\n          <a href=\"{{n.href}}\" onClick=\"{{n.go}}\" style=\"background:{{n.bg}};border:1px solid {{n.border}};border-radius:16px;padding:12px 14px;display:flex;gap:12px;text-decoration:none;color:var(--tx)\">\n            <span style=\"width:38px;height:38px;border-radius:12px;background:{{n.iconBg}};color:{{n.iconFg}};display:flex;align-items:center;justify-content:center;flex:none\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" style=\"flex:none;width:18px;height:18px\"><path d=\"{{n.icon}}\"></path></svg></span>\n            <span style=\"flex:1;min-width:0;display:flex;flex-direction:column;gap:3px\">\n              <span style=\"display:flex;justify-content:space-between;gap:8px\"><span style=\"font-size:14px;font-weight:600\">{{n.title}}</span><span style=\"font-size:12px;color:var(--mu);flex:none\">{{n.time}}</span></span>\n              <span style=\"font-size:13px;line-height:1.4;color:var(--tx2)\">{{n.text}}</span>\n            </span>\n          </a>\n        </sc-for>\n      </section>\n    </sc-for>\n    <a href=\"{{L.MobileActivity}}\" style=\"align-self:center;font-size:14px;font-weight:600;text-decoration:none;padding:13px 6px;margin:-13px -6px\">Tüm etkinlik geçmişi</a>\n  </div>\n</div>",
  create: function () {
var I = {
  cam:'M3 7h12v10H3zM15 10l6-3v10l-6-3z',
  lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  auto:'M13 2 4 14h7l-1 8 9-12h-7z',
  battery:'M3 8h16v8H3zM21 11v2',
  energy:'M5 20V11M11 20V5M17 20v-6M3 20h18',
  wifi:'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01'
};
var TONES = {
  sec: ['var(--rt)', 'var(--rd)'], dev: ['var(--wt)', 'var(--wm)'], auto: ['var(--tint)', 'var(--link)'], info: ['var(--tile)', 'var(--tx2)']
};
var ALL = [
  { day: 'Bugün', type: 'auto', title: 'Ön kapı kendiliğinden kilitlendi', text: 'Elif çıktıktan 2 dakika sonra otomatik kilit devreye girdi.', time: '08:12', icon: I.auto, unread: true, href: 'Mobile-Activity.dc.html', ev: 'Bugün 08:12' },
  { day: 'Bugün', type: 'sec', title: 'Hareket algılandı', text: 'Bahçe kamerası hareket algıladı. Kaydı izlemek için dokunun.', time: '07:02', icon: I.cam, unread: true, href: 'Mobile-Camera.dc.html', p: { cam: 'g1' } },
  { day: 'Bugün', type: 'dev', title: 'Pil azaldı', text: 'Banyo su kaçağı sensörünün pili %15.', time: '06:58', icon: I.battery, unread: true, href: 'Mobile-Room.dc.html', room: 'banyo' },
  { day: 'Dün', type: 'dev', title: 'Cihaz çevrimdışı', text: 'Salon hoparlörüne hâlâ ulaşılamıyor.', time: '21:30', icon: I.wifi, unread: false, href: 'Mobile-Offline.dc.html', net: 'device' },
  { day: 'Dün', type: 'sec', title: 'Kapı kilidi açıldı', text: 'Arka kapının kilidi Mehmet tarafından açıldı.', time: '18:44', icon: I.lock, unread: false, href: 'Mobile-Activity.dc.html', ev: 'Dün 18:44' },
  { day: 'Dün', type: 'info', title: 'Haftalık enerji raporu', text: 'Bu hafta 61 kWh tükettiniz, geçen haftadan %5 az.', time: '09:00', icon: I.energy, unread: false, href: 'Mobile-Energy.dc.html' }
];

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { home: getHome(), filter: 'all' }; }
  componentDidMount() { this._onStore = (e) => { if (e.key === HK) this.setState({ home: getHome() }); }; try { window.addEventListener('storage', this._onStore); } catch (e) {} }
  componentWillUnmount() { try { window.removeEventListener('storage', this._onStore); } catch (e) {} }
  renderVals() { return themed(this.vals(), !!this.props.dark); }
  vals() {
    const dark = !!this.props.dark;
    const filters = [['all', 'Tümü'], ['sec', 'Güvenlik'], ['dev', 'Cihazlar'], ['auto', 'Otomasyon']].map(([id, label]) => {
      const a = this.state.filter === id;
      return { label, sel: a ? 'true' : 'false', bg: a ? 'var(--inv)' : 'var(--card)', fg: a ? 'var(--oninv)' : 'var(--tx)', border: a ? 'var(--inv)' : 'var(--line)', pick: () => this.setState({ filter: id }) };
    });
    const en = emgOn(this.state.home), LIST = (en ? [{ day: 'Bugün', type: 'sec', title: EMG[en.type].n, text: EMG[en.type].r + '. Ne yapacağınızı görmek için dokunun.', time: hhmm(en.ts), icon: P[EMG[en.type].ic], unread: true, href: 'Mobile-Alert.dc.html' }] : []).concat(ALL);
    const items = LIST.filter(n => this.state.filter === 'all' || n.type === this.state.filter).map(n => {
      const unread = n.unread && !this.state.home.read;
      return { ...n, go: () => { if (n.ev) goEvent(this, n.ev); if (n.net) goNet(this, n.net); if (n.p) put(this, n.p, { off: 1 }); if (n.room) { try { window.localStorage.setItem('yuva-room', n.room); } catch (e) {} } }, iconBg: TONES[n.type][0], iconFg: TONES[n.type][1], bg: unread ? 'var(--card)' : 'var(--tile2)', border: unread ? 'var(--onc)' : 'var(--line)' };
    });
    const groups = ['Bugün', 'Dün'].map(title => ({ title, items: items.filter(n => n.day === title) })).filter(g => g.items.length);
    return { themeClass: dark ? 'dk' : '', filters, groups, readAll: () => put(this, { read: true }) };
  }
}
    return Component;
  }
});
