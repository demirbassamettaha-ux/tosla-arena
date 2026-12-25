'use strict';
/* ================= KARAKTER ÇİZİCİ (WebGL) =================
   Her karakter tek resimdir; ince bir ağa oturtulup kafa, krampon, saç ve göz kapakları ayrı ayrı oynatılır.
   Birimler sprite birimidir: krampon tabanının ortası (136.3, 314.5). */
const AX=136.3,AY=314.5,VX=-84,VY=-80,VS=436;let GLN=872;
const glc=EKZ?EKZ.cv:document.createElement('canvas');if(!EKZ)glc.width=glc.height=GLN;
const gl=EKZ?EKZ.g:glc.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});
let pr,U={},nIdx=0;
if(gl){
 const vs=`#version 300 es
 in vec2 p;centroid out vec2 uv;uniform vec2 sq,hd,sh,ce;uniform float ha,sa,hs,t;${GL_EK}
 void main(){uv=p;float w=smoothstep(214.,258.,p.y);vec2 q=eklem(p,t);
  // çene: gözün altından çeneye doğru açılır, boyunda söner
  q.y+=ce.x*smoothstep(ce.y-52.,ce.y,p.y)*(1.-smoothstep(ce.y,ce.y+26.,p.y))*smoothstep(62.,96.,p.x);
  vec2 a=don((q-vec2(122.,246.))*vec2(1.-hs*.7,1.+hs),ha)+vec2(122.,246.)+hd,b=don(burun(q)-vec2(102.,240.),sa)+vec2(102.,240.)+sh;
  q=mix(a,b,w);q=vec2(136.3,314.5)+(q-vec2(136.3,314.5))*sq;
  gl_Position=vec4((q.x-(${VX}.))/${VS}.*2.-1.,(1.-(q.y-(${VY}.))/${VS}.*2.)*${EKZ?'-1.':'1.'},0,1);}`;
 const fs=`#version 300 es
 precision highp float;centroid in vec2 uv;centroid in float kv;out vec4 o;uniform sampler2D s,msk;uniform vec2 yon,bak,kas,par;uniform float nab,lod;uniform vec4 e0,e1,tint,sho;uniform float bl,lo,t,flick,flash;uniform int mod;uniform vec3 sil;
 // katman elle verilir: bükülünce katlanan ince üçgenler en bulanık katmandan renk alıp leke bırakmasın
 vec4 T(vec2 p){return textureLod(s,p/vec2(256.,318.),lod);}
 vec4 lid(vec4 c,vec2 u,vec4 e){if(e.z<1.)return c;vec2 d=(u-e.xy)/(e.zw*1.12);float r=length(d);if(r>1.08)return c;
  vec4 k=(T(e.xy+vec2(-.35*e.z,e.w*1.75))+T(e.xy+vec2(.2*e.z,e.w*1.9)))*.5;k/=max(k.a,.01);
  float cv=(1.-d.x*d.x)*.3,L=mix(-1.25,.42,bl)+cv,M=mix(1.25,.35,lo)-cv*1.3,m=1.-smoothstep(.98,1.08,r);
  float up=smoothstep(L+.07,L-.07,d.y)*step(.02,bl),dn=smoothstep(M-.07,M+.07,d.y)*step(.02,lo);
  c.rgb=mix(c.rgb,k.rgb*mix(.86,.97,smoothstep(-1.,.4,d.y)),max(up,dn)*m*c.a);
  float ln=max((1.-smoothstep(.07,.2,abs(d.y-L)))*step(.02,bl),(1.-smoothstep(.05,.15,abs(d.y-M)))*step(.02,lo)*.75);
  c.rgb=mix(c.rgb,vec3(.13,.07,.09),ln*m*c.a);return c;}
 // kaş: gözün üstündeki şerit kalkar, iner, içe doğru çatılır; göz bebeği bakılan yere kayar
 vec2 kasf(vec2 u,vec4 e,float yn){if(e.z<1.)return vec2(0);vec2 d=(u-e.xy-vec2(0.,-e.w*1.9))/vec2(e.z*1.5,e.w*1.35);float g=exp(-dot(d,d)*1.6);return vec2(0.,(kas.x*3.2-kas.y*(1.9+3.*clamp(d.x*yn,-1.,1.)))*g);}
 vec2 gozf(vec2 u,vec4 e){if(e.z<1.)return vec2(0);vec2 d=(u-e.xy)/(e.zw*.98);float r=1.-dot(d,d);return r>0.?-bak*e.zw*vec2(.24,.26)*r*(2.-r):vec2(0);}
 void main(){vec2 u=uv,yd=(uv-vec2(132.,160.))/vec2(74.,80.);float yr=max(0.,1.-dot(yd,yd));u-=yon*yr*(2.-yr);
  u+=kasf(u,e0,1.)+kasf(u,e1,-1.);vec2 ul=u;u+=gozf(u,e0)+gozf(u,e1);float f=flick*clamp((150.-u.y)/90.,0.,1.);
  u.x+=sin(u.y*.17+t*9.)*2.6*f+sin(u.y*.31-t*13.)*1.4*f;u.y+=sin(u.x*.14+t*7.)*2.2*f;
  vec4 c=T(u);c=lid(c,ul,e0);c=lid(c,ul,e1);c.rgb*=1.+clamp(kv*.9,-.14,.14);
  {float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));c.rgb+=c.rgb*nab*smoothstep(.6,.95,mx)*smoothstep(.12,.45,mx-mn);
  float b=1.-smoothstep(0.,.08,abs(uv.x/256.*.8+uv.y/318.*.35-par.x));c.rgb+=(c.rgb*.7+.12*c.a)*b*par.y*smoothstep(.2,.6,mx);c.rgb=min(c.rgb,vec3(c.a));}
  if(tint.a>0.){float g=dot(c.rgb,vec3(.3,.55,.15));c.rgb=mix(c.rgb,(g*1.1*tint.rgb+tint.rgb*.22*c.a),tint.a);}
  if(sho.a>0.){float w=smoothstep(249.,266.,uv.y),g=dot(c.rgb,vec3(.3,.55,.15));c.rgb=mix(c.rgb,(sho.rgb*g*1.75+vec3(max(0.,g-.62)))*1.0,sho.a*w);c.rgb=min(c.rgb,vec3(c.a));}
  c.rgb=mix(c.rgb,vec3(c.a),flash);float al=1.;if(mod>0||sil!=vec3(0)){vec2 q=clamp(ul,vec2(.5),vec2(255.5,317.5))/vec2(512.,318.);vec3 k=texture(msk,q).rgb;vec2 yf=texture(msk,q+vec2(.5,0.)).rg;float yk=yf.r;
   if(mod==1)al=max(1.-k.g,yf.g);else if(mod==4)al=max(0.,1.-k.g-k.r);else if(mod==2)al=k.r;else if(mod==3)al=k.g;al*=1.-k.b*sil.x;al*=1.-yk*sil.y;}o=c*al;}`;
 const mk=(ty,src)=>{const h=gl.createShader(ty);gl.shaderSource(h,src);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));return h};
 pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,vs));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);gl.useProgram(pr);
 for(const n of['sq','hd','sh','ha','sa','t','hs','ce','yon','bak','kas','par','nab','lod','b0','b1','s','e0','e1','tint','sho','bl','lo','flick','flash','mod','sil','msk'])U[n]=gl.getUniformLocation(pr,n);
 const NX=34,NY=44,v=[],ix=[];
 for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++)v.push(x/NX*256,y/NY*318);
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=y*(NX+1)+x,b=a+NX+1;ix.push(a,b,a+1,a+1,b,b+1)}
 nIdx=ix.length;gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
 const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 aksKur(gl,mk);if(EKZ)EKZ.geri=pr;gl.useProgram(pr);gl.uniform1i(U.s,0);gl.uniform1i(U.msk,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.SCISSOR_TEST);
}
/* Resimler istendikçe yüklenir; bellekte en son kullanılan SPL tanesi kalır (telefonda az) */
const SP={},SPL=TEL?36:80;
function spTemiz(){const L=Object.keys(SP).filter(k=>SP[k].tex);if(L.length<=SPL)return;const t=performance.now()-4000;for(const k of L.sort((a,b)=>SP[a].son-SP[b].son).slice(0,L.length-SPL)){if(SP[k].son>t)break;gl.deleteTexture(SP[k].tex);delete SP[k];if(MSK[k]){gl.deleteTexture(MSK[k]);delete MSK[k]}}}
function sprite(i){const k=CH[i].no;if(SP[k]){SP[k].son=performance.now();return SP[k]}const s=SP[k]={img:null,tex:null,son:performance.now()};
 fetch(`s/${k}.webp`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'premultiply',colorSpaceConversion:'none'})).then(im=>{
  if(gl){s.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);im.close();s.img=1;spTemiz()}else s.img=im}).catch(()=>setTimeout(()=>{if(SP[k]==s)delete SP[k]},1500));return s}
const Z4=[0,0,0,0];
/* Bölge maskesi (m/<no>.webp): sol yarı R=yüz+saç, G=krampon, B=şapka altında kalan; sağ yarı R=yaka altında kalan, G=krampon değişince de kalan kürk yaka. Yalnız aksesuar takılınca yüklenir. */
const MSK={},YED={5:21,19:5,22:10,29:34,30:4}; // YED: sakalı ayakkabıya sarkanlar, tam başlıkta bu sıradaki karakterin kramponunu giyer
function maske(i){const k=CH[i].no;if(MSK[k]!==undefined)return MSK[k];MSK[k]=null;fetch(`m/${k}.webp`).then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(im=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
 for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);gl.activeTexture(gl.TEXTURE0);MSK[k]=t}).catch(()=>{delete MSK[k]});return null}
/* ---------- Tek parça karakter ----------
   Karakter ve üstündekiler önce ortak bir tuvalde birleşir: her parça altındakine gölge düşürür, bütün gövde aynı ışığı alır,
   en dışa tek bir koyu çizgi çekilir. Aksesuar bu yüzden yapıştırma değil, resmin parçası gibi durur. */
// Tuvalden tuvale her kopya bütün tuvali taşır: küçük çizilen karakter küçük takımı kullanır
const KN=1180,KTK={};let ktN=0,ktT,kt,krT,kr,ksT,ks;const kn_=EKZ?new EKZ.Tv(0,0):cvs_(1,1)[1];
function kanSec(n){if(EKZ){const N=n<=320?320:n<=512?512:n<=800?800:KN;ktN=N;const h=EKZ.havuz,k='h'+N+'_'+h.n++;ktT=kt=KTK[k]??=new EKZ.Tv(N,N);return}const N=n<=320?320:n<=512?512:n<=800?800:KN;if(N==ktN)return;ktN=N;const k=KTK[N]??=[...cvs_(N,N),...cvs_(N,N),...cvs_(N,N)];[ktT,kt,krT,kr,ksT,ks]=k}kanSec(KN);
function glBoy(n){if(!gl||EKZ||GLN==n)return;bosalt();GLN=n;glc.width=glc.height=n}
function cvs_(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
let ISIK={ust:'#d9cfff',alt:'#2a1470'},HAFIF=0;// sahneye göre değişir; HAFIF: yavaş cihazda ışık ve çizgi sadeleşir
const YAY=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
const GOL_={};// resmin bulanık koyu gölgesi (bir kez hazırlanır)
function golgeIm(n){if(GOL_[n])return GOL_[n];const im=aim(n);if(!im)return null;const[k,c]=cvs_(im.width+80,im.height+80);c.shadowColor='#1a0826';c.shadowBlur=22;c.shadowOffsetX=4000;c.drawImage(im,40-4000,40);return GOL_[n]=k}
// Üstteki parçanın alttakine düşürdüğü yumuşak gölge
function dusGolge(c,x,y,rx,ry,al){sirala(c,c=>{c.save();c.globalCompositeOperation='source-atop';c.translate(x-AX,y-AY);c.scale(rx/32,ry/32);c.globalAlpha=al;c.drawImage(glow('#160622'),-32,-32);c.restore()})}
/* poz: ha kafa açısı, hx/hy kafa kayması, sa krampon açısı, sx/sy krampon kayması, qx/qy ezilme, lag savrulma, bl göz kapağı, lo alt kapak, flash, tint, lean */
function drawChar(o,i,x,y,s,dir,P,t){const sp=sprite(i),ch=CH[i];if(!sp.img)return false;P=P||{};
 o.save();o.translate(x,y);o.scale(dir*s,s);if(P.lean)o.rotate(P.lean);if(P.tak){o.translate(0,-120);o.rotate(P.tak);o.translate(0,120)}
 const E=P.eq,var_=y=>{const q=E&&RES[E[y]];return q&&hazir_(q)?q:null},TK=var_('t'),H=var_('h'),K=var_('s'),Y=var_('y');
 // yalnız dolu bölge işlenir (kuyruk sola, şapka yukarı ve yana taşar)
 const KX=TK?-150:-58,KY=H?-190:-44,KG=(H?372:Y||K?316:296)-KX,KU=350-KY;
 const m=o.getTransform(),px=Math.min(clamp(Math.hypot(m.a,m.b),.12,KN/560-.02),HAFIF?1.05:9,EKZ?Math.min((glc.width-3)/KG,(glc.height-3)/KU,o.gx?9:1.5):9),kw=Math.ceil(KG*px),kh=Math.ceil(KU*px);kanSec(Math.max(kw,kh)+2);let c=kt;
 if(EKZ){EKZ.yolla();kt.temiz();kt.sifirla();gl.activeTexture(gl.TEXTURE0);gl.useProgram(pr)}else{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,ktN,ktN)}
 const tb=[px,0,0,px,(AX-KX)*px,(AY-KY)*px];c=kn_;c.setTransform(...tb);// buradan bosalt'a kadar c yalnız konum hesabıdır, çizim sirala ile kt'ye gider
 if(TK){kuyrukCiz(c,i,P,t,TK);dusGolge(c,92,258,66,58,.7)}
 if(!sp.tex)sirala(c,c=>c.drawImage(sp.img,-AX,-AY,256,318));else{
 const n=clamp(Math.ceil(VS*px),64,GLN);
 gl.clearColor(0,0,0,0);gl.bindTexture(gl.TEXTURE_2D,sp.tex);
 gl.uniform2f(U.sq,P.qx??1,P.qy??1);gl.uniform2f(U.hd,P.hx||0,P.hy||0);gl.uniform2f(U.sh,P.sx||0,P.sy||0);
 gl.uniform1f(U.ha,P.ha||0);gl.uniform1f(U.sa,P.sa||0);gl.uniform1f(U.t,t+i*1.7);gl.uniform1f(U.hs,P.hs||0);gl.uniform1f(U.lod,Math.max(0,Math.log2(VS*2/n)-.25));gl.uniform2f(U.ce,(P.ce||0)*5.5,Math.min(CENE[ch.no]||246,256));
 ekYaz(EKL[ch.no],P);ekBurun(EB0,EB1,P,160,300,212,300);gl.uniform4fv(U.b0,EB0);gl.uniform4fv(U.b1,EB1);
 gl.uniform2f(U.yon,(P.yx||0)*5.5,(P.yy||0)*4);gl.uniform2f(U.bak,P.gx||0,P.gy||0);gl.uniform2f(U.kas,P.br||0,P.kz||0);
 {const q=P.still||!CMETAL.has(ch.no)?[-9,0]:parilti(t,i,.55);gl.uniform2f(U.par,q[0],q[1]);gl.uniform1f(U.nab,P.still||!CNABIZ.has(ch.no)?0:.1+.16*Math.sin(t*2.8+i))}
 gl.uniform4fv(U.e0,ch.goz[0]||Z4);gl.uniform4fv(U.e1,ch.goz[1]||Z4);gl.uniform4fv(U.tint,P.tint||Z4);gl.uniform4fv(U.sho,Z4);
 gl.uniform1f(U.bl,P.bl||0);gl.uniform1f(U.lo,P.lo||0);gl.uniform1f(U.flash,P.flash||0);
 gl.uniform1f(U.flick,P.still?0:ch.sus=='ates'&&ch.ad=='Alev'?1:ch.sus=='simsek'?.35:0);
 const mk=(H||K||Y)&&maske(i);
 const kk=n/VS,ox=Math.max(0,Math.floor((KX-VX)*kk)),oy=Math.max(0,Math.floor((VY+VS-350)*kk)),bw=Math.min(n-ox,Math.ceil(KG*kk)+1),bh=Math.min(n-oy,Math.ceil(KU*kk)+1);
 const bas=EKZ?m=>{EKZ.yolla();EKZ.kurHedef(kt);const N=Math.round(VS*px);gl.viewport(Math.round((VX-KX)*px),Math.round((VY-KY)*px),N,N);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(pr);gl.uniform1i(U.mod,m);gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0)}:m=>{const[x,y]=yerAl(bw,bh);gl.viewport(x-ox,y-oy,n,n);gl.uniform1i(U.mod,m);gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0);sirala(c,c=>c.drawImage(glc,x,GLN-y-bh,bw,bh,VX+ox/kk-AX,VY+VS-(oy+bh)/kk-AY,bw/kk,bh/kk))};
 const cene=()=>dusGolge(c,130+(P.hx||0),Math.min(CENE[ch.no],252)+3+(P.hy||0),74,30,.62);
 if(!mk){gl.uniform3f(U.sil,0,0,0);bas(0)}
 else{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mk);gl.activeTexture(gl.TEXTURE0);gl.uniform3f(U.sil,H&&(!H.bas||TAC.has(H.n)&&SPK.has(ch.no))?1:0,Y?1:0,0);
  // arka katmanlar → boyun ve kafa → krampon → yaka önü → çene ve kafa → şapka önü
  if(H&&H.o&&!H.agiz)resCiz(c,i,P,t,H,0);if(Y)resCiz(c,i,P,t,Y,0);if((K||Y)&&!(H&&H.tam)&&BYN[ch.no])boyunCiz(c,P,BYN[ch.no]);if(K)resCiz(c,i,P,t,K,0);
  const T=H&&H.tam;if(K||Y||T){if(!T)bas(1);else if(H.agiz)bas(4);else if(H.n==8)karBoyun(c,P);if(K)resCiz(c,i,P,t,K,1);else{const y=T&&YED[CH[i].no],s2=y&&sprite(y-1),m2=y&&maske(y-1),v=s2&&s2.tex&&m2;if(v){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,m2);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s2.tex);gl.uniform3f(U.sil,0,0,0)}bas(3)}if(Y)resCiz(c,i,P,t,Y,1,8);cene();if(!T)bas(2);
  // ağzı açık başlık (köpekbalığı): karakterin yüzü yalnız ağzın içinden görünür
  if(T&&H.agiz){resCiz(c,i,P,t,H,'b',9);sirala(c,c=>{c.save();sapkaTr(c,i,P,H);c.beginPath();for(let j=0;j<H.agiz.length;j+=2)c.lineTo(H.agiz[j],H.agiz[j+1]);c.closePath();c.restore();c.save();c.clip()});gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mk);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sp.tex);gl.uniform3f(U.sil,0,0,0);bas(2);sirala(c,c=>c.restore())}}else bas(0)}
 const Z=var_('g');if(Z&&!(H&&H.tam))resCiz(c,i,P,t,Z,1,5);if(mk&&H)resCiz(c,i,P,t,H,1,10)}
 if(EKZ){const q={ust:ISIK.ust,alt:ISIK.alt,y0:60-KY,yb:AY-56,cw:1.5*px,px,kn:!HAFIF&&px>.6?.22:0};
  if(o.gx)EKZ.karBas(o,kt,kw,kh,KX-AX,KY-AY,kw/px,kh/px,q);
  else{// menü kartı: yüzeyin köşesinde birleşir, karttaki tuvale kopyalanır; yüzey aynı karede baştan çizilir
   const E=EKZ.X;E.save();E.setTransform(1,0,0,1,0,0);E.globalAlpha=1;E.kl=null;EKZ.bitir();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,glc.height-kh-1,kw+1,kh+1);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);EKZ.karBas(E,kt,kw,kh,0,0,kw,kh,{...q,y0:q.y0*px,yb:q.yb*px});EKZ.bitir();E.restore();o.drawImage(glc,0,0,kw,kh,KX-AX,KY-AY,kw/px,kh/px)}
  if(E&&!P.still)aksIsik(o,i,P,t);o.restore();return true}
 bosalt();c=kt;c.setTransform(...tb);
 // ortak ışık: tepeden sahne ışığı, tabana doğru sahnenin gölgesi
 const D=(q,t,x,y)=>q.drawImage(t,0,0,kw,kh,x,y,kw,kh);c.globalCompositeOperation='source-atop';
 const g=c.createLinearGradient(0,60-AY,0,4);g.addColorStop(0,hexA(ISIK.ust,.13));g.addColorStop(.42,hexA(ISIK.ust,0));g.addColorStop(.6,hexA(ISIK.alt,0));g.addColorStop(1,hexA(ISIK.alt,.25));c.fillStyle=g;c.fillRect(KX-AX,KY-AY,KG,KU);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 const boya=(q,x,y)=>{kr.globalCompositeOperation='copy';D(kr,ktT,0,0);if(x){kr.globalCompositeOperation='destination-out';D(kr,ktT,x*px,y*px)}kr.globalCompositeOperation='source-in';kr.fillStyle=q;kr.fillRect(0,0,kw,kh)};
 if(!HAFIF&&px>.6){boya(ISIK.ust,4.6,5);c.globalCompositeOperation='lighter';c.globalAlpha=.22;D(c,krT,0,0);c.globalAlpha=1}// arkadan vuran projektör
 // tek dış çizgi
 boya('#160a24');const w=1.5*px,ny=HAFIF||w<.9?4:8;ks.globalCompositeOperation='copy';D(ks,krT,w,0);ks.globalCompositeOperation='source-over';for(let k=1;k<ny;k++)D(ks,krT,YAY[k][0]*w,YAY[k][1]*w);D(ks,ktT,0,0);
 o.drawImage(ksT,0,0,kw,kh,KX-AX,KY-AY,kw/px,kh/px);if(E&&!P.still)aksIsik(o,i,P,t);o.restore();return true}
/* ================= YARDIMCI ÇİZİM ================= */
const FN='Teko,"Arial Narrow",Impact,sans-serif';
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const lgr=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(i/(s.length-1),v));return g};
const rgr=(c,x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(i/(s.length-1),v));return g};
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const poly=(c,...p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.closePath()};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function txt(c,s,x,y,px,fill,o={}){if(c.gx){c.font=`700 ${px}px ${FN}`;c.textAlign=o.al||'center';c.textBaseline=o.bl||'middle';c.lineJoin='round';return c.yazi(s,x,y,c.font,c.textAlign,c.textBaseline,fill,o.st===0?null:o.sc||'#140b2e',o.st||px*.16,'round',px*.07)}c.font=`700 ${px}px ${FN}`;c.textAlign=o.al||'center';c.textBaseline=o.bl||'middle';c.lineJoin='round';
 if(o.st!==0){c.lineWidth=o.st||px*.16;c.strokeStyle=o.sc||'#140b2e';c.strokeText(s,x,y+px*.07)}c.fillStyle=fill;c.fillText(s,x,y+px*.07)}
const GLOW={};
function glow(col){if(GLOW[col])return GLOW[col];const[c,x]=cvs(64,64);x.fillStyle=rgr(x,32,32,32,hexA(col,1),[.25,hexA(col,.62)],[.6,hexA(col,.16)],[1,hexA(col,0)]);x.fillRect(0,0,64,64);return GLOW[col]=c}
const gl_=(c,col,x,y,r,a=1)=>{c.globalAlpha=a;c.drawImage(glow(col),x-r,y-r,r*2,r*2);c.globalAlpha=1};

/* ================= TOP ================= */
const[bcv,bx]=cvs(128,128);
const TOPK=[],TOPN=TEL?48:120;// dönüşün bu kadar karesi saklanır
function ballTex(rot){if(!EKZ)return topYap(rot);const n=((Math.round(rot/TAU*TOPN)%TOPN)+TOPN)%TOPN;if(TOPK[n])return TOPK[n];topYap(n/TOPN*TAU);const[k,c]=cvs(128,128);c.drawImage(bcv,0,0);return TOPK[n]=k}
/* Top görünümü: desen topla döner, ışık ve hale dönmez. r topun yarıçapı, ti sn. İnmediyse sade top çizilir. */
const TGR={},TGS=[],TGW={1:1,12:4,16:4,20:5,24:6,48:8};
function topHazir(id){const g=TOPG[id];if(!g)return true;let r=TGR[g.q];if(!r){r=TGR[g.q]={n:0};const L=['',...(g.h||'')];r.L=L.length;for(const k of L){const m=new Image();m.onload=()=>{r['k'+k]=m;r.n++};m.onerror=()=>{setTimeout(()=>{if(TGR[g.q]==r)delete TGR[g.q]},3000)};m.src='tp/'+g.q+k+'.webp'}}return r.n==r.L}
function topIsik(m){if(TGS[m])return TGS[m];const[v,c]=cvs(192,192),R=87,q=m==2?.4:1;c.translate(96,96);c.beginPath();c.arc(0,0,R,0,TAU);c.clip();
 c.fillStyle=rgr(c,-27,-38,142,'rgba(20,8,60,0)',[.42,'rgba(20,8,60,0)'],[.72,`rgba(20,8,60,${.3*q})`],[1,`rgba(14,4,48,${.68*q})`]);c.fillRect(-96,-96,192,192);
 c.save();c.translate(-29,-40);c.rotate(-.62);c.scale(1,.72);c.fillStyle=rgr(c,0,0,46,`rgba(255,255,255,${m==1?.3:m==2?.42:.8})`,[.4,`rgba(255,255,255,${m==1?.16:m==2?.2:.38})`],[1,'rgba(255,255,255,0)']);c.fillRect(-60,-60,120,120);c.restore();
 if(m!=1){c.beginPath();c.arc(0,0,R-9,.35,1.35);c.lineWidth=5;c.lineCap='round';c.strokeStyle=`rgba(255,255,255,${m?.14:.26})`;c.stroke()}return TGS[m]=v}
function topKare(c,m,N,s,f,b){const w=TGW[N],i=Math.floor(f)%N,z=j=>c.drawImage(m,j%w*s,(j/w|0)*s,s,s,-b,-b,b*2,b*2),q=f%1;z(i);if(N>1&&N<48&&!HAFIF&&!RM&&q>.12){const a=c.globalAlpha;c.globalAlpha=a*q;z((i+1)%N);c.globalAlpha=a}}
function topCiz(c,id,x,y,r,rot,ti){const g=TOPG[id];if(!g||!topHazir(id)){const b=r*64/58;c.drawImage(ballTex(rot),x-b,y-b,b*2,b*2);return}
 const R=TGR[g.q],N=g.n||1,f=RM?0:((ti/(g.s||1))%1+1)%1*N,b=r*64/58,hb=r/.46;c.save();c.translate(x,y);if(R.kh)topKare(c,R.kh,N,224,f,hb);
 c.save();c.rotate(rot);topKare(c,R.k,N,192,f,b);c.restore();c.drawImage(topIsik(g.m||0),-b,-b,b*2,b*2);if(R.ko)topKare(c,R.ko,N,224,f,hb);c.restore()}
function topYap(rot){// dönen küre: beş yüzlü yamalar
 const c=bx,R=58;c.clearRect(0,0,128,128);c.save();c.translate(64,64);c.beginPath();c.arc(0,0,R,0,TAU);c.fillStyle='#f6f7fc';c.fill();c.clip();
 const ph=(1+Math.sqrt(5))/2,vv=[];for(const a of[-1,1])for(const b of[-ph,ph])vv.push([0,a,b],[a,b,0],[b,0,a]);const n=Math.hypot(1,ph),ct=Math.cos(.5),stt=Math.sin(.5),cr=Math.cos(rot),sr=Math.sin(rot);
 for(let v of vv){v=v.map(q=>q/n);v=[v[0],v[1]*ct-v[2]*stt,v[1]*stt+v[2]*ct];const p=[v[0]*cr-v[1]*sr,v[0]*sr+v[1]*cr,v[2]];if(p[2]<-.18)continue;
  const up=Math.abs(p[1])<.9?[0,1,0]:[1,0,0],cx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nr=a=>{const l=Math.hypot(...a);return a.map(q=>q/l)},e1=nr(cx(p,up)),e2=cx(p,e1);c.beginPath();const pt=[];
  for(let i=0;i<5;i++){const a=i/5*TAU+rot*.6,s=.36;const w=nr([0,1,2].map(k=>p[k]+(e1[k]*Math.cos(a)+e2[k]*Math.sin(a))*s));pt.push(w);i?c.lineTo(w[0]*R,w[1]*R):c.moveTo(w[0]*R,w[1]*R)}c.closePath();c.fillStyle='#2a2150';c.fill();
  c.strokeStyle='#8b86ab';c.lineWidth=3;for(const w of pt){const o=nr([0,1,2].map(k=>w[k]*1.55-p[k]*.55));c.beginPath();c.moveTo(w[0]*R,w[1]*R);c.lineTo(o[0]*R,o[1]*R);c.stroke()}}
 c.fillStyle=rgr(c,18,-26,96,'rgba(255,255,255,.55)',[.35,'rgba(255,255,255,0)'],[.7,'rgba(40,20,90,.28)'],[1,'rgba(20,8,60,.62)']);c.fillRect(-64,-64,128,128);c.restore();c.beginPath();c.arc(64,64,R,0,TAU);c.lineWidth=5;c.strokeStyle='#160d33';c.stroke();return bcv}


/* ================= AKSESUAR IŞIKLARI =================
   Aksesuarların kendisi resimdir (a/<no>.webp). Burada yalnız üstlerindeki hareketli ışıklar çizilir. */
const GZ0=[[133,157,15,9],[177,157,11,8]];
// Göz noktası olmayan (ya da göz bandı takan) karakterlerde gözlük ve başlığın oturacağı yer
const GZA={2:[[137,163],[179,163]],6:[[130,138],[178,138]],8:[[130,138],[178,141]],12:[[126,161],[178,161]],13:[[127,163],[181,161]],28:[[120,152],[177,151]],36:[[129,144],[175,144]],39:[[136,160],[178,158]],40:[[129,128],[174,126]]};
const goz=i=>{const g=CH[i].goz,z=GZA[CH[i].no];if(z)return z;return g.length>1?g:g.length&&CH[i].ad!='Korsan'?[g[0],[g[0][0]+40,g[0][1]+1,g[0][2]*.8,g[0][3]*.9]]:GZ0};
const kon=(c,f,w=4)=>{if(f){c.fillStyle=f;c.fill()}c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle='#1a1026';c.stroke()};
const oval=(c,x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU)};
const kor=(c,t,x,y,w,h,renk,n=6)=>{for(let j=0;j<n;j++){const q=(t*.6+j/n)%1;gl_(c,renk,x+((j*37)%w),y-q*h,8*(1-q)+1,1-q)}};
const IS={
 acc_neon_vizor(c,i,t){const[a,b]=goz(i),k=.8+.2*Math.sin(t*3);gl_(c,'#25d9ee',a[0],a[1],40,.3*k);gl_(c,'#ff3fd0',b[0],b[1],32,.26*k)},
 acc_sahin_mercegi(c,i,t){const[a]=goz(i),k=11;gl_(c,'#ff3a2a',a[0],a[1],38,.3+.14*Math.sin(t*5));c.save();c.translate(a[0],a[1]);c.rotate(t*.9);c.strokeStyle='rgba(255,226,170,.85)';c.lineWidth=1.5;c.beginPath();c.arc(0,0,k*.62,0,TAU);for(let j=0;j<4;j++){const q=j*Math.PI/2;c.moveTo(Math.cos(q)*k*.35,Math.sin(q)*k*.35);c.lineTo(Math.cos(q)*k,Math.sin(q)*k)}c.stroke();c.restore()},
 acc_tutulma(c,i,t){for(const[n,e]of goz(i).slice(0,2).entries()){const r=n?19:23;c.strokeStyle='rgba(255,204,110,.55)';c.lineWidth=1.6;c.beginPath();for(let j=0;j<12;j++){const q=j/12*TAU+t*.4,l=r+4+3*Math.sin(t*5+j*2);c.moveTo(e[0]+Math.cos(q)*r,e[1]+Math.sin(q)*r);c.lineTo(e[0]+Math.cos(q)*l,e[1]+Math.sin(q)*l)}c.stroke();gl_(c,'#ffb02a',e[0],e[1],r*1.9,.24)}},
 acc_ejder_boynuzu(c,i,t){const k=KAFA[CH[i].no];kor(c,t,k[0]+6,k[1]-60,120,46,'#ff7a1c',5)},
 acc_firtina_taci(c,i,t){const k=KAFA[CH[i].no],x=(k[0]+k[4])/2,y=Math.min(k[1],k[5])-46,f=Math.floor(t*9),r=rng(f*31+5);gl_(c,'#58b0ff',x,y+10,92,.32);if(f%3)for(const[w,s]of[[4,'rgba(90,170,255,.5)'],[1.5,'#fff']]){const r=rng(f*31+5);c.lineWidth=w;c.strokeStyle=s;for(let j=0;j<2;j++){let X=x-50+r()*100,Y=y;c.beginPath();c.moveTo(X,Y);for(let q=0;q<4;q++){X+=(r()-.5)*24;Y-=6+r()*8;c.lineTo(X,Y)}c.stroke()}}},
 acc_ruzgar_taban(c,i,t){c.lineCap='round';for(let j=0;j<4;j++){const q=(t*1.1+j*.27)%1;c.strokeStyle=`rgba(214,244,255,${.6*Math.sin(q*Math.PI)})`;c.lineWidth=2.4;c.beginPath();const X=70-q*46,Y=268+j*11;c.moveTo(X,Y);c.quadraticCurveTo(X-18,Y-5,X-36,Y+1);c.stroke()}},
 acc_volkan_krampon(c,i,t){gl_(c,'#ff5a1c',140,296,70,.2+.06*Math.sin(t*4));kor(c,t,76,300,128,44,'#ff7a1c')},
 acc_kuyruklu_yildiz(c,i,t){for(let j=0;j<10;j++){const q=(t*1.2+j/10)%1,X=78-q*78,Y=290+Math.sin(j*4)*13-q*10;gl_(c,j%2?'#a88aff':'#ffd76a',X,Y,15*(1-q),.9-q*.9);gl_(c,'#ffffff',X,Y,4.5,1-q)}},
 acc_anka_tuyu(c,i,t){kor(c,t,8,214,86,84,'#ff9a2a',7)},
 acc_karadelik(c,i,t){gl_(c,'#8a3cff',58,196,96,.35+.08*Math.sin(t*2.4))}};
// Dört köşeli pırıltı: verilen noktalarda sırayla yanıp söner
const pir=(c,t,col,N,b=9)=>N.forEach(([x,y],j)=>{const q=(t*.55+j*.37)%1;if(q>.42)return;const a=Math.sin(q/.42*Math.PI),r=b*a;gl_(c,col,x,y,r*1.7,a*.7);c.save();c.translate(x,y);c.rotate(t*.6+j);c.fillStyle='#fff';c.globalAlpha=a;c.beginPath();for(let k=0;k<8;k++){const u=k*Math.PI/4,l=k%2?r*.2:r;c.lineTo(Math.cos(u)*l,Math.sin(u)*l)}c.fill();c.restore()});
const simsekCiz=(c,t,x,y,w,h,k1,k2,n=2)=>{const f=Math.floor(t*12),r=rng(f*17+x|0);for(let j=0;j<n;j++){if(r()<.4)continue;let X=x+r()*w,Y=y+r()*h;const N=[[X,Y]];for(let q=0;q<4;q++)N.push([X+=(r()-.5)*26,Y+=(r()-.5)*24]);for(const[l,s]of[[5,k1],[1.7,k2]]){c.lineWidth=l;c.strokeStyle=s;c.lineCap=c.lineJoin='round';c.beginPath();N.forEach(p=>c.lineTo(...p));c.stroke()}}};
const kab=(c,t,x,y,w,h,col,n=5)=>{for(let j=0;j<n;j++){const q=(t*.5+j/n)%1,X=x+(j*53)%w+Math.sin(t*3+j)*4,Y=y-q*h,r=3+(j%3)*1.8;gl_(c,col,X,Y,r*2.4,.55*(1-q));c.globalAlpha=(1-q)*.8;c.strokeStyle='#efffd0';c.lineWidth=1.3;c.beginPath();c.arc(X,Y,r,0,TAU);c.stroke();c.globalAlpha=1}};
const AYK=[[84,272],[128,284],[176,286],[204,296]],tepe=(i,f)=>{const k=KAFA[CH[i].no];return f((k[0]+k[4])/2,Math.min(k[1],k[5]),k)};
Object.assign(IS,{
 acc_altin_krampon(c,i,t){pir(c,t,'#ffd76a',AYK)},acc_buz_kramponu(c,i,t){pir(c,t,'#a8ecff',AYK)},acc_buzul_krampon(c,i,t){pir(c,t,'#a8ecff',AYK)},acc_seker_krampon(c,i,t){pir(c,t,'#ff9ad8',AYK,7)},
 acc_altin_kral_taci(c,i,t){tepe(i,(x,y)=>pir(c,t,'#ffd76a',[[x-62,y-44],[x+2,y-78],[x+66,y-46],[x+4,y-22]],11))},
 acc_buyucu_sapkasi(c,i,t){tepe(i,(x,y)=>{for(let j=0;j<7;j++){const a=t*.9+j*TAU/7,X=x+Math.cos(a)*78,Y=y-34+Math.sin(a)*15-(j%3)*13;gl_(c,j%2?'#c89aff':'#ffe27a',X,Y,7+2*Math.sin(t*5+j),.75)}})},
 acc_lav_kramponu(c,i,t){gl_(c,'#ff5a1c',140,296,66,.16+.06*Math.sin(t*4));kor(c,t,76,300,128,40,'#ff7a1c',5)},acc_toksik_krampon(c,i,t){gl_(c,'#a6ee2a',140,300,62,.16);kab(c,t,76,296,120,60,'#a6ee2a')},
 acc_buharli_krampon(c,i,t){for(let j=0;j<5;j++){const q=(t*.7+j/5)%1;gl_(c,'#dfe6f2',66-q*34+Math.sin(j*9)*6,262-q*46,8+q*17,.34*(1-q))}},
 acc_yildirim_krampon(c,i,t){simsekCiz(c,t,70,262,130,34,'rgba(255,214,50,.6)','#fff')},acc_elektrik_kuyrugu(c,i,t){simsekCiz(c,t,-40,170,110,80,'rgba(255,206,60,.6)','#fff')},acc_plazma_kuyruk(c,i,t){simsekCiz(c,t,-30,150,100,90,'rgba(255,220,110,.55)','#fff')},
 acc_plazma_yakasi(c,i,t){gl_(c,'#58b8ff',118,240,74,.18+.08*Math.sin(t*3.4))},acc_kraliyet_yakasi(c,i,t){pir(c,t,'#ffd76a',[[78,236],[118,254],[150,240]],8)},acc_buz_kralicesi(c,i,t){pir(c,t,'#a8ecff',[[54,224],[92,206],[146,214],[122,260]],9)},
 acc_anka_kuyrugu(c,i,t){kor(c,t,8,214,86,84,'#7fe08a',6)},acc_ejderha_kuyrugu(c,i,t){kor(c,t,-30,214,60,70,'#ff7a1c',6)},acc_gokkusagi_kuyrugu(c,i,t){pir(c,t,'#ff9cf0',[[-10,214],[22,240],[48,222]],8)}});
// isik80
{const AL='#ffd76a',BZ='#a8ecff',ay=(col,b)=>(c,i,t)=>pir(c,t,col,AYK,b),yk=(col,N=[[78,240],[108,258],[134,254]])=>(c,i,t)=>pir(c,t,col,N,8),par=(col,x,y,r,a=.18)=>(c,i,t)=>gl_(c,col,x,y,r,a+a*.4*Math.sin(t*3.2)),
 tac=(c,i,t)=>tepe(i,(x,y)=>pir(c,t,BZ,[[x-62,y-44],[x+2,y-84],[x+66,y-46],[x+4,y-26]],11)),buh=(X,Y)=>(c,i,t)=>{for(let j=0;j<5;j++){const q=(t*.7+j/5)%1;gl_(c,'#dfe6f2',X-q*30+Math.sin(j*9)*6,Y-q*44,8+q*16,.32*(1-q))}},
 lav=(c,i,t)=>{gl_(c,'#ff5a1c',140,296,66,.16+.06*Math.sin(t*4));kor(c,t,76,300,128,40,'#ff7a1c',5)};
Object.assign(IS,{acc_buz_kristali_krampon_y:ay(BZ),acc_elmas_krampon_y:ay('#d8e4ff'),acc_sivri_buzul_krampon_y:ay(BZ),acc_kanatli_krampon_y:ay(AL),acc_altin_ejder_krampon_y:ay(AL),acc_yildizli_krampon_y:ay(AL,8),acc_yildiz_krampon_y:ay(AL,8),acc_gokkusagi_krampon_y:ay('#ffb0f0',8),
 acc_foton_krampon_y:par('#25d9ee',140,294,64),acc_neon_krampon_y:par('#6dffb0',140,294,60,.14),acc_catlak_lav_krampon_y:lav,acc_ates_krampon_y:lav,acc_zehirli_toksik_krampon_y(c,i,t){gl_(c,'#a6ee2a',140,300,62,.16);kab(c,t,76,296,120,60,'#a6ee2a')},
 acc_plazma_krampon_y(c,i,t){simsekCiz(c,t,70,262,130,34,'rgba(150,120,255,.6)','#fff')},
 acc_elmas_tac_y:tac,acc_kralice_taci_y:tac,acc_kraliyet_kaski_y(c,i,t){tepe(i,(x,y)=>pir(c,t,AL,[[x-30,y+6],[x+36,y-6],[x+4,y+34]],9))},acc_saray_sarigi_y(c,i,t){tepe(i,(x,y)=>pir(c,t,'#8ac8ff',[[x+22,y-26],[x-40,y-22]],10))},
 acc_siber_kabuto_y(c,i,t){tepe(i,(x,y)=>gl_(c,'#3fd8ff',x+14,y-2,58,.24+.08*Math.sin(t*3)))},acc_seytan_boynuzu_y(c,i,t){const k=KAFA[CH[i].no];kor(c,t,k[0]+34,k[1]-62,72,44,'#ff7a1c',5)},
 acc_buyulu_sapka_y(c,i,t){tepe(i,(x,y)=>{for(let j=0;j<7;j++){const a=t*.9+j*TAU/7,X=x+Math.cos(a)*78,Y=y-40+Math.sin(a)*15-(j%3)*13;gl_(c,j%2?'#c89aff':'#ffe27a',X,Y,7+2*Math.sin(t*5+j),.75)}})},
 acc_buharli_kask_y(c,i,t){const k=KAFA[CH[i].no];buh(k[0]-6,k[1]-34)(c,i,t)},acc_buharli_sapka_y(c,i,t){const k=KAFA[CH[i].no];buh(k[0]-4,k[1]-44)(c,i,t)},acc_buharli_kuyruk_y:buh(-26,186),
 acc_kizil_anka_kuyrugu_y(c,i,t){kor(c,t,-34,206,96,74,'#ff9a2a',7)},acc_volkan_kuyrugu_y(c,i,t){kor(c,t,-34,176,46,60,'#ff7a1c',6)},acc_alevli_ejder_kuyrugu_y(c,i,t){kor(c,t,-34,204,48,58,'#ff7a1c',5)},
 acc_simsekli_kaplan_kuyrugu_y(c,i,t){simsekCiz(c,t,-30,172,100,80,'rgba(255,220,110,.55)','#fff')},acc_kozmik_kuyruk_y:yk('#c89aff',[[-14,196],[22,236],[52,250]]),acc_kristal_kuyrugu_y:yk(BZ,[[-22,190],[8,214],[40,244]]),
 acc_isik_kuyrugu_y(c,i,t){gl_(c,'#bfefff',10,212,70,.2+.07*Math.sin(t*2.6));pir(c,t,BZ,[[-18,190],[14,220],[44,246]],8)},acc_golge_kuyrugu_y(c,i,t){for(let j=0;j<6;j++){const q=(t*.45+j/6)%1;gl_(c,'#6a5aff',-20+j*17+Math.sin(t*2+j)*5,284-q*62,9+q*9,.34*(1-q))}},
 acc_elmas_gerdanlik_y:yk('#d8e4ff'),acc_elmas_yaka_y:yk('#d8e4ff'),acc_elmas_kolye_y:yk(BZ),acc_buzul_yakasi_y:yk(BZ,[[54,232],[92,248],[146,236],[118,268]]),acc_altin_zincir_y:yk(AL),acc_antik_misir_yakasi_y:yk(AL,[[62,246],[104,272],[146,250]]),acc_altin_aslan_yakasi_y:yk(AL,[[100,262],[128,252]]),
 acc_gokkusagi_yakasi_y:yk('#ffb0f0'),acc_sihirli_yaka_y:yk('#d09aff',[[70,240],[112,280],[136,246]]),acc_doga_yakasi_y:yk('#9cff8a'),acc_buyucu_yakasi_y:yk('#d09aff'),
 acc_ates_yakasi_y(c,i,t){kor(c,t,52,246,96,46,'#ff9a2a',6)},acc_aura_yakasi_y:par('#9adcff',108,242,62),acc_matris_yaka_y:par('#25d9ee',112,252,46),acc_cyber_yaka_y:par('#58b8ff',112,256,50),acc_filament_yaka_y:par('#d05aff',116,252,46),
 acc_elektrikli_plazma_yakasi_y(c,i,t){gl_(c,'#58b8ff',118,240,70,.18+.08*Math.sin(t*3.4));simsekCiz(c,t,60,222,90,36,'rgba(90,190,255,.55)','#fff')},acc_roket_yakasi_y:par('#ff8a3a',116,252,40)})}
// isik80 son
function aksIsik(c,i,P,t){const E=P.eq;for(const y of['t','s','y','h','g']){const f=IS[E[y]],r=RES[E[y]];if(!f||!hazir_(r)||y=='g'&&RES[E.h]&&RES[E.h].tam)continue;c.save();c.scale(P.qx??1,P.qy??1);c.translate(-AX,-AY);
  (y=='s'?ayakTr:y=='y'?yakaTr:kafaTr)(c,P);if(y=='g')c.translate((P.yx||0)*4.6,(P.yy||0)*3.3);c.globalCompositeOperation='lighter';f(c,i,t);c.restore()}}

/* ================= GÜÇ İKONLARI =================  r=50 birimlik daire içinde */
const GR={attack:['#ff8a3a','#c22a1a'],defense:['#58c8ff','#1a50c8'],sabotage:['#c87aff','#5a1aa8']};
const top_=(c,x,y,r)=>{c.save();c.translate(x,y);c.scale(r/58,r/58);c.drawImage(ballTex(.5),-64,-64);c.restore()};
const kafa_=(c,x,y,r,f)=>{oval(c,x,y,r,r);kon(c,f,4);c.fillStyle='#1a1026';for(const d of[-.35,.35]){oval(c,x+d*r,y-r*.1,r*.13,r*.2);c.fill()}c.lineWidth=r*.12;c.beginPath();c.arc(x,y+r*.1,r*.42,.4,Math.PI-.4);c.stroke()};
const kale_=(c,f)=>{c.beginPath();c.moveTo(-28,26);c.lineTo(-28,-22);c.lineTo(28,-22);c.lineTo(28,26);c.lineWidth=11;c.strokeStyle='#1a1026';c.lineCap=c.lineJoin='round';c.stroke();c.lineWidth=6;c.strokeStyle=f;c.stroke()};
const IK={
 pow_ates_topu(c){c.beginPath();c.moveTo(-34,14);c.bezierCurveTo(-30,-10,-14,-12,-16,-38);c.bezierCurveTo(4,-30,4,-16,10,-20);c.bezierCurveTo(16,-26,14,-34,18,-38);c.bezierCurveTo(40,-14,36,34,2,36);c.bezierCurveTo(-18,37,-34,30,-34,14);kon(c,lgr(c,0,-36,0,36,'#ffe45a','#ff8a1c','#e0301c'),4);top_(c,3,12,20)},
 pow_buz_sutu(c){top_(c,0,2,22);c.strokeStyle='#e8fbff';c.lineCap='round';for(const[w,s]of[[9,'#1a1026'],[4.5,'#dff8ff']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+.52,q=(r,o=0)=>[Math.cos(a+o)*r,2+Math.sin(a+o)*r];c.moveTo(...q(25));c.lineTo(...q(39));c.moveTo(...q(30,-.24));c.lineTo(...q(33));c.lineTo(...q(30,.24))}c.stroke()}},
 pow_gorunmez_top(c){c.globalAlpha*=.38;top_(c,0,0,28);c.globalAlpha/=.38;c.setLineDash([9,8]);c.lineWidth=4.5;c.strokeStyle='#fff';oval(c,0,0,31,31);c.stroke();c.setLineDash([])},
 pow_dev_top(c){top_(c,0,1,33);ok(c,-24,-24,-2.35);ok(c,25,26,.78)},
 pow_minik_top(c){top_(c,0,0,12);ok(c,-25,-25,.78);ok(c,25,25,-2.35);ok(c,25,-25,2.35);ok(c,-25,25,-.78)},
 pow_buz_kale(c){poly(c,-23,25,-23,-17,-8,-24,6,-15,23,-19,23,25);kon(c,lgr(c,0,-20,0,25,'#f2fdff','#7fd4ff'),3.5);c.lineWidth=2.5;c.strokeStyle='#fff';c.beginPath();c.moveTo(-14,-8);c.lineTo(-2,6);c.lineTo(-10,20);c.moveTo(8,-4);c.lineTo(16,12);c.stroke();kale_(c,'#fff')},
 pow_dev_kaleci(c){kafa_(c,0,6,25,'#ffd08a');ok(c,-25,-26,-2.35);ok(c,25,-26,-.78)},
 pow_klon_kaleci(c){c.globalAlpha*=.72;kafa_(c,13,-6,20,'#8ff0ff');c.globalAlpha/=.72;kafa_(c,-9,7,21,'#ffd08a')},
 pow_kucultme(c){kafa_(c,0,13,14,'#ffd08a');ok(c,-15,-20,1.57);ok(c,15,-20,1.57)},
 pow_ters_kontrol(c){for(const[y,d]of[[-14,1],[14,-1]]){c.save();c.translate(0,y);c.scale(d,1);poly(c,-30,-6,8,-6,8,-16,33,0,8,16,8,6,-30,6);kon(c,d>0?'#ffe95a':'#8ff07a',4);c.restore()}},
 pow_bomba(c){oval(c,-3,8,25,25);kon(c,rgr(c,-12,-2,34,'#6a6a88','#1c1a2e'),4);c.beginPath();c.moveTo(13,-10);c.quadraticCurveTo(18,-28,28,-26);c.lineWidth=8;c.strokeStyle='#1a1026';c.stroke();c.lineWidth=4;c.strokeStyle='#e0c08a';c.stroke();yildiz(c,29,-27,12,'#ffd23f',2);c.fillStyle='rgba(255,255,255,.6)';oval(c,-13,-3,7,4,-.6);c.fill()},
 pow_zaman_yavaslat(c){oval(c,0,2,29,29);kon(c,'#f4f0ff',6);c.lineWidth=5;c.strokeStyle='#5a1aa8';c.lineCap='round';c.beginPath();c.moveTo(0,-14);c.lineTo(0,2);c.lineTo(12,10);c.stroke();c.lineWidth=3;c.beginPath();for(let k=0;k<12;k++){const a=k*Math.PI/6;c.moveTo(Math.cos(a)*24,2+Math.sin(a)*24);c.lineTo(Math.cos(a)*21,2+Math.sin(a)*21)}c.stroke()}};
function ok(c,x,y,a){c.save();c.translate(x,y);c.rotate(a);poly(c,-10,-4.5,1,-4.5,1,-11,13,0,1,11,1,4.500,-10,4.500);kon(c,'#fff',3.5);c.restore()}
const IKC={};
function gucIkon(id){if(IKC[id])return IKC[id];const[k,c]=cvs(160,160);c.translate(80,80);c.scale(1.5,1.5);const t=(EKO&&EKO.db.getPower(id).category)||'attack',[a,b]=GR[t];oval(c,0,0,47,47);c.lineWidth=7;c.strokeStyle='#140b2e';c.stroke();c.fillStyle=lgr(c,0,-47,0,47,a,b);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.ellipse(0,-21,38,22,0,0,TAU);c.fill();c.lineWidth=2.5;c.strokeStyle='rgba(255,255,255,.55)';oval(c,0,0,43,43);c.stroke();IK[id](c);return IKC[id]=k}
/* Para, elmas ve kazı kazan simgeleri: 100 birimlik kare, merkez 0,0 */
const SIM={
 altin(c){oval(c,0,3,34,34);kon(c,'#b8640c',5);oval(c,0,0,34,34);kon(c,rgr(c,-10,-12,52,'#fff3a8','#ffc928','#e08a10'),4);yildiz(c,0,1,19,'#fff0a0',2)},
 kese(c){for(const[x,y]of[[-20,15],[20,15],[0,-14]]){c.save();c.translate(x,y);c.scale(.66,.66);SIM.altin(c);c.restore()}},
 sandik(c){poly(c,-38,-8,-32,-30,32,-30,38,-8);kon(c,lgr(c,0,-30,0,-8,'#b87a3a','#8a5020'),4);poly(c,-34,-10,34,-10,30,32,-30,32);kon(c,lgr(c,0,-10,0,32,'#a8662a','#6a3a14'),4);c.fillStyle='#ffd23f';for(const x of[-22,16])c.fillRect(x,-29,7,60);oval(c,0,-6,10,10);kon(c,'#ffe27a',3.5)},
 elmas(c){poly(c,-22,-28,22,-28,38,-8,0,36,-38,-8);kon(c,lgr(c,-30,-28,30,36,'#c8fbff','#3fc0ff','#5a5aff'),4.5);c.lineWidth=2.6;c.strokeStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(-38,-8);c.lineTo(38,-8);c.moveTo(-22,-28);c.lineTo(-12,-8);c.lineTo(0,36);c.lineTo(12,-8);c.lineTo(22,-28);c.moveTo(-12,-8);c.lineTo(0,-28);c.lineTo(12,-8);c.stroke()},
 aksesuar(c){c.save();c.scale(.72,.72);for(const x of[-24,24]){oval(c,x,0,21,19);kon(c,'#25d9ee',6)}c.beginPath();c.moveTo(-4,-3);c.lineTo(4,-3);c.moveTo(-45,-4);c.lineTo(-52,-12);c.moveTo(45,-4);c.lineTo(52,-12);c.stroke();c.fillStyle='rgba(255,255,255,.8)';for(const x of[-31,17]){oval(c,x,-7,6,4,-.5);c.fill()}c.restore()},
 karakter(c){kafa_(c,0,2,31,'#ffc98a');c.beginPath();c.moveTo(-31,-6);c.quadraticCurveTo(-26,-42,4,-38);c.quadraticCurveTo(34,-34,31,-6);c.quadraticCurveTo(10,-20,-31,-6);kon(c,'#5a3420',4)},
 yildiz(c){yildiz(c,0,3,39,rgr(c,0,-6,44,'#fff6b0','#ff9cf0','#b83cff'),4.5)},
 taraftar(c){for(const[x,y,r]of[[-19,4,14],[19,4,14],[0,-4,17]]){c.beginPath();c.ellipse(x,y+r*2.1,r*1.35,r*1.2,0,Math.PI,0);c.closePath();kon(c,'#ff5aa0',4);oval(c,x,y,r,r);kon(c,'#ffd0a0',4)}}};
const SMC={};
const SGI={altin:'para',kese:'yigin',sandik:'sandik',elmas:'elmas3',aksesuar:'tac'};
function simge(n,px=96){const k=n+px;if(SMC[k])return SMC[k];const[a,c]=cvs(px,px);c.translate(px/2,px/2);c.scale(px/100,px/100);const im=GI[SGI[n]];let tam=true;
 if(im){const s=94/Math.max(im.width,im.height);c.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s)}
 else if(n=='karakter'||n=='yildiz'){const y=n=='yildiz',i=CH.findIndex(q=>q.ad==(y?'Yıldırım':'Aslan'));c.beginPath();c.roundRect(-33,-46,66,92,9);kon(c,y?'#ff9cf0':'#ffe27a',5);c.beginPath();c.roundRect(-27,-40,54,80,6);c.fillStyle=rgr(c,0,0,52,'#ffffff',[.5,y?'#c03cf0':'#f0a01c'],[1,y?'#4a1080':'#8a4a08']);c.fill();c.save();c.clip();tam=drawChar(c,i,0,38,.24,1,{still:1},0);c.restore()}
 else{SIM[n](c);tam=!SGI[n]}if(tam)SMC[k]=a;return a}
// Şapka takılıyken başın tepesi (sprite birimi, tabandan)
const tepeY=(i,E)=>{const r=E&&RES[E.h],im=r&&aim(r.n);if(!im)return 0;const q=yerles_(r,i);return AY-q.cy+q.my*q.s*(q.k||1)+4};

/* ================= RESİMLİ AKSESUARLAR (a/<no>.webp) =================
   Çizim sırası: kuyruk → açık şapkanın arkası → karakter → krampon → yaka → kafa → şapka. Yaka ve krampon böylece çenenin altında kalır. */
const AIM={};
function aim(n){if(AIM[n]!==undefined)return AIM[n];AIM[n]=null;fetch('a/'+n+'.webp').then(r=>r.blob()).then(b=>{const im=new Image();im.onload=()=>AIM[n]=im;im.src=URL.createObjectURL(b)}).catch(()=>{delete AIM[n]});return null}
const R_=(n,yer,o)=>({n,yer,...o}),hazir_=r=>{const a=aim(r.n),b=!r.o||aim(r.n+'f'),d=!r.agiz||aim(r.n+'b');return a&&b&&d};
/* b: resimde karaktere oturan iki uç (piksel: sol x,y, sağ x,y) · o: ayrı ön katmanı var · f: ek ölçek · d: kaydırma · goz: göz hizasına oturur · tam: bütün başı kaplar · bas: saçı silmez */
const RES={
 // yeni80: araclar/aks80.py üretir
 acc_siber_kulaklik_y:R_(86,'h',{b:[20, 203, 285, 180],o:0,f:1.04,d:[0, 0],goz:1,bas:1}),
 acc_buz_kristali_krampon_y:R_(87,'s',{b:[8, 112, 292, 166],o:1,f:1,d:[0, 0]}),
 acc_kizil_anka_kuyrugu_y:R_(88,'t',{w:130,u:0.017,v:0.63,f:1,a:0}),
 acc_matris_yaka_y:R_(89,'y',{b:[28, 62, 285, 62],o:1,f:1.15,d:[0, 0]}),
 acc_faraon_taci_y:R_(90,'h',{b:[26, 130, 264, 120],o:1,f:1.02,d:[0, 0]}),
 acc_simsekli_kaplan_kuyrugu_y:R_(91,'t',{w:122,u:0.033,v:0.694,f:1,a:0}),
 acc_yarasa_vampir_yakasi_y:R_(92,'y',{b:[85, 110, 215, 110],o:1,f:1,d:[0, 0]}),
 acc_kanatli_krampon_y:R_(93,'s',{b:[22, 150, 295, 200],o:1,f:1,d:[0, 0]}),
 acc_boynuzlu_viking_migferi_y:R_(94,'h',{b:[70, 168, 245, 165],o:1,f:1,d:[0, 0],goz:1}),
 acc_elmas_gerdanlik_y:R_(95,'y',{b:[18, 80, 282, 80],o:1,f:1.15,d:[0, 0]}),
 acc_siber_kabuto_y:R_(96,'h',{b:[88, 208, 262, 200],o:1,f:0.95,d:[0, 0],goz:1}),
 acc_foton_krampon_y:R_(97,'s',{b:[8, 112, 292, 166],o:1,f:1,d:[0, 0]}),
 acc_kozmik_kuyruk_y:R_(98,'t',{w:122,u:0.027,v:0.697,f:1,a:0}),
 acc_altin_aslan_yakasi_y:R_(99,'y',{b:[92, 95, 208, 95],o:1,f:0.82,d:[0, 0]}),
 acc_buharli_kask_y:R_(100,'h',{b:[42, 160, 280, 148],o:1,f:1.05,d:[0, 0]}),
 acc_meka_kol_kuyruk_y:R_(101,'t',{w:122,u:0.047,v:0.633,f:1,a:0}),
 acc_buzul_yakasi_y:R_(102,'y',{b:[80, 28, 220, 28],o:1,f:0.95,d:[0, 0]}),
 acc_catlak_lav_krampon_y:R_(103,'s',{b:[8, 112, 292, 166],o:1,f:1,d:[0, 0]}),
 acc_saray_sarigi_y:R_(104,'h',{b:[40, 255, 280, 235],o:1,f:1,d:[0, 0]}),
 acc_filament_yaka_y:R_(105,'y',{b:[38, 95, 262, 95],o:1,f:1.15,d:[0, 0]}),
 acc_elmas_tac_y:R_(106,'h',{b:[35, 205, 265, 205],o:0,f:1,d:[0, -6],bas:1}),
 acc_elmas_krampon_y:R_(107,'s',{b:[8, 112, 292, 166],o:1,f:1,d:[0, 0]}),
 acc_kristal_kuyrugu_y:R_(108,'t',{w:124,u:0.033,v:0.723,f:1,a:0}),
 acc_elmas_yaka_y:R_(109,'y',{b:[52, 50, 248, 50],o:1,f:1.05,d:[0, 0]}),
 acc_kraliyet_kaski_y:R_(110,'h',{b:[75, 200, 250, 185],o:0,f:0.95,d:[0, 0],goz:1,tam:1}),
 acc_isik_kuyrugu_y:R_(111,'t',{w:130,u:0.017,v:0.647,f:1,a:0.1}),
 acc_gokkusagi_yakasi_y:R_(112,'y',{b:[20, 85, 280, 85],o:1,f:1.15,d:[0, 7]}),
 acc_yildizli_krampon_y:R_(113,'s',{b:[8, 112, 292, 166],o:1,f:1,d:[0, 0]}),
 acc_buyulu_sapka_y:R_(114,'h',{b:[40, 165, 240, 160],o:0,f:1.04,d:[0, -13]}),
 acc_aura_yakasi_y:R_(115,'y',{b:[45, 95, 258, 95],o:1,f:1.15,d:[0, 0]}),
 acc_siber_alinlik_y:R_(116,'h',{b:[98, 95, 296, 80],o:1,f:1.04,d:[0, 0],goz:1,bas:1}),
 acc_plazma_krampon_y:R_(117,'s',{b:[8, 112, 292, 166],o:1,f:1,d:[0, 0]}),
 acc_volkan_kuyrugu_y:R_(118,'t',{w:124,u:0.033,v:0.83,f:1,a:0}),
 acc_cyber_yaka_y:R_(119,'y',{b:[58, 50, 235, 50],o:1,f:1,d:[0, 0]}),
 acc_buharli_sapka_y:R_(120,'h',{b:[45, 170, 285, 165],o:0,f:1,d:[0, 0]}),
 acc_kar_kutup_kuyrugu_y:R_(121,'t',{w:130,u:0.033,v:0.617,f:1,a:0.1}),
 acc_antik_misir_yakasi_y:R_(122,'y',{b:[82, 30, 220, 30],o:1,f:0.92,d:[0, 0]}),
 acc_altin_ejder_krampon_y:R_(123,'s',{b:[15, 140, 296, 190],o:1,f:1,d:[0, 0]}),
 acc_seytan_boynuzu_y:R_(124,'h',{b:[40, 215, 262, 205],o:0,f:1,d:[0, 0],bas:1}),
 acc_doga_yakasi_y:R_(125,'y',{b:[48, 75, 252, 75],o:1,f:1.1,d:[0, 0]}),
 acc_neon_siber_kask_y:R_(126,'h',{b:[22, 160, 270, 145],o:1,f:1.05,d:[0, 0],goz:1}),
 acc_zehirli_toksik_krampon_y:R_(127,'s',{b:[8, 129, 292, 183],o:1,f:1,d:[0, 0]}),
 acc_rakun_kuyrugu_y:R_(128,'t',{w:122,u:0.027,v:0.742,f:1,a:0}),
 acc_kurk_yaka_y:R_(129,'y',{b:[105, 65, 205, 65],o:1,f:0.8,d:[0, 0]}),
 acc_altin_faraon_basligi_y:R_(130,'h',{b:[26, 128, 262, 118],o:1,f:1.02,d:[0, 0]}),
 acc_buharli_kuyruk_y:R_(131,'t',{w:116,u:0.1,v:0.592,f:1,a:0}),
 acc_celik_dikenli_yaka_y:R_(132,'y',{b:[45, 75, 262, 85],o:1,f:1.14,d:[0, 0]}),
 acc_kaplan_krampon_y:R_(133,'s',{b:[8, 112, 292, 166],o:1,f:1,d:[0, 0]}),
 acc_mavi_kopekbaligi_sapkasi_y:R_(134,'h',{b:[72, 222, 252, 196],o:1,f:1,d:[0, 0]}),
 acc_elektrikli_plazma_yakasi_y:R_(135,'y',{b:[38, 70, 250, 90],o:1,f:1.15,d:[0, 0]}),
 acc_sovalye_migferi_y:R_(136,'h',{b:[75, 175, 258, 165],o:0,f:0.95,d:[0, 0],goz:1,tam:1}),
 acc_yildiz_krampon_y:R_(137,'s',{b:[8, 132, 292, 186],o:1,f:1,d:[0, 0]}),
 acc_alevli_ejder_kuyrugu_y:R_(138,'t',{w:126,u:0.033,v:0.373,f:1,a:0.25}),
 acc_sihirli_yaka_y:R_(139,'y',{b:[90, 30, 236, 35],o:1,f:0.95,d:[0, 0]}),
 acc_kovboy_sapkasi_y:R_(140,'h',{b:[45, 130, 255, 135],o:0,f:1,d:[0, -7]}),
 acc_kurt_kuyrugu_y:R_(141,'t',{w:126,u:0.027,v:0.378,f:1,a:0.25}),
 acc_inci_kolye_y:R_(142,'y',{b:[40, 75, 250, 75],o:1,f:1.1,d:[0, 0]}),
 acc_celik_krampon_y:R_(143,'s',{b:[8, 132, 292, 186],o:1,f:1,d:[0, 0]}),
 acc_kedi_kulaklari_y:R_(144,'h',{b:[58, 190, 243, 185],o:0,f:.92,d:[0, 0],bas:1}),
 acc_ates_yakasi_y:R_(145,'y',{b:[58, 130, 245, 130],o:1,f:1.15,d:[0, 0]}),
 acc_korsan_bere_y:R_(146,'h',{b:[85, 160, 288, 128],o:1,f:1.02,d:[0, 0]}),
 acc_ates_krampon_y:R_(147,'s',{b:[8, 150, 292, 204],o:1,f:1,d:[0, 0]}),
 acc_yilan_kuyrugu_y:R_(148,'t',{w:118,u:0.04,v:0.777,f:1,a:0}),
 acc_kral_yakasi_y:R_(149,'y',{b:[105, 60, 228, 58],o:1,f:0.85,d:[0, 0]}),
 acc_uzay_kaski_y:R_(150,'h',{b:[8, 170, 280, 160],o:0,f:1.25,d:[0, 0],goz:1,tam:1}),
 acc_kizil_tilki_kuyrugu_y:R_(151,'t',{w:126,u:0.017,v:0.385,f:1,a:0.25}),
 acc_zirh_yakasi_y:R_(152,'y',{b:[90, 22, 240, 50],o:1,f:0.95,d:[0, 0]}),
 acc_gokkusagi_krampon_y:R_(153,'s',{b:[8, 112, 292, 166],o:1,f:1,d:[0, 0]}),
 acc_aslan_sapkasi_y:R_(154,'h',{b:[30, 150, 275, 142],o:0,f:1.2,d:[0, 0],goz:1,tam:1}),
 acc_elmas_kolye_y:R_(155,'y',{b:[25, 90, 270, 95],o:1,f:1.1,d:[0, 0]}),
 acc_samuray_kaski_y:R_(156,'h',{b:[88, 165, 252, 158],o:1,f:0.95,d:[0, 0]}),
 acc_neon_krampon_y:R_(157,'s',{b:[8, 132, 292, 186],o:1,f:1,d:[0, 0]}),
 acc_golge_kuyrugu_y:R_(158,'t',{w:116,u:0.967,v:0.271,f:0,a:0.35}),
 acc_buyucu_yakasi_y:R_(159,'y',{b:[95, 110, 255, 100],o:1,f:0.92,d:[0, 0]}),
 acc_kralice_taci_y:R_(160,'h',{b:[30, 215, 270, 215],o:0,f:1,d:[0, -6],bas:1}),
 acc_kedi_kuyrugu_y:R_(161,'t',{w:118,u:0.05,v:0.62,f:1,a:0}),
 acc_roket_yakasi_y:R_(162,'y',{b:[75, 40, 245, 45],o:1,f:0.95,d:[0, 0]}),
 acc_sivri_buzul_krampon_y:R_(163,'s',{b:[8, 134, 292, 188],o:1,f:1,d:[0, 0]}),
 acc_panda_sapkasi_y:R_(164,'h',{b:[12, 140, 288, 135],o:0,f:1.3,d:[0, 0],goz:1,tam:1}),
 acc_altin_zincir_y:R_(165,'y',{b:[50, 90, 255, 90],o:1,f:1.1,d:[0, 0]}),
 // yeni80 son
 acc_kar_tanesi_beresi:R_(0,'h',{b:[30.5, 234.0, 252.1, 171.0],o:1,f:1,d:[0, 0]}),
 acc_buzul_krampon:R_(1,'s',{b:[24.0, 168.0, 297.0, 190.4],o:1,f:1,d:[0, -22]}),
 acc_kar_tilkisi:R_(2,'t',{w:122,u:1,v:0.3,f:0,a:0.25}),
 acc_kis_atkisi:R_(3,'y',{b:[42.0, 35.3, 243.0, 64.7],o:1,f:1,d:[0, 0]}),
 acc_noel_sapkasi:R_(4,'h',{b:[87.0, 192.4, 291.0, 132.8],o:1,f:1.04,d:[0, 0]}),
 acc_kardan_adam_kuyrugu:R_(5,'t',{w:122,u:0.92,v:0.1,f:0,a:0.75}),
 acc_kutup_parka:R_(6,'y',{b:[87.0, 67.5, 240.0, 95.0],o:1,f:1,d:[0, 0]}),
 acc_yilbasi_kramponu:R_(7,'s',{b:[3.0, 145.8, 297.0, 177.4],o:1,f:1,d:[0, 0]}),
 acc_kardan_adam_basligi:R_(8,'h',{b:[13.1, 192.0, 251.5, 180.0],o:0,f:1.16,d:[0, 8],goz:1,tam:1}),
 acc_buz_kralicesi:R_(9,'y',{b:[111.0, 137.5, 204.0, 137.5],o:1,f:0.8,d:[0, 0]}),
 acc_osmanli_fesi:R_(10,'h',{b:[12.0, 234.5, 294.0, 188.8],o:0,f:0.93,d:[0, -8]}),
 acc_ejder_krampon:R_(11,'s',{b:[12.0, 136.9, 297.0, 188.8],o:1,f:1,d:[0, 0]}),
 acc_sincap_kuyrugu:R_(12,'t',{w:112,u:0.96,v:0.9,f:0,a:0}),
 acc_antik_yaka:R_(13,'y',{b:[96.0, 22.9, 231.0, 29.8],o:1,f:0.77,d:[0, 0]}),
 acc_havaci_basligi:R_(14,'h',{b:[12.6, 159.0, 239.4, 126.0],o:1,f:1.05,d:[0, 0]}),
 acc_meka_kuyruk:R_(15,'t',{w:104,u:0.98,v:0.86,f:0,a:0}),
 acc_sporcu_yakasi:R_(16,'y',{b:[75.0, 20.7, 252.0, 46.6],o:1,f:1,d:[0, 0]}),
 acc_korsan_kramponu:R_(17,'s',{b:[12.0, 137.5, 297.0, 182.5],o:1,f:1,d:[0, 0]}),
 acc_ninja_bandanasi:R_(18,'h',{b:[81.0, 113.4, 294.0, 89.9],o:1,f:1,d:[0, 0],bas:1}),
 acc_sovalye_yakasi:R_(19,'y',{b:[84.0, 25.2, 243.0, 50.4],o:1,f:0.95,d:[0, 0]}),
 acc_meksika_sapkasi:R_(20,'h',{b:[57.0, 152.2, 243.0, 118.1],o:0,f:1,d:[0, -7]}),
 acc_seker_krampon:R_(21,'s',{b:[3.0, 109.0, 297.0, 170.0],o:1,f:1,d:[0, 0]}),
 acc_akrep_kuyrugu:R_(22,'t',{w:108,u:0.95,v:0.75,f:0,a:0}),
 acc_yilbasi_atkisi:R_(23,'y',{b:[51.0, 35.5, 240.0, 38.5],o:1,f:1,d:[0, 0]}),
 acc_dalgic_basligi:R_(24,'h',{b:[48.5, 120.0, 244.8, 120.0],o:0,f:1.04,d:[0, 0],goz:1,tam:1}),
 acc_plazma_kuyruk:R_(25,'t',{w:112,u:0.2,v:0.08,f:1,a:0.7}),
 acc_prens_yakasi:R_(26,'y',{b:[120.0, 79.6, 222.0, 79.6],o:1,f:0.74,d:[0, 0]}),
 acc_yaris_kramponu:R_(27,'s',{b:[27.0, 120.6, 297.0, 190.2],o:1,f:1,d:[0, 0]}),
 acc_kopekbaligi:R_(28,'h',{b:[178,300,458,300],o:1,f:1,d:[0,0],tam:1,agiz:[174, 354, 194, 304, 224, 254, 262, 218, 310, 197, 358, 190, 406, 192, 436, 202, 456, 221, 462, 254, 456, 315, 442, 376, 422, 426, 410, 451, 380, 472, 338, 481, 302, 477, 264, 459, 224, 429, 194, 395]}),
 acc_taktik_yaka:R_(29,'y',{b:[72.0, 21.0, 243.0, 52.4],o:1,f:0.92,d:[0, 0]}),
 acc_faraon_basligi:R_(30,'h',{b:[24.9, 138.0, 227.1, 111.0],o:1,f:1.02,d:[0, 0]}),
 acc_buharli_krampon:R_(31,'s',{b:[18.0, 139.2, 297.0, 192.0],o:1,f:1,d:[0, 0]}),
 acc_anka_kuyrugu:R_(32,'t',{w:196,u:0.6,v:0.95,f:0,a:0}),
 acc_samuray_yakasi:R_(33,'y',{b:[123.0, 32.5, 231.0, 36.5],o:1,f:0.76,d:[0, 0]}),
 acc_dedektif_sapkasi:R_(34,'h',{b:[33.0, 163.5, 258.0, 149.0],o:0,f:1,d:[0, 2]}),
 acc_kutup_kuyrugu:R_(35,'t',{w:122,u:0.98,v:0.35,f:0,a:0.25}),
 acc_papyonlu_yaka:R_(36,'y',{b:[84.0, 18.8, 228.0, 28.2],o:1,f:0.92,d:[0, 0]}),
 acc_toksik_krampon:R_(37,'s',{b:[3.0, 116.5, 297.0, 183.7],o:1,f:1,d:[0, 0]}),
 acc_sef_sapkasi:R_(38,'h',{b:[72.0, 225.4, 255.0, 205.8],o:1,f:1,d:[0, 0]}),
 acc_gladyator_yakasi:R_(39,'y',{b:[111.0, 21.2, 219.0, 29.7],o:1,f:0.78,d:[0, 0]}),
 acc_soytari_sapkasi:R_(40,'h',{b:[72.0, 226.1, 288.0, 190.5],o:1,f:1,d:[0, 3]}),
 acc_yildirim_krampon:R_(41,'s',{b:[24.0, 109.0, 291.0, 170.0],o:1,f:1,d:[0, 0]}),
 acc_gokkusagi_kuyrugu:R_(42,'t',{w:128,u:0.98,v:0.35,f:0,a:0.25}),
 acc_havaci_yakasi:R_(43,'y',{b:[102.0, 56.4, 222.0, 61.1],o:1,f:0.84,d:[0, 0]}),
 acc_siber_kask:R_(44,'h',{b:[21.0, 174.2, 291.0, 163.7],o:0,f:1.06,d:[0, 0],goz:1}),
 acc_dino_kuyrugu:R_(45,'t',{w:126,u:0.06,v:0.2,f:1,a:0.6}),
 acc_vampir_yakasi:R_(46,'y',{b:[111.0, 125.8, 216.0, 121.0],o:1,f:0.82,d:[0, 0]}),
 acc_gizli_krampon:R_(47,'s',{b:[21.0, 122.0, 294.0, 190.3],o:1,f:1,d:[0, 0]}),
 acc_maceraci_sapkasi:R_(48,'h',{b:[48.0, 144.8, 264.0, 152.0],o:0,f:1,d:[0, -3]}),
 acc_plazma_yakasi:R_(49,'y',{b:[36.0, 73.8, 264.0, 69.7],o:1,f:1.2,d:[0, 0]}),
 acc_viking_migferi:R_(50,'h',{b:[45.0, 214.9, 273.0, 204.0],o:0,f:1.02,d:[0, 0]}),
 acc_buz_kramponu:R_(51,'s',{b:[12.0, 121.0, 294.0, 189.0],o:1,f:1,d:[0, 0]}),
 acc_elektrik_kuyrugu:R_(52,'t',{w:126,u:0.1,v:0.3,f:1,a:0.45}),
 acc_siber_yaka:R_(53,'y',{b:[72.0, 39.5, 252.0, 49.4],o:1,f:1,d:[0, 0]}),
 acc_buyucu_sapkasi:R_(54,'h',{b:[54.0, 188.7, 264.0, 161.1],o:1,f:1,d:[0, 0]}),
 acc_robot_kuyrugu:R_(55,'t',{w:116,u:0.05,v:0.12,f:1,a:0.8}),
 acc_aslan_yakasi:R_(56,'y',{b:[108.0, 107.1, 228.0, 107.1],o:1,f:0.84,d:[0, 0]}),
 acc_altin_krampon:R_(57,'s',{b:[15.0, 123.5, 291.0, 185.2],o:1,f:1,d:[0, 0]}),
 acc_stil_sapka:R_(58,'h',{b:[57.0, 155.7, 282.0, 150.4],o:1,f:1,d:[0, 0]}),
 acc_dikenli_yaka:R_(59,'y',{b:[48.0, 60.5, 267.0, 53.8],o:1,f:1.14,d:[0, 0]}),
 acc_altin_kral_taci:R_(60,'h',{b:[39.0, 203.6, 261.0, 203.6],o:1,f:1,d:[0, -6],bas:1}),
 acc_siber_krampon:R_(61,'s',{b:[21.0, 126.4, 294.0, 189.5],o:1,f:1,d:[0, 0]}),
 acc_ejderha_kuyrugu:R_(62,'t',{w:130,u:0.08,v:0.22,f:1,a:0.7}),
 acc_super_yaka:R_(63,'y',{b:[126.0, 99.8, 228.0, 95.5],o:1,f:0.78,d:[0, 0]}),
 acc_korsan_sapkasi:R_(64,'h',{b:[72.0, 160.1, 252.0, 142.7],o:1,f:0.98,d:[0, 0]}),
 acc_kaplan_kuyrugu:R_(65,'t',{w:118,u:0.06,v:0.12,f:1,a:0.8}),
 acc_taraftar_atkisi:R_(66,'y',{b:[49.0, 45.0, 214.1, 48.0],o:1,f:1,d:[0, 0]}),
 acc_lav_kramponu:R_(67,'s',{b:[3.0, 104.0, 294.0, 173.2],o:1,f:1,d:[0, 0]}),
 acc_dj_kulakligi:R_(68,'h',{b:[15.0, 177.1, 291.0, 152.5],o:0,f:1.04,d:[0, 0],goz:1,bas:1}),
 acc_kraliyet_yakasi:R_(69,'y',{b:[84.0, 16.0, 237.0, 10.0],o:1,f:0.95,d:[0, 0]}),
 acc_toprak_saha:R_(70,'s',{b:[21.0, 122.0, 294.0, 190.3],o:1,f:1,d:[0, 0]}),
 acc_ruzgar_taban:R_(71,'s',{b:[15.0, 123.5, 291.0, 185.2],o:1,f:1,d:[0, 0]}),
 acc_volkan_krampon:R_(72,'s',{b:[24.0, 109.0, 291.0, 170.0],o:1,f:1,d:[0, 0]}),
 acc_kuyruklu_yildiz:R_(73,'s',{b:[21.0, 126.4, 294.0, 189.5],o:1,f:1,d:[0, 0]}),
 acc_tilki_kuyrugu:R_(74,'t',{w:122,u:1,v:0.3,f:0,a:0.25}),
 acc_anka_tuyu:R_(75,'t',{w:196,u:0.6,v:0.95,f:0,a:0}),
 acc_ip_kuyruk:R_(76,'t',{w:88,u:0.95,v:0.87,f:0,a:0}),
 acc_karadelik:R_(77,'t',{w:150,u:0.5,v:0.5,f:0,a:0,don:1.4,d:[-26,-60]}),
 acc_taraftar_bayragi:R_(78,'h',{b:[121, 323.4, 334, 299.9],o:1,f:1,d:[0, 0],bas:1}),
 acc_kaptan_bandi:R_(79,'h',{b:[81.0, 113.4, 294.0, 89.9],o:1,f:1,d:[0, 0],bas:1}),
 acc_ejder_boynuzu:R_(80,'h',{b:[81, 263.4, 294, 239.9],o:1,f:1,d:[0, 0],bas:1}),
 acc_firtina_taci:R_(81,'h',{b:[39.0, 203.6, 261.0, 203.6],o:1,f:1,d:[0, -6],bas:1}),
 acc_toz_gozlugu:R_(82,'g',{b:[170,78,282,78],f:1,d:[0,0]}),
 acc_neon_vizor:R_(83,'g',{b:[170,78,282,78],f:1,d:[0,0]}),
 acc_sahin_mercegi:R_(84,'g',{b:[170,78,282,78],f:1,d:[0,0]}),
 acc_tutulma:R_(85,'g',{b:[170,78,282,78],f:1,d:[0,0]})};
// Çenenin en alt noktası (karakter no'suna göre)
const CENE={0: 240.0, 1: 239.0, 2: 240.0, 3: 241.0, 4: 239.0, 5: 281.0, 6: 229.0, 7: 230.0, 8: 246.0, 9: 241.0, 10: 248.0, 11: 249.0, 12: 241.0, 13: 241.0, 14: 260.0, 15: 235.0, 16: 234.0, 17: 236.0, 18: 235.0, 19: 286.0, 20: 246.0, 21: 245.0, 22: 274.0, 23: 246.0, 24: 250.0, 25: 247.0, 26: 252.0, 27: 240.0, 28: 238.0, 29: 244.0, 30: 276.0, 32: 258.0, 33: 257.0, 35: 238.0, 36: 244.0, 37: 233.0, 38: 236.0, 39: 236.0, 40: 245.0, 41: 232.0};
/* Şapkanın oturduğu eğri: sol x,y, orta x,y, sağ x,y (karakter no'suna göre) */
const KAFA={0: [63.0, 132.0, 130.0, 121.0, 191.0, 124.0], 1: [60.0, 156.0, 122.0, 133.0, 197.0, 138.0], 2: [60.0, 140.0, 125.0, 126.0, 198.0, 136.0], 3: [44.0, 134.0, 128.0, 116.0, 202.0, 126.0], 4: [54.0, 130.0, 125.0, 113.0, 196.0, 118.0], 5: [60.0, 131.0, 125.0, 118.0, 199.0, 120.0], 6: [54.0, 125.0, 125.0, 110.0, 197.0, 117.0], 7: [67.0, 138.0, 125.0, 111.0, 198.0, 120.0], 8: [62.0, 136.0, 125.0, 117.0, 198.0, 121.0], 9: [58.0, 118.0, 130.0, 102.0, 204.0, 112.0], 10: [58.0, 151.0, 125.0, 138.0, 196.0, 142.0], 11: [46.0, 106.0, 125.0, 90.0, 206.0, 98.0], 12: [55.0, 138.0, 125.0, 124.0, 198.0, 133.0], 13: [55.0, 134.0, 125.0, 122.0, 200.0, 131.0], 14: [52.0, 142.0, 125.0, 116.0, 196.0, 126.0], 15: [62.0, 130.0, 125.0, 122.0, 195.0, 127.0], 16: [45.0, 117.0, 120.0, 100.0, 197.0, 112.0], 17: [54.0, 122.0, 128.0, 117.0, 204.0, 120.0], 18: [56.0, 126.0, 125.0, 112.0, 198.0, 121.0], 19: [66.0, 140.0, 125.0, 117.0, 190.0, 122.0], 20: [64.0, 130.0, 128.0, 113.0, 196.0, 122.0], 21: [66.0, 158.0, 122.0, 130.0, 188.0, 131.0], 22: [44.0, 124.0, 130.0, 98.0, 206.0, 114.0], 23: [54.0, 124.0, 125.0, 111.0, 200.0, 118.0], 24: [42.0, 128.0, 125.0, 107.0, 208.0, 122.0], 25: [56.0, 130.0, 125.0, 111.0, 202.0, 121.0], 26: [65.0, 157.0, 126.0, 123.0, 192.0, 145.0], 27: [60.0, 146.0, 125.0, 126.0, 194.0, 132.0], 28: [47.0, 141.0, 122.0, 117.0, 203.0, 124.0], 29: [61.0, 147.0, 125.0, 122.0, 193.0, 132.0], 30: [52.0, 120.0, 128.0, 104.0, 202.0, 112.0], 32: [66.0, 142.0, 128.0, 131.0, 196.0, 140.0], 33: [46.0, 122.0, 120.0, 102.0, 198.0, 114.0], 35: [66.0, 134.0, 125.0, 123.0, 198.0, 133.0], 36: [50.0, 112.0, 125.0, 94.0, 203.0, 104.0], 37: [62.0, 128.0, 125.0, 109.0, 207.0, 121.0], 38: [59.0, 119.0, 125.0, 101.0, 194.0, 112.0], 39: [62.0, 139.0, 125.0, 125.0, 192.0, 132.0], 40: [66.0, 122.0, 125.0, 99.0, 201.0, 107.0], 41: [66.0, 128.0, 125.0, 107.0, 194.0, 119.0]};
// Başın tepesi (saç dahil) ve başın üstünden geçen bantların iç kemeri (resim pikseli): bant başa değecek kadar basılır
const TEPE={0:56,1:39,2:42,3:31,4:54,5:35,6:40,7:43,8:23,9:29,10:65,11:66,12:66,13:58,14:53,15:51,16:44,17:39,18:62,19:31,20:34,21:43,22:62,23:67,24:52,25:40,26:17,27:35,28:48,29:33,30:67,32:45,33:72,35:35,36:39,37:52,38:54,39:30,40:26,41:18},KEMER={144:72,86:50,68:38,124:119};
// Kendi şapkası olanlar taç takınca şapkasını çıkarır
const SPK=new Set([3,5,8,19,20,21,26,27,29,32,35,40,41]),TAC=new Set([60,81,106,160]);
// Yaka: deliği boynun ortasına oturur, genişliği boynu sarar, boyu kramponu kapatmayacak kadar basılır (q.k: dikey oran)
const YB={x:115,y:224,w:78,alt:276,en:122};
function yakaYer(r){const[x0,y0,x1,y1]=r.b,im=aim(r.n),W=im?im.width:300,H=im?im.height:240,my=(y0+y1)/2;let s=Math.min(YB.w*r.f/Math.hypot(x1-x0,y1-y0),(r.en||YB.en)/W);const D=(r.alt||YB.alt)-YB.y-r.d[1],h=(H-my)*s;let k=clamp(D/h,.74,1);if(h*k>D){const e=Math.max(D/(h*k),.86);s*=e}
 return{s,k,A:.07-Math.atan2(y1-y0,x1-x0)*.75,cx:YB.x+r.d[0],cy:YB.y+r.d[1],mx:(x0+x1)/2,my}}
// Aksesuarın iki ucunu karakterdeki iki noktaya oturtan ölçek, açı ve konum
function yerles_(r,i){if(r.yer=='y')return yakaYer(r);const k=KAFA[CH[i].no];let a,b;if(r.agiz){const g=goz(i),ey=(g[0][1]+g[1][1])/2,ce=Math.min(CENE[CH[i].no],250),s=Math.max(.5,Math.min(.64,Math.max((ce-ey)/170,(k[4]-k[0])/268)));return{s,A:0,cx:(k[0]+k[4])/2+5,cy:Math.min(ce,ey+164*s),mx:318,my:458}}if(r.yer=='h'){if(r.goz){const g=goz(i),y=(g[0][1]+g[1][1])/2;a=[k[0],y+3];b=[k[4],y-1]}else{a=[k[0]-2,k[1]];b=[k[4]+2,k[5]]}}else if(r.yer=='g'){const g=goz(i);a=[g[0][0],g[0][1]];b=[g[1][0],g[1][1]]}else{a=[62,277];b=[211,284]}
 const[x0,y0,x1,y1]=r.b,A=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(y1-y0,x1-x0),s=Math.hypot(b[0]-a[0],b[1]-a[1])/Math.hypot(x1-x0,y1-y0)*r.f,im=r.tam&&aim(r.n);let cy=(a[1]+b[1])/2+r.d[1];if(im)cy=Math.max(cy,254-(im.height-(y0+y1)/2)*s);const my=(y0+y1)/2,ke=KEMER[r.n],tp=TEPE[CH[i].no]+2,kd=ke?clamp((cy-tp)/((my-ke)*s),r.goz?.64:.84,1):1;if(ke&&!r.goz)cy+=clamp(tp-(cy-(my-ke)*s*kd),0,30);return{s,k:kd,A,cx:(a[0]+b[0])/2+r.d[0],cy,mx:(x0+x1)/2,my}}
// Şapkanın resim pikselinden sahneye dönüşümü (ağız kırpması için)
function sapkaTr(c,i,P,r){const q=yerles_(r,i);c.scale(P.qx??1,P.qy??1);c.translate(-AX,-AY);kafaTr(c,P);c.translate(q.cx,q.cy);c.rotate(q.A);c.scale(q.s,q.s*(q.k||1));c.translate(-q.mx,-q.my)}
// Kardan adamın kramponun içine oturan kar boynu
function karBoyun(c,P){sirala(c,c=>{c.save();c.scale(P.qx??1,P.qy??1);c.translate(-AX+(P.hx||0)*.4+(P.sx||0)*.4,-AY+(P.hy||0)*.4+(P.sy||0)*.4);c.beginPath();c.ellipse(112,240,36,25,.12,0,TAU);kon(c,lgr(c,64,0,150,0,'#9fc4e6','#f4f9ff','#c3d8ee'),4);c.restore()})}
// Kendi boynu yaka ya da kramponla birlikte silinen karakterlerin boynu [ışıklı, gölgeli]
const BYN={5:['#d98a5e','#8a4a34'],8:['#d08a5c','#7c4630'],15:['#d99a6a','#85502f'],19:['#c9c6d6','#7d7796'],21:['#eda878','#9c5a3c'],22:['#b5622a','#6d3416'],27:['#d99468','#8a5238'],28:['#c25a18','#7a3210'],32:['#a65f3c','#643322'],33:['#4a3730','#241a1a'],35:['#dc9a70','#8a5238'],37:['#edb48c','#a0664a'],4:['#cfc4dc','#7d7098'],29:['#cf8f62','#83502f'],40:['#e9a583','#a45c46'],41:['#93bf3e','#5d8a28'],26:['#b57445','#6d4028'],3:['#e2a06c','#96603c'],30:['#b9794c','#70442a']};
function boyunCiz(c,P,r){sirala(c,c=>{c.save();c.scale(P.qx??1,P.qy??1);c.translate(-AX+(P.hx||0)*.6+(P.sx||0)*.3,-AY+(P.hy||0)*.6+(P.sy||0)*.3);c.translate(115,248);c.rotate((P.ha||0)*.6+(P.sa||0)*.2);c.translate(-115,-248);c.beginPath();c.moveTo(88,176);c.bezierCurveTo(86,200,84,222,79,246);c.lineTo(150,252);c.lineTo(154,184);c.closePath();kon(c,lgr(c,82,0,140,0,r[0],r[1]),4);c.restore()})}
function resCiz(c,i,P,t,r,on,gol){const im=aim(on=='b'?r.n+'b':on&&r.o?r.n+'f':r.n);if(!im)return;const y=r.yer,q=yerles_(r,i);c.save();c.scale(P.qx??1,P.qy??1);c.translate(-AX,-AY);
 if(y=='s')ayakTr(c,P);else if(y=='y')yakaTr(c,P);else{kafaTr(c,P);
  // gözlük yüzle birlikte döner, şapka zıplayışta azıcık geç kalır
  if(y=='g')c.translate((P.yx||0)*4.6,(P.yy||0)*3.3+clamp((P.ly||0)*1.6,-2,2));else if(!r.tam)c.translate((P.yx||0)*1.2,clamp((P.ly||0)*2.2,-2.6,1.2))}
 c.translate(q.cx,q.cy);c.rotate(q.A);c.scale(q.s,q.s*(q.k||1));const G_=gol&&golgeIm(on=='b'?r.n+'b':on&&r.o?r.n+'f':r.n);if(G_)sirala(c,c=>{c.globalCompositeOperation='source-atop';c.globalAlpha=.66;c.drawImage(G_,-q.mx-40,-q.my-40+gol/q.s);c.globalCompositeOperation='source-over';c.globalAlpha=1});
 let o;if(y=='s'){const f=(x,Y)=>{const a=Math.cos(-q.A)/q.s,b=Math.sin(-q.A)/q.s,u=x-q.cx,v=Y-q.cy;return[u*a-v*b+q.mx,u*b+v*a+q.my]};o={burun:[...f(160,300),...f(212,300)]}}
 const G=y=='g';if(G)sirala(c,c=>{c.save();c.beginPath();c.rect((KAFA[CH[i].no][0]+19-q.cx)/q.s,-900,1800,1800);c.clip()});
 aksCiz(c,im,r.n,P,t,-q.mx,-q.my,o);if(G)sirala(c,c=>c.restore());c.restore()}
function kuyrukCiz(c,i,P,t,r){const im=aim(r.n),w=r.w,h=w*im.height/im.width;c.save();c.scale(P.qx??1,P.qy??1);c.translate(-AX,-AY);c.translate(84+(P.hx||0)*.4+(r.d?r.d[0]:0),258+(P.hy||0)*.5+(r.d?r.d[1]:0));const k=KEK[r.n],ln=P.lag||0,l2=P.l2||0,ly=P.ly||0,sr=-ln*.7-l2*.5-ly*.55;
 c.rotate(r.don?t*r.don:r.a+Math.sin(t*2.1+i)*.045+sr*.13+(P.sa||0)*.18);if(r.don){const z=1+.05*Math.sin(t*2.6);c.scale(z,z)}if(r.f)c.scale(-1,1);const s=w/im.width;c.scale(s,s);
 const fn=r.f?-1:1,L=Math.hypot(im.width*Math.max(r.u,1-r.u),im.height*Math.max(r.v,1-r.v));aksCiz(c,im,r.n,P,t,-r.u*im.width,-r.v*im.height,k?{kok:[r.u*im.width,r.v*im.height,L,fn*(sr*k[3]+(P.sv||0)*.3)],kd:P.still?Z4:[k[0]*fn,k[1],k[2],0]}:{});c.restore()}
const GI={};for(const n of['para','gem','sandik','yigin','elmas3','tac','bpara','p_kar1','p_aks1','p_kar2','p_aks2']){const im=new Image();fetch('g/'+n+'.webp').then(r=>r.blob()).then(b=>{im.onload=()=>GI[n]=im;im.src=URL.createObjectURL(b)}).catch(()=>{})}
