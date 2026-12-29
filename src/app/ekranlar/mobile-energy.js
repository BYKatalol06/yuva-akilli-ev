// Mobil · Enerji — kaynak/ekranlar/Mobile-Energy.dc.html dosyasından üretildi, elle değiştirmeyin.
Yuva.define("Mobile-Energy", {
  title: "Enerji",
  actor: 'Siz telefondan',
  css: "\n.th{--bg:#F3F4F1;--card:#FFFFFF;--line:#E3E5E0;--line2:#EEF0EC;--tx:#15171C;--tx2:#3D424C;--mu:#5A606B;--tile:#F0F1EE;--tile2:#F8F9F7;--field:#D5D8D1;--off:#C4C8C0;--tint:#E8EEFF;--ink:#1B3FB0;--link:#2350D8;--wt:#FFF1DF;--wm:#B45309;--gt:#E4F4EA;--gn:#1D7A45;--rt:#FDECEA;--rd:#B42318;--oi:#8A4108;--rl:#F3C7C2;--inv:#15171C;--oninv:#FFFFFF;--hero:#15171C;--onc:#C7D3F5;--onw:#F0D49A;--pend:#9DB0EA;--shadow:rgba(0,0,0,.12)}\n.th.dk{--bg:#0F1115;--card:#1A1D23;--line:#2A2E36;--line2:#23272E;--tx:#F2F3F5;--tx2:#C9CDD4;--mu:#A3A9B4;--tile:#252931;--tile2:#20242B;--field:#3A3F48;--off:#4A4F59;--tint:#1E2A4D;--ink:#A9BCF8;--link:#8FA8F7;--wt:#3A2A15;--wm:#F0A24A;--gt:#173323;--gn:#5CC98A;--rt:#3A1C1A;--rd:#F26B5B;--oi:#F0B36B;--rl:#5A2A26;--inv:#F2F3F5;--oninv:#0F1115;--hero:#252A33;--onc:#2E3D6B;--onw:#5A4220;--pend:#4B5C8F;--shadow:rgba(0,0,0,.5);color-scheme:dark}\na{color:var(--link)}\n.ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}\nbutton,input{font:inherit;color:inherit}\nbutton:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--link);outline-offset:2px}\n.th *{scrollbar-width:none}\n.th *::-webkit-scrollbar{display:none}\n[role=switch]{position:relative}\n[role=switch]::after{content:\"\";position:absolute;inset:-8px -4px}\n",
  html: "<div class=\"th {{themeClass}}\" style=\"width:100%;height:100%;box-sizing:border-box;background:var(--bg);font-family:Inter,system-ui,sans-serif;color:var(--tx);display:flex;flex-direction:column;overflow:hidden\">\n  <div style=\"flex:1;min-height:0;overflow-y:auto;padding:20px 20px 24px;display:flex;flex-direction:column;gap:14px\">\n    <header style=\"display:flex;align-items:center;justify-content:space-between\">\n      <a href=\"{{L.MobileHome}}\" aria-label=\"Geri\" style=\"flex:none;width:44px;height:44px;border-radius:14px;background:var(--card);border:1px solid var(--line);color:var(--tx);display:flex;align-items:center;justify-content:center;box-sizing:border-box\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15 6l-6 6 6 6\"></path></svg></a>\n      <h1 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:19px;font-weight:600\">Enerji</h1>\n      <span style=\"width:44px\"></span>\n    </header>\n\n    <div role=\"tablist\" aria-label=\"Zaman aralığı\" style=\"display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:var(--tile);border-radius:12px;padding:4px;gap:4px\">\n      <sc-for list=\"{{ranges}}\" as=\"r\" hint-placeholder-count=\"3\">\n        <button type=\"button\" role=\"tab\" aria-selected=\"{{r.sel}}\" onClick=\"{{r.pick}}\" style=\"height:38px;border-radius:9px;border:0;background:{{r.bg}};font-size:14px;font-weight:600;cursor:pointer;box-shadow:{{r.shadow}}\">{{r.label}}</button>\n      </sc-for>\n    </div>\n\n    <section style=\"background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:14px\">\n      <div style=\"display:flex;justify-content:space-between;align-items:flex-end\">\n        <span style=\"display:flex;flex-direction:column;gap:2px\"><span style=\"font-size:13px;color:var(--mu)\">{{R.caption}}</span><span style=\"font-family:'Space Grotesk',Inter,sans-serif;font-size:32px;font-weight:600;line-height:1.1\">{{R.total}}</span></span>\n        <span style=\"font-size:13px;font-weight:600;color:{{R.deltaColor}}\">{{R.delta}}</span>\n      </div>\n      <div role=\"img\" aria-label=\"{{chartLabel}}\" style=\"height:120px;display:flex;align-items:flex-end;gap:5px;border-bottom:1px solid var(--line)\">\n        <sc-for list=\"{{bars}}\" as=\"b\" hint-placeholder-count=\"12\">\n          <div style=\"flex:1;display:flex;flex-direction:column;gap:2px;justify-content:flex-end;height:100%\">\n            <div style=\"height:{{b.solar}}px;background:#E0892F;border-radius:3px 3px 0 0\"></div>\n            <div style=\"height:{{b.grid}}px;background:#2350D8;border-radius:0 0 2px 2px\"></div>\n          </div>\n        </sc-for>\n      </div>\n      <div style=\"display:flex;justify-content:space-between;font-size:11px;color:var(--mu)\"><span>{{R.first}}</span><span>{{R.last}}</span></div>\n      <div style=\"display:flex;gap:14px;font-size:12px;color:var(--tx2)\">\n        <span style=\"display:flex;align-items:center;gap:6px\"><span style=\"flex:none;width:10px;height:10px;border-radius:3px;background:#2350D8\"></span>Şebeke</span>\n        <span style=\"display:flex;align-items:center;gap:6px\"><span style=\"flex:none;width:10px;height:10px;border-radius:3px;background:#E0892F\"></span>Güneş · {{R.solar}}</span>\n      </div>\n    </section>\n\n    <section style=\"background:var(--card);border:1px solid var(--line);border-radius:18px;padding:4px 14px;display:flex;flex-direction:column\">\n      <h2 style=\"margin:10px 0 4px;font-size:14px;font-weight:600\">En çok tüketenler</h2>\n      <sc-for list=\"{{top}}\" as=\"t\" hint-placeholder-count=\"3\">\n        <div style=\"display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid var(--line2)\">\n          <span style=\"flex:none;width:34px;height:34px;border-radius:10px;background:var(--tile);color:var(--tx2);display:flex;align-items:center;justify-content:center\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" style=\"flex:none;width:17px;height:17px\"><path d=\"{{t.icon}}\"></path></svg></span>\n          <span style=\"flex:1;display:flex;flex-direction:column;gap:4px\"><span style=\"display:flex;justify-content:space-between;font-size:14px\"><span style=\"font-weight:600\">{{t.name}}</span><span style=\"font-weight:600\">{{t.kwh}}</span></span><span style=\"height:6px;border-radius:3px;background:var(--line2);overflow:hidden\"><span style=\"display:block;height:100%;width:{{t.pct}}%;background:#2350D8;border-radius:3px\"></span></span></span>\n        </div>\n      </sc-for>\n    </section>\n\n    <section style=\"background:var(--tint);border-radius:18px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start\">\n      <span style=\"color:var(--ink)\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z\"></path></svg></span>\n      <span style=\"flex:1;display:flex;flex-direction:column;gap:6px\"><span style=\"font-size:14px;font-weight:600;color:var(--ink)\">Tasarruf önerisi</span><span style=\"font-size:13px;line-height:1.45;color:var(--tx)\">Televizyon bekleme modunda günde 0,3 kWh harcıyor. Gece prizi kapatan bir otomasyon ekleyin.</span><a href=\"{{L.MobileAutomation}}\" onClick=\"{{newRule}}\" style=\"font-size:13px;font-weight:600;text-decoration:none;padding:13px 6px;margin:-13px -6px\">Otomasyon oluştur</a></span>\n    </section>\n  </div>\n</div>",
  create: function () {
var I = {
  snow:'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9',
  plug:'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
  thermo:'M14 14.5V5a2 2 0 1 0-4 0v9.5a4 4 0 1 0 4 0z',
  tv:'M3 5h18v12H3zM8 21h8'
};
var RANGES = {
  day: { label: 'Gün', caption: 'Bugün', total: '8,4 kWh', delta: 'Dünden %12 az', good: true, solar: '2,4 kWh', first: '00:00', last: '22:00', grid: [300,220,200,240,700,400,200,180,300,1100,1400,800], sol: [0,0,0,0,100,500,800,700,300,0,0,0] },
  week: { label: 'Hafta', caption: 'Bu hafta', total: '61 kWh', delta: 'Geçen haftadan %5 az', good: true, solar: '17 kWh', first: 'Pzt', last: 'Paz', grid: [6.1,5.0,6.5,5.5,7.5,4.5,9.0], sol: [2.5,3.0,2.5,3.0,1.5,4.0,0.5] },
  month: { label: 'Ay', caption: 'Aralık', total: '214 kWh', delta: 'Kasımdan %8 fazla', good: false, solar: '58 kWh', first: '1. hafta', last: '4. hafta', grid: [48,52,46,10], sol: [17,14,21,6] }
};

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { home: getHome(), range: 'day' }; }
  componentDidMount() { this._onStore = (e) => { if (e.key === HK) this.setState({ home: getHome() }); }; try { window.addEventListener('storage', this._onStore); } catch (e) {} }
  componentWillUnmount() { try { window.removeEventListener('storage', this._onStore); } catch (e) {} }
  renderVals() { return themed(this.vals(), !!this.props.dark); }
  vals() {
    const dark = !!this.props.dark;
    const R0 = RANGES[this.state.range];
    const ranges = Object.keys(RANGES).map(k => {
      const a = this.state.range === k;
      return { label: RANGES[k].label, sel: a ? 'true' : 'false', bg: a ? 'var(--card)' : 'transparent', shadow: a ? '0 1px 2px var(--shadow)' : 'none', pick: () => this.setState({ range: k }) };
    });
    const peak = Math.max.apply(null, R0.grid.map((g, i) => g + R0.sol[i]));
    const sc = 112 / peak;
    const bars = R0.grid.map((g, i) => ({ grid: Math.round(g * sc), solar: Math.round(R0.sol[i] * sc) }));
    const top = [
      { name: 'Klima', kwh: '2,9 kWh', pct: 100, icon: I.snow }, { name: 'Kahve Makinesi', kwh: '1,2 kWh', pct: 41, icon: I.plug },
      { name: 'Termostat', kwh: '0,7 kWh', pct: 24, icon: I.thermo }
    ];
    return {
      newRule: () => editAuto(this, 'rule'), themeClass: dark ? 'dk' : '', ranges, bars, top,
      R: { ...R0, deltaColor: R0.good ? 'var(--gn)' : 'var(--rd)' },
      chartLabel: R0.caption + ' tüketim grafiği, toplam ' + R0.total
    };
  }
}
    return Component;
  }
});
