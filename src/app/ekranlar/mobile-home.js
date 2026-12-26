// Mobil · Ana Sayfa — kaynak/ekranlar/Mobile-Home.dc.html dosyasından üretildi, elle değiştirmeyin.
Yuva.define("Mobile-Home", {
  title: "Ana Sayfa",
  actor: 'Siz telefondan',
  css: "\n.th{--bg:#F3F4F1;--card:#FFFFFF;--line:#E3E5E0;--line2:#EEF0EC;--tx:#15171C;--tx2:#3D424C;--mu:#5A606B;--tile:#F0F1EE;--tile2:#F8F9F7;--field:#D5D8D1;--off:#C4C8C0;--tint:#E8EEFF;--ink:#1B3FB0;--link:#2350D8;--wt:#FFF1DF;--wm:#B45309;--gt:#E4F4EA;--gn:#1D7A45;--rt:#FDECEA;--rd:#B42318;--oi:#8A4108;--rl:#F3C7C2;--inv:#15171C;--oninv:#FFFFFF;--hero:#15171C;--onc:#C7D3F5;--onw:#F0D49A;--pend:#9DB0EA;--shadow:rgba(0,0,0,.12)}\n.th.dk{--bg:#0F1115;--card:#1A1D23;--line:#2A2E36;--line2:#23272E;--tx:#F2F3F5;--tx2:#C9CDD4;--mu:#A3A9B4;--tile:#252931;--tile2:#20242B;--field:#3A3F48;--off:#4A4F59;--tint:#1E2A4D;--ink:#A9BCF8;--link:#8FA8F7;--wt:#3A2A15;--wm:#F0A24A;--gt:#173323;--gn:#5CC98A;--rt:#3A1C1A;--rd:#F26B5B;--oi:#F0B36B;--rl:#5A2A26;--inv:#F2F3F5;--oninv:#0F1115;--hero:#252A33;--onc:#2E3D6B;--onw:#5A4220;--pend:#4B5C8F;--shadow:rgba(0,0,0,.5);color-scheme:dark}\na{color:var(--link)}\n.ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}\nbutton,input{font:inherit;color:inherit}\nbutton:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--link);outline-offset:2px}\n.th *{scrollbar-width:none}\n.th *::-webkit-scrollbar{display:none}\n[role=switch]{position:relative}\n[role=switch]::after{content:\"\";position:absolute;inset:-8px -4px}\n",
  html: "<div class=\"th {{themeClass}}\" style=\"position:relative;width:100%;height:100%;box-sizing:border-box;background:var(--bg);font-family:Inter,system-ui,sans-serif;color:var(--tx);display:flex;flex-direction:column;overflow:hidden\">\n  <div style=\"flex:1;min-height:0;overflow-y:auto;padding:24px 20px 24px;display:flex;flex-direction:column;gap:22px\">\n    <header style=\"display:flex;align-items:center;justify-content:space-between;gap:12px\">\n      <div style=\"display:flex;flex-direction:column;gap:2px\">\n        <h1 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:26px;font-weight:600\">{{greet}}</h1>\n        <span style=\"font-size:14px;color:var(--mu)\">{{homeName}} · {{inN}} kişi evde</span>\n      </div>\n      <div style=\"display:flex;gap:8px\">\n        <a href=\"{{L.MobileAddDevice}}\" aria-label=\"Cihaz ekle\" style=\"flex:none;width:44px;height:44px;border-radius:14px;background:var(--card);border:1px solid var(--line);color:var(--tx);display:flex;align-items:center;justify-content:center;box-sizing:border-box\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"{{I.plus}}\"></path></svg></a>\n        <a href=\"{{L.MobileNotifications}}\" aria-label=\"Bildirimler\" style=\"flex:none;position:relative;width:44px;height:44px;border-radius:14px;background:var(--card);border:1px solid var(--line);color:var(--tx);display:flex;align-items:center;justify-content:center;box-sizing:border-box\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"{{I.bell}}\"></path></svg><sc-if value=\"{{hasNew}}\" hint-placeholder-val=\"{{ true }}\"><span style=\"position:absolute;top:9px;right:10px;width:8px;height:8px;border-radius:50%;background:var(--rd)\"></span></sc-if></a>\n      </div>\n    </header>\n    <sc-if value=\"{{emgShow}}\" hint-placeholder-val=\"{{ false }}\"><a href=\"{{L.MobileAlert}}\" style=\"flex:none;min-height:52px;box-sizing:border-box;padding:10px 16px;border-radius:14px;background:{{emgBg}};color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:600;display:flex;align-items:center;gap:10px\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3 2 20h20zM12 9v5M12 17h.01\"></path></svg><span role=\"alert\" style=\"flex:1;min-width:0\">{{emgText}}</span><span style=\"text-decoration:underline\">Aç</span></a></sc-if>\n\n    <div style=\"display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px\">\n      <sc-for list=\"{{stats}}\" as=\"s\" hint-placeholder-count=\"3\">\n        <a href=\"{{s.href}}\" style=\"text-decoration:none;color:var(--tx);background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:4px\">\n          <span style=\"color:{{s.tone}}\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" style=\"flex:none;width:18px;height:18px\"><path d=\"{{s.icon}}\"></path></svg></span>\n          <span style=\"font-size:17px;font-weight:600\">{{s.value}}</span>\n          <span style=\"font-size:12px;color:var(--mu)\">{{s.label}}</span>\n        </a>\n      </sc-for>\n    </div>\n\n    <section style=\"display:flex;flex-direction:column;gap:10px\">\n      <h2 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:17px;font-weight:600\">Sahneler</h2>\n      <div style=\"display:flex;gap:8px;overflow-x:auto;margin:0 -20px;padding:0 20px 2px\">\n        <sc-for list=\"{{scenes}}\" as=\"s\" hint-placeholder-count=\"4\">\n          <button type=\"button\" onClick=\"{{s.pick}}\" aria-pressed=\"{{s.pressed}}\" style=\"flex:none;height:44px;padding:0 14px;border-radius:22px;border:1px solid {{s.border}};background:{{s.bg}};color:{{s.fg}};font-size:14px;font-weight:600;display:flex;align-items:center;gap:8px;cursor:pointer\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" style=\"flex:none;width:18px;height:18px\"><path d=\"{{s.icon}}\"></path></svg>{{s.name}}</button>\n        </sc-for>\n      </div>\n    </section>\n\n    <section style=\"display:flex;flex-direction:column;gap:10px\">\n      <div style=\"display:flex;justify-content:space-between;align-items:center\">\n        <h2 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:17px;font-weight:600\">Favoriler</h2>\n        <a href=\"{{L.MobileRoom}}\" style=\"font-size:14px;font-weight:600;text-decoration:none;padding:13px 6px;margin:-13px -6px\">Düzenle</a>\n      </div>\n      <div style=\"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px\">\n        <sc-for list=\"{{devices}}\" as=\"d\" hint-placeholder-count=\"6\">\n          <div style=\"background:var(--card);border:1px solid {{d.cardBorder}};border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:14px\">\n            <div style=\"display:flex;justify-content:space-between;align-items:flex-start\">\n              <span style=\"flex:none;width:40px;height:40px;border-radius:12px;background:{{d.iconBg}};color:{{d.iconFg}};display:flex;align-items:center;justify-content:center\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"{{d.icon}}\"></path></svg></span>\n              <button type=\"button\" role=\"switch\" aria-checked=\"{{d.checked}}\" aria-label=\"{{d.name}}\" onClick=\"{{d.toggle}}\" style=\"flex:none;width:44px;height:28px;border-radius:14px;border:0;padding:3px;background:{{d.track}};display:flex;justify-content:{{d.knob}};cursor:pointer;box-sizing:border-box\"><span style=\"flex:none;width:22px;height:22px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 2px rgba(0,0,0,.25)\"></span></button>\n            </div>\n            <a href=\"{{d.href}}\" onClick=\"{{d.go}}\" style=\"text-decoration:none;color:var(--tx);display:flex;flex-direction:column;gap:2px\">\n              <span style=\"font-size:14px;font-weight:600\">{{d.name}}</span>\n              <span style=\"font-size:12px;color:var(--mu)\">{{d.room}}</span>\n              <span style=\"font-size:12px;font-weight:600;color:{{d.statusColor}}\">{{d.status}}</span>\n            </a>\n          </div>\n        </sc-for>\n      </div>\n    </section>\n    <section style=\"display:flex;flex-direction:column;gap:8px\"><div style=\"display:flex;align-items:center;justify-content:space-between\"><h2 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:17px;font-weight:600\">Son olaylar</h2><a href=\"{{L.MobileActivity}}\" style=\"font-size:14px;font-weight:600;text-decoration:none;padding:13px 6px;margin:-13px -6px\">Tümü</a></div><div style=\"background:var(--card);border:1px solid var(--line);border-radius:18px;padding:2px 14px\"><sc-for list=\"{{events}}\" as=\"e\" hint-placeholder-count=\"3\"><a href=\"{{L.MobileActivity}}\" onClick=\"{{e.go}}\" style=\"display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line2);text-decoration:none;color:var(--tx)\"><span style=\"flex:none;width:34px;height:34px;border-radius:10px;background:{{e.bg}};color:{{e.fg}};display:flex;align-items:center;justify-content:center\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" style=\"width:17px;height:17px\"><path d=\"{{e.icon}}\"></path></svg></span><span style=\"flex:1;min-width:0;display:flex;flex-direction:column;gap:2px\"><span style=\"font-size:14px;font-weight:600\">{{e.text}}</span><span style=\"font-size:12px;color:var(--mu)\">{{e.time}} · {{e.by}}</span></span></a></sc-for></div></section>\n  </div>\n\n  <sc-if value=\"{{undoOpen}}\" hint-placeholder-val=\"{{ false }}\">\n    <div role=\"status\" style=\"position:absolute;left:16px;right:16px;bottom:92px;z-index:9;background:var(--inv);color:var(--oninv);border-radius:14px;min-height:56px;box-sizing:border-box;padding:6px 6px 6px 16px;font-size:14px;font-weight:500;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 8px 24px rgba(0,0,0,.25)\"><span>{{undoText}}</span><sc-if value=\"{{canUndo}}\" hint-placeholder-val=\"{{ false }}\"><button type=\"button\" onClick=\"{{undo}}\" style=\"height:44px;padding:0 14px;border:0;border-radius:10px;background:transparent;color:inherit;font-size:14px;font-weight:700;text-decoration:underline;cursor:pointer;flex:none\">Geri al</button></sc-if></div>\n  </sc-if>\n  <nav aria-label=\"Alt menü\" style=\"height:80px;flex:none;background:var(--card);border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:8px 6px 14px;box-sizing:border-box\">\n    <sc-for list=\"{{tabs}}\" as=\"t\" hint-placeholder-count=\"5\">\n      <a href=\"{{t.href}}\" aria-current=\"{{t.cur}}\" style=\"display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-decoration:none;font-size:11px;font-weight:600;color:{{t.color}}\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" style=\"flex:none;width:22px;height:22px\"><path d=\"{{t.icon}}\"></path></svg>{{t.label}}</a>\n    </sc-for>\n  </nav>\n</div>",
  create: function () {
var I = {
  home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  rooms:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  auto:'M13 2 4 14h7l-1 8 9-12h-7z',
  shield:'M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z',
  user:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0',
  bell:'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4',
  plus:'M12 5v14M5 12h14',
  bolt:'M13 2 4 14h7l-1 8 9-12h-7z',
  bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
  thermo:'M14 14.5V5a2 2 0 1 0-4 0v9.5a4 4 0 1 0 4 0z',
  plug:'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
  lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  blinds:'M4 4h16M5 4v16M19 4v16M5 8h14M5 12h14M5 16h14',
  snow:'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9',
  vac:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon:'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z',
  film:'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4',
  door:'M14 3H5v18h9M10 12h11M18 9l3 3-3 3'
};

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { home: getHome(), pending: {} };
  }
  componentDidMount() { this._onStore = (e) => { if (e.key === HK) this.setState({ home: getHome() }); }; try { window.addEventListener('storage', this._onStore); } catch (e) {} }
  componentWillUnmount() { try { window.removeEventListener('storage', this._onStore); } catch (e) {} }
  flip(id) {
    if (this.state.pending[id]) return;
    this.setState({ pending: { ...this.state.pending, [id]: true } });
    setTimeout(() => { put(this, onPatch([id], !getHome().on[id])); this.setState({ pending: { ...this.state.pending, [id]: false } }); }, 600);
  }
  renderVals() { return themed(this.vals(), !!this.props.dark); }
  vals() {
    const dark = !!this.props.dark;
    const tabs = [['Ana Sayfa', 'Mobile-Home.dc.html', I.home], ['Odalar', 'Mobile-Rooms.dc.html', I.rooms], ['Otomasyon', 'Mobile-Automations.dc.html', I.auto], ['Güvenlik', 'Mobile-Security.dc.html', I.shield], ['Profil', 'Mobile-Profile.dc.html', I.user]]
      .map(([label, href, icon], i) => ({ label, href, icon, cur: i === 0 ? 'page' : 'false', color: i === 0 ? 'var(--link)' : 'var(--mu)' }));
    const h = this.state.home;
    const stats = [
      { value: '22,5°', label: 'İç · dışarı 6°', icon: I.thermo, tone: 'var(--wm)', href: 'Mobile-Climate.dc.html' },
      { value: '8,4 kWh', label: 'Bugün enerji', icon: I.bolt, tone: 'var(--link)', href: 'Mobile-Energy.dc.html' },
      { value: ALARMN[h.alarm], label: 'Alarm', icon: I.shield, tone: h.alarm === 'off' ? 'var(--wm)' : 'var(--gn)', href: 'Mobile-Security.dc.html' }
    ];
    const scenes = sceneList(this).map(s => {
      const a = this.state.home.scene === s.id;
      return { ...s, pressed: a ? 'true' : 'false', bg: a ? '#2350D8' : 'var(--card)', fg: a ? '#FFFFFF' : 'var(--tx)', border: a ? '#2350D8' : 'var(--line)', pick: () => sceneRun(this, s.id) };
    });
    const list = [
      { id: 's1', name: 'Tavan Lambası', room: 'Salon', icon: I.bulb, onT: 'Açık · %80', offT: 'Kapalı', warm: true, href: 'Mobile-Light.dc.html' },
      { id: 's3', name: 'Klima', room: 'Salon', icon: I.snow, onT: '23°C · Soğutma', offT: 'Kapalı', href: 'Mobile-Climate.dc.html' },
      { id: 'm2', name: 'Kahve Makinesi', room: 'Mutfak', icon: I.plug, onT: 'Açık', offT: 'Kapalı', warm: true, href: 'Mobile-Room.dc.html', roomId: 'mutfak' },
      { id: 'front', lock: true, name: 'Ön Kapı', room: 'Giriş', icon: I.lock, onT: 'Kilitli', offT: 'Kilit açık', href: 'Mobile-Security.dc.html' },
      { id: 'y2', name: 'Perde', room: 'Yatak Odası', icon: I.blinds, onT: '%40 açık', offT: 'Kapalı', href: 'Mobile-Room.dc.html', roomId: 'yatak' },
      { id: 'v1', name: 'Robot Süpürge', room: 'Ev geneli', icon: I.vac, onT: 'Temizliyor', offT: 'Şarjda', href: 'Mobile-Rooms.dc.html' }
    ];
    const devices = list.filter(d => d.lock || !HIDE[d.id]).map(d => {
      const on = d.lock ? h.locks.front : !!h.on[d.id];
      const pend = !!this.state.pending[d.id];
      const tone = d.warm ? 'var(--wm)' : 'var(--link)';
      return {
        ...d, name: d.lock ? d.name : DEV[d.id][0], room: d.lock ? d.room : ROOMN[DEV[d.id][1]], checked: on ? 'true' : 'false', status: pend ? (on ? 'Kapanıyor…' : 'Açılıyor…') : (d.lock ? (this.state.ask === 'front' ? 'Açmak için tekrar dokunun' : on ? 'Kilitli' : 'Kilit açık') : devText(h, d.id)),
        cardBorder: on ? (d.warm ? 'var(--onw)' : 'var(--onc)') : 'var(--line)',
        iconBg: on ? (d.warm ? 'var(--wt)' : 'var(--tint)') : 'var(--tile)', iconFg: on ? tone : 'var(--mu)',
        statusColor: on ? tone : 'var(--mu)', track: pend ? 'var(--pend)' : (on ? '#2350D8' : 'var(--off)'), knob: on ? 'flex-end' : 'flex-start',
        toggle: () => d.lock ? lockTap(this, 'front') : this.flip(d.id),
        go: () => { put(this, d.id === 's3' ? { ac: 's3' } : { dev: 's1' }); if (d.roomId) { try { window.localStorage.setItem('yuva-room', DEV[d.id][1]); } catch (e) {} } }
      };
    });
    return { I, themeClass: dark ? 'dk' : '', tabs, stats, scenes, devices, ...sceneVals(this), hasNew: !h.read, ...emgBanner(this), events: logList(h).slice(0, 3).map(e => ({ ...e, go: () => goEvent(this, e.key) })) };
  }
}
    return Component;
  }
});
