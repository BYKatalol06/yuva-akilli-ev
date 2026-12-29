// 3D görünüm: odaları WebGL ile çizer. Dış kütüphane kullanmaz.
// Ölçüler burada metre: x sağa, y yukarı, z planın aşağısı. Oda verisi model.js'ten santimetre gelir.
// İki kip var: 'room' tek oda (öndeki duvarlar alçalır), 'house' bütün ev (duvarlar yarım).
// site verilirse evin çevresi de çizilir: apartman katı ya da müstakil ev (cevre.js). closed: çatısı ve duvarlarıyla dışarıdan görünüş.
const View3D = (() => {
  // rt: dikey eksende dönüş, mv: yer değiştirme (eşyayı yerine koyar)
  // sc, of, ns: hazır modellerin küçültülmüş konumunu gerçek boya getirir (kendi çizdiklerimizde 1, 0, 1)
  const PLACE = 'uniform mat4 vp;uniform vec4 rt;uniform vec3 mv,sc,of;vec3 place(vec3 p){vec3 q=p*sc+of;q.xz-=rt.xy;q.xz=vec2(q.x*rt.z-q.z*rt.w,q.x*rt.w+q.z*rt.z)+rt.xy;return q+mv;}';
  const VS = `attribute vec3 p;attribute vec3 n;attribute vec2 uv;uniform vec3 ns;varying vec3 P,N,C;varying float M;varying vec2 V;${PLACE}
#ifdef MODEL
attribute float g;uniform vec4 t0,t1;uniform vec2 em;varying float G;
#else
attribute vec3 c;attribute float m;
#endif
void main(){P=place(p);vec3 k=n*ns;k.xz=vec2(k.x*rt.z-k.z*rt.w,k.x*rt.w+k.z*rt.z);N=k;V=uv;
#ifdef MODEL
G=g;C=g>.5?t1.rgb:t0.rgb;M=(g>.5?em.y:em.x)>.5?4.:50.;
#else
C=c;M=m;
#endif
gl_Position=vp*vec4(P,1.);}`;
  // Derinlik çizimi: güneşin gözünden (gölge haritası) ya da kameradan (köşe koyulaşması). Derinlik renge paketlenir, eski cihazlarda da çalışır.
  const PACK = 'vec3 pack(float d){vec3 e=fract(min(d,.99999)*vec3(1.,255.,65025.));e.xy-=e.yz/255.;return e;}', UNPACK = 'float unpack(vec3 e){return dot(e,vec3(1.,1./255.,1./65025.));}';
  const DVS = `attribute vec3 p;uniform float lin;varying float D;${PLACE}
void main(){gl_Position=vp*vec4(place(p),1.);D=lin>.5?gl_Position.w/60.:gl_Position.z*.5+.5;}`;
  const DFS = `precision highp float;varying float D;${PACK}void main(){gl_FragColor=vec4(pack(clamp(D,0.,1.)),1.);}`;
  const QVS = 'attribute vec3 p;varying vec2 u;void main(){u=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}';
  // Köşe koyulaşması (ambient occlusion): noktanın çevresinde ışığı kesen yüzey ne kadar çoksa o kadar koyu
  const AFS = `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 px,pr;${PACK}${UNPACK}
vec3 at(vec2 q){float z=unpack(texture2D(t,q).rgb)*60.;return vec3((q*2.-1.)*pr*z,z);}
void main(){vec3 p=at(u);if(p.z>45.){gl_FragColor=vec4(1.);return;}
 vec3 l=at(u-vec2(px.x,0.)),r=at(u+vec2(px.x,0.)),d=at(u-vec2(0.,px.y)),b=at(u+vec2(0.,px.y));
 vec3 n=normalize(cross(abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,abs(d.z-p.z)<abs(b.z-p.z)?p-d:b-p));if(dot(n,p)>0.)n=-n;
 vec2 g=mod(floor(gl_FragCoord.xy),4.);float a=(g.x+g.y*4.)*.3927,R=min(.55/(p.z*pr.y)*.5,.3),o=0.;
 for(int i=0;i<12;i++){float s=(float(i)+.5)/12.,w=a+float(i)*2.4;vec3 v=at(u+vec2(cos(w)*pr.y/pr.x,sin(w))*s*R)-p;float q=dot(v,v);o+=max(dot(v,n)-.008-p.z*.002,0.)/(q+.015)*sqrt(q)*max(1.-q/.4,0.);}
 gl_FragColor=vec4(1.-min(o/12.*1.9,.85),pack(p.z/60.));}`;
  const BFS = `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 px;${UNPACK}
void main(){vec4 c=texture2D(t,u);float z=unpack(c.gba)*60.,s=0.,k=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec4 q=texture2D(t,u+vec2(float(i),float(j))*px);float w=max(.001,1.-abs(unpack(q.gba)*60.-z)*6./(.4+z*.25));s+=q.r*w;k+=w;}gl_FragColor=vec4(vec3(s/k),1.);}`;
  // Malzeme (m): 0 düz, 1 ahşap, 2 fayans, 3 halı, 4 ışık saçan, 5 yumuşak gölge, 6 cam, 7 beton, 8 seçili,
  // zemin 9 balıksırtı, 10 damalı, 11 mermer, 12 balkon ahşabı, 13 çim, duvar 14 tuğla, 15 lambri, 16 fayans, 17 çizgili, 18 taş, 19 puantiye, 20 bahçe,
  // 21 sıva, 22 meşe, 23 ceviz, 24 keten, 25 kadife, 26 deri, 27 havlu, 28 pamuk, 29 metal, 30 seramik, 31 lake boya, 32 gökyüzü, 33 yaprak, 34 kiremit, 35 şehir binası, 36 dışarıdan pencere, 50 hazır model
  // T3: gerçek yüzey fotoğrafları (WebGL 2). Yoksa ya da fotoğraf daha yüklenmediyse desen formülle çizilir
  const FS = `precision highp float;varying vec3 P,N,C;varying float M;varying vec2 V;uniform vec3 WS[4];
#ifdef MODEL
varying float G;uniform sampler2D mt;uniform vec3 m0,m1;uniform vec4 t0,t1;uniform vec2 mg;
#endif
#ifdef T3
uniform sampler2DArray td,tn;uniform vec4 MA[40],MB[40];uniform float MC[40];
#endif
const vec3 LUM=vec3(.25,.62,.13);
// Fotoğrafın ortalamaya göre farkı: seçilen renk korunur, üstüne gerçek desen gelir
vec3 detail(vec3 t,vec3 mean,float hue){return min(mix(vec3(dot(t,LUM)/dot(mean,LUM)),t/max(mean,vec3(.004)),hue),vec3(3.));}
uniform vec4 L[8];uniform vec3 LC[8];uniform float day,gy,shut;uniform vec3 eye;
uniform vec4 WL[4];uniform vec3 WN[4];uniform vec3 S;uniform float sunk,amb;uniform mat4 sm;uniform float st;uniform sampler2D sh,ao;uniform vec2 res;
${UNPACK}
// Güneş görüyor mu: gölge haritasında 4x4 komşunun yumuşatılmış ortalaması
float sunlit(vec3 q){vec3 k=(sm*vec4(q,1.)).xyz*.5+.5;if(k.x<.002||k.y<.002||k.x>.998||k.y>.998)return 1.;vec2 f=k.xy/st-.5,i=floor(f);f-=i;float s=0.;
 for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec2 o=vec2(float(x),float(y));vec2 w=vec2(x==0?1.-f.x:x==3?f.x:1.,y==0?1.-f.y:y==3?f.y:1.);s+=w.x*w.y*step(k.z,unpack(texture2D(sh,(i+o-.5)*st).rgb));}return s/9.;}
float h(vec2 q){return fract(sin(dot(q,vec2(12.989,78.233)))*43758.545);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
bool is(float k){return abs(M-k)<.5;}
float gap(float f,float w){return smoothstep(0.,w,min(f,1.-f));}
void main(){
 if(is(5.)){vec2 q=max(abs(C.xy)-.55,0.)/.45;float a=1.-clamp(length(q),0.,1.);gl_FragColor=vec4(0.,0.,0.,a*a*.3);return;}
 vec3 c=pow(C,vec3(2.2));float alpha=1.;
 // Gökyüzü: ufka doğru açılan mavi, ağır bulutlar; gece yıldızlar
 if(is(32.)){vec3 d=normalize(P-eye);float y=max(d.y,0.);vec2 q=d.xz/(y+.14);vec3 z=mix(vec3(.80,.87,.95),vec3(.36,.57,.86),pow(y,.6));
  float cl=smoothstep(.46,.8,.6*noise(q*1.5+3.)+.28*noise(q*3.7)+.14*noise(q*9.));z=mix(z,vec3(.98),cl*.8*smoothstep(.01,.16,y));z+=vec3(1.,.93,.75)*(.6*pow(max(dot(d,S),0.),260.)+.14*pow(max(dot(d,S),0.),12.));
  vec3 e=mix(vec3(.05,.07,.13),vec3(.02,.025,.055),y);if(day<.5)e+=step(.9975,h(floor(d.xz/(y+.3)*90.)))*smoothstep(.05,.3,y)*.5;
  gl_FragColor=vec4(mix(e,z,day)+(h(gl_FragCoord.xy*.37)-.5)/255.,1.);return;}
 if(is(4.)){gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);return;}
 vec3 n=normalize(N),flat3=n;float gl=is(6.)?.9:0.;bool tex=false;
#ifdef MODEL
 vec3 pic=texture2D(mt,V).rgb;
#ifndef T3
 pic=pow(pic,vec3(2.2));
#endif
 c*=detail(pic,G>.5?m1:m0,G>.5?t1.w:t0.w);gl=G>.5?mg.y:mg.x;tex=true;
#else
#ifdef T3
 int k=int(M+.5);vec4 ma=MA[k];gl=max(gl,ma.z);
 if(ma.x>=0.){tex=!(is(10.)||is(17.)||is(19.));vec2 q=V*ma.y;vec3 t=texture(td,vec3(q,ma.x)).rgb,d=detail(t,MB[k].rgb,MB[k].a);
  if(is(20.)||is(13.))d=mix(d,detail(texture(td,vec3(q*.23+.37,ma.x)).rgb,MB[k].rgb,MB[k].a),.5);
  c*=mix(vec3(1.),d,MC[k]);gl*=clamp(.55+.45*dot(d,LUM),.3,1.1);
  vec3 e=texture(tn,vec3(q,ma.x)).rgb*2.-1.;e.y=-e.y;e.xy*=ma.w;
  vec3 p1=dFdx(P),p2=dFdy(P),x=cross(p2,n),y=cross(n,p1);vec2 u1=dFdx(q),u2=dFdy(q);vec3 T=x*u1.x+y*u2.x,B=x*u1.y+y*u2.y;float z=max(dot(T,T),dot(B,B));
  if(z>1e-16){z=inversesqrt(z);if(dot(cross(p1,p2),n)<0.)z=-z;n=normalize(T*z*e.x+B*z*e.y+n*max(e.z,.2));}}
#endif
#endif
 vec2 g=P.xz,w=vec2(P.x*flat3.z-P.z*flat3.x,P.y);
 if(tex){}
 else if(is(1.)){float r=floor(g.y/.14);float x=g.x+h(vec2(r,3.))*1.7;vec2 id=vec2(floor(x/1.4),r);float t=noise(vec2(x*2.5,g.y*46.)+id*7.);
  c*=(.8+.28*h(id)+.14*(t-.5))*mix(.62,1.,smoothstep(0.,.05,min(fract(g.y/.14),fract(x/1.4)*10.)));}
 else if(is(2.)){vec2 t=abs(fract(g/.45)-.5);c*=.95+.08*h(floor(g/.45));c*=mix(1.,.68,step(.487,max(t.x,t.y)));}
 else if(is(3.))c*=.84+.3*h(floor((abs(n.y)>.5?g:w)*95.));
 else if(is(7.))c*=.86+.22*noise(g*3.)+.07*noise(g*28.);
 else if(is(9.)){vec2 q=vec2(g.x+g.y,g.y-g.x)*.7071/.09,f=fract(q);vec2 i=floor(q);float d=mod(i.x-i.y,10.);vec2 id;float al,ac;
  if(d<5.){id=vec2(i.x-d,i.y);al=(d+f.x)/5.;ac=f.y;}else{id=vec2(i.x,i.y-(9.-d));al=(9.-d+f.y)/5.;ac=f.x;id+=37.;}
  c*=(.8+.3*h(id)+.12*(noise(vec2(al*4.,ac*7.)+id*3.)-.5))*mix(.62,1.,min(gap(ac,.06),gap(al,.012)));}
 else if(is(10.)){vec2 i=floor(g/.4),t=fract(g/.4);if(mod(i.x+i.y,2.)>.5)c*=vec3(.075,.08,.09);c*=mix(.75,1.,min(gap(t.x,.012),gap(t.y,.012)));}
 else if(is(11.)){vec2 t=fract(g/.8);vec2 q=g*1.4+h(floor(g/.8))*9.;float v=abs(noise(q*1.6+noise(q*3.)*1.6)-.5);c*=mix(.66,1.,smoothstep(0.,.07,v))*(.95+.1*noise(q*.8));c*=mix(.8,1.,min(gap(t.x,.006),gap(t.y,.006)));}
 else if(is(12.)){float r=floor(g.y/.13);c*=.82+.3*h(vec2(r,1.))+.16*(noise(vec2(g.x*3.,g.y*60.))-.5);c*=mix(.25,1.,gap(fract(g.y/.13),.06));}
 else if(is(13.))c*=.62+.4*noise(g*9.)+.5*h(floor(g*70.))*.6;
 else if(is(14.)){float r=floor(w.y/.075);vec2 q=vec2(w.x/.23+mod(r,2.)*.5,w.y/.075);float e=min(gap(fract(q.x),.045),gap(fract(q.y),.13));c=mix(vec3(.62,.6,.56),c*(.72+.5*h(floor(q)))*(.9+.2*noise(w*60.)),e);}
 else if(is(15.)){float r=floor(w.x/.13);c*=.86+.2*h(vec2(r,5.))+.12*(noise(vec2(w.x*50.,w.y*2.2))-.5);c*=mix(.5,1.,gap(fract(w.x/.13),.05));}
 else if(is(16.)){float r=floor(w.y/.1);vec2 q=vec2(w.x/.2+mod(r,2.)*.5,w.y/.1);c*=.95+.09*h(floor(q));c=mix(vec3(.5),c,min(gap(fract(q.x),.02),gap(fract(q.y),.04)));}
 else if(is(17.)){float s=smoothstep(.47,.5,abs(fract(w.x/.22)-.5)*2.*.97);c=mix(c,mix(c,vec3(1.),.45),s);}
 else if(is(18.)){float r=floor(w.y/.17);vec2 q=vec2((w.x+h(vec2(r,2.)))/(.26+.2*h(vec2(r,8.))),w.y/.17);float e=min(gap(fract(q.x),.05),gap(fract(q.y),.09));c*=(.66+.5*h(floor(q)))*(.8+.35*noise(w*16.))*mix(.45,1.,e);}
 else if(is(19.)){vec2 q=w/.16;q.x+=mod(floor(q.y),2.)*.5;c=mix(mix(c,vec3(1.),.6),c,smoothstep(.13,.16,length(fract(q)-.5)));}
 vec3 glow=vec3(0.);float away=length(P-eye);
 // Kiremit: eğim boyunca sıralar, sırada yuvarlak kiremitler; uzakta düzleşir
 if(is(34.)){vec2 dd=normalize(flat3.xz+vec2(1e-5));float a=dot(P.xz,dd)/.3,b=dot(P.xz,vec2(dd.y,-dd.x))/.22,k=smoothstep(16.,50.,away);
  c*=mix((.78+.36*h(floor(vec2(a,b))))*mix(.5,1.,smoothstep(0.,.18,fract(a)))*(.68+.42*sin(fract(b)*3.1416)),.86,k);}
 // Şehir binası: pencereler formülle; gece kiminin ışığı yanar
 else if(is(35.)&&abs(flat3.y)<.5){vec2 q=vec2(w.x/2.6,(P.y-gy)/3.),f=fract(q),i=floor(q);float e=.012+away*.0011,z=smoothstep(.25-e,.25+e,f.x)*smoothstep(.75+e,.75-e,f.x)*smoothstep(.3-e,.3+e,f.y)*smoothstep(.8+e,.8-e,f.y),r=h(i+floor(flat3.xz*3.+.5));
  c*=.93+.1*h(vec2(i.y,3.));c=mix(c,mix(vec3(.05,.07,.1),vec3(.2,.27,.36),r*.7),z);glow=z*step(.6,r)*(1.-day)*mix(vec3(.9,.55,.22),vec3(.75,.68,.5),h(i+7.))*(.35+.5*h(i+2.));}
 else if(is(36.)){vec3 b=reflect(normalize(P-eye),flat3);float r=noise(vec2(w.x*.9,P.y*.7)+b.xy*2.);c=mix(c*.8,mix(vec3(.2,.27,.36),vec3(.62,.73,.86),clamp(b.y*1.6+.35,0.,1.)),(.3+.3*r)*day);glow=step(.215,C.r)*(1.-day)*vec3(.95,.62,.28)*(.55+.2*r);}
 if(is(20.)&&tex)alpha=1.-smoothstep(90.,280.,away);
 else if(is(20.)){float r=away;c*=mix(.62+.4*noise(g*5.)+.25*h(floor(g*40.)),.95,smoothstep(3.,14.,r))*(.86+.3*noise(g*.35));alpha=1.-smoothstep(90.,280.,r);}
 float occ=is(6.)||is(20.)?1.:texture2D(ao,gl_FragCoord.xy/res).r;
 vec3 light=mix(vec3(.055,.065,.115),vec3(.6,.62,.66)*amb,day)*(.76+.24*n.y);
 // Pencereden giren gök ışığı: yakını aydınlık, uzağı loş
 for(int i=0;i<4;i++){vec3 d=WL[i].xyz-P;float r=length(d)+.001;d/=r;light+=vec3(.9,.96,1.)*WL[i].w*(.2+.8*max(-dot(d,WN[i]),0.))*(.22*(1.-shut)+.78*max(dot(n,d),0.))/(1.6+r*r);}
 light*=occ;vec3 room=light,v=normalize(eye-P),R=reflect(-v,n),sp=vec3(0.);float nv=clamp(dot(n,v),0.,1.),F=.04+.96*pow(1.-nv,5.);
 float ns=dot(n,S);if(ns>0.&&sunk>0.&&dot(flat3,S)>0.){float lit=sunlit(P+flat3*.018+S*.006);light+=vec3(1.,.9,.73)*sunk*ns*lit;if(gl>0.){float e=exp2(2.+gl*8.);sp+=vec3(1.,.9,.73)*sunk*lit*ns*pow(max(dot(n,normalize(S+v)),0.),e)*(e+8.)/25.;}}
 // Parlak yüzeyde pencerenin yansıması: bakış ışını pencere dikdörtgenine çarpıyor mu
 if(gl>.04)for(int i=0;i<4;i++){float dn=dot(R,WN[i]);if(WL[i].w>0.&&dn<-.01){float t=dot(WL[i].xyz-P,WN[i])/dn;if(t>0.){vec3 q=P+R*t-WL[i].xyz;float e=.02+(1.-gl)*t*.55,x=abs(q.x*WN[i].z-q.z*WN[i].x),y=abs(q.y);sp+=vec3(.92,.97,1.)*WS[i].z*(1.-smoothstep(WS[i].x-e,WS[i].x+e,x))*(1.-smoothstep(WS[i].y-e,WS[i].y+e,y))*min(1.,WS[i].x*WS[i].y/(e*e));}}}
 for(int i=0;i<8;i++){vec3 d=L[i].xyz-P;float r=length(d);light+=LC[i]*(.12*(1.-shut)+.88*max(dot(n,d/r),0.))/(1.+1.1*r*r)*L[i].w*mix(1.,occ,.6);if(gl>.2&&L[i].w>0.){float e=exp2(2.+gl*7.);sp+=LC[i]*L[i].w*.35*pow(max(dot(n,normalize(d/r+v)),0.),e)*(e+8.)/25./(1.+1.1*r*r);}}
 sp=(sp+room*(.55+.35*R.y))*mix(.6,1.,occ);
 c=is(29.)?c*(light*.3+sp*1.1):c*light+sp*F*gl;if(is(6.))alpha=clamp(F*.8-.03,0.,.4);
 if(is(8.))c=mix(c,vec3(.03,.13,.75),.55);
 c=1.-exp(-(c+glow)*1.7);
 float grain=(h(gl_FragCoord.xy)-.5)/200.; // düz duvarda renk basamakları görünmesin
 c=pow(c,vec3(1./2.2));if(is(20.)){c=mix(mix(vec3(.05,.07,.13),vec3(.80,.87,.95),day),c,alpha);alpha=1.;}
 // Uzaktaki binalar ufkun rengine karışır
 else if(!is(6.))c=mix(c,mix(vec3(.05,.07,.13),vec3(.80,.87,.95),day),smoothstep(85.,300.,away)*.92);
 gl_FragColor=vec4(c+grain,is(6.)?max(mix(.32,.13,day),alpha):alpha);
}`;

  // --- Küçük matris ve vektör yardımcıları ---
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  // Renk yazısı "#rrggbb@22" ise @ sonrası malzeme numarasıdır
  const matOf = s => { const i = s.indexOf('@'); return i < 0 ? 0 : +s.slice(i + 1); };
  const hexes = {}, hex = q => hexes[q] || (hexes[q] = (s => s.length === 4 ? '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3] : s)(q.split('@')[0]).match(/[^#]{2}/g).map(v => parseInt(v, 16) / 255));

  const SIZE = 12; // köşe başına sayı: konum 3, yön 3, renk 3, malzeme 1, desen 2
  // --- Yüzey biriktirici ---
  class Mesh {
    constructor() { this.v = []; this.used = new Set(); this.grain = null; this.shift = 0; }
    get count() { return this.v.length / SIZE; }
    // Desenin yeri (metre): yatay yüzde plan, dik yüzde duvar boyunca. grain: ahşabın damarı hangi eksende (0 x, 1 y, 2 z)
    put(p, n, col, m, f = n) {
      let u, v; if (Math.abs(f[1]) > .6) { u = p[0]; v = p[2]; if (this.grain === 0) [u, v] = [v, u]; }
      else { const l = Math.hypot(f[0], f[2]) || 1; u = (p[0] * f[2] - p[2] * f[0]) / l; v = -p[1]; if (m === 15 || this.grain === 0 || this.grain === 2) [u, v] = [v, u]; }
      this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], m, u + this.shift, v + this.shift * 1.7);
    }
    tri(a, b, c, n, col, m) { this.used.add(m); this.put(a, n, col, m); this.put(b, n, col, m); this.put(c, n, col, m); }
    // Dört köşeli yüz; yönü "içerideki" noktadan uzağa çevrilir
    quad(a, b, c, d, col, m = 0, from = null) {
      let n = unit(cross(sub(b, a), sub(d, a)));
      if (from && dot(n, sub(a, from)) < 0) n = n.map(x => -x);
      this.tri(a, b, c, n, col, m); this.tri(a, c, d, n, col, m);
    }
    // Tabanı [x,z] noktaları olan dik prizma. skin: ilk yüzün (odanın içi) rengi ve malzemesi
    prism(base, y0, y1, col, m = 0, cap = col, skin = null) {
      if (y1 - y0 < .0005) return;
      const lo = base.map(p => [p[0], y0, p[1]]), hi = base.map(p => [p[0], y1, p[1]]);
      const mid = [base.reduce((s, p) => s + p[0], 0) / base.length, (y0 + y1) / 2, base.reduce((s, p) => s + p[1], 0) / base.length];
      base.forEach((p, i) => { const j = (i + 1) % base.length; if (Math.hypot(p[0] - base[j][0], p[1] - base[j][1]) > .0005) this.quad(lo[i], lo[j], hi[j], hi[i], skin && !i ? skin[0] : col, skin && !i ? skin[1] : m, mid); });
      for (let i = 1; i < base.length - 1; i++) { this.tri(hi[0], hi[i], hi[i + 1], [0, 1, 0], cap, m); this.tri(lo[0], lo[i], lo[i + 1], [0, -1, 0], col, m); }
    }
  }
  // Eşyanın kendi eksenlerinde çizen kalem: x sağ, y yukarı, z ön. Ölçüler santimetre.
  class Pen {
    constructor(mesh, it, lift, sel, glass = mesh) { const r = it.r * Math.PI / 180; Object.assign(this, { mesh, it, lift, sel, glass, c: Math.cos(r), s: Math.sin(r) }); }
    at(x, z) { return [(this.it.x + x * this.c - z * this.s) / 100, (this.it.y + x * this.s + z * this.c) / 100]; }
    pt(x, y, z) { const q = this.at(x, z); return [q[0], (this.lift + y) / 100, q[1]]; }
    dir(x, y, z) { return unit([x * this.c - z * this.s, y, x * this.s + z * this.c]); }
    // Dört kenarı hafif yontulmuş kutu: kenarlar ışığı yakalar. Çok ince parçalar düz kutudur
    box(x, y, z, w, h, d, col, m = 0) {
      m = m || matOf(col); const small = Math.min(w, h, d), g = this.mesh; if (small <= 0) return;
      g.grain = m === 22 || m === 23 ? (w >= h && w >= d ? 0 : d >= h ? 2 : 1) : null; g.shift = m > 21 ? (g.count * 7 % 97) / 97 : 0;
      if (small >= 2.4 && m !== 6 && m !== 4 && m !== 3) { this.bevel(x, y, z, w, h, d, hex(col), m, Math.min(.6, small * .14)); g.grain = null; g.shift = 0; return; }
      const b = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]].map(p => this.at(...p));
      (m === 6 ? this.glass : this.mesh).prism(b, (this.lift + y) / 100, (this.lift + y + h) / 100, hex(col), m); g.grain = null; g.shift = 0;
    }
    bevel(x, y, z, w, h, d, c, m, b) {
      const H = [w / 2, h / 2, d / 2], at = (s, k) => { const q = [0, 1, 2].map(i => s[i] * (i === k ? H[i] : H[i] - b)); return this.pt(x + q[0], y + h / 2 + q[1], z + q[2]); }, g = this.mesh, quad = (p, n) => { const f = this.dir(...n); g.tri(p[0], p[1], p[2], f, c, m); g.tri(p[0], p[2], p[3], f, c, m); };
      for (let k = 0; k < 3; k++) { const i = (k + 1) % 3, j = (k + 2) % 3, v = (sk, si, sj) => { const s = []; s[k] = sk; s[i] = si; s[j] = sj; return s; };
        for (const e of [-1, 1]) { quad([v(e, -1, -1), v(e, 1, -1), v(e, 1, 1), v(e, -1, 1)].map(s => at(s, k)), v(e, 0, 0));
          for (const f of [-1, 1]) quad([at(v(e, f, -1), k), at(v(e, f, 1), k), at(v(e, f, 1), i), at(v(e, f, -1), i)], v(e, f, 0)); } }
      for (const p of [-1, 1]) for (const q of [-1, 1]) for (const r of [-1, 1]) g.tri(at([p, q, r], 0), at([p, q, r], 1), at([p, q, r], 2), this.dir(p, q, r), c, m);
    }
    // Yumuşak kenarlı minder. r köşe yuvarlaklığı, puff ortasının kabarıklığı (cm)
    soft(x, y, z, w, h, d, r, col, puff = 0, m = 0) {
      m = m || matOf(col); const c = hex(col), H = [w / 2, h / 2, d / 2], g = this.mesh; r = Math.min(r, ...H.map(v => v * .98)); g.used.add(m);
      const K = r < 3.2 ? 2 : 3, cuts = e => { const o = []; for (let i = 0; i <= K; i++) o.push(-e + r * (1 - Math.cos(i / K * Math.PI / 2))); const a = e - r; if (puff) for (const t of [-.5, 0, .5]) o.push(a * t); for (let i = K; i >= 0; i--) o.push(e - r * (1 - Math.cos(i / K * Math.PI / 2))); return o.filter((v, i) => !i || v - o[i - 1] > .01); };
      for (let k = 0; k < 3; k++) { const i = (k + 1) % 3, j = (k + 2) % 3, A = cuts(H[i]), B = cuts(H[j]);
        for (const e of [-1, 1]) {
          const node = (a, b) => { const p = []; p[k] = e * H[k]; p[i] = a; p[j] = b; const q = p.map((v, t) => Math.max(-(H[t] - r), Math.min(H[t] - r, v))), n = p.map((v, t) => v - q[t]), l = Math.hypot(...n) || 1, s = a / H[i], t2 = b / H[j], up = puff * (1 - s * s) * (1 - t2 * t2); const o = q.map((v, t) => v + n[t] / l * r); o[k] += e * up; n[k] /= l; n[i] = n[i] / l + 2 * puff * s * (1 - t2 * t2) / H[i]; n[j] = n[j] / l + 2 * puff * t2 * (1 - s * s) / H[j]; return { p: this.pt(x + o[0], y + h / 2 + o[1], z + o[2]), n: this.dir(...n) }; };
          const N = A.map(a => B.map(b => node(a, b))), f = [0, 0, 0]; f[k] = e; const face = this.dir(...f);
          for (let a = 0; a < A.length - 1; a++) for (let b = 0; b < B.length - 1; b++) for (const q of [N[a][b], N[a + 1][b], N[a + 1][b + 1], N[a][b], N[a + 1][b + 1], N[a][b + 1]]) g.put(q.p, q.n, c, m, face);
        } }
    }
    // İki çember arasını kapla: ring(yarıçap, uç) nokta, nor(açı) yön verir
    tube(ring, nor, caps, col, m, sides) {
      const mm = m || matOf(col), c = hex(col), a = [], b = [], n = [], g = this.mesh; g.used.add(mm); g.grain = null;
      const far = Math.max(Math.hypot(...sub(ring(0, 0), caps[0])), Math.hypot(...sub(ring(0, 1), caps[1]))), len = Math.hypot(...sub(caps[1], caps[0]));
      for (let i = 0; i <= sides; i++) { const t = i / sides * Math.PI * 2; a.push(ring(t, 0)); b.push(ring(t, 1)); n.push(nor(t)); }
      for (let i = 0; i < sides; i++) {
        for (const [q, k] of [[a[i], i], [a[i + 1], i + 1], [b[i + 1], i + 1], [a[i], i], [b[i + 1], i + 1], [b[i], i]]) g.v.push(q[0], q[1], q[2], ...n[k], ...c, mm, k / sides * 6.283 * far, q === b[i] || q === b[i + 1] ? 0 : len);
        this.mesh.tri(caps[0], a[i], a[i + 1], caps[2], c, mm); this.mesh.tri(caps[1], b[i], b[i + 1], caps[3], c, mm);
      }
    }
    // Dik koni ya da silindir: alt ve üst yarıçap
    cone(x, y, z, r0, r1, h, col, m = 0, sides = 18) {
      const k = (r0 - r1) / h;
      this.tube((t, e) => this.pt(x + Math.cos(t) * (e ? r1 : r0), y + (e ? h : 0), z + Math.sin(t) * (e ? r1 : r0)), t => this.dir(Math.cos(t), k, Math.sin(t)), [this.pt(x, y, z), this.pt(x, y + h, z), [0, -1, 0], [0, 1, 0]], col, m, sides);
    }
    // Öne bakan yuvarlak plaka: y merkez yüksekliği, d kalınlık
    disc(x, y, z, r, d, col, m = 0, sides = 24) {
      this.tube((t, e) => this.pt(x + Math.cos(t) * r, y + Math.sin(t) * r, z + (e ? d : 0)), t => this.dir(Math.cos(t), Math.sin(t), 0), [this.pt(x, y, z), this.pt(x, y, z + d), this.dir(0, 0, -1), this.dir(0, 0, 1)], col, m, sides);
    }
    // Basık küre: k 1 tam küre, küçüldükçe üstü ve altı düzleşen puf
    ball(x, y, z, r, h, col, m = 0, k = 1) {
      m = m || matOf(col); const c = hex(col), g = this.mesh, N = 28, R = 14, e = k; g.used.add(m); g.grain = null;
      const node = (i, j) => { const t = i / N * Math.PI * 2, f = j / R * Math.PI - Math.PI / 2, pw = v => Math.sign(v) * Math.pow(Math.abs(v), e), cy = pw(Math.cos(f)), sy = pw(Math.sin(f)), n = this.dir(Math.cos(t) * Math.pow(Math.max(1e-4, Math.cos(f)), 2 - e) / r, Math.sign(Math.sin(f)) * Math.pow(Math.abs(Math.sin(f)), 2 - e) / (h / 2), Math.sin(t) * Math.pow(Math.max(1e-4, Math.cos(f)), 2 - e) / r); return { p: this.pt(x + Math.cos(t) * cy * r, y + h / 2 + sy * h / 2, z + Math.sin(t) * cy * r), n, u: t * r / 100, v: -f * h / 160 }; };
      for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = node(i, j), b = node(i + 1, j), d = node(i + 1, j + 1), q = node(i, j + 1); for (const o of [a, b, d, a, d, q]) g.v.push(...o.p, ...o.n, ...c, m, o.u, o.v); }
    }
    // Çömlekçi çarkı: [yarıçap, yükseklik, z kayması] noktalarından yumuşak dönel yüzey
    lathe(x, y, z, pts, col, m = 0) {
      m = m || matOf(col); const c = hex(col), g = this.mesh, N = 28, line = []; g.used.add(m); g.grain = null;
      // Noktaların arasını eğriyle doldur (Catmull-Rom)
      for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t < 4; t++) { const q = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], k = t / 4; line.push([0, 1, 2].map(a => { const [p, s, e, n] = q.map(v => v[a] || 0); return s + .5 * k * (e - p + k * (2 * p - 5 * s + 4 * e - n + k * (3 * (s - e) + n - p))); })); }
      line.push(pts[pts.length - 1].concat(0).slice(0, 3)); line.forEach(v => { v[0] = Math.max(.01, v[0]); });
      const node = (i, j) => { const t = i / N * Math.PI * 2, a = line[Math.max(0, j - 1)], b = line[Math.min(line.length - 1, j + 1)], l = line[j], dr = b[0] - a[0], dy = b[1] - a[1]; return { p: this.pt(x + Math.cos(t) * l[0], y + l[1], z + l[2] + Math.sin(t) * l[0]), n: this.dir(Math.cos(t) * dy, -dr, Math.sin(t) * dy), u: t * .3, v: -j * .04 }; };
      for (let i = 0; i < N; i++) for (let j = 0; j < line.length - 1; j++) { const a = node(i, j), b = node(i + 1, j), d = node(i + 1, j + 1), q = node(i, j + 1); for (const o of [a, b, d, a, d, q]) g.v.push(...o.p, ...o.n, ...c, m, o.u, o.v); }
    }
    pyramid(x, y, z, w, d, h, c0, c1) {
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.pt(x + a * w / 2, y, z + b * d / 2)), top = this.pt(x, y + h, z), mid = this.pt(x, y + h * .2, z);
      q.forEach((a, i) => { const b = q[(i + 1) % 4]; let n = unit(cross(sub(b, a), sub(top, a))); if (dot(n, sub(a, mid)) < 0) n = n.map(v => -v); this.mesh.tri(a, b, top, n, hex(i % 2 ? c1 : c0), matOf(c0)); });
    }
  }
  const THICK = 12, CUT = 9, HALF = 112; // duvar kalınlığı, öndeki duvarın kesik boyu, ev görünümünde duvar boyu (cm)

  class View3D {
    constructor(canvas) {
      this.canvas = canvas; this.gl = null; this.begun = false;
      Object.assign(this, { yaw: .65, pitch: .82, dist: 9, day: 1, parts: [], rooms: [], mode: 'room', site: null, env: null, busy: false, fx: 2, targets: {}, target: [0, 0, 0], warm: null, lean: false, moved: -1e9 });
    }
    // Tarayıcı 3D açabiliyor mu? Başlamadan önce yalnızca desteğe bakılır
    get ok() { return this.begun ? !!this.gl : typeof WebGLRenderingContext !== 'undefined'; }
    // 3D motoru ilk çizimde kurulur; yalnızca 2D plana bakan telefon bu yükü taşımaz
    start() {
      if (this.begun) return !!this.gl;
      this.begun = true;
      const canvas = this.canvas, want = { antialias: true, alpha: true, premultipliedAlpha: true }, gl = this.gl = canvas.getContext('webgl2', want) || canvas.getContext('webgl', want);
      this.real = !!gl && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
      if (!gl) { if (this.onfail) this.onfail(); return false; }
      this.init();
      if (typeof Assets !== 'undefined') Assets.onload = () => { if (gl.isContextLost()) return; this.surfaces(); if (this.last) this.build(...this.last, true); };
      canvas.addEventListener('webglcontextlost', e => e.preventDefault());
      canvas.addEventListener('webglcontextrestored', () => { this.init(); if (this.last) this.build(...this.last); });
      return true;
    }
    init() {
      const gl = this.gl, sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      // WebGL 2 varsa aynı kod yeni yazıma çevrilir; fotoğraflı yüzeyler orada çalışır
      const v2 = this.real, V3 = '#version 300 es\n#define T3\n', turn = (q, frag, def) => { if (def) q = '#define MODEL\n' + q; if (!v2) return q; q = q.replace(/texture2D/g, 'texture').replace(/varying/g, frag ? 'in' : 'out').replace(/attribute/g, 'in').replace(/gl_FragColor/g, 'outC'); return V3 + (frag ? 'precision highp float;precision highp sampler2DArray;out vec4 outC;\n' : '') + q; };
      const all = [], program = (vs, fs, names, def) => {
        const pr = gl.createProgram(), pair = [sh(gl.VERTEX_SHADER, turn(vs, false, def)), sh(gl.FRAGMENT_SHADER, turn(fs, true, def))]; pair.forEach(s => gl.attachShader(pr, s)); ['p', 'n', def ? 'g' : 'c', def ? 'none' : 'm', 'uv'].forEach((k, i) => gl.bindAttribLocation(pr, i, k)); gl.linkProgram(pr);
        const q = { pr, u: {}, names, pair }; all.push(q); return q;
      };
      const names = ['vp', 'L', 'LC', 'day', 'eye', 'rt', 'mv', 'sc', 'of', 'ns', 'WL', 'WN', 'WS', 'S', 'sunk', 'amb', 'sm', 'st', 'sh', 'ao', 'res', 'td', 'tn', 'MA', 'MB', 'MC', 'mt', 'm0', 'm1', 't0', 't1', 'mg', 'em', 'gy', 'shut'];
      this.main = program(VS, FS, names); this.shape = program(VS, FS, names, true);
      this.depth = program(DVS, DFS, ['vp', 'rt', 'mv', 'sc', 'of', 'lin']);
      this.occlude = program(QVS, AFS, ['t', 'px', 'pr']); this.blur = program(QVS, BFS, ['t', 'px']);
      this.buf = gl.createBuffer(); this.full = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.full); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW);
      this.targets = {}; this.stale = true; this.laying = this.warm = this.env = null; this.cache = new Map(); this.gpu = {}; this.laid = {}; this.td = this.tn = null; this.bound = null; this.MA = new Float32Array(160).fill(0); this.MB = new Float32Array(160); this.MC = new Float32Array(40);
      if (typeof Assets !== 'undefined') for (const m in Assets.SURFACES) this.MA.set([-1, 1, Assets.SURFACES[m][2], 0], m * 4); for (let i = 0; i < 40; i++) if (!this.MA[i * 4]) this.MA[i * 4] = -1;
      this.surfaces();
      this.white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.white); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      gl.enable(gl.DEPTH_TEST); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      this.prepare(all);
    }
    // Çizim programlarını ekran kartı arka planda derler; sayfa beklemez, ilk çizim derleme bitince yapılır
    prepare(all) {
      const gl = this.gl, ext = gl.getExtension('KHR_parallel_shader_compile'), run = this.run = (this.run || 0) + 1, began = performance.now(); this.ready = false;
      const finish = () => {
        for (const q of all) { if (!gl.getProgramParameter(q.pr, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(q.pair.map(s => gl.getShaderInfoLog(s)).join('') || gl.getProgramInfoLog(q.pr)); for (const k of q.names) q.u[k] = gl.getUniformLocation(q.pr, k); }
        this.ready = true;
      };
      if (!ext) return finish();
      const check = () => {
        if (this.run !== run || gl.isContextLost()) return;
        if (performance.now() - began < 8000 && !all.every(q => gl.getProgramParameter(q.pr, ext.COMPLETION_STATUS_KHR))) return requestAnimationFrame(check);
        finish(); this.draw();
      };
      requestAnimationFrame(check);
    }

    // Odalardan yüzeyleri üret. stateOf(şey) -> {on, lv}; sel seçili parça ya da null
    build(rooms, stateOf, sel, mode = 'room', again = false) {
      this.last = [rooms, stateOf, sel, mode];
      Object.assign(this, { rooms, mode, boxes: [], posts: [], lit: [] });
      if (!rooms.length || !this.start()) return;
      if (this.warm !== 'done') return this.warmUp();
      const tray = this.tray(), { mesh, glass, shadows } = tray, parts = this.parts = tray.parts;
      rooms.forEach((room, ri) => this.addRoom(room, ri, { ...tray, stateOf, sel }));
      this.surround(parts);
      const base = mesh.count;
      this.shadowRange = [base, shadows.count]; this.glassAt = base + shadows.count;
      const data = new Float32Array((base + shadows.count + glass.count) * SIZE); data.set(mesh.v); data.set(shadows.v, base * SIZE); data.set(glass.v, this.glassAt * SIZE); this.want(mesh.used);
      const gl = this.gl; this.bound = null; gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      if (this.cache.size > 260) { const now = new Set(parts.map(p => p.made)); for (const [k, q] of this.cache) if (!now.has(q)) { gl.deleteBuffer(q.buf); this.cache.delete(k); } }
      this.sunFor(rooms);
      const b = this.around(rooms); if (!again) this.target = [b.cx / 100, mode === 'house' ? .3 : rooms[0].height / 100 * .28, b.cy / 100]; this.size = Math.hypot(b.w, b.h) / 100;
      if (this.closed) { const q = this.env.view; if (!again) this.target = q.target; this.size = q.size; }
      this.draw();
    }
    tray() {
      const mesh = new Mesh(), glass = new Mesh(), shadows = new Mesh(), parts = [];
      return { mesh, glass, shadows, parts, mark: (name, fn, data) => { const from = mesh.count, g = glass.count; fn(); const p = { name, from, n: mesh.count - from, glass: [g, glass.count - g], ...data }; parts.push(p); return p; } };
    }
    // İlk açılış: eşyalar ve çevre her karede bir oda olacak biçimde önceden üretilip saklanır, sayfa donmaz. Sonunda ev tek seferde kurulur
    warmUp() {
      if (this.warm) return; const run = this.warm = {}; let i = 0;
      const step = () => {
        if (this.warm !== run) return; const [rooms, stateOf, sel, mode] = this.last;
        if (i <= rooms.length) { if (i < rooms.length) this.addRoom(rooms[i], i, { ...this.tray(), stateOf, sel }); else this.surround([]); i++; return requestAnimationFrame(step); }
        this.warm = 'done'; this.build(rooms, stateOf, sel, mode); if (!this.held) this.fit();
      };
      requestAnimationFrame(step);
    }
    // Güneş en çok pencereye vuran yönden gelir; gölge haritasının matrisi bütün evi kaplar
    sunFor(rooms) {
      const win = rooms.flatMap(r => Room.walls(r.pts).flatMap(w => r.openings.filter(o => o.k === 'window' && o.wall === w.a.id).map(o => [w.nx, w.ny, o.len])));
      let best = -1, az = 0; for (let i = 0; i < 16; i++) { const a = (i + .35) / 16 * Math.PI * 2, x = Math.sin(a), z = -Math.cos(a), v = win.reduce((s, [nx, ny, len]) => s + len * Math.max(0, -(nx * x + ny * z) - .25), 0); if (v > best + .01) { best = v; az = a; } }
      const up = this.mode === 'house' ? .95 : .66, S = this.S = unit([Math.sin(az), up, -Math.cos(az)]), r = unit(cross([0, 1, 0], S)), u = cross(S, r), b = this.around(rooms), top = Math.max(...rooms.map(q => q.height)) / 100;
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [-.2, top + .1]) { const q = [b.cx / 100 + x * (b.w / 200 + .3), y, b.cy / 100 + z * (b.h / 200 + .3)]; [r, u, S].forEach((e, i) => { const v = dot(e, q); lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }); }
      const k = [0, 1, 2].map(i => 2 / (hi[i] - lo[i])), t = [0, 1, 2].map(i => -(hi[i] + lo[i]) / (hi[i] - lo[i]));
      this.sunSpan = Math.max(hi[0] - lo[0], hi[1] - lo[1]); this.stale = true;
      this.sm = new Float32Array([r[0] * k[0], u[0] * k[1], -S[0] * k[2], 0, r[1] * k[0], u[1] * k[1], -S[1] * k[2], 0, r[2] * k[0], u[2] * k[1], -S[2] * k[2], 0, t[0], t[1], -t[2], 1]);
    }
    around(rooms) { return Room.bounds(rooms.flatMap(r => r.pts)); }

    get closed() { return !!(this.site && this.site.closed && this.mode === 'house' && this.env); }
    // Evin çevresi bir kez üretilip ekran kartında saklanır. Sürükleme sürerken (busy) eskisi kullanılır
    surround(parts) {
      const s = this.site, gl = this.gl; if (!s) { if (this.env) { gl.deleteBuffer(this.env.buf); this.env = null; } return; }
      const key = JSON.stringify([s.type, s.floor, s.floors, s.siteWall, s.siteRoof, s.closed, s.alone, s.lamps, s.mower, this.mode, s.rooms.map(r => [r.id, r.height, r.pts.map(p => [Math.round(p.x), Math.round(p.y)]), r.openings.map(o => [o.k, o.wall, o.at, o.len, o.st])])]);
      if (!this.env || this.env.key !== key && !(this.busy && this.env.mode === this.mode)) {
        const L = Around.layout(s, s.rooms), mesh = new Mesh(), glass = new Mesh(), list = [];
        const part = (name, fn, block) => { const from = mesh.count; fn(); list.push({ name, room: -1, from, n: mesh.count - from, glass: [0, 0], block }); };
        const fill = (o, y, col) => { const p = o.map(q => ({ x: q.x, y: q.z })), turned = p.reduce((a, q, i) => { const e = p[(i + 1) % p.length]; return a + q.x * e.y - e.x * q.y; }, 0) < 0; for (const [a, b, c] of triangles(turned ? p.reverse() : p)) mesh.tri([a.x, y, a.y], [b.x, y, b.y], [c.x, y, c.y], [0, 1, 0], hex(col), 0); };
        Around.draw(L, { mesh, glass, Pen, hex, part, fill, crown: (...a) => this.crown(mesh, ...a), closed: s.closed && this.mode === 'house', house: this.mode === 'house', alone: s.alone, lamps: s.lamps, mower: s.mower });
        if (glass.count) list.push({ name: 'glass', room: -1, from: 0, n: 0, glass: [mesh.count, glass.count] });
        const data = new Float32Array(mesh.v.length + glass.v.length), buf = this.env ? this.env.buf : gl.createBuffer(); data.set(mesh.v); data.set(glass.v, mesh.v.length); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); this.bound = null; list.forEach(p => { p.buf = buf; });
        const tall = s.type === 'flat', high = tall ? L.top - L.gy : L.H + 2.4, wide = tall ? Math.hypot(L.hu * 2, L.twin ? L.hv * 4 + 3 : L.hv * 2) : Math.hypot(L.hu * 2 + 6, L.hv * 2 + 8), c = L.at(0, tall && L.twin ? L.hv + 1.5 : 1);
        this.env = { key, mode: this.mode, buf, parts: list, used: mesh.used, gy: L.gy, lights: s.lamps ? (L.posts || []).map(([x, z]) => ({ p: [x, L.gy + .75, z], col: [1, .78, .45], k: 1.6 })) : [], view: { target: [c[0], tall ? (L.top + L.gy) / 2 : 1, c[1]], size: tall ? Math.max(wide * 1.1, high * 1.85) : Math.max(wide * .85, high), yaw: Math.atan2(L.V[0], L.V[1]) } };
      }
      parts.push(...this.env.parts); this.want(this.env.used);
    }
    // Bina ya da ağaç kamerayla evin arasına giriyor mu
    hides(q, eye) {
      const [tx, ty, tz] = this.target, dx = tx - eye[0], dz = tz - eye[2], l = dx * dx + dz * dz || 1, t = ((q.x - eye[0]) * dx + (q.z - eye[2]) * dz) / l; if (t < -.15 || t > 1) return false;
      const k = Math.max(0, t), off = Math.hypot(eye[0] + dx * t - q.x, eye[2] + dz * t - q.z); return off < q.r + (this.size || 7) * .62 * k + 1 && q.top + 1 > eye[1] + (ty - eye[1]) * k - (this.size || 7) * .3 * k;
    }

    addRoom(room, ri, { mesh, glass, shadows, mark, stateOf, sel, parts }) {
      const mode = this.mode, closed = !!(this.site && this.site.closed && mode === 'house'), H = room.height, pts = room.pts, n = pts.length, out = Room.outline(pts, THICK), W = Room.walls(pts);
      const P = p => [p.x / 100, p.y / 100], picked = sel && sel.t === 'room' && sel.id === room.id;
      const [, base, fm] = Room.FLOORS[room.floor] || Room.FLOORS.wood, fc = hex(room.floorc || base), tris = triangles(pts);
      mark('solid', () => {
        for (const [a, b, c] of tris) mesh.tri([a.x / 100, 0, a.y / 100], [b.x / 100, 0, b.y / 100], [c.x / 100, 0, c.y / 100], [0, 1, 0], fc, fm);
        // Zemin plakası: yandan bakınca oda havada durmasın
        W.forEach((w, i) => { const j = (i + 1) % n; mesh.prism([P(w.a), P(w.b), P(out[j]), P(out[i])], -.12, 0, picked ? hex('#3f6cf5') : [.62, .62, .62]); });
      }, { room: ri });
      // Çatı görünmez ama gölge yapar; ev görünümünde duvarlar yarım olduğu için güneş üstten girer
      if (mode !== 'house') mark('lid', () => { for (const [a, b, c] of triangles(out)) mesh.tri(...[a, b, c].map(p => [p.x / 100, H / 100 + .004, p.y / 100]), [0, 1, 0], fc, 0); }, { room: ri });
      let sun = 0, panes = 0; const sky = [];
      const openings = room.openings.concat(room.ghosts || []), outer = hex(this.site ? this.site.siteWall : '#e6e1d6');
      W.forEach((w, i) => {
        const j = (i + 1) % n, holes = openings.filter(o => o.wall === w.a.id).sort((a, b) => a.at - b.at);
        const chosen = sel && sel.t === 'wall' && sel.id === w.a.id, look = Room.skinOf(room, w.a), paint = hex(look.paint);
        const col = chosen ? [.36, .5, .95] : mode === 'room' ? paint : outer, cap = chosen || picked ? [.16, .32, .85] : [.3, .32, .36], skin = chosen ? null : [paint, Room.SKINS[look.skin][1]];
        const inn = t => ({ x: w.a.x + w.ux * t, y: w.a.y + w.uy * t });
        const far = t => t <= 0 ? out[i] : t >= w.len ? out[j] : { x: inn(t).x - w.nx * THICK, y: inn(t).y - w.ny * THICK };
        const slab = (a, b, y0, y1, c = col, k = cap, s = skin) => b - a > .1 && mesh.prism([P(inn(a)), P(inn(b)), P(far(b)), P(far(a))], y0 / 100, y1 / 100, c, 0, k, s);
        const strip = (a, b, y0, y1, z0, z1, c, m = 0, to = mesh) => to.prism([[a, z0], [b, z0], [b, z1], [a, z1]].map(([t, z]) => { const q = inn(t); return [(q.x + w.nx * z) / 100, (q.y + w.ny * z) / 100]; }), y0 / 100, y1 / 100, c, m);
        const where = { room: ri, i, normal: [w.nx, w.ny], mid: P(inn(w.len / 2)) };
        // Işık payı görünüme bağlı değil
        holes.forEach(o => { if (o.k !== 'window' || o.ghost) return; const s = o.dev || o.curtain ? stateOf(o) : { on: true, lv: 100 }; const lit = s.on ? s.lv / 100 : 0, [y0, y1] = Room.hole(o, H), q = inn(o.at); panes += o.len; sun += o.len * lit; sky.push({ p: [q.x / 100, (y0 + y1) / 200, q.y / 100], n: [w.nx, 0, w.ny], half: [o.len / 200 - .05, (y1 - y0) / 200 - .05, lit], k: o.len * (y1 - y0) / 1e4 * (.06 + .94 * lit) }); });
        const leaves = []; // kapı kanatları: duvar parçası kapandıktan sonra kendi parçasına çizilir
        const raise = (top, full) => {
          let t = 0;
          for (const o of holes) {
            const a = o.at - o.len / 2, b = o.at + o.len / 2, [h0, h1] = Room.hole(o, H), y0 = Math.min(h0, top), y1 = Math.min(h1, top), on = sel && sel.id === o.id;
            const frame = on ? [.14, .32, .85] : hex(o.c1 || '#f7f7f5'), leaf = on ? [.4, .55, .95] : hex(o.c2 || '#bd946b'), wood = on ? 0 : 22;
            slab(t, a, 0, top); slab(a, b, 0, y0); if (full) slab(a, b, y1, H); t = b;
            if (y0 < .5) strip(a, b, 0, .6, -THICK, 0, leaf);
            if (y1 - y0 < 4) continue;
            for (const [p, q, r, s] of [[a, a + 5, y0, y1], [b - 5, b, y0, y1], ...(full ? [[a, b, y1 - 5, y1]] : []), ...(o.k === 'window' ? [[a, b, y0, y0 + 5], ...(o.st === 'band' ? [] : [[o.at - 2, o.at + 2, y0, y1]])] : [])]) strip(p, q, r, s, -THICK - 1, 1.5, frame);
            if (o.k === 'window') {
              strip(a + 5, b - 5, y0 + 5, full ? y1 - 5 : y1, -7, -6, [.75, .88, .96], 6, glass);
              if (full && !o.ghost && (o.dev || o.curtain)) { const s = stateOf(o), open = s.on ? s.lv / 100 : 0, half = (o.len + 30) / 2, width = half * (1 - open * .78), folds = Math.max(3, Math.round(width / 9)), cc = hex(o.cc || '#ebe6d9'); strip(a - 18, b + 18, y1 + 8, y1 + 11, 5, 8, [.25, .27, .3]); for (const side of [-1, 1]) for (let f = 0; f < folds; f++) { const u = o.at + side * (half - width * (f + .5) / folds), hw = width / folds / 2; strip(u - hw, u + hw, 3, y1 + 8, f % 2 ? 4 : 6, f % 2 ? 7 : 10, cc.map(v => v * (f % 2 ? .9 : 1))); } }
            } else if (full && !o.ghost && o.st !== 'arch') leaves.push(() => mark('door', () => this.addDoor(o, { a: a + 5, b: b - 5, top: y1 - 5, strip, glass, leaf, wood, frame }), { ...where, full: true }));
          }
          slab(t, w.len, 0, top);
        };
        if (mode === 'house') mark('wall', () => raise(closed ? H : Math.min(HALF, H), closed), { ...where, full: 'always' });
        else { mark('wall', () => raise(H, true), { ...where, full: true }); if (mode === 'room') mark('wall', () => { // öndeki alçak duvar
          let t = 0;
          for (const o of holes) { const a = o.at - o.len / 2, b = o.at + o.len / 2, on = sel && sel.id === o.id; slab(t, a, 0, CUT); if (o.k === 'window') slab(a, b, 0, CUT, on ? [.36, .5, .95] : [.7, .84, .93], on ? [.16, .32, .85] : [.45, .68, .85], null); else { const c = on ? [.16, .32, .85] : hex(o.c2 || '#bd946b'); slab(a, b, 0, .6, c, c, null); } t = b; }
          slab(t, w.len, 0, CUT);
        }, { ...where, full: false }); }
        leaves.forEach(f => f());
      });
      const lights = [], add = (x, y, z, col, k) => lights.length < 8 && k > .05 && lights.push({ p: [x / 100, y / 100, z / 100], col, k });
      mark('solid', () => room.items.forEach(it => {
        const kind = Room.KINDS[it.k], up = Room.lift(room, it), s = kind.dev ? stateOf(it) : { on: false, lv: 0 }, chosen = !!sel && sel.id === it.id;
        const h = Math.min(Room.height(it), H - up), c = [0, 1].map(i => (i && s.tint || Room.color(it, i)) + (kind.mt && kind.mt[i] ? '@' + kind.mt[i] : '')), pen = new Pen(mesh, it, up, chosen, glass);
        const hide = mode === 'house' && !closed && up > HALF - 15; // yarım duvarın üstünde boşta durmasın
        if (!hide) parts.push(this.item(it, kind, h, up, s, c, ri));
        this.boxes.push({ id: it.id, it, room: ri, dev: !!kind.dev, y0: up / 100, y1: (up + Math.max(h, 6)) / 100 });
        if (chosen) for (const y of up > 5 ? [.012, up / 100 - .015] : [.012]) ring(mesh, pen, it.w / 2 + 6, it.d / 2 + 6, y);
        const free = !kind.top && kind.y == null && !kind.flat;
        if (free && !(kind.sit && up > 1)) { const e = 1.22, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const g = pen.at(a * (it.w / 2 * e + 6), b * (it.d / 2 * e + 6)); return { p: [g[0], .022, g[1]], c: [a, b, 0] }; }); for (const t of [[0, 1, 2], [0, 2, 3]]) for (const m of t) shadows.v.push(...q[m].p, 0, 1, 0, ...q[m].c, 5, 0, 0); }
        if (s.on && kind.glow) { const g = kind.glow, q = pen.at((kind.glowX || 0) * it.w, g.z || 0), rgb = hex(g.c || c[1]).map(v => Math.pow(v, 1.5)), top = Math.max(...rgb, .01); add(q[0] * 100, Math.max(12, Math.min(H - 12, up + h * g.y)), q[1] * 100, rgb.map(v => v / top), g.base + g.k * (s.lv == null ? 100 : s.lv) / 100); }
      }), { room: ri });
      // Seçili duvarın uçlarında tutamaçlar
      if (sel && (sel.t === 'wall' || sel.t === 'corner')) mark('solid', () => pts.forEach(p => { const pen = new Pen(mesh, { x: p.x, y: p.y, r: 0 }, 0, false); pen.cone(0, CUT, 0, 11, 11, 7, sel.id === p.id && sel.t === 'corner' ? '#ff8a3c' : '#2350d8', 4); this.posts.push(p); }), { room: ri });
      // Perdeler kapalıysa gündüz ışığı azalır; penceresiz oda loş kalır
      this.lit[ri] = { lights, sky: sky.sort((a, b) => b.k - a.k).slice(0, 4), sun: panes ? .34 + .66 * sun / panes : .4 };
    }
    // Eşya kendi ekseninde bir kez üretilip ekran kartında saklanır; taşımak ve döndürmek yalnızca yerini değiştirir
    item(it, kind, h, up, s, c, ri) {
      const r = it.r * Math.PI / 180, mv = [it.x / 100, up / 100, it.y / 100], base = { name: 'item', room: ri, from: 0, glass: [0, 0] };
      const src = kind.model && typeof Assets !== 'undefined' && Assets.need(kind.model.id);
      if (src) {
        const m = this.gpu[kind.model.id] || this.load(kind.model.id, src), q = kind.model.turn || 0, a = r + q * Math.PI / 2, [w, d] = q % 2 ? [it.d, it.w] : [it.w, it.d], sc = [w / 200, h / 200, d / 200], real = src.size, lit = kind.model.lit != null && s.on;
        const tint = i => { const own = it['c' + (i + 1)], rgb = own ? hex(own) : src.mean[i].map(v => Math.pow(v, 1 / 2.2)); return [...rgb, own ? .3 : 1]; }, em = [0, 0]; if (lit) em[kind.model.lit] = 1;
        const t = [tint(0), tint(1)]; if (lit) t[kind.model.lit] = [...hex(c[1]), 1];
        return { ...base, model: m, src, n: src.n, pose: [[0, 0, Math.cos(a), Math.sin(a)], mv, sc, [0, h / 200, 0], sc.map((v, i) => real[i] / v / 2)], tint: t, em, gl: kind.model.gl || [.3, .3] };
      }
      const key = [it.k, it.w, it.d, Math.round(h), c, s.on, s.on && s.clim ? s.clim.t + s.clim.mode : ''].join('|'); let q = this.cache.get(key);
      if (!q) {
        const mesh = new Mesh(), glass = new Mesh(), gl = this.gl; kind.draw(new Pen(mesh, { x: 0, y: 0, r: 0 }, 0, false, glass), it.w, it.d, h, s, c);
        const data = new Float32Array(mesh.v.length + glass.v.length); data.set(mesh.v); data.set(glass.v, mesh.v.length);
        q = { buf: gl.createBuffer(), n: mesh.count, g: glass.count, used: mesh.used }; gl.bindBuffer(gl.ARRAY_BUFFER, q.buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); this.bound = null; this.cache.set(key, q);
      }
      this.want(q.used);
      return { ...base, made: q, buf: q.buf, n: q.n, glass: [q.n, q.g], pose: [[0, 0, Math.cos(r), Math.sin(r)], mv] };
    }
    // Kullanılan malzemelerin fotoğraflarını iste
    want(used) { if (this.real && typeof Assets !== 'undefined') for (const m of used) { const s = Assets.SURFACES[m]; if (s && s[0] && !this.laid[s[0]]) Assets.need(s[0]); } }
    load(id, src) {
      const gl = this.gl, m = { vb: gl.createBuffer(), ib: gl.createBuffer(), tx: gl.createTexture() }; this.bound = null;
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, src.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, src.i, gl.STATIC_DRAW);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, m.tx); gl.texImage2D(gl.TEXTURE_2D, 0, this.real ? gl.SRGB8_ALPHA8 : gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src.pic); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0);
      return this.gpu[id] = m;
    }
    // Yüklenen yüzey fotoğraflarını tek bir katmanlı dokuya yerleştir. Her karede bir fotoğraf: hepsi birden sayfayı dondurur
    surfaces() {
      const gl = this.gl; if (!this.real || typeof Assets === 'undefined' || this.laying) return;
      const fresh = Assets.LAYERS.filter(id => Assets.get(id) && !this.laid[id]); if (!fresh.length) return;
      const small = Math.min(screen.width, screen.height) < 700, sizes = [small ? 512 : 1024, 512], ext = gl.getExtension('EXT_texture_filter_anisotropic');
      const T = gl.TEXTURE_2D_ARRAY, jobs = [], laying = this.laying = {};
      ['td', 'tn'].forEach((name, i) => {
        const n = sizes[i], bind = fn => () => { gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(T, this[name]); fn(); gl.activeTexture(gl.TEXTURE0); };
        if (!this[name]) { this[name] = gl.createTexture(); bind(() => { gl.texStorage3D(T, Math.log2(n) + 1, i ? gl.RGBA8 : gl.SRGB8_ALPHA8, n, n, Assets.LAYERS.length); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (ext) gl.texParameterf(T, ext.TEXTURE_MAX_ANISOTROPY_EXT, small ? 4 : 8); })(); }
        for (const id of fresh) jobs.push(bind(() => gl.texSubImage3D(T, 0, 0, 0, Assets.LAYERS.indexOf(id), n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, Assets.paint(Assets.get(id)[i ? 'nor' : 'pic'], n, n))));
        jobs.push(bind(() => gl.generateMipmap(T)));
      });
      const step = () => {
        if (this.laying !== laying || gl.isContextLost()) return;
        if (jobs.length) { jobs.shift()(); return requestAnimationFrame(step); }
        this.laying = null; this.lay(fresh); this.surfaces(); this.draw();
      };
      requestAnimationFrame(step);
    }
    // Yerleşen fotoğrafları kullanıma aç
    lay(fresh) {
      fresh.forEach(id => { this.laid[id] = true; });
      for (const m in Assets.SURFACES) { const [id, size, shine, bump, hue, power] = Assets.SURFACES[m]; if (id && this.laid[id]) { this.MA.set([Assets.LAYERS.indexOf(id), 1 / size, shine, bump], m * 4); this.MB.set([...Assets.get(id).mean, hue], m * 4); this.MC[m] = power; } }
    }
    // Ağaç tepesi: iç içe birkaç yaprak kümesi. Her yaprak küçük bir dörtgen, yönü kümenin dışına bakar ki ışık yumuşak dağılsın
    crown(mesh, x, y, z, r, seed, col, leaves = 110, groups = 7) {
      let s = seed * 97 + 13; const rnd = () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
      for (let k = 0; k < groups; k++) {
        const a = k * 2.4 + seed, up = k / (groups - 1), m = k ? r * .62 * (1 - up * .45) : 0, cx = x + Math.cos(a) * m, cy = y + (k ? (up - .3) * r * 1.5 : 0), cz = z + Math.sin(a) * m, q = r * (k ? .62 : .85);
        for (let i = 0; i < leaves; i++) {
          const v = rnd() * 2 - 1, t = rnd() * 6.283, h = Math.sqrt(1 - v * v), n = [Math.cos(t) * h, v, Math.sin(t) * h], far = q * (.6 + rnd() * .46), p = [cx + n[0] * far, cy + n[1] * far * .85, cz + n[2] * far];
          const w = (.13 + rnd() * .1) * Math.sqrt(150 / leaves) * Math.min(1, r / .9), e = [rnd() - .5, rnd() - .5, rnd() - .5], u = unit(cross(n, unit([e[0], e[1] + .01, e[2]]))), g = unit(cross(u, [n[0] + e[2], n[1] + e[0], n[2] + e[1]])), shade = (.62 + .3 * (far / q - .6) / .46 + .28 * rnd()) * (.86 + .2 * n[1]), c = [col[0] * shade * (1 + e[0] * .16), col[1] * shade, col[2] * shade], at = (i, j) => p.map((o, t) => o + u[t] * i * w + g[t] * j * w * 1.5), N = unit([n[0], n[1] + .5, n[2]]);
          const A = at(0, -1), B = at(.8, 0), C = at(0, 1), D = at(-.8, 0); mesh.tri(A, B, C, N, c, 33); mesh.tri(A, C, D, N, c, 33);
        }
      }
    }
    addDoor(o, { a, b, top, strip, glass, leaf, wood, frame }) {
      const mid = (a + b) / 2;
      const knob = t => strip(t - 5.5, t + 5.5, 96.5, 98.7, -13, 1, [.62, .63, .65], 29);
      // Kanat: düz tabla üstünde iki göbekli pano
      const slab = (p, q) => { strip(p, q, 1, top, -8, -4, leaf, wood); if (q - p > 34) for (const [y0, y1] of [[16, 86], [108, top - 14]]) if (y1 - y0 > 20) { for (const [x0, x1, u, v] of [[p + 11, p + 13.4, y0, y1], [q - 13.4, q - 11, y0, y1], [p + 11, q - 11, y0, y0 + 2.4], [p + 11, q - 11, y1 - 2.4, y1]]) strip(x0, x1, u, v, -9, -3, leaf.map(v => v * .8), wood); strip(p + 17, q - 17, y0 + 6, y1 - 6, -8.7, -3.3, leaf, wood); } };
      if (o.st === 'slide') for (const [p, r, z0, z1] of [[a, mid + 3, -9, -7], [mid - 3, b, -5, -3]]) { for (const [x0, x1, y0, y1] of [[p, p + 5, 1, top], [r - 5, r, 1, top], [p, r, 1, 7], [p, r, top - 5, top]]) strip(x0, x1, y0, y1, z0, z1, frame); strip(p + 5, r - 5, 7, top - 5, z0 + .5, z1 - .5, [.75, .88, .96], 6, glass); }
      else if (o.st === 'double') { slab(a, mid - .4); knob(mid - 8); slab(mid + .4, b); knob(mid + 8); }
      else { slab(a, b); knob(o.flip ? a + 9 : b - 9); }
    }

    // Görüntüye sığdır
    fit() { this.held = false; const a = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight); this.dist = (this.size || 7) * 1.1 * Math.max(1, 1.42 / Math.max(.3, a)) + 1.4; this.draw(); }
    camera() {
      const a = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight), cp = Math.cos(this.pitch), k = .36;
      const eye = [this.target[0] + Math.sin(this.yaw) * cp * this.dist, this.target[1] + Math.sin(this.pitch) * this.dist, this.target[2] + Math.cos(this.yaw) * cp * this.dist], f = unit(sub(this.target, eye));
      const r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
      return { eye, f, r, u, k, a };
    }
    draw() { if (!this.queued) { this.queued = true; requestAnimationFrame(() => { this.queued = false; this.paint(); }); } }
    paint() {
      const gl = this.gl, cv = this.canvas; if (!gl || !this.ready || this.warm !== 'done' || !this.rooms.length || !cv.clientWidth || gl.isContextLost()) return;
      const full = Math.min(window.devicePixelRatio || 1, 2), q = this.lean && performance.now() - this.moved < 200 ? full > 1 ? 1 : full * .7 : full, w = Math.round(cv.clientWidth * q), h = Math.round(cv.clientHeight * q);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const { eye, f, r, u, k, a } = this.camera(), n = .1, F = this.env ? 700 : 120, A = 1 / (k * a), B = 1 / k, C = (F + n) / (n - F), D = 2 * F * n / (n - F);
      const t = [-dot(r, eye), -dot(u, eye), dot(f, eye)];
      const vp = new Float32Array([r[0] * A, u[0] * B, -f[0] * C, f[0], r[1] * A, u[1] * B, -f[1] * C, f[1], r[2] * A, u[2] * B, -f[2] * C, f[2], t[0] * A, t[1] * B, t[2] * C + D, -t[2]]);
      const seen = [], panes = [], show = [], began = performance.now();
      for (const p of this.parts) {
        if (p.name === 'lid' || p.block && this.hides(p.block, eye)) continue;
        // Kameranın önünde kalan duvarlar alçak çizilir ki içerisi görünsün
        if (p.full != null && p.full !== 'always' && this.mode === 'room') { const front = (eye[0] - p.mid[0]) * p.normal[0] + (eye[2] - p.mid[1]) * p.normal[1] > 0; if (p.name === 'wall' && p.full === front) (seen[p.room] = seen[p.room] || [])[p.i] = front; if (front !== p.full) continue; }
        show.push(p); if (p.glass[1]) panes.push(p);
      }
      this.seen = seen;
      gl.disable(gl.BLEND); gl.depthMask(true);
      const shade = this.fx > 0 && this.day > .5 && this.shadowMap(), dim = this.fx > 1 && this.corners(show, vp, w, h, k * a, k);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.sunk = this.day > .5 ? shade ? 1.7 : .45 : 0; this.amb = this.mode === 'house' ? .78 : shade ? .76 : .8;
      const frame = q => { this.use(q); const U = this.u;
      [shade || this.white, dim || this.white, ...(this.real ? [this.td, this.tn] : [])].forEach((tx, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(i > 1 ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, tx); }); gl.activeTexture(gl.TEXTURE0);
      if (this.real) { gl.uniform1i(U.td, 2); gl.uniform1i(U.tn, 3); gl.uniform4fv(U.MA, this.MA); gl.uniform4fv(U.MB, this.MB); gl.uniform1fv(U.MC, this.MC); } gl.uniform1i(U.mt, 4);
      gl.uniform1i(U.sh, 0); gl.uniform1i(U.ao, 1); gl.uniform2f(U.res, w, h); gl.uniformMatrix4fv(U.vp, false, vp); gl.uniformMatrix4fv(U.sm, false, this.sm); gl.uniform1f(U.st, 1 / (this.mapSize || 1));
      gl.uniform3fv(U.eye, eye); gl.uniform3fv(U.S, this.S); gl.uniform1f(U.gy, this.env ? this.env.gy : 0); gl.uniform1f(U.shut, this.closed ? 1 : 0); this.pose(); };
      let now;
      for (const [q, list] of [[this.shape, show.filter(p => p.model)], [this.main, show.filter(p => !p.model)]]) {
        if (q === this.shape && !list.length) continue; frame(q); now = null;
        for (const p of list) { if (p.room !== now) this.lamps(now = p.room); if (p.model) this.dress(p); this.part(p); }
      }
      gl.enable(gl.BLEND); gl.depthMask(false);
      this.bind({}); if (this.shadowRange[1]) gl.drawArrays(gl.TRIANGLES, ...this.shadowRange);
      for (const p of panes) { this.bind(p); if (p.pose) this.pose(...p.pose); gl.drawArrays(gl.TRIANGLES, (p.buf ? 0 : this.glassAt) + p.glass[0], p.glass[1]); if (p.pose) this.pose(); }
      gl.depthMask(true);
      // Her üçüncü çizimde süre ölçülür: ekran kartı iki kez zorlanırsa gölge ayrıntısı bir basamak iner, dönerken de daha az piksel çizilir
      if ((this.fx || !this.lean) && (this.count = (this.count || 0) + 1) % 3 === 0 && this.count <= 12) { const px = new Uint8Array(4), t = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (performance.now() - t + (t - began) > 45 && (this.slow = (this.slow || 0) + 1) > 1) { if (this.fx) this.fx--; this.lean = true; this.slow = 0; this.draw(); } }
      if (this.onpaint) this.onpaint();
    }
    part(p) { if (!p.n) return; const gl = this.gl; this.bind(p); if (p.pose) this.pose(...p.pose); if (p.model) gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0); else gl.drawArrays(gl.TRIANGLES, p.from, p.n); if (p.pose) this.pose(); }
    use(q) { this.gl.useProgram(q.pr); this.u = q.u; this.bound = null; }
    // Parçanın köşe belleğini bağla: oda, saklanan eşya ya da hazır model
    bind(p) {
      const gl = this.gl, key = p.model || p.buf || this.buf; if (key === this.bound) return; this.bound = key;
      const set = (i, n, type, norm, size, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, size, o); };
      if (p.model) { gl.bindBuffer(gl.ARRAY_BUFFER, p.model.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.model.ib); set(0, 3, gl.SHORT, true, 16, 0); set(1, 3, gl.BYTE, true, 16, 8); set(2, 1, gl.UNSIGNED_BYTE, false, 16, 11); gl.disableVertexAttribArray(3); set(4, 2, gl.UNSIGNED_SHORT, true, 16, 12); }
      else { gl.bindBuffer(gl.ARRAY_BUFFER, key); [[3, 0], [3, 12], [3, 24], [1, 36], [2, 40]].forEach(([n, o], i) => set(i, n, gl.FLOAT, false, SIZE * 4, o)); }
    }
    dress(p) { const gl = this.gl, u = this.u; gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, p.model.tx); gl.activeTexture(gl.TEXTURE0); gl.uniform3fv(u.m0, p.src.mean[0]); gl.uniform3fv(u.m1, p.src.mean[1]); gl.uniform4fv(u.t0, p.tint[0]); gl.uniform4fv(u.t1, p.tint[1]); gl.uniform2fv(u.em, p.em); gl.uniform2fv(u.mg, p.gl); }
    // Ekran dışı resim: gölge haritası ve köşe koyulaşması buraya çizilir. Kurulamazsa null döner, görüntü gölgesiz sürer
    target2(name, w, h, smooth) {
      const gl = this.gl; let q = this.targets[name];
      if (!q) { q = this.targets[name] = { fb: gl.createFramebuffer(), tx: gl.createTexture(), rb: gl.createRenderbuffer() }; gl.bindTexture(gl.TEXTURE_2D, q.tx); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, q.fb);
      if (q.w !== w || q.h !== h) {
        Object.assign(q, { w, h }); gl.bindTexture(gl.TEXTURE_2D, q.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.tx, 0);
        gl.bindRenderbuffer(gl.RENDERBUFFER, q.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, q.rb);
        q.bad = gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE;
      }
      if (q.bad) return null;
      gl.viewport(0, 0, w, h); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return q;
    }
    // Güneşin gözünden derinlik. Yalnızca ev değişince yeniden çizilir
    shadowMap() {
      const gl = this.gl, size = Math.min(this.sunSpan > 9 ? 2048 : 1024, gl.getParameter(gl.MAX_TEXTURE_SIZE)), old = this.targets.sun;
      if (!this.stale && old && old.w === size) return old.bad ? null : old.tx;
      const q = this.target2('sun', size, size); if (!q) return null;
      this.use(this.depth); gl.uniformMatrix4fv(this.u.vp, false, this.sm); gl.uniform1f(this.u.lin, 0); this.pose();
      for (const p of this.parts) if (p.room >= 0 && p.full !== false) this.part(p);
      Object.assign(this, { stale: false, mapSize: size }); return q.tx;
    }
    corners(show, vp, w, h, kx, ky) {
      const gl = this.gl, W = Math.max(1, Math.ceil(w / 2)), H = Math.max(1, Math.ceil(h / 2)), z = this.target2('z', W, H); if (!z) return null;
      this.use(this.depth); gl.uniformMatrix4fv(this.u.vp, false, vp); gl.uniform1f(this.u.lin, 1); this.pose(); for (const p of show) this.part(p);
      const pass = (q, from, to, more) => { const out = this.target2(to, W, H, to === 'soft'); if (!out) return null; gl.useProgram(q.pr); gl.bindBuffer(gl.ARRAY_BUFFER, this.full); this.bound = null; gl.enableVertexAttribArray(0); [1, 2, 3, 4].forEach(i => gl.disableVertexAttribArray(i)); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.tx); gl.uniform1i(q.u.t, 0); gl.uniform2f(q.u.px, 1 / W, 1 / H); if (more) more(q.u); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); return out; };
      const raw = pass(this.occlude, z, 'raw', u => gl.uniform2f(u.pr, kx, ky)), soft = raw && pass(this.blur, raw, 'soft'); return soft && soft.tx;
    }
    pose(rt = [0, 0, 1, 0], mv = [0, 0, 0], sc = [1, 1, 1], of = [0, 0, 0], ns = [1, 1, 1]) { const gl = this.gl, u = this.u; gl.uniform4fv(u.rt, rt); gl.uniform3fv(u.mv, mv); gl.uniform3fv(u.sc, sc); gl.uniform3fv(u.of, of); if (u.ns) gl.uniform3fv(u.ns, ns); }
    // Her odayı kendi lambaları aydınlatır, ışık duvardan geçmez
    lamps(ri) {
      const gl = this.gl, l = ri >= 0 ? this.lit[ri] : { lights: this.env ? this.env.lights : [], sky: [], sun: 1 }, out = ri < 0, WL = new Float32Array(16), WN = new Float32Array(12), WS = new Float32Array(12), L = new Float32Array(32), LC = new Float32Array(24);
      for (let i = 0; i < 8; i++) { const q = l.lights[i]; L.set(q ? [...q.p, q.k * (1 - .62 * this.day)] : [0, 50, 0, 0], i * 4); LC.set(q ? q.col : [0, 0, 0], i * 3); }
      l.sky.forEach((q, i) => { WL.set([...q.p, q.k * this.day * (this.mode === 'house' ? .35 : 1.25)], i * 4); WN.set(q.n, i * 3); WS.set([q.half[0], q.half[1], q.half[2] * this.day * 1.5], i * 3); });
      gl.uniform4fv(this.u.WL, WL); gl.uniform3fv(this.u.WN, WN); gl.uniform3fv(this.u.WS, WS); gl.uniform1f(this.u.sunk, this.sunk); gl.uniform1f(this.u.amb, out ? .8 : this.amb);
      gl.uniform1f(this.u.day, this.day * l.sun); gl.uniform4fv(this.u.L, L); gl.uniform3fv(this.u.LC, LC);
    }
    // Zayıf ekran kartında (lean) görüntü dönerken seyrek, durunca yeniden tam çözünürlükte çizilir
    moving() { this.moved = performance.now(); if (!this.lean) return; clearTimeout(this.rest); this.rest = setTimeout(() => this.draw(), 220); }
    orbit(dx, dy) { this.moving(); this.yaw -= dx * .0075; this.pitch = Math.max(.12, Math.min(1.5, this.pitch + dy * .006)); this.draw(); }
    zoom(k) { this.moving(); this.held = true; const s = this.size || 7; this.dist = Math.max(s * .35, Math.min(s * 4 + 3, this.dist * k)); this.draw(); }

    // --- Ekran noktasından odaya ---
    ray(px, py) {
      const { eye, f, r, u, k, a } = this.camera(), x = (px / this.canvas.clientWidth * 2 - 1) * k * a, y = (1 - py / this.canvas.clientHeight * 2) * k;
      return { o: eye, d: unit([0, 1, 2].map(i => f[i] + r[i] * x + u[i] * y)) };
    }
    // Işının yatay düzlemi kestiği yer (cm)
    ground(px, py, height = 0) { const { o, d } = this.ray(px, py), t = (height / 100 - o[1]) / d[1]; return t > 0 && t < 200 ? { x: (o[0] + d[0] * t) * 100, y: (o[2] + d[2] * t) * 100 } : null; }
    project(x, y, height) {
      const { eye, f, r, u, k, a } = this.camera(), v = sub([x / 100, height / 100, y / 100], eye), z = dot(v, f);
      return z > .05 ? { x: (dot(v, r) / (z * k * a) + 1) / 2 * this.canvas.clientWidth, y: (1 - dot(v, u) / (z * k)) / 2 * this.canvas.clientHeight } : null;
    }
    pick(px, py) {
      if (!this.ok || !this.rooms.length) return null;
      const { o, d } = this.ray(px, py); let best = null;
      const take = (t, hit) => { if (t > 0 && (!best || t < best.dist)) best = { ...hit, dist: t }; };
      for (const p of this.posts) { const g = this.project(p.x, p.y, CUT + 4); if (g && Math.hypot(g.x - px, g.y - py) < 16) return { t: 'corner', id: p.id }; }
      for (const b of this.boxes) {
        const r = b.it.r * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), ox = o[0] - b.it.x / 100, oz = o[2] - b.it.y / 100;
        const O = [ox * c + oz * s, o[1], -ox * s + oz * c], D = [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c], lo = [-b.it.w / 200, b.y0, -b.it.d / 200], hi = [b.it.w / 200, b.y1, b.it.d / 200];
        let t0 = 0, t1 = 1e9;
        for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-9) { if (O[i] < lo[i] || O[i] > hi[i]) t1 = -1; continue; } const a = (lo[i] - O[i]) / D[i], q = (hi[i] - O[i]) / D[i]; t0 = Math.max(t0, Math.min(a, q)); t1 = Math.min(t1, Math.max(a, q)); }
        if (t0 <= t1) take(Room.KINDS[b.it.k].flat ? t0 + .02 : t0, { t: 'item', id: b.id, room: this.rooms[b.room].id, h: (o[1] + d[1] * t0) * 100 });
      }
      this.rooms.forEach((room, ri) => {
        Room.walls(room.pts).forEach((w, i) => {
          const full = this.mode === 'room' && this.seen && this.seen[ri] && this.seen[ri][i], top = (full || this.closed ? room.height : this.mode === 'house' ? HALF : CUT) / 100, nd = d[0] * w.nx + d[2] * w.ny;
          const hitAt = t => { const x = (o[0] + d[0] * t) * 100, z = (o[2] + d[2] * t) * 100, y = o[1] + d[1] * t, at = (x - w.a.x) * w.ux + (z - w.a.y) * w.uy, dep = (x - w.a.x) * w.nx + (z - w.a.y) * w.ny; return { y, at, dep }; };
          const hit = t => { const q = hitAt(t), op = room.openings.concat(room.ghosts || []).find(p => { if (p.wall !== w.a.id || Math.abs(p.at - q.at) >= p.len / 2) return false; if (!full) return true; const [y0, y1] = Room.hole(p, room.height); return q.y * 100 > y0 && q.y * 100 < y1; }); take(t, op && !op.ghost ? { t: 'opening', id: op.id, room: room.id, h: q.y * 100 } : { t: 'wall', id: w.a.id, room: room.id, h: q.y * 100 }); };
          if (Math.abs(nd) > 1e-6) { const t = ((w.a.x / 100 - o[0]) * w.nx + (w.a.y / 100 - o[2]) * w.ny) / nd, q = hitAt(t); if (q.at > 0 && q.at < w.len && q.y > 0 && q.y < top) hit(t); }
          const t = (top - o[1]) / d[1], q = hitAt(t); if (q.at > -THICK && q.at < w.len + THICK && q.dep < 0 && q.dep > -THICK) hit(t);
        });
        const t = -o[1] / d[1]; if (t > 0) { const x = (o[0] + d[0] * t) * 100, y = (o[2] + d[2] * t) * 100; if (Room.inside(room.pts, x, y)) take(t, { t: 'floor', room: room.id }); }
      });
      return best;
    }
  }
  function ring(mesh, pen, w, d, y) { const t = 2.5, c = [.14, .32, .85]; for (const [x, z, a, b] of [[0, -d, w * 2, t], [0, d, w * 2, t], [-w, 0, t, d * 2], [w, 0, t, d * 2]]) { const b4 = [[x - a / 2, z - b / 2], [x + a / 2, z - b / 2], [x + a / 2, z + b / 2], [x - a / 2, z + b / 2]].map(p => pen.at(...p)); mesh.prism(b4, y, y + .012, c, 4); } }
  // Çokgeni üçgenlere böl (kulak kesme)
  function triangles(pts) {
    const v = pts.slice(), out = []; let guard = 0;
    const cr = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), inTri = (p, a, b, c) => cr(a, b, p) >= -1e-6 && cr(b, c, p) >= -1e-6 && cr(c, a, p) >= -1e-6;
    while (v.length > 3 && guard++ < 999) {
      const n = v.length; let done = false;
      for (let i = 0; i < n; i++) {
        const a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n], k = cr(a, b, c);
        if (k < 1e-6) { if (Math.abs(k) < 1e-6) { v.splice(i, 1); done = true; break; } continue; }
        if (v.some(p => p !== a && p !== b && p !== c && inTri(p, a, b, c))) continue;
        out.push([a, b, c]); v.splice(i, 1); done = true; break;
      }
      if (!done) break;
    }
    if (v.length === 3) out.push(v);
    return out;
  }
  View3D.THICK = THICK; View3D.triangles = triangles;
  return View3D;
})();
