'use strict';
/* ================= CANLANDIRMA =================
   Karakterdeki ve aksesuardaki oynak parçalar (at kuyruğu, sakal, ponpon, kurdele, atkı ucu…) birer "eklem"dir:
   [kök x,y, uç x,y, genişlik, oynaklık, dalga]. Kökten uca doğru bükülür; hareketin tersine savrulur, durunca sallanıp durulur.
   Karakterler sprite biriminde (no'ya göre), aksesuarlar kendi resminin pikselinde yazılır. */
const EKL={
 0:[[125,98,130,55,78,.3]],
 1:[[125,122,120,12,92,.42,.5],[66,264,60,204,24,.5,.7]],
 2:[[135,92,165,15,72,.42]],
 3:[[74,140,64,215,26,.45],[188,104,206,138,20,.4]],
 4:[[132,84,125,48,78,.25],[72,215,38,195,24,.5,.5],[178,222,208,198,20,.5,.5]],
 5:[[145,200,150,268,48,.4],[68,175,52,240,22,.9],[186,215,190,250,13,.8]],
 7:[[52,50,35,203,24,.9],[194,80,208,116,19,.55]],
 8:[[62,145,30,192,30,.95,1.1],[145,198,140,234,40,.3]],
 9:[[76,175,62,216,25,.35],[125,62,120,25,62,.25]],
 10:[[60,130,22,205,40,1,1.1]],
 12:[[62,180,40,216,28,.85]],
 15:[[62,132,38,195,30,1,1.1],[95,66,80,30,40,.5]],
 16:[[107,85,118,33,16,1.1,.6],[183,88,202,45,19,1.1,.6]],
 17:[[125,68,125,38,72,.35]],
 18:[[58,150,30,172,28,.9],[135,200,118,232,27,.6]],
 19:[[105,46,48,86,34,.65],[150,214,155,286,45,.5],[72,175,62,236,21,.6]],
 20:[[76,108,50,185,27,.45]],
 21:[[125,108,120,40,95,.4],[162,210,220,228,16,.3]],
 22:[[88,168,70,240,45,.45],[130,88,130,50,72,.3],[146,226,148,262,30,.35],[190,180,196,226,24,.35]],
 24:[[78,138,45,176,45,.45],[130,104,130,50,95,.35],[182,110,206,152,28,.35]],
 25:[[190,92,212,204,17,.7]],
 26:[[152,78,136,12,30,1.1,.8],[140,214,146,254,35,.3]],
 28:[[145,86,176,50,24,.9]],
 29:[[68,216,44,240,25,.95],[162,208,222,232,17,.75],[132,222,146,268,34,.25]],
 30:[[66,168,70,262,34,.32],[186,168,182,262,24,.32]],
 32:[[125,112,120,30,102,.34,.8],[66,190,54,246,27,.9],[185,200,188,250,15,.9]],
 33:[[86,165,80,240,50,.35],[112,88,95,58,52,.35]],
 35:[[118,50,118,26,40,.55]],
 36:[[78,90,45,86,30,.8,.9],[72,196,45,228,35,.9,1.1]],
 37:[[64,108,44,195,30,1,1.1],[76,84,60,48,38,.22],[180,72,186,40,30,.22],[192,112,200,208,15,.4]],
 39:[[130,112,125,25,92,.36],[64,162,36,212,28,1,1.1]],
 40:[[72,68,30,176,30,.85],[150,184,155,246,55,.38]],
 41:[[80,46,130,32,25,1],[76,150,22,114,30,.45],[195,140,216,112,19,.45]]};
const ALEVLI=new Set([1,119,159]);// saçı alev alev kıpırdayanlar
const OYN5={};// dönen daire ve kırpan gözler: [x,y,rx,ry,hız (0 göz)] (aks500.js doldurur)
const AEK={
 0:[[80,72,70,28,58,.45],[55,175,50,250,48,.75],[226,180,236,240,38,.75]],
 4:[[84,78,33,222,36,.95]],
 10:[[38,140,38,275,26,.3]],
 14:[[65,214,72,290,27,.55],[220,226,226,275,19,.8]],
 18:[[90,108,25,165,75,.95,1.1]],79:[[90,108,25,165,75,.95,1.1]],80:[[90,248,25,305,75,.95,1.1]],
 78:[[152,86,4,86,82,.3,3.2],[125,322,60,372,66,.9,1.1]],
 20:[[110,112,8,130,62,.2],[190,95,292,50,62,.2]],
 28:[[190,300,40,250,120,.3,.9]],
 30:[[72,200,92,296,54,.32],[236,200,230,296,34,.36]],
 34:[[155,30,155,4,46,.35]],
 38:[[150,142,150,20,155,.32]],
 40:[[95,48,8,140,48,.9]],
 44:[[30,90,8,18,20,.22],[240,60,232,6,18,.22]],
 48:[[95,90,38,18,40,.75,.8]],
 54:[[110,46,28,78,42,.75]],
 64:[[86,80,18,18,45,.85,.8]],
 3:[[202,112,215,290,76,.6,.8]],23:[[202,112,215,290,80,.6,.8]],66:[[172,112,185,290,76,.6,.8]],
 26:[[62,150,28,192,50,.3],[240,150,262,192,45,.3]],
 29:[[265,72,265,3,14,.6]],
 33:[[92,50,50,152,60,.28]],
 46:[[82,92,10,60,60,.3,.7],[215,92,290,60,60,.3,.7]],
 56:[[110,170,132,246,50,.45],[245,170,240,222,34,.45]],
 63:[[84,130,14,152,60,.35,.8]]};
// Kuyruklar kökten uzaklaştıkça bükülür: [salınım, hız, dalga sıklığı, savrulma]
const KEK={2:[.2,2.6,1.7,.4],35:[.2,2.4,1.7,.4],74:[.22,2.9,1.7,.45],42:[.2,2.6,2,.4],52:[.2,3.4,2,.4],12:[.13,2.3,1.5,.32],5:[.05,2,1,.16],15:[.1,1.7,1.4,.24],22:[.12,2.1,1.5,.28],25:[.1,1.9,1.4,.26],55:[.12,1.8,1.5,.26],
 32:[.07,2,2,.24],75:[.07,2,2,.24],45:[.12,1.9,1.5,.28],62:[.16,2.2,1.8,.36],65:[.26,2.7,2,.45],76:[.22,2.5,2.2,.5]};
// Yüzeyinden ara sıra parıltı geçenler ve ışığı nabız gibi atanlar
const METAL=new Set([13,15,18,19,24,25,27,30,31,39,44,50,53,55,57,59,60,61,68,69,79,80,81]),NABIZ=new Set([11,15,16,25,32,37,41,44,49,51,52,53,55,61,62,67,68,71,72,73,75]),CMETAL=new Set([3,6,11,14,20,25,30]),CNABIZ=new Set([2,6,12,23,25,28,36]);
// yeni80
Object.assign(AEK,{90:[[70,185,90,290,50,.35],[228,185,228,255,40,.35]],
 130:[[75,200,100,290,50,.35],[232,200,232,285,40,.35]],
 96:[[60,130,40,290,60,.25],[255,150,262,270,34,.25]],
 156:[[70,150,40,260,60,.3],[240,150,262,240,30,.3]],
 100:[[112,235,112,295,28,.6],[249,235,249,263,18,.7],[80,120,10,30,60,.25],[255,70,240,5,34,.25]],
 104:[[215,110,115,20,70,.7]],
 110:[[140,50,30,180,70,.55,.7]],
 136:[[130,60,25,160,60,.55,.7]],
 114:[[190,60,250,110,40,.7]],
 116:[[85,60,5,110,40,1,1.1],[80,80,50,180,40,1,1.1]],
 124:[[155,85,155,5,110,.25,1.2]],
 134:[[105,60,80,0,50,.35],[60,190,5,240,50,.4]],
 144:[[60,80,30,10,60,.25],[240,80,265,10,60,.25],[50,130,28,185,44,.5],[265,115,280,165,40,.5]],
 146:[[75,150,5,218,45,.9,.9],[80,165,65,268,45,.9,.9]],
 150:[[35,120,12,25,20,.5],[245,60,245,10,18,.5]],
 154:[[70,190,60,285,80,.3],[230,190,220,285,80,.3],[150,50,150,0,120,.2]],
 92:[[60,120,5,180,50,.35],[235,120,292,180,50,.35],[150,180,150,238,70,.4]],
 95:[[150,195,150,240,26,.7]],
 99:[[150,205,150,248,60,.3]],
 109:[[150,190,150,245,50,.4]],
 115:[[60,50,90,5,50,.5,1.1],[255,90,290,60,40,.5,1.1],[60,140,30,180,50,.5,1.1]],
 125:[[95,60,30,30,40,.4,.7],[215,60,265,25,40,.4,.7],[150,150,150,210,40,.5]],
 139:[[205,150,207,245,46,.7]],
 142:[[150,200,150,245,180,.12]],
 145:[[130,90,130,5,110,.25,1.3],[60,120,15,70,50,.35,1.3],[240,110,285,60,50,.35,1.3]],
 159:[[120,190,145,230,60,.3],[240,190,245,220,50,.3]],
 162:[[280,110,292,175,34,.6,1.6]],
 165:[[195,180,200,248,70,.2]],
 93:[[55,120,15,30,50,.35],[105,60,92,0,34,.35]],
 123:[[50,100,8,20,40,.35],[95,55,82,5,30,.35]],
 147:[[30,45,20,0,50,.3,1.4],[240,140,250,110,60,.3,1.4]]});
Object.assign(KEK,{88:[.2,2.9,2,.42],91:[.22,2.5,1.8,.42],98:[.16,2.2,1.7,.36],101:[.08,1.7,1.4,.2],108:[.07,1.6,1.3,.18],111:[.24,2.6,2.2,.45],118:[.14,2.1,1.6,.32],121:[.24,2.4,1.8,.45],128:[.22,2.4,1.8,.42],131:[.07,1.7,1.4,.18],138:[.15,2,1.7,.34],141:[.24,2.4,1.8,.45],148:[.2,2,2.2,.38],151:[.26,2.6,1.9,.45],158:[.2,2.4,2.3,.42],161:[.24,2.3,2,.45]});
for(const n of[87,90,93,94,95,96,101,106,107,108,109,110,119,122,123,126,130,131,132,136,143,150,152,155,156,160,162,165])METAL.add(n);for(const n of[86,88,89,96,97,98,103,105,111,115,116,117,118,119,124,126,127,135,139,145,147,157,158,162])NABIZ.add(n);
// yeni80 son
const parilti=(t,k,a)=>{const q=(t+k*1.37)%4.6;return q<1.1?[q/1.1*1.5-.25,a]:[-9,0]};
// Savrulma kuvvetine göre eklem açısı
// Yüzün arkasında sarkan parça (ucu yz'nin solunda) öne doğru az açılır, yüzün üstüne binmez
const ekAci=(e,P,yz)=>{const dx=e[2]-e[0],dy=e[3]-e[1],L=Math.hypot(dx,dy),x=(P.lag||0)*.75+(P.l2||0)*.35,y=(P.ly||0)*.8;let a=Math.tanh((-x*dy+y*dx)/L*.85)*e[5]*.58;if(dy>0&&e[2]<yz&&a<0)a*=.25;return a};
const EB0=new Float32Array(20),EB1=new Float32Array(20);
function ekYaz(L,P,yz=80){EB0.fill(0);EB1.fill(0);if(L)for(let j=0;j<L.length&&j<4;j++){const e=L[j];EB0.set([e[0],e[1],e[2]-e[0],e[3]-e[1]],j*4);EB1.set([ekAci(e,P,yz),e[4],P.still?0:e[5]*(e[6]||.55)*.13*(1+Math.min(1.4,Math.abs(P.lag||0))),j*1.9],j*4)}}
const ekBurun=(b,g,P,x0,y0,x1,y1)=>{b.set([x0,y0,x1-x0,y1-y0],16);g.set([P.te||0,1,0,0],16)};
/* İki çizici de bu bükme işlevini kullanır */
const GL_EK=`uniform vec4 b0[5],b1[5];centroid out float kv;
 vec2 don(vec2 v,float a){float s=sin(a),k=cos(a);return vec2(v.x*k-v.y*s,v.x*s+v.y*k);}
 vec2 eklem(vec2 p,float t){vec2 q=p;kv=0.;for(int i=0;i<4;i++){vec2 d=b0[i].zw;float L=length(d);if(L<1.)continue;vec2 v=p-b0[i].xy;float a=dot(v,d)/L/L,n=abs(v.x*d.y-v.y*d.x)/L/b1[i].y;if(a<=0.||a>1.26||n>1.3)continue;
  float m=(1.-smoothstep(.78,1.3,n))*(1.-smoothstep(1.12,1.26,a)),h=sin(t*3.6-a*3.1+b1[i].w)+.35*sin(t*6.1-a*4.7+b1[i].w*2.);q+=(don(v,b1[i].x*a+b1[i].z*h*a)-v)*m;kv+=b1[i].z*cos(t*3.6-a*3.1+b1[i].w)*a*m;}return q;}
 // krampon burnu: tarak kemiğinden öne doğru bükülür
 vec2 burun(vec2 q){vec2 d=b0[4].zw;float L=length(d);if(L<1.)return q;vec2 v=q-b0[4].xy;return b0[4].xy+don(v,b1[4].x*clamp(dot(v,d)/L/L,0.,1.2));}`;
// Kafanın dönüşü: gölgelendirici, şapka, gözlük ve ışıklar aynı dönüşümü paylaşır
function kafaTr(c,P){const h=P.hs||0;c.translate(122+(P.hx||0),246+(P.hy||0));c.rotate(P.ha||0);c.scale(1-h*.7,1+h);c.translate(-122,-246)}
function yakaTr(c,P){c.translate(110+(P.hx||0)*.45+(P.sx||0)*.3,240+(P.hy||0)*.45+(P.sy||0)*.3);c.rotate((P.ha||0)*.4+(P.sa||0)*.2);c.translate(-110,-240)}
function ayakTr(c,P){c.translate(102+(P.sx||0),240+(P.sy||0));c.rotate(P.sa||0);c.translate(-102,-240)}

/* ---------- Tek seferde birleştirme ----------
   WebGL parçaları ortak tuvalde yan yana çizilir, 2B birleştirme sıraya konup sonda topluca yapılır: tuval karakter başına bir iki kez kopyalanır. */
const SIRA=[],KUT={x:0,y:0,h:0};
// c: konum hesabı yapılan boş tuval; f asıl tuvali (kt) alır. Böylece sıra ortada boşaltılsa da konumlar karışmaz.
function sirala(c,f){if(EKZ){kt.setTransform(c.m0,c.m1,c.m2,c.m3,c.m4,c.m5);f(kt);return}const m=c.getTransform();SIRA.push(()=>{kt.setTransform(m);f(kt)})}
function bosalt(){for(const f of SIRA)f();SIRA.length=0;KUT.x=KUT.y=KUT.h=0}
// çevresinde 2 piksel temiz boşluk bırakır, komşu parça sızmaz
function yerAl(w,h){w+=4;h+=4;if(KUT.x+w>GLN){KUT.x=0;KUT.y+=KUT.h;KUT.h=0}if(KUT.y+h>GLN)bosalt();const x=KUT.x,y=KUT.y;KUT.x+=w;KUT.h=Math.max(KUT.h,h);gl.clearColor(0,0,0,0);gl.scissor(x,y,w,h);gl.clear(gl.COLOR_BUFFER_BIT);gl.scissor(x+2,y+2,w-4,h-4);return[x+2,y+2]}

/* ---------- Esnek aksesuar çizici ---------- */
let AP_=null,AU={};const ATX={};
function aksKur(gl,mk){const p=gl.createProgram();
 gl.attachShader(p,mk(gl.VERTEX_SHADER,`#version 300 es
 in vec2 p;centroid out vec2 uv;uniform vec2 bo;uniform vec3 per;uniform vec3 r0,r1;uniform vec4 kut,kok,kd;uniform float t;${GL_EK}
 void main(){uv=p/vec2(256.,318.);vec2 q=uv*bo;float pay=0.;if(per.z>0.)q.x=per.x+(q.x-per.x)*mix(cos(t*13.),1.,smoothstep(per.y+per.z*.7,per.y+per.z,q.y));
  if(kok.z>0.){vec2 v=q-kok.xy;float r=length(v)/kok.z,a=kok.w*r*r+kd.x*sin(t*kd.y-r*kd.z*2.4)*r*(.35+.65*r);kv=kd.x*cos(t*kd.y-r*kd.z*2.4)*r;q=kok.xy+don(v,a);}
  else q=burun(eklem(q,t));
  vec2 k=vec2(dot(r0,vec3(q,1.)),dot(r1,vec3(q,1.)));gl_Position=vec4((k.x-kut.x)/kut.z*2.-1.,(1.-(k.y-kut.y)/kut.w*2.)*${EKZ?'-1.':'1.'},0.,1.);}`));
 gl.attachShader(p,mk(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;centroid in vec2 uv;centroid in float kv;out vec4 o;uniform sampler2D s;uniform vec2 par,bo;uniform float nab,lod,cn,t,kp;uniform vec4 dn[6];uniform float dh[6];uniform vec3 lk[6];
 // 500 temalı aksesuarın yüzey canlandırması (aks500.js AN5): p resim pikseli
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
 float yl(vec2 p,float b,float v){vec2 i=floor(p/b);float h=h2(i),z=t*v+h*7.,k=floor(z);z-=k;if(h2(i+k*1.7)<.55)return 0.;vec2 d=abs(p-(i+.3+.4*vec2(h2(i+k),h2(i-k)))*b)/b*3.4;float a=sin(z*3.1416);return a*a*max(0.,1.-length(d))*(1.-smoothstep(.0,.1,min(d.x,d.y)))+a*a*smoothstep(.28,.0,length(d));}
 vec4 yuz(vec4 c,vec2 p){int m=int(cn+.5);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),ac=smoothstep(.2,.55,mx);
  if(m==1){float n=gr(p*.05+vec2(0,t*1.1))*.6+gr(p*.11-vec2(t*.6,-t*1.5))*.4,k=smoothstep(.55,.95,c.r)*(1.-smoothstep(.35,.7,c.b));c.rgb+=k*(vec3(.42,.42,.12)*smoothstep(.5,.72,n)-vec3(.1,.24,.08)*smoothstep(.48,.24,n));}
  else if(m==2||m==6){float n=abs(gr(p*.05+t*.3)-gr(p*.05+vec2(9.,4.)-t*.26)),k=smoothstep(.35,.8,c.b)*(m==6?.62:.34);c.rgb+=(c.rgb*.5+vec3(.1,.25,.3))*k*smoothstep(.1,.0,n);c.rgb+=yl(p,m==6?46.:38.,.55)*ac;}
  else if(m==3){float k=smoothstep(.2,.55,c.b)*step(c.g,c.b);c.rgb+=k*(vec3(.55,.06,.36)*smoothstep(.5,.78,gr(p*.03+vec2(t*.35,-t*.2)))+vec3(.0,.34,.5)*smoothstep(.52,.8,gr(p*.035-vec2(t*.3,t*.25)+7.)))*.75;c.rgb+=yl(p,24.,.8)*ac;}
  else if(m==4){float w=fract((p.x*.55+p.y)*.0055-t*.42);c.rgb+=(c.rgb*1.1+vec3(.12,.04,0.))*vec3(1.,.62,.25)*smoothstep(.72,.9,w)*smoothstep(1.,.9,w)*ac;}
  else if(m==7){float k=smoothstep(.05,.3,c.g-max(c.r*.86,c.b)),n=gr(p*.055-vec2(0,t*.9))*.6+gr(p*.12-vec2(t*.2,t*1.4))*.4;c.rgb+=k*(vec3(.34,.42,.1)*smoothstep(.5,.75,n)-vec3(.08,.14,.02)*smoothstep(.45,.2,n));c.rgb+=yl(p,40.,.4)*k;}
  else if(m==8){float w=fract((p.x+p.y*.45)*.0042-t*.24);c.rgb+=(c.rgb*.55+.07)*smoothstep(.8,.92,w)*smoothstep(1.,.92,w)*ac;c.rgb+=yl(p,40.,.6)*smoothstep(.5,.85,mx);}
  else if(m==9){float n=gr(p*.028+vec2(t*.4,t*.15))*.65+gr(p*.07-vec2(t*.25,0.))*.35;c.rgb*=.9+.42*smoothstep(.42,.75,n);c.rgb+=vec3(.12,.2,.02)*smoothstep(.62,.8,n)*ac;}
  else if(m==10){float k=smoothstep(.6,.9,c.r)*(1.-smoothstep(.3,.75,c.b)),w=fract(p.y*.011+gr(p*.04)*.3-t*1.5);c.rgb+=k*vec3(.45,.42,.75)*(smoothstep(.6,.95,w)+.5*step(.72,h2(vec2(floor(t*9.),3.))));c.rgb+=vec3(.1,.16,.4)*(1.-k)*smoothstep(.75,1.,fract(p.x*.006-p.y*.004-t*.7))*ac;}
  else if(m==11){float n=gr(p*.03+vec2(0,t*.8)),f=.8+.2*sin(p.y*.045-t*2.1+n*4.);c.rgb+=vec3(.05,.12,.14)*smoothstep(.55,.8,n)*ac;c*=f;}
  else if(m==12){float k=smoothstep(.18,.5,mx-mn),a=t*1.1+p.x*.004,co=cos(a),si=sin(a);vec3 u=vec3(.57735);vec3 h=c.rgb*co+cross(u,c.rgb)*si+u*dot(u,c.rgb)*(1.-co);c.rgb=mix(c.rgb,clamp(h,0.,1.)*c.a,k);c.rgb+=yl(p,40.,.6)*ac;}
  else if(m==13||m==5){c.rgb+=yl(p,44.,.5)*ac;if(m==13)c.rgb+=c.rgb*.22*smoothstep(.5,.8,gr(p*.03+vec2(t*.5,-t*.3)));}
  return c;}
 // dönen daireler (dh hız) ve göz kırpma (dh 0): daire içindeki piksel başka yerden okunur
 vec2 oyn(vec2 p){for(int i=0;i<6;i++){vec2 r=dn[i].zw;if(r.x<1.)break;vec2 d=(p-dn[i].xy)/r;float l=length(d);if(l>=1.)continue;if(dh[i]!=0.){float a=t*dh[i],s=sin(a),k=cos(a);return dn[i].xy+vec2(d.x*k-d.y*s,d.x*s+d.y*k)*r;}}return p;}
 // göz kapağı: ten rengi yukarıdan iner, alt kenarı kirpik çizgisi
 vec4 kapak(vec4 c,vec2 p){if(kp>.02)for(int i=0;i<6;i++){vec2 r=dn[i].zw;if(r.x<1.)break;if(dh[i]!=0.)continue;vec2 d=(p-dn[i].xy)/r;float l=length(d);if(l>=1.)continue;float h=sqrt(1.-d.x*d.x),e=-h+1.86*h*kp;if(d.y<e){vec3 k=lk[i]*(1.05-.22*l);k=mix(k,k*.22,smoothstep(.2,.08,e-d.y));c.rgb=mix(c.rgb,k*c.a,smoothstep(1.,.93,l));}}return c;}
 void main(){vec4 c=kapak(textureLod(s,oyn(uv*bo)/bo,lod),uv*bo);c.rgb*=1.+clamp(kv*1.1,-.16,.16);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
  c.rgb+=c.rgb*nab*smoothstep(.55,.95,mx)*smoothstep(.15,.5,mx-mn);if(cn>.5&&c.a>.02)c=yuz(c,uv*bo);
  float b=1.-smoothstep(.0,.09,abs(uv.x*.8+uv.y*.35-par.x));c.rgb+=(c.rgb*.8+.18*c.a)*b*par.y*smoothstep(.12,.5,mx);o=vec4(min(c.rgb,vec3(c.a)),c.a);}`));
 gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));return}
 for(const n of['bo','r0','r1','kut','kok','kd','t','b0','b1','s','par','nab','lod','cn','per','kp','dn','dh','lk'])AU[n]=gl.getUniformLocation(p,n);AP_=p;gl.useProgram(p);gl.uniform1i(AU.s,2)}
function aksSil(im){const x=ATX[im.src];if(x){gl.deleteTexture(x);delete ATX[im.src]}}
function aksTex(im){const k=im.src;if(ATX[k])return ATX[k];const x=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
 for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.activeTexture(gl.TEXTURE0);return ATX[k]=x}
/* c tuvalinin o anki dönüşümüyle im resmini bükerek çizer (dx,dy: resmin sol üstü). Bükülecek bir şey yoksa düz çizer. */
const DNB=new Float32Array(24),DHB=new Float32Array(6),LKB=new Float32Array(18);
function aksCiz(c,im,n,P,t,dx,dy,o={}){const L=AEK[n],dG=P.still?null:OYN5[n],kk=o.kok,pr2=P.still?[-9,0]:parilti(t,n,METAL.has(n)?.75:AN5[n]?.5:0),cn=P.still?0:AN5[n]||0,nab=P.still||!NABIZ.has(n)?0:.16+.2*Math.sin(t*3.4+n);
 if(!gl||!AP_||HAFIF||!(L||kk||o.burun&&P.te||nab||cn||dG||pr2[1]))return sirala(c,c=>c.drawImage(im,dx,dy));
 const m=c.getTransform(),W=im.width,H=im.height,e=m.e+m.a*dx+m.c*dy,f=m.f+m.b*dx+m.d*dy,g=kk?.22:L?.16:.05;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const[u,v]of[[-g,-g],[1+g,-g],[-g,1+g],[1+g,1+g]]){const X=m.a*u*W+m.c*v*H+e,Y=m.b*u*W+m.d*v*H+f;x0=Math.min(x0,X);y0=Math.min(y0,Y);x1=Math.max(x1,X);y1=Math.max(y1,Y)}
 x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(ktN,Math.ceil(x1));y1=Math.min(ktN,Math.ceil(y1));const w=x1-x0,h=y1-y0;if(w<2||h<2)return;
 if(EKZ){const tx=aksTex(im);EKZ.yolla();EKZ.kurHedef(kt);gl.bindVertexArray(null);gl.viewport(x0,y0,w,h);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tx);gl.activeTexture(gl.TEXTURE0);gl.useProgram(AP_)}
 const q=EKZ?1:Math.min(1,(GLN-6)/w,(GLN-6)/h),gw=Math.ceil(w*q),gh=Math.ceil(h*q),[kx,ky]=EKZ?[0,0]:yerAl(gw,gh);if(!EKZ){const tx=aksTex(im);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tx);gl.activeTexture(gl.TEXTURE0);
 gl.useProgram(AP_);gl.viewport(kx,ky,gw,gh)}
 ekYaz(kk?null:L,P,W*.3);if(o.burun)ekBurun(EB0,EB1,P,...o.burun);
 gl.uniform2f(AU.bo,W,H);gl.uniform3f(AU.r0,m.a,m.c,e);gl.uniform3f(AU.r1,m.b,m.d,f);gl.uniform4f(AU.kut,x0,y0,w,h);gl.uniform4fv(AU.b0,EB0);gl.uniform4fv(AU.b1,EB1);gl.uniform1f(AU.t,(t+n*.7)%900);
 gl.uniform4f(AU.kok,...(kk||Z4));gl.uniform4f(AU.kd,...(o.kd||Z4));gl.uniform2f(AU.par,pr2[0],pr2[1]);gl.uniform1f(AU.nab,nab);gl.uniform1f(AU.cn,cn);{const p=!P.still&&PER5[n];gl.uniform3f(AU.per,p?p[0]:0,p?p[1]:0,p?26:0)}DNB.fill(0);if(dG){dG.forEach((q,j)=>{DNB.set([q[0],q[1],q[2],q[3]],j*4);DHB[j]=q[4];const r=q[5]||0;LKB.set([(r>>16)/255,(r>>8&255)/255,(r&255)/255],j*3)});const b=(t+n*.61)%(2.7+n%5*.35);gl.uniform1f(AU.kp,b<.24?Math.sin(b/.24*Math.PI):0);gl.uniform1fv(AU.dh,DHB);gl.uniform3fv(AU.lk,LKB)}gl.uniform4fv(AU.dn,DNB);gl.uniform1f(AU.lod,Math.max(0,-Math.log2(Math.hypot(m.a,m.b)*q)-.25));
 gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0);gl.useProgram(pr);if(EKZ)return;sirala(c,c=>{c.setTransform(1,0,0,1,0,0);c.drawImage(glc,kx,GLN-ky-gh,gw,gh,x0,y0,w,h)})}

/* ---------- Pozlar ---------- */
// yay: hedefe esneyerek gider, biraz aşar ve durulur
const yay=(P,k,h,K,C,dt)=>{const v=k+'_v';P[v]=(P[v]||0)+((h-(P[k]||0))*K-(P[v]||0)*C)*dt;P[k]=(P[k]||0)+P[v]*dt};
// Sakin bakış: gözler birkaç saniyede bir yeni noktaya kayar
function bakis(t,i){const k=1.9,n=Math.floor(t/k),f=j=>{const q=Math.sin(j*127.1+i*311.7)*43758.5;return q-Math.floor(q)},u=clamp((t/k-n)*9,0,1),g=j=>f(j)<.45?[.1,0]:[f(j+.3)*1.8-.7,f(j+.6)*1.2-.6],a=g(n-1),b=g(n);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]}
// Boşta duruş: nefes, bakınma, göz kırpma, ayak vurma
function idle(t,i,o={}){const a=t*2.3+i*1.3,k=(t+i*.77)%3.7,b=Math.sin(a),[gx,gy]=bakis(t+i*.61,i),ay=(t+i*1.9)%7,vr=ay<1.5?Math.abs(Math.sin(ay/1.5*Math.PI*3)):0,ks=(t+i*2.3)%6.1,ka=ks<.9?Math.sin(ks/.9*Math.PI):0,kp=k<.16?Math.sin(k/.16*Math.PI):k>.24&&k<.38&&i%3==0?Math.sin((k-.24)/.14*Math.PI):0;
 const D={ha:Math.sin(t*1.15+i)*.032+gx*.018,hy:b*2.4,hx:Math.sin(t*.9+i)*1.7,hs:Math.sin(a-.7)*.009,qy:1+b*.011,qx:1-b*.009,sa:0,te:-vr*.3,sy:0,lag:Math.sin(t*1.4+i)*.3,l2:Math.sin(t*1.4+i-.8)*.35,ly:Math.cos(a-.5)*.2,yx:gx*.8+Math.sin(t*.7+i)*.35,yy:gy*.6+b*.12,gx,gy,br:ka*.8,kz:0,ce:0,bl:kp};
 // birkaç saniyede bir türüne göre kısa bir hareket
 const hp=6.4+i%5*.55,hz=t+i*3.37,u=(hz%hp)/1.7;if(u<1){const L=HRK[CH[i]?.cins]||HRK.i;L[(Math.floor(hz/hp)+i)%L.length](D,u,Math.sin(u*Math.PI),t)}
 return Object.assign(D,o)}
/* Boştaki kısa hareketler: d poz, u 0-1 ilerleme, q yumuşak giriş çıkış (0-1-0). Yalnız görüntü. */
const zp_=(d,h,b=1)=>{const a=Math.max(0,h);d.sy-=a*26*b;d.hy-=a*30*b;d.ly+=(h-.4)*.9*b;d.qy+=(a-.35)*.07*b;d.qx-=(a-.35)*.05*b},
HRK={
 i:[(d,u,q)=>{const s=Math.abs(Math.sin(u*Math.PI*5));d.ce+=q*(.3+.5*s);d.br+=q*.8;d.kz-=q*.5;d.bl=Math.max(d.bl,q*.5);d.ha-=q*.1;d.hy-=s*q*6},// kahkaha
  (d,u,q)=>{const s=Math.sin(u*Math.PI*2);d.ha+=s*.2;d.hx+=s*9;d.yx+=s*.7;d.lag-=Math.cos(u*Math.PI*2)*q*.9;d.kz+=q*.4},// boyun esnetme
  (d,u)=>{const h=Math.sin(Math.min(1,u*1.25)*Math.PI*2);zp_(d,Math.abs(h)*(u<.8?1:0),.8);d.br+=.5*(u<.8);d.te-=.2*Math.abs(h)},// iki kez zıplama
  (d,u,q)=>{const k=u<.45?-.5*(u/.45)**2:u<.6?-.5+(u-.45)/.15*1.35:.85*(1-(u-.6)/.4);d.sa-=k;d.sx+=k*24;d.sy-=Math.abs(k)*14;d.ha+=k*.1;d.kz+=q*.9;d.ce+=u>.45?q*.5:0},// boşa şut
  (d,u,q,t)=>{d.br+=q;d.kz+=q*.2;d.gx+=q*.7;d.ha-=q*.13;d.hy-=q*4;d.ce+=q*.18;d.bl=Math.max(d.bl,u>.4&&u<.55?1:0)}],// kaş kaldırıp göz kırpma
 h:[(d,u,q,t)=>{const s=Math.sin(t*34);d.ha+=s*.12*q;d.hx+=s*5*q;d.lag+=Math.sin(t*34-1)*1.1*q;d.l2+=Math.sin(t*34-1.9)*1.2*q;d.bl=Math.max(d.bl,q*.8)},// silkelenme
  (d,u,q,t)=>{d.ce+=q*.95;d.kz+=q*1.1;d.ha-=q*.16;d.hx+=Math.sin(t*50)*1.6*q;d.lag+=q*.7;d.lo+=q*.4},// kükreme
  (d,u)=>zp_(d,Math.abs(Math.sin(u*Math.PI*3))*(1-u*.4)),
  (d,u,q,t)=>{const s=Math.sin(t*13);d.hy+=s*2.4*q+q*3;d.ha+=q*.12;d.hx+=q*7;d.gx+=q*.6;d.gy+=q*.5;d.kz+=q*.3}],// koklama
 r:[(d,u,q)=>{const k=Math.round(Math.sin(u*Math.PI*2)*3)/3;d.ha+=k*.17;d.yx+=k;d.hx+=k*7;d.gx=k},// adım adım kafa çevirme
  (d,u,q,t)=>{const s=Math.sin(t*60)>0?1:-1;d.hx+=s*2.2*q;d.flash=(d.flash||0)+q*.28*(Math.sin(t*22)>.2);d.kz+=q},// yeniden başlatma
  (d,u,q)=>{const k=Math.floor(u*4)/4;d.hy-=q*10*(k%.5?1:.4);d.sy-=q*6;d.br+=q*.9;d.ce+=(Math.floor(u*8)%2)*.5*q}],
 c:[(d,u,q,t)=>{d.ce+=q*.95;d.kz+=q*1.2;d.ha+=Math.sin(t*26)*.05*q-q*.12;d.hy-=q*8;d.lo+=q*.5;d.qx+=q*.05;d.qy+=q*.04},// korkutma
  (d,u,q,t)=>{const a=u*Math.PI*4;d.hx+=Math.sin(a)*10*q;d.ha+=Math.cos(a)*.15*q;d.hy+=Math.sin(a*2)*4*q;d.lag+=Math.cos(a)*q;d.br+=q*.6},// salınma
  (d,u,q,t)=>{d.ce+=q*(.4+.4*Math.abs(Math.sin(t*14)));d.bl=Math.max(d.bl,q*.35);d.kz+=q*.7;d.ha-=q*.15;d.hy-=Math.abs(Math.sin(t*14))*5*q}]};// kötü kahkaha
