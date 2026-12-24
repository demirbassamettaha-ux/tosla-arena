/* ================= ÇİZİCİ =================
   Oyunun tamamı tek bir ekran kartı yüzeyine (#oyun, WebGL2) çizilir. Tv, tuvalin (Canvas 2D) oyunda kullanılan
   komutlarını taklit eder: üçgenleri biriktirir, az sayıda çağrıyla yollar. Böylece çizim kodu bilgisayarla ortaktır.
   WebGL2 yoksa ya da adres ?eski ile açıldıysa EKZ boş kalır, her şey eskisi gibi tuvale çizilir. */
const TEL=matchMedia('(pointer:coarse)').matches;
const EKZ=!/[?&]eski\b/.test(location.search)?(()=>{const cv=document.getElementById('oyun');
const g=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});if(!g)return null;
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
const sh=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(h));return h};
const pro=(v,f,ad,un)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\n'+v));g.attachShader(p,sh(g.FRAGMENT_SHADER,'#version 300 es\n'+f));ad.forEach((a,i)=>g.bindAttribLocation(p,i,a));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))console.error(g.getProgramInfoLog(p));const U={p};for(const n of un)U[n]=g.getUniformLocation(p,n);return U};
/* ---- ortak yığın ----  köşe: x y u v (float) renk (4 bayt) k (float)
   k: 0 resim · 1 ortak doku · 2 kenarı yumuşak çizgi · 10+n doğrusal renk geçişi · -10-n dairesel renk geçişi */
const P0=pro(`in vec2 p;in vec2 t;in vec4 r;in float k;uniform vec3 e;out highp vec2 v;out lowp vec4 c;flat out highp float m;void main(){v=t;c=r;m=k;gl_Position=vec4(p.x*e.x-1.,(p.y*e.y-1.)*e.z,0.,1.);}`,
`precision mediump float;in highp vec2 v;in lowp vec4 c;flat in highp float m;uniform sampler2D s,a,d;out vec4 o;
void main(){if(m==1.)o=textureLod(a,v,0.)*c;else if(m==0.)o=texture(s,v,-.6)*c;/* küçülen resim bulanmasın */else if(m==2.)o=c*clamp(v.y+.5-abs(v.x),0.,1.);
else{highp float q=m>0.?v.x:length(v),n=abs(m)-10.;o=textureLod(d,vec2((clamp(q,0.,1.)*255.+.5)/256.,(n+.5)/128.),0.)*c;}}`,['p','t','r','k'],['e','s','a','d']);
g.useProgram(P0.p);g.uniform1i(P0.s,4);g.uniform1i(P0.a,5);g.uniform1i(P0.d,6);
const VN=8192,IN=20480,F=new Float32Array(VN*6),UI=new Uint32Array(F.buffer),I=new Uint16Array(IN);let vn=0,in_=0,hed=null,tex=null,mod=0;
const tampon=()=>{const va=g.createVertexArray(),vb=g.createBuffer(),ib=g.createBuffer();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,F.byteLength,g.STREAM_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,I.byteLength,g.STREAM_DRAW);
 g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,24,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,2,g.FLOAT,false,24,8);g.enableVertexAttribArray(2);g.vertexAttribPointer(2,4,g.UNSIGNED_BYTE,true,24,16);g.enableVertexAttribArray(3);g.vertexAttribPointer(3,1,g.FLOAT,false,24,20);g.bindVertexArray(null);return{va,vb,ib}};const HAV=[[],[]];let hi=0,ht=0;

const doku=(w,h,min)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,t);for(const[a,v]of[[g.TEXTURE_MIN_FILTER,min||g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,v);if(w)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.activeTexture(g.TEXTURE0);return t};
const bagla=(t,n,f)=>{g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,t);f();g.activeTexture(g.TEXTURE0)};
const yukAyar=()=>{g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.pixelStorei(g.UNPACK_ALIGNMENT,4)};
// ortak doku: küçük resimler, parıltılar, yazılar
const AT=TEL||g.getParameter(g.MAX_TEXTURE_SIZE)<4096?2048:4096,atT=doku(AT,AT);let rf={x:0,y:0,h:0},nesil=1;
const BY=1/AT,atSifir=()=>{nesil++;rf={x:12,y:0,h:12};
 // eski resimlerin kalıntısı yeni resmin kenarına ince çizgi olarak sızmasın: atlas baştan silinir
 const ob=g.getParameter(g.FRAMEBUFFER_BINDING),sc=g.isEnabled(g.SCISSOR_TEST),cc=g.getParameter(g.COLOR_CLEAR_VALUE),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,atT,0);g.disable(g.SCISSOR_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.bindFramebuffer(g.FRAMEBUFFER,ob);g.deleteFramebuffer(f);if(sc)g.enable(g.SCISSOR_TEST);g.clearColor(...cc);
 bagla(atT,0,()=>{g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texSubImage2D(g.TEXTURE_2D,0,0,0,8,8,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(256).fill(255))})};atSifir();
function atYer(w,h){w+=2;h+=2;if(rf.x+w>AT){rf.x=0;rf.y+=rf.h;rf.h=0}if(rf.y+h>AT){bitir();atSifir();if(rf.x+w>AT){rf.x=0;rf.y+=rf.h;rf.h=0}}const r=[rf.x+1,rf.y+1];rf.x+=w;rf.h=Math.max(rf.h,h);return r}
// renk geçişi satırları
const grT=doku(256,128),grS=new Map();let grN=0;
const tx=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),RK=new Map();
function renk(s){let r=RK.get(s);if(r)return r;if(RK.size>3000)RK.clear();let m;if(s[0]=='#'){const h=s.length<6?[...s.slice(1)].map(q=>q+q).join(''):s.slice(1),n=i=>parseInt(h.substr(i,2),16);r=[n(0)/255,n(2)/255,n(4)/255,h.length>6?n(6)/255:1]}
 else if((m=/^rgba?\(([^)]+)\)/.exec(s))){const q=m[1].split(/[\s,/]+/).map(Number);r=[q[0]/255,q[1]/255,q[2]/255,q.length>3?clamp(q[3],0,1):1]}else{tx.fillStyle='#000';tx.fillStyle=s;return renk(tx.fillStyle)}RK.set(s,r);return r}
function grSatir(G){const k=G.s.map(q=>q.join()).join('|');let n=grS.get(k);if(n==null){if(grN>126){bitir();grS.clear();grN=0}n=grN++;grS.set(k,n);const S=G.s.map(([a,c])=>[a,renk(c)]).sort((a,b)=>a[0]-b[0]),D=new Uint8Array(1024);
  for(let i=0;i<256;i++){const u=i/255;let j=0;while(j<S.length&&S[j][0]<u)j++;const A=S[Math.max(0,j-1)],B=S[Math.min(S.length-1,j)],q=B[0]>A[0]?clamp((u-A[0])/(B[0]-A[0]),0,1):1,c=[0,1,2,3].map(z=>A[1][z]+(B[1][z]-A[1][z])*q);for(let z=0;z<3;z++)D[i*4+z]=c[z]*c[3]*255+.5;D[i*4+3]=c[3]*255+.5}
  bagla(grT,0,()=>{g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texSubImage2D(g.TEXTURE_2D,0,0,n,256,1,g.RGBA,g.UNSIGNED_BYTE,D)})}return n}
class Gec{constructor(r,a){this.r=r;this.a=a;this.s=[]}addColorStop(q,c){this.s.push([q,c])}}

// hedefi ve durumu kurar; her yollamada baştan kurulur, dış çiziciler durumu bozabilir
function kurHedef(t){g.bindFramebuffer(g.FRAMEBUFFER,t.fbo);g.viewport(0,0,t.width,t.height);const k=t.kl;if(k&&k.r){const r=k.r;g.enable(g.SCISSOR_TEST);const x=Math.max(0,Math.floor(r[0]+.5)),y=Math.max(0,Math.floor(r[1]+.5)),x1=Math.min(t.width,Math.floor(r[2]+.5)),y1=Math.min(t.height,Math.floor(r[3]+.5));g.scissor(x,t.fbo?y:t.height-y1,Math.max(0,x1-x),Math.max(0,y1-y))}else g.disable(g.SCISSOR_TEST);
 if(k&&k.d){g.enable(g.STENCIL_TEST);g.stencilFunc(g.LEQUAL,k.d,255);g.stencilOp(g.KEEP,g.KEEP,g.KEEP)}else g.disable(g.STENCIL_TEST)}
let say={c:0,v:0};
let geri=null;// karakter ağının programı: yığın yollandıktan sonra geri bağlanır
/* ---- sıra ---- Karo tabanlı ekran kartlarında (Mali, Adreno) kare ortasında hedef değiştirmek bütün yüzeyi belleğe yazıp geri okutur.
   Bu yüzden ekrana ve ışık katmanlarına (gec) giden çizimler sıraya girer, karakter tuvalleri hemen çizilir; bitir() sırayı hedef hedef boşaltır. */
let sira=[];const isle=(t,f)=>{if(t.gec)sira.push([t,f]);else f()};
const bitir=()=>{yolla();if(!sira.length){hi=0;havuz.n=0;return}const L=sira;sira=[];const T_=[...new Set(L.map(q=>q[0]))];for(const t of T_)for(const q of L)if(q[0]==t)q[1]();hi=0;ht^=1;havuz.n=0}
const havuz={n:0};
function ciz_(t,on,son){const H_=HAV[ht][hi]??=tampon(),n=in_,T=tex;if(++hi>90)hi=90;g.bindVertexArray(H_.va);g.bindBuffer(g.ARRAY_BUFFER,H_.vb);g.bufferSubData(g.ARRAY_BUFFER,0,F,0,vn*6);g.bufferSubData(g.ELEMENT_ARRAY_BUFFER,0,I,0,in_);g.bindVertexArray(null);say.c++;say.v+=vn;vn=in_=0;tex=null;
 const kl=t.kl;isle(t,()=>{const k_=t.kl;t.kl=kl;kurHedef(t);t.kl=k_;on();g.useProgram(P0.p);g.uniform3f(P0.e,2/t.width,2/t.height,t.fbo?1:-1);g.bindVertexArray(H_.va);
 g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,T||atT);g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,atT);g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_2D,grT);g.activeTexture(g.TEXTURE0);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_SHORT,0);g.bindVertexArray(null);if(son)son();if(geri)g.useProgram(geri)});if(hi==90)bitir()}
const karN=()=>{g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)},karA=()=>{g.enable(g.BLEND);g.blendFunc(g.DST_ALPHA,g.ONE_MINUS_SRC_ALPHA)};
function yolla(){if(in_&&hed)ciz_(hed,mod?karA:karN);else{vn=in_=0;tex=null}}
const yer=(t,v,i,x)=>{if(hed!=t||mod!=t.md||vn+v>VN||in_+i>IN||x&&tex&&tex!=x){yolla();hed=t;mod=t.md}if(x)tex=x};
const K=(x,y,u,v,c,k)=>{const o=vn*6;F[o]=x;F[o+1]=y;F[o+2]=u;F[o+3]=v;UI[o+4]=c;F[o+5]=k;return vn++};
const uc=(a,b,c)=>{I[in_++]=a;I[in_++]=b;I[in_++]=c};
const pak=(c,a,ek)=>{const q=c[3]*a*255;return(c[0]*q+.5|0)|(c[1]*q+.5|0)<<8|(c[2]*q+.5|0)<<16|(ek?0:(q+.5|0)<<24)};
const DOK=new WeakMap();
// kaynağın dokusu ve doku içindeki yeri
function kaynak(s){if(s instanceof Tv)return s;let e=DOK.get(s);if(e&&(!e.at||e.n==nesil)&&!s._dyn)return e;const w=s.naturalWidth||s.width,h=s.naturalHeight||s.height;if(!w||!h||s.complete===false)return null;
 if(w*h<=26e3&&!s._dyn){const[x,y]=atYer(w,h);yukAyar();bagla(atT,0,()=>{yukAyar();g.texSubImage2D(g.TEXTURE_2D,0,x,y,g.RGBA,g.UNSIGNED_BYTE,s)});e={at:1,n:nesil,x,y,w,h}}
 else{const mip=!s._dyn&&!s._mips;if(e&&e.w==w&&e.h==h)bitir();else e={t:doku(0,0,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR),w,h};bagla(e.t,0,()=>{yukAyar();g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,s);if(mip)g.generateMipmap(g.TEXTURE_2D)})}
 DOK.set(s,e);return e}
const YZ=new Map();let yzN=0;
const YOL=[],EN=[];
class Tv{
 constructor(w,h,ekran){this.gx=true;this.ekr=!!ekran;this.w_=w;this.h_=h;this.fbo=null;this.t=null;this.canvas=ekran?cv:this;this.gec=!!ekran;this.yig=[];this.Y=[];this.sifirla();if(!ekran&&w>1)this.kur()}
 sifirla(){this.m0=this.m3=1;this.m1=this.m2=this.m4=this.m5=0;this.globalAlpha=1;this.gco='source-over';this.md=0;this.ek=false;this.fillStyle=this.strokeStyle='#000';this.lineWidth=1;this.lineCap='butt';this.lineJoin='miter';this.font='10px sans-serif';this.textAlign='start';this.textBaseline='alphabetic';this.kl=null;this.ds=null;this.yig.length=0;this.Y.length=0}
 kur(){if(this.t)bitir();if(this.t){g.deleteTexture(this.t);g.deleteFramebuffer(this.fbo);if(this.sb)g.deleteRenderbuffer(this.sb);this.sb=null}this.t=doku(this.w_,this.h_);this.w=this.w_;this.h=this.h_;this.fbo=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.t,0);this.temiz()}
 temiz(){if(hed==this){vn=in_=0;tex=null}isle(this,()=>{g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);g.disable(g.SCISSOR_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)})}
 boy(w,h){if(w!=this.w_||h!=this.h_){this.w_=w;this.h_=h;this.kur()}else this.temiz();this.sifirla()}
 get width(){return this.ekr?cv.width:this.w_}get height(){return this.ekr?cv.height:this.h_}
 get globalCompositeOperation(){return this.gco}set globalCompositeOperation(v){this.gco=v;this.ek=v=='lighter';this.md=v=='source-atop'?1:0;if(!(v=='source-over'||this.ek||this.md))console.error('EKZ: '+v)}
 save(){this.yig.push([this.m0,this.m1,this.m2,this.m3,this.m4,this.m5,this.globalAlpha,this.gco,this.md,this.ek,this.fillStyle,this.strokeStyle,this.lineWidth,this.lineCap,this.lineJoin,this.font,this.textAlign,this.textBaseline,this.kl,this.ds])}
 restore(){const s=this.yig.pop();if(!s)return;if(s[18]!=this.kl&&hed==this)yolla();[this.m0,this.m1,this.m2,this.m3,this.m4,this.m5,this.globalAlpha,this.gco,this.md,this.ek,this.fillStyle,this.strokeStyle,this.lineWidth,this.lineCap,this.lineJoin,this.font,this.textAlign,this.textBaseline,this.kl,this.ds]=s}
 translate(x,y){this.m4+=this.m0*x+this.m2*y;this.m5+=this.m1*x+this.m3*y}
 scale(x,y=x){this.m0*=x;this.m1*=x;this.m2*=y;this.m3*=y}
 rotate(q){const s=Math.sin(q),k=Math.cos(q),a=this.m0,b=this.m1,c=this.m2,d=this.m3;this.m0=a*k+c*s;this.m1=b*k+d*s;this.m2=c*k-a*s;this.m3=d*k-b*s}
 transform(A,B,C,D,E,F_){const a=this.m0,b=this.m1,c=this.m2,d=this.m3;this.m4+=a*E+c*F_;this.m5+=b*E+d*F_;this.m0=a*A+c*B;this.m1=b*A+d*B;this.m2=a*C+c*D;this.m3=b*C+d*D}
 setTransform(a,b,c,d,e,f){if(typeof a=='object'){this.m0=a.a;this.m1=a.b;this.m2=a.c;this.m3=a.d;this.m4=a.e;this.m5=a.f}else{this.m0=a;this.m1=b;this.m2=c;this.m3=d;this.m4=e;this.m5=f}}
 getTransform(){return{a:this.m0,b:this.m1,c:this.m2,d:this.m3,e:this.m4,f:this.m5}}
 olc(){return Math.sqrt(Math.abs(this.m0*this.m3-this.m1*this.m2))}
 setLineDash(d){this.ds=d&&d.length?d:null}
 createLinearGradient(x0,y0,x1,y1){return new Gec(0,[x0,y0,x1,y1])}
 createRadialGradient(x0,y0,r0,x1,y1,r1){return new Gec(1,[x1,y1,r1])}
 // boya: düz renk ya da renk geçişi; [renk,k,dönüşüm katsayıları]
 boya(f){if(typeof f=='string'){return{c:pak(renk(f),this.globalAlpha,this.ek),k:1}}
  f.sat=grSatir(f);const D=this.m0*this.m3-this.m1*this.m2||1e-9,ia=this.m3/D,ib=-this.m1/D,ic=-this.m2/D,id=this.m0/D,ie=-(ia*this.m4+ic*this.m5),if_=-(ib*this.m4+id*this.m5),c=pak([1,1,1,1],this.globalAlpha,this.ek),A=f.a;
  if(f.r){const r=1/(A[2]||1e-9);return{c,k:-10-f.sat,q:[ia*r,ic*r,(ie-A[0])*r,ib*r,id*r,(if_-A[1])*r]}}
  const dx=A[2]-A[0],dy=A[3]-A[1],L=1/(dx*dx+dy*dy||1e-9);return{c,k:10+f.sat,q:[(ia*dx+ib*dy)*L,(ic*dx+id*dy)*L,((ie-A[0])*dx+(if_-A[1])*dy)*L,0,0,0]}}
 kose(x,y,B,c=B.c){const q=B.q;return q?K(x,y,q[0]*x+q[1]*y+q[2],q[3]*x+q[4]*y+q[5],c,B.k):K(x,y,4*BY,4*BY,c,1)}
 fillRect(x,y,w,h){const B=this.boya(this.fillStyle);yer(this,4,6);const a=this.m0,b=this.m1,c=this.m2,d=this.m3,e=a*x+c*y+this.m4,f=b*x+d*y+this.m5,p=this.kose(e,f,B);this.kose(e+a*w,f+b*w,B);this.kose(e+a*w+c*h,f+b*w+d*h,B);this.kose(e+c*h,f+d*h,B);uc(p,p+1,p+2);uc(p,p+2,p+3)}
 clearRect(x,y,w,h){if(this.ekr)return;if(hed==this)yolla();const a=this.m0,x0=Math.floor(a*x+this.m4),y0=Math.floor(this.m3*y+this.m5),x1=Math.ceil(a*(x+w)+this.m4),y1=Math.ceil(this.m3*(y+h)+this.m5);isle(this,()=>{g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);g.clearColor(0,0,0,0);if(x0>0||y0>0||x1<this.w_||y1<this.h_){g.enable(g.SCISSOR_TEST);g.scissor(x0,y0,Math.max(0,x1-x0),Math.max(0,y1-y0))}else g.disable(g.SCISSOR_TEST);g.clear(g.COLOR_BUFFER_BIT)})}
 drawImage(s,sx,sy,sw,sh_,dx,dy,dw,dh){const E=kaynak(s);if(!E)return;const n=arguments.length,W_=s instanceof Tv?s.w_:E.w,H_=s instanceof Tv?s.h_:E.h;if(n<9){dx=sx;dy=sy;dw=n<5?W_:sw;dh=n<5?H_:sh_;sx=sy=0;sw=W_;sh_=H_}
  if(s instanceof Tv&&hed==s)yolla();const k=E.at?1:0;yer(this,4,6,k?null:E.t);const iu=k?BY:1/W_,iv=k?BY:1/H_,ox=k?E.x:0,oy=k?E.y:0,u0=(ox+sx)*iu,v0=(oy+sy)*iv,u1=(ox+sx+sw)*iu,v1=(oy+sy+sh_)*iv,q=pak([1,1,1,1],this.globalAlpha,this.ek);
  const a=this.m0,b=this.m1,c=this.m2,d=this.m3,e=a*dx+c*dy+this.m4,f=b*dx+d*dy+this.m5,p=K(e,f,u0,v0,q,k);K(e+a*dw,f+b*dw,u1,v0,q,k);K(e+a*dw+c*dh,f+b*dw+d*dh,u1,v1,q,k);K(e+c*dh,f+d*dh,u0,v1,q,k);uc(p,p+1,p+2);uc(p,p+2,p+3)}
 /* yol */
 beginPath(){this.Y=[];this.S=null}
 nk(x,y){const S=this.S,X=this.m0*x+this.m2*y+this.m4,Y=this.m1*x+this.m3*y+this.m5;S.p.push(X,Y);this.sx=x;this.sy=y}
 moveTo(x,y){this.S={p:[],k:false};this.Y.push(this.S);this.nk(x,y);this.bx=x;this.by=y}
 lineTo(x,y){if(!this.S)return this.moveTo(x,y);if(this.S.k)this.moveTo(this.bx,this.by);this.nk(x,y)}
 closePath(){if(this.S){this.S.k=true;this.sx=this.bx;this.sy=this.by}}
 rect(x,y,w,h){this.moveTo(x,y);this.nk(x+w,y);this.nk(x+w,y+h);this.nk(x,y+h);this.closePath()}
 roundRect(x,y,w,h,r=0){if(Array.isArray(r))r=r[0];r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}const P=Math.PI;this.moveTo(x+r,y);this.arc(x+w-r,y+r,r,-P/2,0);this.arc(x+w-r,y+h-r,r,0,P/2);this.arc(x+r,y+h-r,r,P/2,P);this.arc(x+r,y+r,r,P,P*1.5);this.closePath()}
 arc(x,y,r,a0,a1,t){this.ellipse(x,y,r,r,0,a0,a1,t)}
 ellipse(x,y,rx,ry,d,a0,a1,t){const T=Math.PI*2;let s=a1-a0;if(t){s=s<=-T?-T:-(((-s)%T+T)%T)}else s=s>=T?T:((s%T)+T)%T;const R=Math.max(rx,ry)*this.olc(),n=Math.max(3,Math.min(56,Math.ceil(Math.abs(s)/(2*Math.acos(1-Math.min(.9,.22/Math.max(.3,R))))))),kd=Math.cos(d),sd=Math.sin(d),tam=Math.abs(s)>=T-1e-6;
  for(let i=0;i<=n-(tam?1:0);i++){const a=a0+s*i/n,X=Math.cos(a)*rx,Y=Math.sin(a)*ry;this.lineTo(x+X*kd-Y*sd,y+X*sd+Y*kd)}if(tam&&this.S.p.length<=n*2){this.S.k=true;this.S.dis=1}}
 quadraticCurveTo(cx,cy,x,y){if(!this.S)this.moveTo(cx,cy);const X=this.sx,Y=this.sy,n=Math.max(2,Math.min(14,Math.ceil(Math.sqrt((Math.abs(X-2*cx+x)+Math.abs(Y-2*cy+y))*this.olc())*.7)));for(let i=1;i<=n;i++){const t=i/n,k=1-t;this.nk(k*k*X+2*k*t*cx+t*t*x,k*k*Y+2*k*t*cy+t*t*y)}}
 bezierCurveTo(a,b,c,d,x,y){if(!this.S)this.moveTo(a,b);const X=this.sx,Y=this.sy,n=Math.max(3,Math.min(20,Math.ceil(Math.sqrt((Math.abs(X-a)+Math.abs(Y-b)+Math.abs(a-c)+Math.abs(b-d)+Math.abs(c-x)+Math.abs(d-y))*this.olc())*.7)));for(let i=1;i<=n;i++){const t=i/n,k=1-t,p=k*k*k,q=3*k*k*t,r=3*k*t*t,s=t*t*t;this.nk(p*X+q*a+r*c+s*x,p*Y+q*b+r*d+s*y)}}
 cokgen(p,B,yum){// kapalı çokgen: iç üçgenler ve bir piksellik yumuşak kenar
  let n=p.length/2;if(n>2&&Math.abs(p[0]-p[n*2-2])+Math.abs(p[1]-p[n*2-1])<.02)n--;if(n<3)return;if(n>700)n=700;let al=0;for(let i=0,j=n-1;i<n;j=i++)al+=p[j*2]*p[i*2+1]-p[i*2]*p[j*2+1];if(Math.abs(al)<.02)return;const y_=al>0?1:-1;
  yer(this,n*3,n*9);const b=vn;for(let i=0;i<n;i++)this.kose(p[i*2],p[i*2+1],B);let dis=true;
  for(let i=0;i<n&&dis;i++){const j=(i+1)%n,k=(i+2)%n;if(((p[j*2]-p[i*2])*(p[k*2+1]-p[j*2+1])-(p[j*2+1]-p[i*2+1])*(p[k*2]-p[j*2]))*y_<-.01)dis=false}
  if(dis)for(let i=2;i<n;i++)uc(b,b+i-1,b+i);
  else{const L=[];for(let i=0;i<n;i++)L.push(i);let t=0;while(L.length>3&&t<L.length){let kes=false;for(let i=0;i<L.length;i++){const A=L[(i+L.length-1)%L.length],C=L[i],D=L[(i+1)%L.length],ax=p[A*2],ay=p[A*2+1],cx=p[C*2],cy=p[C*2+1],dx=p[D*2],dy=p[D*2+1],s=((cx-ax)*(dy-cy)-(cy-ay)*(dx-cx))*y_;if(s<0)continue;let ic=false;
     if(s>1e-6)for(const q of L){if(q==A||q==C||q==D)continue;const x=p[q*2],y=p[q*2+1];if(((cx-ax)*(y-ay)-(cy-ay)*(x-ax))*y_>1e-6&&((dx-cx)*(y-cy)-(dy-cy)*(x-cx))*y_>1e-6&&((ax-dx)*(y-dy)-(ay-dy)*(x-dx))*y_>1e-6){ic=true;break}}
     if(!ic){uc(b+A,b+C,b+D);L.splice(i,1);kes=true;break}}if(!kes)break}
   for(let i=2;i<L.length;i++)uc(b+L[0],b+L[i-1],b+L[i])}
  if(yum)for(let i=0;i<n;i++){const j=(i+1)%n,dx=p[j*2]-p[i*2],dy=p[j*2+1]-p[i*2+1],l=Math.hypot(dx,dy);if(l<.01)continue;const nx=dy/l*y_,ny=-dx/l*y_,o=this.kose(p[i*2]+nx,p[i*2+1]+ny,B,0);this.kose(p[j*2]+nx,p[j*2+1]+ny,B,0);uc(b+i,o,o+1);uc(b+i,o+1,b+j)}}
 fill(){const B=this.boya(this.fillStyle);for(const S of this.Y)if(S.p.length>5)this.cokgen(S.p,B,!this.ek||S.p.length<80)}
 stroke(){const w=this.lineWidth*this.olc();if(w<=0)return;const B=this.boya(this.strokeStyle);for(const S of this.Y){let L=[S.p],k=S.k;if(this.ds){L=this.kesik(S);k=false}for(const p of L)this.serit(p,k,w,B)}}
 kesik(S){const o=[],D=this.ds,z=this.olc();let p=S.p;if(S.k)p=p.concat(p[0],p[1]);let i=0,kal=D[0]*z,ac=true,c=[p[0],p[1]];for(let j=2;j<p.length;j+=2){let x=p[j-2],y=p[j-1];const X=p[j],Y=p[j+1];let l=Math.hypot(X-x,Y-y);while(l>kal){const q=kal/l;x+=(X-x)*q;y+=(Y-y)*q;l-=kal;if(ac){c.push(x,y);o.push(c)}c=[x,y];ac=!ac;i=(i+1)%D.length;kal=D[i]*z;if(!(kal>0))kal=.1}kal-=l;if(ac)c.push(X,Y)}if(ac&&c.length>3)o.push(c);return o}
 yelp(x,y,ux,uy,hw,B,tam){// yuvarlak uç: (ux,uy) yönünde yarım ya da tam daire
  const n=Math.max(4,Math.min(tam?18:10,Math.ceil(hw*.8+3))),T=tam?Math.PI*2:Math.PI,a0=Math.atan2(uy,ux)-T/2,R=hw+.75;yer(this,n+2,n*3);const o=B.q?this.kose(x,y,B):K(x,y,0,hw,B.c,2);for(let i=0;i<=n;i++){const a=a0+T*i/n,X=x+Math.cos(a)*R,Y=y+Math.sin(a)*R;if(B.q)this.kose(X,Y,B);else K(X,Y,R,hw,B.c,2);if(i)uc(o,o+i,o+i+1)}}
 serit(q,kap,w,B){// kalın çizgi: ortak köşeli şerit, kenar yumuşaklığı gölgelendiricide
  const p=EN;p.length=0;for(let i=0;i<q.length;i+=2)if(!p.length||Math.abs(q[i]-p[p.length-2])+Math.abs(q[i+1]-p[p.length-1])>.06)p.push(q[i],q[i+1]);let n=p.length/2;if(kap&&n>2&&Math.abs(p[0]-p[n*2-2])+Math.abs(p[1]-p[n*2-1])<.06){n--;p.length=n*2}
  let hw=w/2,c=B.c;if(hw<.5){/* çok ince çizgi: incelmek yerine solar */const f=Math.max(.15,hw*2);c=((c&255)*f|0)|((c>>8&255)*f|0)<<8|((c>>16&255)*f|0)<<16|((c>>>24)*f|0)<<24;hw=.5}const R=hw+.75,yv=this.lineCap=='round';
  if(n<2){if(yv&&n)this.yelp(p[0],p[1],1,0,hw,B,true);return}if(n>1500)n=1500;yer(this,n*4+4,n*6+6);const B2=B.q?B:null,ko=(x,y,d)=>B2?this.kose(x,y,B2):K(x,y,d,hw,c,2),m=kap?n:n-1;let onc=-1,ilk=-1;const NX=i=>{const j=(i+1)%n,dx=p[j*2]-p[i*2],dy=p[j*2+1]-p[i*2+1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]};
  let a=kap?NX(n-1):null,yel=null;for(let i=0;i<n;i++){const b=i<m||kap?NX(i):null,x=p[i*2],y=p[i*2+1];let s;
   if(a&&b){const mx=a[0]+b[0],my=a[1]+b[1],d=(mx*mx+my*my)/2;/* 1+cos */if(d>.35){const k=R/d;s=ko(x+mx*k,y+my*k,R);ko(x-mx*k,y-my*k,-R);if(onc>=0){uc(onc,onc+1,s);uc(onc+1,s+1,s)}else ilk=s;onc=s}
     else{s=ko(x+a[0]*R,y+a[1]*R,R);ko(x-a[0]*R,y-a[1]*R,-R);if(onc>=0){uc(onc,onc+1,s);uc(onc+1,s+1,s)}onc=ko(x+b[0]*R,y+b[1]*R,R);ko(x-b[0]*R,y-b[1]*R,-R);if(ilk<0)ilk=onc;(yel||=[]).push(x,y)}}
   else{const v=a||b;s=ko(x+v[0]*R,y+v[1]*R,R);ko(x-v[0]*R,y-v[1]*R,-R);if(onc>=0){uc(onc,onc+1,s);uc(onc+1,s+1,s)}onc=s}a=b}
  if(kap&&ilk>=0&&onc!=ilk){uc(onc,onc+1,ilk);uc(onc+1,ilk+1,ilk)}
  if(yel&&hw>1)for(let i=0;i<yel.length;i+=2)this.yelp(yel[i],yel[i+1],1,0,hw,B,true);
  if(yv&&!kap&&hw>.8){const u=NX(0),z=NX(n-2),x=p[n*2-2],y=p[n*2-1],x0=p[0],y0=p[1];this.yelp(x0,y0,-u[1],u[0],hw,B);this.yelp(x,y,z[1],-z[0],hw,B)}}
 clip(){if(hed==this)yolla();const k=this.kl||{r:null,d:0},S=this.Y[0],p=S&&S.p;
  if(this.Y.length==1&&p.length==8&&(Math.abs(p[0]-p[2])<.01&&Math.abs(p[3]-p[5])<.01||Math.abs(p[1]-p[3])<.01&&Math.abs(p[2]-p[4])<.01)){const r=[Math.min(p[0],p[4]),Math.min(p[1],p[5]),Math.max(p[0],p[4]),Math.max(p[1],p[5])],o=k.r;this.kl={d:k.d,r:o?[Math.max(o[0],r[0]),Math.max(o[1],r[1]),Math.min(o[2],r[2]),Math.min(o[3],r[3])]:r};return}
  if(!this.ekr&&!this.sb){this.sb=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,this.sb);g.renderbufferStorage(g.RENDERBUFFER,g.STENCIL_INDEX8,this.w_,this.h_);g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.STENCIL_ATTACHMENT,g.RENDERBUFFER,this.sb)}
  for(const Q of this.Y)if(Q.p.length>5)this.cokgen(Q.p,{c:-1,k:1},false);// biriken üçgenler yalnız maskeye yazılır
  if(in_)ciz_(this,()=>{if(!k.d){g.disable(g.SCISSOR_TEST);g.clearStencil(0);g.clear(g.STENCIL_BUFFER_BIT)}if(k.r)g.enable(g.SCISSOR_TEST);g.enable(g.STENCIL_TEST);g.stencilFunc(g.EQUAL,k.d,255);g.stencilOp(g.KEEP,g.KEEP,g.INCR);g.colorMask(false,false,false,false)},()=>g.colorMask(true,true,true,true));this.kl={r:k.r,d:k.d+1}}
 /* yazı: bir kez resme çevrilir, sonra resim gibi çizilir */
 measureText(s){const k=this.font+'|'+s;let r=YZ.get(k);if(!r){if(YZ.size>4000)YZ.clear();tx.font=this.font;r={width:tx.measureText(s).width};YZ.set(k,r)}return r}
 yazi(s,x,y,font,al,bl,dol,cz,sw,lj,kay){s=String(s);if(!s)return;const z=this.olc(),T0=this.taban||z;let q=z>T0*.62?Math.min(z>T0*1.7?1.6:1,2)*T0:T0*.6;const fk=f=>f&&typeof f=='object'?f.r+f.a.map((v,i)=>Math.round(v-(i==1||i==3&&!f.r?y:i==0||i==2&&!f.r?x:0))).join()+f.s.map(v=>v.join()).join('|'):f||'';
  const k=s+'§'+font+al+bl+q.toFixed(2)+fk(dol)+'§'+fk(cz)+sw+kay;let e=YZ.get(k);if(!e||e.n!=nesil){tx.font=font;const w=tx.measureText(s),px=+(/(\d+(?:\.\d+)?)px/.exec(font)||[0,20])[1],pay=(cz?sw/2:0)+3,gw=w.width+pay*2,gh=px*1.5+pay*2;q=Math.min(q,(AT-8)/gw);const W_=Math.min(AT-4,Math.ceil(gw*q)),H_=Math.min(AT-4,Math.ceil(gh*q)),C=tx.canvas;if(C.width<W_||C.height<H_){C.width=Math.max(C.width,W_);C.height=Math.max(C.height,H_)}
    tx.setTransform(1,0,0,1,0,0);tx.clearRect(0,0,W_,H_);tx.font=font;tx.textAlign=al;tx.textBaseline=bl;tx.lineJoin=lj;const ox=pay+(al=='center'?w.width/2:al=='right'||al=='end'?w.width:0),oy=pay+(bl=='middle'?px*.75:bl=='top'||bl=='hanging'?px*.12:px*1.1);tx.setTransform(q,0,0,q,(ox-x)*q,(oy-y)*q);
    const bo=f=>{if(typeof f!='object')return f;const G=f.r?tx.createRadialGradient(f.a[0],f.a[1],0,...f.a):tx.createLinearGradient(...f.a);for(const v of f.s)G.addColorStop(...v);return G};if(cz){tx.lineWidth=sw;tx.strokeStyle=bo(cz);tx.strokeText(s,x,y+kay)}if(dol){tx.fillStyle=bo(dol);tx.fillText(s,x,y+kay)}
    const[X,Y]=atYer(W_,H_),D=tx.getImageData(0,0,W_,H_);bagla(atT,0,()=>{yukAyar();g.texSubImage2D(g.TEXTURE_2D,0,X,Y,g.RGBA,g.UNSIGNED_BYTE,D)});e={n:nesil,X,Y,W:W_,H:H_,ox,oy,q};if(YZ.size>4000)YZ.clear();YZ.set(k,e)}
  yer(this,4,6);const c=pak([1,1,1,1],this.globalAlpha,this.ek),a=this.m0,b=this.m1,cc=this.m2,d=this.m3,dx=x-e.ox,dy=y-e.oy,w=e.W/e.q,h=e.H/e.q,E=a*dx+cc*dy+this.m4,F_=b*dx+d*dy+this.m5,u=e.X*BY,v=e.Y*BY,u1=(e.X+e.W)*BY,v1=(e.Y+e.H)*BY,p=K(E,F_,u,v,c,1);K(E+a*w,F_+b*w,u1,v,c,1);K(E+a*w+cc*h,F_+b*w+d*h,u1,v1,c,1);K(E+cc*h,F_+d*h,u,v1,c,1);uc(p,p+1,p+2);uc(p,p+2,p+3)}
 fillText(s,x,y){this.yazi(s,x,y,this.font,this.textAlign,this.textBaseline,this.fillStyle,null,0,this.lineJoin,0)}
 strokeText(s,x,y){this.yazi(s,x,y,this.font,this.textAlign,this.textBaseline,null,this.strokeStyle,this.lineWidth,this.lineJoin,0)}
 // file: yaylı ağın ipleri tek seferde
 ag(q,w,renk_,al){const W_=q.nu+1,N=q.x.length,a=this.m0,b=this.m1,c=this.m2,d=this.m3,e=this.m4,f=this.m5,X=YOL,hw=Math.max(.5,w*this.olc()/2),R=hw+.75,C=pak(renk(renk_),al*this.globalAlpha,false);for(let n=0;n<N;n++){const x=q.x0[n]+q.x[n],y=q.y0[n]+q.y[n];X[n*2]=a*x+c*y+e;X[n*2+1]=b*x+d*y+f}
  const L=(i,j)=>{const x=X[i*2],y=X[i*2+1],x1=X[j*2],y1=X[j*2+1],dx=x1-x,dy=y1-y,l=R/(Math.sqrt(dx*dx+dy*dy)||1),nx=-dy*l,ny=dx*l,p=K(x+nx,y+ny,R,hw,C,2);K(x-nx,y-ny,-R,hw,C,2);K(x1-nx,y1-ny,-R,hw,C,2);K(x1+nx,y1+ny,R,hw,C,2);uc(p,p+1,p+2);uc(p,p+2,p+3)};
  yer(this,N*8,N*12);for(let j=0;j<=q.nv;j++)for(let i=0;i<=q.nu;i++){const n=j*W_+i;if(i<q.nu)L(n,n+1);if(j<q.nv)L(n,n+W_)}}
 getImageData(x,y,w,h){bitir();const D=new Uint8Array(w*h*4);g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);g.readPixels(x,y,w,h,g.RGBA,g.UNSIGNED_BYTE,D);return{data:D}}
}
const X=new Tv(0,0,true);
/* ---- karakter birleştirme ---- tepeden ışık, taban gölgesi, arkadan ışık ve tek dış çizgi tek geçişte */
const PK=pro(`in vec2 p;uniform vec4 m0,m1;uniform vec4 ug;uniform vec3 e;out vec2 v;void main(){v=p;vec2 q=ug.xy+p*ug.zw;vec2 w=vec2(dot(m0.xyz,vec3(q,1.)),dot(m1.xyz,vec3(q,1.)));gl_Position=vec4(w.x*e.x-1.,(w.y*e.y-1.)*e.z,0.,1.);}`,
`precision mediump float;in highp vec2 v;uniform sampler2D s;uniform vec2 bo;uniform vec3 us,al;uniform vec4 y;uniform float cw,px,ga,kn;uniform vec2 tm;out vec4 o;
float A(highp vec2 q){return texture(s,q).a;}
void main(){highp vec2 u=v*bo,t=1./tm;vec4 c=texture(s,u);float q=clamp((v.y*y.y-y.x)/y.z,0.,1.);// 0 üst, 1 taban
 float g1=.13*(1.-clamp(q/.42,0.,1.)),g2=.25*clamp((q-.6)/.4,0.,1.);c.rgb=mix(c.rgb,us*c.a,g1);c.rgb=mix(c.rgb,al*c.a,g2);
 if(kn>0.)c.rgb=min(c.rgb+us*c.a*(1.-A(u-vec2(4.6,5.)*px*t))*kn,vec3(c.a));
 highp vec2 k=cw*t,z=k*.71;float w=max(max(max(A(u+vec2(k.x,0)),A(u-vec2(k.x,0))),max(A(u+vec2(0,k.y)),A(u-vec2(0,k.y)))),max(max(A(u+z),A(u-z)),max(A(u+vec2(z.x,-z.y)),A(u+vec2(-z.x,z.y)))));
 o=(c+vec4(.0863,.0392,.1412,1.)*w*(1.-c.a))*ga;}`,['p'],['m0','m1','ug','e','s','bo','us','al','y','cw','px','ga','kn','tm']);
g.useProgram(PK.p);g.uniform1i(PK.s,4);
const kvb=g.createBuffer(),kva=g.createVertexArray();g.bindVertexArray(kva);g.bindBuffer(g.ARRAY_BUFFER,kvb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);
// o hedefine, k tuvalindeki kw×kh bölgeyi (x,y,w,h) dikdörtgenine çizer
function karBas(o,k,kw,kh,x,y,w,h,q){yolla();const D=[o.m0,o.m1,o.m2,o.m3,o.m4,o.m5],ga=o.globalAlpha,kl=o.kl;isle(o,()=>{const k_=o.kl;o.kl=kl;kurHedef(o);o.kl=k_;g.useProgram(PK.p);g.bindVertexArray(kva);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,k.t);g.activeTexture(g.TEXTURE0);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 g.uniform4f(PK.m0,D[0],D[2],D[4],0);g.uniform4f(PK.m1,D[1],D[3],D[5],0);g.uniform4f(PK.ug,x,y,w,h);g.uniform3f(PK.e,2/o.width,2/o.height,o.fbo?1:-1);g.uniform2f(PK.bo,kw/k.w_,kh/k.h_);g.uniform2f(PK.tm,k.w_,k.h_);g.uniform3f(PK.us,...renk(q.ust).slice(0,3));g.uniform3f(PK.al,...renk(q.alt).slice(0,3));g.uniform4f(PK.y,q.y0,h,q.yb,0);g.uniform1f(PK.cw,q.cw);g.uniform1f(PK.px,q.px);g.uniform1f(PK.ga,ga);g.uniform1f(PK.kn,q.kn);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindVertexArray(null)})}
/* ---- rüzgâr ---- sahadaki bütün bayrak, flama, ağaç: duran üçgen ağı bir kez yüklenir, dalga köşe gölgelendiricisinde */
const PR_R=pro(`in vec2 p;in vec4 a,b,c,d;uniform vec4 o;uniform vec3 e,m0,m1;uniform float t,hz;out vec2 v;out float is;
/* p: parça içi konum · a: x y w h · b: atlas x y, faz, tür · c: ışık, yön/üst kenar, göbek x y · d: ayna, resim boyu */
float es(float x){float q=t-x/620.;return .8+.26*sin(q*.8)+.18*sin(q*1.7+1.3)+.12*sin(q*3.1+.4);}
void main(){float w=a.z,h=a.w,f=b.z,x=p.x,y=p.y,u=x/w,k=es(a.x)*hz,P=3.14159265;is=0.;int T=int(b.w+.5);
 if(T==0){float z=min(1.1,h/120.);y*=1.+(.045*sin(u*5.4-t*4.4+f)-.03)*k;float v_=min(1.,y/h),q=v_*4.9-t*4.3+f;x+=pow(max(v_,0.),1.25)*z*k*(4.+8.*sin(t*1.75+f)+6.5*sin(q));is=cos(q*1.35+.6)*min(1.,v_*2.4)*.23*min(1.2,k);}
 else if(T==1){float U=c.y>0.?u:1.-u,B=min(1.5,w/75.),q=U*5.4*max(1.,w/110.)-t*(6.4+k)+f;y=y*(1.-.1*U*abs(cos(q)))+pow(U,.9)*(B*(6.+5.*k)*sin(q)*min(1.,U*2.2)+(1.-min(1.,k))*9.*U*B);is=cos(q+.5)*min(1.,U*3.)*.28;}
 else if(T==2){float q=u*7.-t*3.8+f,s=pow(max(sin(P*u),0.),.7)*k*min(1.,w/90.)*(5.5+5.*sin(q)+3.5*sin(t*1.9+f));y=c.y+(y-c.y)*(1.+s/max(1.,h-c.y));is=cos(q+.7)*sin(P*u)*.2*min(1.2,k);}
 else if(T==3)y+=sin(P*u)*k*(2.9*sin(t*2.1+f)+1.9*sin(u*6.-t*3.3+f));
 else if(T==4)x+=y/h*k*(4.2*sin(t*2.+f)+sin(t*4.3+f));
 else if(T==5)x+=pow(1.-y/h,1.6)*k*(5.*sin(t*1.5+f)+1.5*sin(t*3.4+y/h*4.+f)+1.5);
 else{float R=w*.5,D=(x-c.z)/R,g=pow(abs(D),1.5);y+=g*k*R/75.*(6.5*sin(t*2.+f+(D<0.?1.1:0.))+2.8*sin(t*5.+abs(D)*5.+f));float E=(y-c.w)/R;x+=pow(abs(E),1.3)*k*R/75.*(3.+5.5*sin(t*2.+f+.5)+1.6*sin(t*4.4+E*4.));}
 is*=c.x;v=(b.xy+p)/d.yz;float X=a.x+x;if(d.x>.5)X=(d.x>1.5?2.*d.w:0.)-X;vec3 q=vec3(clamp(o.x+X*o.z,-320.,1600.),o.y+(a.y+y)*o.z,1.);gl_Position=vec4(dot(m0,q)*e.x-1.,(dot(m1,q)*e.y-1.)*e.z,0.,1.);}`,
`precision mediump float;in highp vec2 v;in float is;uniform sampler2D s;out vec4 o;void main(){vec4 c=texture(s,v,-.6);if(is>0.)c.rgb=mix(c.rgb,vec3(1.,.965,.882)*c.a,is);else c.rgb=mix(c.rgb,vec3(.016,.016,.102)*c.a,min(1.,-is*1.35));o=c;}`,['p','a','b','c','d'],['o','e','m0','m1','t','hz','s']);
g.useProgram(PR_R.p);g.uniform1i(PR_R.s,4);
function ruzgarAg(PA,A,RW_){const V=[],J=[];let n=0;const TUR={B:0,F:1,D:2,L:3,W:4,T:5};const ek=(o,ay)=>{const T=TUR[o.t]??6,nx=T==4||T==5?1:T==2?Math.ceil(o.w/8):T==0?Math.max(4,Math.ceil(o.w/16)):Math.max(6,Math.ceil(o.w/9)),ny=T==1||T==2||T==3?1:Math.max(6,Math.ceil(o.h/11)),b=n;
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const x=o.w*i/nx,ust=T==2?(()=>{const q=Math.min(o.u.length-1,x/8),z=q|0;return lerp(o.u[z],o.u[Math.min(o.u.length-1,z+1)],q-z)})():0,y=ust+(o.h-ust)*j/ny;V.push(x,y,o.x,o.y,o.w,o.h,o.a[0],o.a[1],o.f,T,o.i||1,T==2?ust:o.s||1,o.c?o.c[0]:0,o.c?o.c[1]:0,ay,A.naturalWidth||A.width,A.naturalHeight||A.height,RW_);n++}
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const q=b+i*(ny+1)+j,z=q+ny+1;J.push(q,q+1,z,z,q+1,z+1)}};
 for(const o of PA)ek(o,0);for(const o of PA){if(o.x<280)ek(o,1);if(o.x+o.w>RW_-280)ek(o,2)}
 const va=g.createVertexArray(),bf=[g.createBuffer(),g.createBuffer()];g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,bf[0]);g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);let of=0;[2,4,4,4,4].forEach((z,i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,z,g.FLOAT,false,72,of);of+=z*4});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bf[1]);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(J),g.STATIC_DRAW);g.bindVertexArray(null);return{va,b:bf,n:J.length}}
function ruzgarBas(c,R,t,hz){const E=kaynak(R.rz);if(!E||!R.agi.n)return;yolla();const D=[c.m0,c.m1,c.m2,c.m3,c.m4,c.m5],kl=c.kl;isle(c,()=>{const k_=c.kl;c.kl=kl;kurHedef(c);c.kl=k_;g.useProgram(PR_R.p);g.bindVertexArray(R.agi.va);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,E.t);g.activeTexture(g.TEXTURE0);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 g.uniform4f(PR_R.o,R.o.x,R.o.y,R.o.k,0);g.uniform3f(PR_R.e,2/c.width,2/c.height,c.fbo?1:-1);g.uniform3f(PR_R.m0,D[0],D[2],D[4]);g.uniform3f(PR_R.m1,D[1],D[3],D[5]);g.uniform1f(PR_R.t,t%3600);g.uniform1f(PR_R.hz,hz);g.drawElements(g.TRIANGLES,R.agi.n,g.UNSIGNED_SHORT,0);g.bindVertexArray(null)})}
// bırakılan sahanın dokuları çöp toplayıcı beklenmeden silinir
function birak(R){if(!R)return;bitir();for(const k of[R.t,R.kal,R.rz]){const e=k&&DOK.get(k);if(e&&e.t){g.deleteTexture(e.t);DOK.delete(k)}}if(R.agi){g.deleteVertexArray(R.agi.va);for(const b of R.agi.b)g.deleteBuffer(b)}}
return{g,cv,Tv,X,yolla,bitir,birak,get nesil(){return nesil},havuz,set geri(p){geri=p},karBas,ruzgarAg,ruzgarBas,kurHedef,say,hedef:()=>hed}})():null;
const boyG=(k,w,h)=>{if(k.gx)k.boy(w,h);else{k.width=w;k.height=h}};
// ara tuval: telefonda ekran kartı hedefi, bilgisayarda gerçek tuval
const cvsG=(w,h)=>{if(EKZ){const t=new EKZ.Tv(Math.max(2,w),Math.max(2,h));return[t,t]}const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
