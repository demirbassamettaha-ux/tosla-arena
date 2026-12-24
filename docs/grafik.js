'use strict';
/* ================= GRAFİK SEVİYELERİ =================
   0 Düşük: en hafif çizim · 1 Orta: yalnız 2B çizim · 2 Yüksek ve 3 Destansı: ışık motoru (WebGL2).
   Işık motoru maçı üç katman alır: b (saha), a (oyuncu, top, kale önü), f (parıltı, kar). Gölge ve yansıma a katmanının
   gerçek siluetinden çıkar. Sıra: hava (hüzme, sis, kuzey ışığı) → sahne → parlama → son (bükülme, renk). */
const GRF=[{ad:'Düşük',ac:'En akıcı görünüm. Eski ve yavaş cihazlar için.'},{ad:'Orta',ac:'Temiz ve dengeli görünüm, ek ışık efekti yok.'},{ad:'Yüksek',ac:'Projektör gölgeleri, zemin yansıması, parlama ve ışık hüzmeleri.'},{ad:'Destansı',ac:'Hepsi ve fazlası: hacimli karakterler, kuzey ışıkları, yağmur, şimşek, havai fişek, sinema odağı. Güçlü cihaz ister.'}];
let SEV=2,PQ=1,OTO=true,YAVAS=false;
// TEL: telefon ve tablet. Motorun taban genişliği orada daha küçük, hava yarı sıklıkta yenilenir, küçük ekranda seçilmeyen adımlar atlanır. SV_: gölgelendiricinin ayrıntı düzeyi
let AZ=0;
// Sahaların ışığı (resim pikseli). l: hüzme kaynakları [x,y,renk,güç] · g: gölgeler [yatay,dikey,koyuluk] · yer: zeminin başladığı satır
// ya: tribün yansıması · yo: oyuncu yansıması · dal: dalgalanma · sis:[renk,miktar] · ton: renk çarpanı · kut: kuzey ışığı · yag: yağmur · bul: bulut gölgesi · isi: ısı dalgası · pir: kar/buz pırıltısı
const ORT={
1:{l:[[245,90,'#bcd8ff',1],[1427,90,'#bcd8ff',1]],g:[[.55,.24,0.65],[-.55,.24,0.65]],yer:622,ya:.05,yo:.1,dal:1.6,sis:['#7fa8ff',.3],ton:[.98,1,1.05],kut:.7,pir:.5},
2:{ort:0.93,l:[[240,85,'#fff3cf',.7],[1431,85,'#fff3cf',.7]],g:[[.62,.2,0.78],[0,1,0.0]],yer:596,ya:.03,yo:.05,dal:1.5,sis:['#d8ecff',.1],ton:[1.03,1.01,.97],bul:.22,pir:0},
3:{l:[[232,125,'#c4d6ff',1.05],[1440,125,'#c4d6ff',1.05]],g:[[.58,.24,0.7],[-.58,.24,0.7]],yer:628,ya:.06,yo:.1,dal:1.5,sis:['#6f8cf0',.26],ton:[.98,1,1.05],pir:0},
4:{ort:0.84,l:[[230,90,'#bcd8ff',1],[1442,90,'#bcd8ff',1]],g:[[.55,.24,0.53],[-.55,.24,0.53]],yer:620,ya:.2,yo:.3,dal:2.2,sis:['#a8c8ff',.34],ton:[.98,1,1.04],kut:1,pir:1},
5:{l:[[235,92,'#cfe0ff',1],[1437,92,'#cfe0ff',1]],g:[[.55,.24,0.46],[-.55,.24,0.46]],yer:684,ya:.42,yo:.52,dal:1.3,sis:['#8fb4ff',.3],ton:[.99,1,1.05],kut:1,pir:1},
6:{l:[[218,102,'#a9c4ff',1.1],[1454,102,'#a9c4ff',1.1]],g:[[.55,.24,0.65],[-.55,.24,0.65]],yer:660,ya:.4,yo:.5,dal:2.6,sis:['#6a7ad8',.34],ton:[.98,.99,1.06],yag:1,pir:0},
7:{ort:0.84,l:[[157,140,'#ff9a3c',.8],[1513,140,'#ff9a3c',.8],[1165,96,'#ffe9c0',.7]],g:[[-.5,.25,0.62],[.5,.25,0.53]],yer:640,ya:.05,yo:.09,dal:1.8,sis:['#8a5a78',.36],ton:[1.05,1,.97],isi:.5,pir:0},
8:{ort:0.92,l:[[1222,101,'#ffe7a8',1.25]],g:[[-.5,.23,0.78],[0,1,0.0]],yer:654,ya:.02,yo:.04,dal:1.5,sis:['#f0c890',.22],ton:[1.05,1.01,.94],bul:.14,isi:1,pir:0}};
const renk_=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const PG=(()=>{
const BAS=`#version 300 es
${TEL?'#define TEL':''}
precision highp float;precision highp int;in vec2 u;out vec4 o;uniform vec2 R;uniform vec3 K;uniform float t;uniform int SV;uniform sampler2D B,A,F,N_;uniform float LK,LB;// LK: çizim dokularının ölçeği, LB: ışık çözünürlüğü düşükse okunacak seviye
uniform vec4 L[3],LC[3];uniform float yer,G,par,pay;
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec2 dun(vec2 q){return(q*R-K.yz)/K.x;}vec2 ek(vec2 w){return(w*K.x+K.yz)/R;}
// derinlik: arka plan kamerayla kayar, zemin oyuncu çizgisine (G) yaklaştıkça sabitlenir
vec2 bs(vec2 q){float y=(q.y*R.y-K.z)/K.x;q.x=(q.x*R.x-par*(y<yer?1.:1.-(y-yer)/(G-yer))*K.x+pay)/(R.x+2.*pay);return q;}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N_,(i+f+.5)/256.,0.).r;}// hazır gürültü dokusu: dört rastgele sayı yerine tek okuma
float fb(vec2 p){return gn(p)*.55+gn(p*2.1+7.3)*.3+gn(p*4.3+3.1)*.15;}
`;
const VS_=`#version 300 es
in vec2 p;out vec2 u;uniform float ters;void main(){u=p;gl_Position=vec4(p.x*2.-1.,(p.y*2.-1.)*ters,0,1);}`;
// hava: çeyrek çözünürlük. rgb = ışık hüzmesi + kuzey ışığı, a = sis
const HAVA=BAS+`uniform float sis,kut,bz;
void main(){vec2 w=dun(u);vec3 r=vec3(0);
#ifdef TEL
 int N=SV>2?16:10;
#else
 int N=SV>2?26:14;
#endif
 float jt=gr_(gl_FragCoord.xy+fract(t)*31.);
 for(int i=0;i<3;i++){if(LC[i].a<=0.)continue;vec2 l=ek(L[i].xy),d=(l-u)/float(N),q=u+d*jt;float s=0.,ac=1.;
  for(int j=0;j<N;j++){q+=d;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;float k=1.-textureLod(A,q,2.).a*.9;ac=min(ac,mix(1.,k,.6));
   float m=smoothstep(150.,20.,distance(dun(q),L[i].xy));s+=smoothstep(.72,1.,luma(textureLod(B,bs(q),2.).rgb))*m*k;}
  vec2 v=w-L[i].xy;float a=atan(v.x,v.y),e=length(v);
  float sr=.45+.8*gn(vec2(a*9.+t*.12,float(i)*9.))*gn(vec2(a*23.-t*.09,3.+float(i)));
  r+=LC[i].rgb*LC[i].a*(min(s/float(N),.5)*.5*sr+exp(-e/260.)*sr*.05*ac+exp(-e/720.)*pow(sr,2.)*.075*ac*step(0.,v.y));}
 // kuzey ışığı: yalnız koyu gökyüzünde
 if(kut>0.&&SV>2){vec3 b=textureLod(B,bs(u),3.).rgb;float g=smoothstep(330.,40.,w.y)*smoothstep(.34,.1,luma(b))*(1.-textureLod(A,u,2.).a);
  float x=w.x*.0032,s=0.;vec3 c=vec3(0);for(int i=0;i<3;i++){float f=float(i),y=150.-f*62.+sin(x*(1.6+f*.5)+t*.16+f*2.)*46.+gn(vec2(x*2.+t*.08,f*5.))*70.;
   float d=y-w.y,p=exp(-max(d,0.)/(95.+f*25.))*smoothstep(-16.,4.,d)*(.45+.85*gn(vec2(w.x*.035+f*30.+sin(t*.3)*2.,t*.35)));
   c+=mix(vec3(.12,1.,.55),mix(vec3(.2,.55,1.),vec3(.85,.25,.95),f*.5),clamp(d/130.,0.,1.))*p*(1.-f*.22);}
  r+=c*g*kut*.5;}
 float y=w.y-yer,n=fb(vec2(w.x*.0042-t*.035,w.y*.011+t*.012)),n2=fb(vec2(w.x*.008+t*.05,w.y*.02));
 float f=(exp(-abs(y+20.)/85.)*.75+smoothstep(30.,130.,y)*.4+exp(-abs(y+210.)/110.)*.14)*smoothstep(.22,.85,n*.7+n2*.4);
 o=vec4(r*(SV>2?1.:.62),f*sis*(SV>2?.62:.32));}`;
const SAHNE=BAS+`uniform sampler2D H;uniform vec3 S[2],SR_;uniform float ya,yo,dal,pir,yag,bul,ort;uniform vec4 P[12];uniform vec3 PC[12];uniform int PN;uniform vec3 sc,W_[6];uniform vec4 TP;uniform float odak,sim;
float al(vec2 q,float l){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return textureLod(A,q,l).a;}
void main(){vec2 w=dun(u);vec4 a=textureLod(A,u,LB),f=textureLod(F,u,LB),hv=texture(H,u);float ol=log2(max(LK,.5));vec2 ub=bs(u);vec3 b=textureLod(B,ub,LB).rgb;float ham=luma(mix(b,a.rgb,a.a)+f.rgb);
 if(odak>.05){vec2 p=vec2(1.3,.8)*exp2(odak)/R;b=(textureLod(B,ub+p,odak+LB).rgb+textureLod(B,ub-p,odak+LB).rgb+textureLod(B,ub+vec2(-p.y,p.x),odak+LB).rgb+textureLod(B,ub+vec2(p.y,-p.x),odak+LB).rgb)*.25;}
 // top hareket bulanıklığı
 float hz=length(TP.zw);if(hz>5.&&distance(w,TP.xy-TP.zw*.5)<hz*.5+31.){vec4 tr=vec4(0);for(int i=1;i<9;i++){vec2 q=w+TP.zw*float(i)/8.;if(distance(q,TP.xy)<31.)tr+=textureLod(A,ek(q),0.)*(1.-float(i)/11.);}a+=tr/8.*.9*(1.-a.a);}
 float ay_=0.;
 float fl=smoothstep(yer-3.,yer+16.,w.y),z=clamp((w.y-yer)/110.,0.,1.);
 if(bul>0.)b*=1.-bul*smoothstep(.45,.72,fb(vec2(w.x*.0021-t*.03,w.y*.0052)))*smoothstep(yer-420.,yer-250.,w.y);
 b*=1.-.3*al(ek(w+vec2(-4,-9)),ol+3.6)*(1.-fl);// oyuncunun arkasındaki yumuşak gölge
 b*=1.+sim*mix(.9,.35,fl);
 // projektör gölgeleri: gerçek siluetin zemine izdüşümü, uzadıkça yumuşar
 if(fl>0.){float sh=0.;for(int i=0;i<2;i++){if(S[i].z<=0.)continue;float h=(w.y-G-1.)/S[i].y;if(h<=0.||h>520.)continue;vec2 q=vec2(w.x-S[i].x*h,G-h);float l=ol+1.+min(h*.012,2.6),s;
  float r=1.5+h*.035;
#ifdef TEL
  s=al(ek(q),l+.6);
#else
  if(SV>2)s=(al(ek(q),l)*2.+al(ek(q+vec2(r,0)),l)+al(ek(q-vec2(r,0)),l)+al(ek(q+vec2(0,r)),l)+al(ek(q-vec2(0,r)),l))/6.;else s=al(ek(q),l+.6);
#endif
  
  sh=1.-(1.-sh)*(1.-s*S[i].z*exp(-h/420.));}
 b*=mix(vec3(1),vec3(.1,.08,.22),sh*fl);}
 // ışık havuzu: orta saha aydınlık, tribün ve köşeler daha koyu
 b*=mix(ort,1.1,fl*smoothstep(1.,.25,length((w-vec2(640.,G))*vec2(1./820.,1./190.))));
 // yansıma: arkada tribün, önde oyuncular; dalga ve su birikintisiyle bozulur
 if(fl>0.){float bir=0.,ya_=ya,yo_=yo;if(yag>0.&&SV>2){bir=smoothstep(.5,.62,fb(vec2(w.x*.0065,w.y*.03+4.)));ya_*=.7+bir;yo_*=.7+bir*.9;}
 float per=1./(.35+z*1.4),n1=gn(vec2(w.x*.05*per+t*.35,w.y*.34-t*.5))-.5,n2=gn(vec2(w.x*.13*per-t*.3,w.y*.8+t*.4))-.5;float bz=n1*1.4+n2*.7;
 vec2 hal=vec2(0);if(yag>0.&&SV>2){for(int i=0;i<2;i++){float fi=float(i);vec2 c=w*vec2(.021,.062)+fi*17.3,ic=floor(c);float hh=h1(ic+fi),ph=fract(t*(.7+hh*.5)+hh*9.);vec2 d=fract(c)-.5-(vec2(h1(ic+3.),h1(ic+8.))-.5)*.4;float r=length(d);hal+=normalize(d+1e-4)*sin((r-ph*.42)*46.)*smoothstep(.09,0.,abs(r-ph*.42))*(1.-ph);}}
 for(int i=0;i<6;i++){if(W_[i].z<=0.)continue;vec2 d=(w-W_[i].xy)*vec2(1.,3.4);float r=length(d),g=(1.-W_[i].z)*90.;hal+=d/(r+1.)*sin((r-g)*.34)*smoothstep(26.,0.,abs(r-g))*W_[i].z*1.5;}
 vec3 yn=vec3(0);float fr=pow(1.-z*.55,2.);
 {vec2 q=vec2(w.x+bz*dal*9.*z+hal.x*7.,yer-(w.y-yer)*1.75-2.+hal.y*5.);vec3 c=textureLod(B,bs(ek(q)),ol+1.6+z*1.6).rgb;yn+=c*c*1.35*ya_*fr+c*ya_*.35*fr;yn+=texture(H,ek(vec2(q.x,yer-(w.y-yer)*4.))).rgb*ya_*.8;}
 b=b*(1.-ya_*.4*fl)+yn*fl;
 if(w.y>G-1.){float d=w.y-G;vec2 q=ek(vec2(w.x+bz*dal*(1.+d*.075)+hal.x*4.,G-d*1.12+hal.y*3.));float l=ol+.4+d*.014,k=yo_*exp(-d/(120.+yo*160.))*fl;if(q.y>0.){vec4 r=textureLod(A,q,l);b=b*(1.-r.a*k)+r.rgb*k;b+=textureLod(F,q,l+.5).rgb*k*.8;}}
 b+=vec3(.7,.8,1.)*(abs(hal.x)+abs(hal.y))*.09*fl*step(.3,ya);}
 // kar ve buz pırıltısı
 if(pir>0.&&fl>0.){vec2 c=floor(w*vec2(.16,.3));float h=h1(c);vec2 d=(fract(w*vec2(.16,.3))-.5)*vec2(1.,1.);b+=vec3(.8,.92,1.)*pir*fl*step(.955,h)*pow(max(0.,sin(t*(1.+h1(c+5.)*2.)+h*90.)),14.)*smoothstep(.42,.05,length(d))*.9;}
 // noktasal ışıklar (özel şut, alev, patlama)
 vec3 lb=vec3(0),la=vec3(0);vec2 n=vec2(0);float e=0.;vec3 nh=vec3(0,0,1);
 if(a.a>.004){float dd=4.2,l=ol+1.3;n=-vec2(al(ek(w+vec2(dd,0)),l)-al(ek(w-vec2(dd,0)),l),al(ek(w+vec2(0,dd)),l)-al(ek(w-vec2(0,dd)),l));e=clamp(length(n)*1.5,0.,1.);n=normalize(n+1e-5);
  if(SV>2){float D=2.2,q=ol+.8;vec2 y=vec2(luma(textureLod(A,ek(w+vec2(D,0)),q).rgb)-luma(textureLod(A,ek(w-vec2(D,0)),q).rgb),luma(textureLod(A,ek(w+vec2(0,D)),q).rgb)-luma(textureLod(A,ek(w-vec2(0,D)),q).rgb));
   float D2=17.,q2=ol+4.;vec2 s=-vec2(al(ek(w+vec2(D2,0)),q2)-al(ek(w-vec2(D2,0)),q2),al(ek(w+vec2(0,D2)),q2)-al(ek(w-vec2(0,D2)),q2));
   nh=normalize(vec3(s*2.1-y*1.5,.75));ay_=1.;}}
 // arka planın kabartması: taş, kumaş ve tribün noktasal ışığı yönüne göre alır
 vec2 nb=vec2(0);
#ifndef TEL
 if(SV>2&&PN>0){vec2 p=1.6*K.x/R;nb=-vec2(luma(textureLod(B,ub+vec2(p.x,0),ol).rgb)-luma(textureLod(B,ub-vec2(p.x,0),ol).rgb),luma(textureLod(B,ub+vec2(0,p.y),ol).rgb)-luma(textureLod(B,ub-vec2(0,p.y),ol).rgb))*3.;}
#endif

 for(int i=0;i<PN;i++){vec2 d=P[i].xy-w;float r=P[i].z;if(abs(d.x)>2.6*r)continue;vec2 dy=vec2(d.x,d.y*mix(1.,.55,fl));if(fl>.5)dy.y=max(abs(dy.y)-20.,0.)*1.5+abs(P[i].y-G)*.4;float k=P[i].w/(1.+dot(dy,dy)/(r*r)*5.);k*=smoothstep(2.6*r,.6*r,length(dy));k*=clamp(1.+dot(nb,normalize(d+1e-4)),.35,2.2);lb+=PC[i]*k;
  if(a.a>.004){float q=P[i].w/(1.+dot(d,d)/(r*r)*4.)*smoothstep(2.6*r,.5*r,length(d));float ln=e*max(0.,dot(n,normalize(d+1e-4)));if(ay_>0.)ln=ln*.6+max(0.,dot(nh,normalize(vec3(d,r*.35))));la+=PC[i]*q*(.2+1.3*ln);}}
 b+=(b*1.5+.035)*lb*mix(.4,1.,fl);
 // oyuncu ışığı: projektör kenar ışığı, zeminden seken renk
 if(a.a>.004){vec3 c=a.rgb,kn=vec3(0);for(int i=0;i<3;i++)if(LC[i].a>0.)kn+=LC[i].rgb*LC[i].a*pow(max(0.,dot(n,normalize(L[i].xy-w))),1.6)*e;
  if(ay_>0.){float df=0.,sp=0.;vec3 hc=vec3(0);for(int i=0;i<3;i++)if(LC[i].a>0.){vec3 l=normalize(vec3(L[i].xy-w,330.));float x=max(0.,dot(nh,l));df+=x*LC[i].a;vec3 h=normalize(l+vec3(0,0,1));sp+=pow(max(0.,dot(nh,h)),26.)*LC[i].a;hc+=LC[i].rgb*LC[i].a;}
   c*=mix(.74,1.2,smoothstep(.25,1.25,df));c+=hc*sp*a.a*.085*(.4+luma(a.rgb));}
  float al_=smoothstep(-.1,.9,n.y)*e;c*=1.-al_*.26;c+=a.rgb*kn*.55+a.a*kn*.13;c+=(a.rgb*.6+a.a*.04)*sc*smoothstep(G-85.,G,w.y)*.3;la*=1.-.62*smoothstep(.35,.95,luma(c));c+=a.rgb*la*1.2+a.a*la*.04;a.rgb=c;}
 vec3 c=b*(1.-a.a)+a.rgb;
 float si=clamp(hv.a*(1.-a.a*.72),0.,.7);c=mix(c,SR_*(.62+.5*luma(b)),si);c+=lb*hv.a*.22;c+=hv.rgb*(1.-.45*a.a)*(1.-.75*smoothstep(.45,1.,luma(c)));
 // yağmur
 if(yag>0.&&SV>2){for(int i=0;i<3;i++){float fi=float(i),s=1.+fi*.55;vec2 q=vec2(w.x+w.y*.13,w.y)*vec2(.085,.0052)*s;q.y-=t*(3.1+fi*.5);float cx=floor(q.x);q.y+=h1(vec2(cx,fi))*17.;float h=h1(vec2(cx,floor(q.y)+fi*31.));vec2 d=fract(q);c+=vec3(.62,.72,1.)*step(.8,h)*smoothstep(.13,0.,abs(d.x-.5))*smoothstep(0.,.5,d.y)*smoothstep(1.,.86,d.y)*(.2-fi*.045);}}
 c=c*(1.-f.a)+f.rgb*1.18;o=vec4(c,ham);}`;
const KUC=BAS+`uniform sampler2D S0;uniform float esik;void main(){vec2 p=1./vec2(textureSize(S0,0));vec3 c=(texture(S0,u+p*vec2(-1,-1)).rgb+texture(S0,u+p*vec2(1,-1)).rgb+texture(S0,u+p*vec2(-1,1)).rgb+texture(S0,u+p).rgb)*.125+texture(S0,u).rgb*.5;
 if(esik>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(esik,esik+.4,l)*(.35+.65*l);}o=vec4(c,1);}`;
const BUY=BAS+`uniform sampler2D S0,S1;uniform float k;void main(){vec2 p=1./vec2(textureSize(S1,0));vec3 c=texture(S1,u).rgb*4.;
 c+=(texture(S1,u+p*vec2(1,0)).rgb+texture(S1,u-p*vec2(1,0)).rgb+texture(S1,u+p*vec2(0,1)).rgb+texture(S1,u-p*vec2(0,1)).rgb)*2.;c+=texture(S1,u+p).rgb+texture(S1,u-p).rgb+texture(S1,u+p*vec2(1,-1)).rgb+texture(S1,u+p*vec2(-1,1)).rgb;o=vec4(texture(S0,u).rgb+c/16.*k,1);}`;
// yatay ışık çizgisi: küçük tuvalde bir kez süzülür, son geçişte tek okuma
const CIZ=BAS+`uniform sampler2D S0;void main(){vec3 st=vec3(0);for(int i=-7;i<=7;i++){float f=float(i);st+=max(texture(S0,u+vec2(f*.026,0)).rgb-.12,0.)*exp(-abs(f)*.36);}o=vec4(st,1);}`;
const SON=BAS+`uniform sampler2D S0,S1,S2;uniform vec3 ton;uniform vec4 SW;uniform float isi,parla,odak;float bir_(vec2 q){vec4 a=textureLod(A,q,0.);return luma(mix(textureLod(B,bs(q),0.).rgb,a.rgb,a.a)+textureLod(F,q,0.).rgb);}
uniform vec3 AL[8];uniform int AN;
void main(){vec2 w=dun(u),s=vec2(0);if(SW.w>0.){vec2 d=w-SW.xy;float r=length(d),h=exp(-pow((r-SW.z)/34.,2.));s-=d/(r+1.)*h*SW.w*15.;}
 if(SV>2){float h=isi>0.?isi*.55*exp(-pow((w.y-yer+90.)/75.,2.)):0.;for(int i=0;i<AN;i++){vec2 d=w-AL[i].xy;if(abs(d.x)>AL[i].z*1.5||d.y>12.||d.y<-AL[i].z*5.)continue;h+=smoothstep(AL[i].z*1.5,0.,abs(d.x))*smoothstep(12.,-30.,d.y)*smoothstep(-AL[i].z*5.,-20.,d.y)*1.7;}
  if(h>.01)s+=vec2(gn(vec2(w.x*.06,w.y*.07+t*3.4))-.5,gn(vec2(w.x*.05+9.,w.y*.08+t*4.1))-.5)*h*4.2*(1.-textureLod(A,u,2.).a);}
 vec2 q=u+s*K.x/R,m=u-.5;vec3 c;vec4 s0=vec4(0);
#ifndef TEL
 if(SV>2){vec2 k=m*dot(m,m)*.0065+s*K.x/R*.05;c=vec3(texture(S0,q+k).r,texture(S0,q).g,texture(S0,q-k).b);}else
#endif
 {s0=texture(S0,q);c=s0.rgb;}
 if(LB>.05&&odak<.05)c*=clamp((bir_(q)+.05)/(s0.a+.05),.35,2.8);// ışık küçük tuvalde, çizginin netliği asıl resimden
 
#ifdef TEL
 if(SV>2&&LB<=.05){vec2 p=1./R;c+=clamp((luma(c)-(luma(texture(S0,q+p).rgb)+luma(texture(S0,q-p).rgb))*.5)*.4,-.07,.07);}
#else
 if(SV>2){vec2 p=1./R;float m4=(luma(texture(S0,q+vec2(p.x,0)).rgb)+luma(texture(S0,q-vec2(p.x,0)).rgb)+luma(texture(S0,q+vec2(0,p.y)).rgb)+luma(texture(S0,q-vec2(0,p.y)).rgb))*.25;c+=clamp((luma(c)-m4)*.5,-.07,.07);}
#endif
 vec3 bl=texture(S1,q).rgb;c+=bl*parla;
 if(SV>2)c+=texture(S2,q).rgb*vec3(.35,.55,1.)*.022;
 // renk: yumuşak omuz, hafif kontrast, doygunluk, saha tonu, kenar karartma
 c*=ton;vec3 y=max(c-.8,0.);c=min(c,.8)+.2*(1.-exp(-y*2.6));c=mix(c,c*c*(3.-2.*c),.2);c=mix(vec3(luma(c)),c,1.1);c+=vec3(-.004,0.,.012)*(1.-luma(c));
 c*=1.-smoothstep(.16,.62,dot(m,m)*vec2(1.).x)*(SV>2?.62:.45);c+=(gr_(gl_FragCoord.xy+fract(t)*61.)-.5)*(SV>2?.014:.006);o=vec4(c,1);}`;
let HN=0,g=null,ok=null,Y={},PR_={},HD=0;const[cb,b]=cvsG(2,2),[ca,a]=cvsG(2,2),[cf,f]=cvsG(2,2),cg=EKZ?EKZ.cv:document.createElement('canvas');let va=null;if(EKZ)a.gec=b.gec=f.gec=true;
function pro(fs){const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS_],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
 const U={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=g.getActiveUniform(p,i).name;U[k.replace('[0]','')]=g.getUniformLocation(p,k)}return{p,U}}
function kur(){try{g=g||EKZ&&EKZ.g||cg.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!g)return ok=false;HD=g.getExtension('EXT_color_buffer_float')?2:g.getExtension('EXT_color_buffer_half_float')?1:0;
  for(const[k,s]of Object.entries({HAVA,SAHNE,KUC,BUY,CIZ,SON}))PR_[k]=pro(s);if(EKZ){va=g.createVertexArray();g.bindVertexArray(va)}const v=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  Y={};for(const k of'BAF')Y[k]=dok(1);{const n=new Uint8Array(65536),z=rng(77);for(let i=0;i<65536;i++)n[i]=z()*256;Y.N=dok(0);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.R8,256,256,0,g.RED,g.UNSIGNED_BYTE,n);for(const a of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,g.REPEAT)}HN=0;return ok=true}catch(e){console.warn('Işık motoru açılamadı:',e.message);return ok=false}}
cg.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cg.addEventListener('webglcontextrestored',()=>{ok=null;Y={};HED={}});
function dok(m,k){const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,m?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);return t}
let HED={};function hedef(k,w,h){w=Math.max(2,w|0);h=Math.max(2,h|0);let o=HED[k];if(o&&o.w==w&&o.h==h)return o;if(o){g.deleteTexture(o.t);g.deleteFramebuffer(o.f)}o=HED[k]={w,h,t:dok(0),f:g.createFramebuffer()};
 if(HD>1&&k!='H'&&!(TEL&&k=='S'))g.texImage2D(g.TEXTURE_2D,0,g.R11F_G11F_B10F,w,h,0,g.RGB,g.UNSIGNED_INT_10F_11F_11F_REV,null);else if(HD)g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,o.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,o.t,0);
 if(HD&&g.checkFramebufferStatus(g.FRAMEBUFFER)!=g.FRAMEBUFFER_COMPLETE){HD=HD>1?1:0;HED={};return hedef(k,w,h)}return o}
function gecis(ad,h,tex,uni){if(va)g.bindVertexArray(va);const{p,U}=PR_[ad];g.useProgram(p);g.bindFramebuffer(g.FRAMEBUFFER,h?h.f:null);g.viewport(0,0,h?h.w:cg.width,h?h.h:cg.height);let n=0;tex.N_=Y.N;for(const k in tex){const t=tex[k];if(U[k]){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(U[k],n++)}}
 for(const O of[ORTAK,uni])for(const k in O){const l=U[k],v=O[k];if(!l)continue;if(k=='SV'||k=='PN'||k=='AN')g.uniform1i(l,v);else if(typeof v=='number')g.uniform1f(l,v);else{const e=BOYT[k]||v.length;g['uniform'+e+'fv'](l,v)}}
 g.uniform1f(U.ters,h?1:-1);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
const BOYT={W_:3,L:4,LC:4,P:4,PC:3,S:3,AL:3};let ORTAK={};
function yukle(k,c,mip){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,Y[k]);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);if(mip)g.generateMipmap(g.TEXTURE_2D);else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)}
let Kam=[1,0,0],PAY=0,H0=null;
return{b,a,f,hata:()=>g&&g.getError(),get ok(){if(ok===null&&SEV>1)kur();return!!ok},
 // katmanları hazırla: c'nin kamerası üç katmana da kopyalanır
 basla(c,q=1){if(SEV<2||!this.ok)return null;const cw=c.canvas.width,ch=c.canvas.height,z=Math.min(1,(TEL?SEV>2?1440:1280:SEV>2?2560:1600)/cw)*(TEL?1:PQ)*q,w=Math.max(64,Math.round(cw*z)),h=Math.max(64,Math.round(ch*z)),m=c.getTransform();
  PAY=Math.ceil(w*.045);for(const x of[b,a,f]){const W_=x==b?w+PAY*2:w;if(EKZ){x.boy(W_,h);continue}if(x.canvas.width!=W_||x.canvas.height!=h){x.canvas.width=W_;x.canvas.height=h}else{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,W_,h)}}
  b.fillStyle='#0d0733';b.fillRect(0,0,w+PAY*2,h);const k=w/cw;Kam=[m.a*k,m.e*k,m.f*k];for(const x of[b,a,f])x.setTransform(Kam[0],0,0,Kam[0],Kam[1]+(x==b?PAY:0),Kam[2]);if(EKZ)b.taban=a.taban=f.taban=Kam[0];return this},
 bitir(c,T,t,N=[],SW=null,E={}){const par=RM?0:E.par||0;const w=ca.width,h=ca.height,O=ORT[T.no],o=olc_(T),dx=x=>o.x+x*o.k,dy=y=>o.y+y*o.k;if(!EKZ&&(cg.width!=w||cg.height!=h)){cg.width=w;cg.height=h}
  if(EKZ){EKZ.bitir();g.disable(g.SCISSOR_TEST);g.disable(g.STENCIL_TEST);g.activeTexture(g.TEXTURE0);for(const[k,x]of[['B',b],['A',a],['F',f]]){Y[k]=x.t;g.bindTexture(g.TEXTURE_2D,x.t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.generateMipmap(g.TEXTURE_2D)}}
  g.disable(g.BLEND);if(!EKZ)yukle('B',cb,1),yukle('A',ca,1),yukle('F',cf,!TEL||PQ<.97);
  const L=[],LC=[];for(let i=0;i<3;i++){const l=O.l[i];if(l){const fl=T.no==7&&i<2?.85+.15*Math.sin(t*9+i*2)+.08*Math.sin(t*23+i):1;L.push(dx(l[0])+par,dy(l[1]),0,0);LC.push(...renk_(l[2]),l[3]*fl)}else{L.push(0,0,0,0);LC.push(0,0,0,0)}}
  const AL=(ALEV[T.no]||[]).slice(0,8).map(q=>[dx(q[0])+par,dy(q[1]),q[2]*o.k]);for(const q of AL)if(N.length<12)N.push([q[0],q[1]-q[2],q[2]*3.4,.5+.09*Math.sin(t*11+q[0])+.06*Math.sin(t*19+q[0]*2),[1,.52,.18]]);N=N.slice(0,12);
  const P=new Float32Array(48),PC=new Float32Array(36);N.forEach((q,i)=>{P.set(q.slice(0,4),i*4);PC.set(q[4],i*3)});const ALf=new Float32Array(24);AL.forEach((q,i)=>ALf.set(q,i*3));
  const r=TEL?PQ:1,sw=Math.round(w*r),sh=Math.round(h*r);ORTAK={R:[sw,sh],K:Kam.map(v=>v*r),t:t%600,SV:AZ?2:SEV,L,LC,yer:dy(O.yer),G,par,pay:PAY*r,LK:Kam[0],LB:-Math.log2(r)};
  const H1=hedef('H',sw/4,sh/4),S=hedef('S',sw,sh),T3={B:Y.B,A:Y.A,F:Y.F};
  if(!TEL||!(HN++&1)||H1!=H0)gecis('HAVA',H1,T3,{sis:O.sis[1],kut:O.kut||0});H0=H1;
  gecis('SAHNE',S,{...T3,H:H1.t},{S:O.g.flat(),SR_:renk_(O.sis[0]),ya:O.ya,yo:O.yo,dal:O.dal,pir:O.pir,yag:O.yag||0,bul:O.bul||0,ort:O.ort||.8,P,PC,PN:N.length,W_:E.halka||new Float32Array(18),TP:E.top||[0,0,0,0],odak:E.odak||0,sim:E.sim||0,sc:renk_(T.gr)});
  const kay=Math.round(-Math.log2(r)),n=(SEV>2&&!AZ?TEL?5:6:4)-Math.min(1,kay),D=[];let q=S;for(let i=0;i<n;i++){const d=hedef('D'+i,sw>>i+1,sh>>i+1);gecis('KUC',d,{S0:q.t},{esik:i?0:T.no==2||T.no==8||T.no==4||T.no==5?.88:.78});D.push(d);q=d}
  for(let i=n-2;i>=0;i--){const d=hedef('E'+i,D[i].w,D[i].h);gecis('BUY',d,{S0:D[i].t,S1:q.t},{k:.85});q=d}
  let C=D[3-Math.min(1,kay)];const C0=C;if(SEV>2&&!AZ){C=hedef('C',C0.w,C0.h);gecis('CIZ',C,{S0:C0.t},{})}
  gecis('SON',null,{S0:S.t,S1:q.t,S2:C.t,...T3},{odak:E.odak||0,ton:O.ton,SW:SW||[0,0,0,0],isi:O.isi||0,parla:SEV>2?.052:.045,AL:ALf,AN:AL.length});
  if(EKZ){g.bindVertexArray(null);g.activeTexture(g.TEXTURE0);return}
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingQuality='high';c.drawImage(cg,0,0,c.canvas.width,c.canvas.height);c.restore()}}})();
// Maçtaki ışık kaynakları: özel şut, büyülü top, dolan güç, büyük parıltılar
function isikTopla(m){const N=[],b=m.top,s=b.sp;if(s)N.push([s.x??b.x,b.y,270,1.15,renk_(s.c)]);else if(b.et)N.push([b.x,b.y,190,.8,renk_(b.et.k=='ates'?'#ff7a1c':'#8fe4ff')]);
 for(const p of m.p){if(p.arm>0)N.push([p.x,p.y-95*p.ol,250,.8+.2*Math.sin(m.t*14),renk_(GUC[p.ch.guc][0])]);if(p.sonra)N.push([p.x+p.dir*20,p.y-30,130,.6,renk_(p.sonra.k=='ates'?'#ff7a1c':'#8fe4ff')])}
 const E=[];for(const f of m.fx)if(f.tip=='isik'&&f.s>17){const q=f.t/f.om;E.push([f.x,f.y,f.s*4.5,(1-q)*f.a*.42,f.c])}E.sort((x,y)=>y[2]*y[3]-x[2]*x[3]);for(const e of E.slice(0,4))N.push([e[0],e[1],Math.min(260,e[2]),e[3],renk_(e[4])]);
 if(m.hal=='gol'&&m.ht<1.4)N.unshift([b.x,Math.min(b.y,G-80),420,1.1*(1-m.ht/1.4),[1,.82,.4]]);return N}
function sokDalga(m){let r=null,k=0;for(const f of m.fx)if(f.tip=='halka'&&f.s2>=110){const q=f.t/f.om,g=(1-q)*Math.min(1.6,f.s2/170);if(g>k){k=g;r=[f.x,f.y,lerp(f.s,f.s2,1-(1-q)**3)*1.15,g]}}return RM?null:r}
// havada uçuşanlar: kıvılcım, kum, polen, buz tozu
function zerre(c,T,t){if(RM)return;const k={7:['#ff9a3c',-46,20],8:['#ffe2a0',-7,60],2:['#fff6c8',-9,16],5:['#dff0ff',9,12],4:['#dff0ff',9,12],3:['#bcd0ff',-6,10]}[T.no];if(!k)return;const n=SEV>2?64:30;c.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){const h=(i*.618)%1,q=(i*.379)%1,y=((h*840+t*k[1]*(.5+q))%840+840)%840-90,x=((i*197+t*k[2]*(.6+q)+Math.sin(t*(.6+q)+i)*34)%1700+1700)%1700-210;gl_(c,k[0],x,y,(q>.86?9:2.4+q*2.6),(.28+.5*Math.sin(t*1.3+i*2.1)**2)*(q>.86?.35:1))}c.globalCompositeOperation='source-over'}
function grafikUygula(){SEV=A.gr==null?(OTO?2:1):A.gr;if(SEV>1&&!PG.ok&&A.gr==null)SEV=1;HAFIF=SEV==0?1:0;PQ=1;AZ=0;YAVAS=false;if(TEL)kadeKur(A.kx?.[SEV]??(SEV>1?3:1));OL.n=OL.t=OL.y=0;boy()}

/* ----- Sinema: derinlik, ayak izi, havai fişek, şimşek ----- */
const SNM={m:null,x:0,iz:[],t:0};
const adim=(x,n)=>{if(SEV<2||!M)return;if(SNM.m!=M)Object.assign(SNM,{m:M,x:0,iz:[],t:M.t});SNM.iz.push([x,M.t,n]);if(SNM.iz.length>44)SNM.iz.shift()};
const saha_h=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
// zeminde ayak izi: karda çukur, buzda çizik, çimde ve kumda ezik
function izCiz(c,T,t){if(SNM.m!=M||T.no==6)return;const k={1:['8,40,10',.3],2:['10,60,6',.3],3:['4,30,6',.34],4:['52,88,170',.62],5:['255,255,255',.5],7:['40,22,12',.26],8:['120,70,20',.36]}[T.no];
 for(const[x,t0,n]of SNM.iz){const y=t-t0;if(y>9||y<0)continue;const h=saha_h(x+t0),a=k[1]*Math.min(1,(9-y)/4),X=x-8+h*16,Y=G+5+h*11,r=13+Math.min(n,14)*.8;if(T.no==5){c.strokeStyle=`rgba(${k[0]},${a})`;c.lineWidth=2;c.beginPath();c.moveTo(X-r*1.7,Y+2);c.quadraticCurveTo(X,Y-2,X+r*1.9,Y+1);c.moveTo(X-r,Y+5);c.lineTo(X+r*1.2,Y+4);c.stroke();continue}
  c.fillStyle=`rgba(${k[0]},${a})`;c.beginPath();c.ellipse(X,Y,r,r*.26,0,0,TAU);c.fill();if(T.no==4||T.no==8){c.strokeStyle=`rgba(255,255,255,${a*.8})`;c.lineWidth=1.4;c.beginPath();c.ellipse(X,Y+1.4,r,r*.26,0,.1,Math.PI-.1);c.stroke()}}}
// golde ve maç sonunda gökyüzünde havai fişek; yerleri zamandan hesaplanır, durum tutulmaz
function fisek(c,m,N){if(SEV<3||RM||m.hal!='gol'&&m.hal!='bitti')return;const say=m.p[0].gol*7+m.p[1].gol*13+(m.hal=='bitti'?50:0),R=['#ffd23f','#ff5a7a','#5ad0ff','#8dff7a','#c98bff','#ff9a3c'];c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<9;i++){const b=.08+i*.24,y=m.ht-b;if(y<0||y>1.7)continue;const h=saha_h(say+i),h2=saha_h(say*3+i*7),X=150+((i*.382+h*.3)%1)*980,Y=135+h2*120,r=R[(say+i*5)%6|0];
  if(y<.16){const q=y/.16;for(let j=0;j<6;j++)gl_(c,'#ffe9b0',X+(1-q)*20,Y+(1-q)*230+j*13,7-j,.8-j*.12);continue}const v=y-.16,L=1-Math.exp(-v*3.4),f=Math.max(0,1-v/1.5),n=52,B=135+h*85;if(v<.13)gl_(c,'#ffffff',X,Y,170,(1-v/.13)*.75);
  for(let j=0;j<n;j++){const a=j/n*TAU+h*3,z=.55+.45*saha_h(j+i*50),px=X+Math.cos(a)*B*L*z,py=Y+Math.sin(a)*B*L*z+v*v*46;gl_(c,r,px,py,15*f+3,Math.min(1,f*1.3));gl_(c,'#ffffff',px,py,6*f+1,f*(v>.6?.5+.5*Math.sin(v*50+j*3):1));gl_(c,r,X+Math.cos(a)*B*L*z*.86,Y+Math.sin(a)*B*L*z*.86+v*v*34,9*f,f*.55)}
  if(N.length<10&&v<.9)N.push([X,Y+60,430,.5*(1-v/.9),renk_(r)])}c.restore()}
// sokakta ara sıra yumuşak şimşek
function simsek(c,T,t){if(T.no!=6||SEV<3||RM)return 0;const n=Math.floor(t/9),y=t-n*9-2-saha_h(n)*5;if(y<0||y>.9)return 0;const g=Math.exp(-y*5)*(.7+.3*Math.cos(y*38));if(y<.24){const r=rng(n*91+7);let X=180+r()*900,Y=-40;c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';c.beginPath();c.moveTo(X,Y);while(Y<190){X+=(r()-.5)*58;Y+=14+r()*24;c.lineTo(X,Y)}c.globalAlpha=1-y/.24;c.strokeStyle='rgba(130,160,255,.4)';c.lineWidth=11;c.stroke();c.strokeStyle='#eef2ff';c.lineWidth=2.6;c.stroke();c.restore()}return Math.max(0,g)}
// kameranın topa göre kayması, odak ve top bulanıklığı
function sinema(m,t){if(SNM.m!=m)Object.assign(SNM,{m,x:0,iz:[],t});const dt=clamp(t-SNM.t,0,.1),b=m.top;SNM.t=t;SNM.x+=((clamp(b.x,60,W-60)-W/2)*(SEV>2?.05:.035)-SNM.x)*Math.min(1,dt*2.6);
 const H=new Float32Array(18);if(m.saha.no==6||m.saha.no==5)SNM.iz.slice(-6).forEach((q,i)=>{const y=(t-q[1])/.8;if(y>=0&&y<1)H.set([q[0],G+9,(1-y)*(m.saha.no==6?1:.35)],i*3)});
 const od=SEV<3?0:m.sine?Math.min(2.2,m.sine.t*9):m.hal=='gol'&&m.ht<1.1?Math.sin(m.ht/1.1*Math.PI)*.8:0;return{par:SNM.x,odak:od,halka:H,top:m.sine||SEV<3||m.hal!='oyun'?[0,0,0,0]:[b.x,b.y,b.vx*.03,b.vy*.03]}}
