// Mobil · Henüz cihaz yok — kaynak/ekranlar/Mobile-Empty.dc.html dosyasından üretildi, elle değiştirmeyin.
Yuva.define("Mobile-Empty", {
  title: "Henüz cihaz yok",
  actor: '',
  css: "\n.th{--bg:#F3F4F1;--card:#FFFFFF;--line:#E3E5E0;--line2:#EEF0EC;--tx:#15171C;--tx2:#3D424C;--mu:#5A606B;--tile:#F0F1EE;--tile2:#F8F9F7;--field:#D5D8D1;--off:#C4C8C0;--tint:#E8EEFF;--ink:#1B3FB0;--link:#2350D8;--wt:#FFF1DF;--wm:#B45309;--gt:#E4F4EA;--gn:#1D7A45;--rt:#FDECEA;--rd:#B42318;--oi:#8A4108;--rl:#F3C7C2;--inv:#15171C;--oninv:#FFFFFF;--hero:#15171C;--onc:#C7D3F5;--onw:#F0D49A;--pend:#9DB0EA;--shadow:rgba(0,0,0,.12)}\n.th.dk{--bg:#0F1115;--card:#1A1D23;--line:#2A2E36;--line2:#23272E;--tx:#F2F3F5;--tx2:#C9CDD4;--mu:#A3A9B4;--tile:#252931;--tile2:#20242B;--field:#3A3F48;--off:#4A4F59;--tint:#1E2A4D;--ink:#A9BCF8;--link:#8FA8F7;--wt:#3A2A15;--wm:#F0A24A;--gt:#173323;--gn:#5CC98A;--rt:#3A1C1A;--rd:#F26B5B;--oi:#F0B36B;--rl:#5A2A26;--inv:#F2F3F5;--oninv:#0F1115;--hero:#252A33;--onc:#2E3D6B;--onw:#5A4220;--pend:#4B5C8F;--shadow:rgba(0,0,0,.5);color-scheme:dark}\na{color:var(--link)}\n.ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}\nbutton,input{font:inherit;color:inherit}\nbutton:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--link);outline-offset:2px}\n.th *{scrollbar-width:none}\n.th *::-webkit-scrollbar{display:none}\n[role=switch]{position:relative}\n[role=switch]::after{content:\"\";position:absolute;inset:-8px -4px}\n",
  html: "<div class=\"th {{themeClass}}\" style=\"position:relative;width:100%;height:100%;box-sizing:border-box;background:var(--bg);font-family:Inter,system-ui,sans-serif;color:var(--tx);display:flex;flex-direction:column;overflow:hidden\">\n  <div style=\"flex:1;min-height:0;overflow-y:auto;padding:20px 20px 24px;display:flex;flex-direction:column;gap:22px\">\n    <header style=\"display:flex;flex-direction:column;gap:2px\"><h1 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:26px;font-weight:600\">Hoş geldiniz</h1><span style=\"font-size:14px;color:var(--mu)\">Evim · 4 oda hazır</span></header>\n    <div style=\"border-radius:22px;background:var(--tint);padding:24px 20px 20px;display:flex;flex-direction:column;gap:18px\">\n      <svg viewBox=\"0 0 310 150\" aria-hidden=\"true\" style=\"width:100%;height:150px;fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-linecap:round\"><path d=\"M35 140h240M60 140V66l95-54 95 54v74M60 78h190M155 78v62M92 140v-34h30v34M185 98h34v24h-34zM202 98v24M185 110h34\"></path><path d=\"M155 14v24\"></path><path d=\"M145 50a10 10 0 1 0 20 0a10 10 0 1 0-20 0\" style=\"stroke-dasharray:3 4\"></path></svg>\n      <div style=\"display:flex;flex-direction:column;gap:6px\"><h2 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:21px;font-weight:600;color:var(--ink)\">İlk cihazınızı ekleyin</h2><p style=\"margin:0;font-size:14px;line-height:1.5;color:var(--tx)\">Bir ampul ya da priz iyi bir başlangıç. Kurulum genellikle bir dakikadan kısa sürer.</p></div>\n      <a href=\"{{L.MobileAddDevice}}\" style=\"height:50px;border-radius:14px;background:#2350D8;color:#FFFFFF;font-size:15px;font-weight:600;text-decoration:none;display:flex;align-items:center;justify-content:center\">Cihaz ekle</a>\n    </div>\n    <section style=\"display:flex;flex-direction:column;gap:10px\">\n      <h2 style=\"margin:0;font-family:'Space Grotesk',Inter,sans-serif;font-size:16px;font-weight:600\">Sonra neler yapabilirsiniz</h2>\n      <div style=\"background:var(--card);border:1px solid var(--line);border-radius:18px;padding:2px 14px\"><sc-for list=\"{{next}}\" as=\"x\" hint-placeholder-count=\"3\"><a href=\"{{x.href}}\" style=\"display:flex;align-items:center;gap:14px;padding:13px 0;border-bottom:1px solid var(--line2);text-decoration:none;color:var(--tx)\"><span style=\"width:40px;height:40px;border-radius:12px;background:var(--tile);color:var(--tx2);display:flex;align-items:center;justify-content:center;flex:none\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"{{x.icon}}\"></path></svg></span><span style=\"flex:1;display:flex;flex-direction:column;gap:2px\"><span style=\"font-size:14px;font-weight:600\">{{x.name}}</span><span style=\"font-size:13px;color:var(--mu)\">{{x.sub}}</span></span><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" style=\"flex:none;width:18px;height:18px;color:var(--mu)\"><path d=\"M9 6l6 6-6 6\"></path></svg></a></sc-for></div>\n    </section>\n  </div>\n  <nav aria-label=\"Alt menü\" style=\"height:80px;flex:none;background:var(--card);border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:8px 6px 14px;box-sizing:border-box\">\n    <sc-for list=\"{{tabs}}\" as=\"t\" hint-placeholder-count=\"5\">\n      <a href=\"{{t.href}}\" aria-current=\"{{t.cur}}\" style=\"display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-decoration:none;font-size:11px;font-weight:600;color:{{t.color}}\"><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" style=\"flex:none;width:22px;height:22px\"><path d=\"{{t.icon}}\"></path></svg>{{t.label}}</a>\n    </sc-for>\n  </nav>\n</div>",
  create: function () {
var HK = 'yuva-home';
function getHome() { return {}; }
var I = {
  home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  rooms:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  auto:'M13 2 4 14h7l-1 8 9-12h-7z',
  shield:'M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z',
  user:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0'
};

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { home: getHome() }; }
  componentDidMount() { this._onStore = (e) => { if (e.key === HK) this.setState({ home: getHome() }); }; try { window.addEventListener('storage', this._onStore); } catch (e) {} }
  componentWillUnmount() { clearTimeout(this._r); try { window.removeEventListener('storage', this._onStore); } catch (e) {} }
  renderVals() { return themed(this.vals(), !!this.props.dark); }
  vals() {
    const dark = !!this.props.dark;
    const tabs = [['Ana Sayfa', 'Mobile-Home.dc.html', I.home], ['Odalar', 'Mobile-Rooms.dc.html', I.rooms], ['Otomasyon', 'Mobile-Automations.dc.html', I.auto], ['Güvenlik', 'Mobile-Security.dc.html', I.shield], ['Profil', 'Mobile-Profile.dc.html', I.user]]
      .map(([label, href, icon], i) => ({ label, href, icon, cur: i === 0 ? 'page' : 'false', color: i === 0 ? 'var(--link)' : 'var(--mu)' }));
    return { themeClass: dark ? 'dk' : '', tabs, next: [
      { name: 'Ailenizi davet edin', sub: 'Herkes kendi telefonundan yönetsin', icon: I.user, href: 'Mobile-Profile.dc.html' },
      { name: 'Bir sahne kurun', sub: 'Tek dokunuşla birkaç cihaz', icon: I.auto, href: 'Mobile-Automations.dc.html' },
      { name: 'Alarmı hazırlayın', sub: 'Kapı ve pencere sensörleriyle', icon: I.shield, href: 'Mobile-Security.dc.html' }
    ] };
  }
}
    return Component;
  }
});
