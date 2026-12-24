/* ================= SAHNE =================
   Saha resmi (h/<n>.webp), tribün maskesi (h/<n>t.webp), kale direkleri (h/<n>k.webp).
   Oyun düzlemi kale çizgisinin ortasından geçer: resimdeki m noktası dünyada (GX, G) olur. */
const BX=-320,BY=-260,BW=1920,BH=1260,RW=1672,RUST=170,RH=941+RUST;
const SR={};let SN=Math.random()*SAHA.length|0;
const olc_=T=>{const k=(W/2-GX)/(RW/2-T.m[0]);return{k,x:W/2-RW/2*k,y:G-T.m[1]*k}}; // resim → dünya
function sahneYukle(i){const T=SAHA[i];if(SR[i])return SR[i];const R=SR[i]={n:0};
 const L=[['bg',''],['tr','t'],['ka','k'],['rz','r']];if(SALEV[T.no])L.push(['al','a']);for(const[a,e]of L){const m=new Image;m.onload=()=>{R[a]=m;if(++R.n==L.length)sahneKur(R,T)};m.onerror=()=>{sahneSil(i)};m.src=`h/${T.no}${e}.webp`}return R}
function sahneKur(R,T){const AL=SALEV[T.no];
 // meşale altları temizlenir: alev artık resimde değil, alevCiz ile film gibi oynar
 if(AL){const[v,c]=cvs(R.bg.width,R.bg.height);c.drawImage(R.bg,0,0);for(const e of AL)c.drawImage(R.al,e.z[0],e.z[1],e.w,e.h,e.x,e.y,e.w,e.h);R.bg=v}
const o=olc_(T),q=1.3,[t,c]=cvs(BW*q,BH*q);R.o=o;c.setTransform(q,0,0,q,-BX*q,-BY*q);c.imageSmoothingQuality='high';
 // resmin dışı: yanlar aynalanır, üst ve alt koyulaşır
 const y=o.y-RUST*o.k,w=RW*o.k,h=RH*o.k;c.fillStyle='#0e0730';c.fillRect(BX,BY,BW,BH);
 for(const[X,s]of[[o.x,-1],[o.x+2*w,-1],[o.x,1]]){c.save();c.translate(X,0);c.scale(s,1);c.drawImage(R.bg,0,y,w,h);if(s>0)c.drawImage(R.bg,0,0,RW,2,0,BY,w,y-BY+1);c.restore()}
 c.fillStyle=lgr(c,0,y+h-70,0,y+h,'rgba(14,7,48,0)','#0e0730');c.fillRect(BX,y+h-70,BW,71);
 if(y>BY){c.fillStyle=lgr(c,0,BY,0,y+40,'#0e0730','rgba(14,7,48,0)');c.fillRect(BX,BY,BW,y+40-BY)}
 R.t=t;
 // tribün: resmin maskeli kopyası, dilimler hâlinde zıplar
 const[u,d]=cvs(RW,330);R.ty=270;d.drawImage(R.tr,0,-R.ty,RW,941);d.globalCompositeOperation='source-in';d.drawImage(R.bg,0,-R.ty-RUST);R.kal=u;
 ruzgarKur(R,T);R.hazir=1}
const sahneHazir=i=>!!(SR[i]&&SR[i].hazir);
// Sıradaki saha önceden yüklenir. Torbadan çekilir: sekizi de gelmeden aynı saha tekrar etmez.
let ST=[];function sahneSira(){if(!ST.length){ST=SAHA.map((_,i)=>i).sort(()=>Math.random()-.5);if(ST.at(-1)==SN)ST.unshift(ST.pop())}const y=ST.pop();sahneYukle(y);return y}
let SS=(sahneYukle(SN),sahneSira());
// menünün arkasındaki saha: 2 ya da 3 maçta bir, son oynanan sahaya geçer
let MN=SN,MK=2+(Math.random()*2|0);
function sahneSec(){if(sahneHazir(SS)||!sahneHazir(SN)){SN=SS;SS=sahneSira()}else sahneYukle(SS);
 if(--MK<1&&SN!=MN&&sahneHazir(SN)){MN=SN;MK=2+(Math.random()*2|0)}for(const i in SR)if(i!=SN&&i!=SS&&i!=MN)sahneSil(i);return SAHA[SN]}

const sahaIx=id=>SAHA.findIndex(s=>s.id==id);
// belli bir saha: macera bölümleri
function sahneSil(i){if(EKZ)EKZ.birak(SR[i]);delete SR[i]}
function sahneKoy(id){SN=sahaIx(id);sahneYukle(SN);for(const i in SR)if(i!=SN&&i!=SS&&i!=MN)sahneSil(i);return SAHA[SN]}

/* ================= RÜZGÂR =================
   Bayrak, flama, kumaş, çelenk, ışık ipi, ağaç ve palmiyeler resimden kesildi (h/<n>r.webp, RZ). Her parça kendi küçük
   tuvalinde ince şeritler hâlinde bükülür; kıvrımların ışığı ve gölgesi aynı dalgadan hesaplanır. Parçalar dönüşümlü yenilenir. */
const RP=36,HV={yilbasi:1,gunduz:.85,gece:.9,karli:1.05,buz:1.1,sokak:.95,kale:1.15,col:1.05};
// esinti: sahayı soldan sağa geçen, hiç tam durmayan rüzgâr (0,25–1,3)
const esinti=(t,x)=>{const q=t-x/620;return .8+.26*Math.sin(q*.8)+.18*Math.sin(q*1.7+1.3)+.12*Math.sin(q*3.1+.4)};
let RT=null;
function ruzgarKur(R,T){if(EKZ){R.agi=EKZ.ruzgarAg((RZ[T.no]||[]).map((d,i)=>({...d,f:(i*2.39)%TAU})),R.rz,RW);return}R.par=(RZ[T.no]||[]).map((d,i)=>{const[v,c]=cvs(d.w+RP*2,d.h+RP*2);return{...d,v,g:c,f:(i*2.39)%TAU,kur:0}});R.no=0;for(const o of R.par)ruzgarBuk(o,R.rz,0,1)}
// kıvrım gölgesi: yalnız kumaşın üstüne boyanır
function kivrim(g,o,fn,dik,n){const L=dik?o.w:o.h,s=6;g.save();g.globalCompositeOperation='source-atop';g.translate(RP,RP);if(dik)g.transform(1,0,.22,1,0,0);else g.transform(1,.3,0,1,0,0);
 for(let i=-s*6;i<L+s*8;i+=s){const e=fn(clamp(i/L,0,1),i)*n;if(Math.abs(e)<.012)continue;g.fillStyle=e>0?`rgba(255,246,225,${e*(o.i||1)})`:`rgba(4,4,26,${-e*1.35})`;if(dik)g.fillRect(i,-RP*3,s,o.h+RP*6);else g.fillRect(-RP*3,i,o.w+RP*6,s)}g.restore()}
function ruzgarBuk(o,A,t,h){const{w,h:H_,g,f}=o,[ax,ay]=o.a,e=esinti(t,o.x)*h;g.clearRect(0,0,o.v.width,o.v.height);
 const sut=(fn,s=2)=>{for(let i=0;i<w;i+=s){const q=Math.min(s,w-i),[dy,k]=fn(i/w,i);g.drawImage(A,ax+i,ay,q,H_,RP+i,RP+dy,q,H_*k)}};
 const sat=(src,sx,sy,W_,fn,s=3)=>{for(let j=0;j<H_;j+=s){const q=Math.min(s,H_-j),dx=fn(j/H_,j);g.drawImage(src,sx,sy+j,W_,q,sx==ax?RP+dx:dx,RP+j,W_,q)}};
 if(o.t=='B'){// üstten asılı: önce etek dalgası, sonra aşağı doğru büyüyen salınım
  const T=ruzgarAra(o.v.width,o.v.height),z=Math.min(1.1,H_/120),p=v=>v*4.9-t*4.3+f;T.clearRect(0,0,o.v.width,o.v.height);
  for(let i=0;i<w;i+=2){const u=i/w,q=Math.min(2,w-i),k=1+(.045*Math.sin(u*5.4-t*4.4+f)-.03)*e;T.drawImage(A,ax+i,ay,q,H_,RP+i,RP,q,H_*k)}
  const it=v=>v**1.25*z*e*(4+8*Math.sin(t*1.75+f)+6.5*Math.sin(p(v)));
  for(let j=0;j<H_+4;j+=2)g.drawImage(RT.canvas,0,RP+j,o.v.width,2,it(Math.min(1,j/H_)),RP+j,o.v.width,2);
  kivrim(g,o,v=>Math.cos(p(v)*1.35+.6)*Math.min(1,v*2.4),0,.23*Math.min(1.2,e))}
 else if(o.t=='F'){// direkten uca büyüyen dalga
  const B=Math.min(1.5,w/75),n=5.4*Math.max(1,w/110),p=u=>u*n-t*(6.4+e)+f,U=u=>o.s>0?u:1-u;
  sut(u=>{const q=U(u);return[q**.9*(B*(6+5*e)*Math.sin(p(q))*Math.min(1,q*2.2)+(1-Math.min(1,e))*9*q*B),1-.1*q*Math.abs(Math.cos(p(q)))]});
  kivrim(g,o,u=>Math.cos(p(U(u))+.5)*Math.min(1,U(u)*3),1,.28)}
 else if(o.t=='D'){// iki ucu bağlı: üst kenar sabit, etek kabarır
  const p=u=>u*7-t*3.8+f,P_=Math.min(1,w/90);
  for(let i=0;i<w;i+=4){const u=i/w,q=Math.min(4,w-i),y0=o.u[Math.min(o.u.length-1,i>>3)],y1=o.u[Math.min(o.u.length-1,(i>>3)+1)],y=lerp(y0,y1,(i&7)/8),L=H_-y;if(L<=1)continue;
   const s=Math.sin(Math.PI*u)**.7*e*P_*(5.5+5*Math.sin(p(u))+3.5*Math.sin(t*1.9+f));g.drawImage(A,ax+i,ay+y,q,L,RP+i,RP+y,q,L+s)}
  kivrim(g,o,u=>Math.cos(p(u)+.7)*Math.sin(Math.PI*u),1,.2*Math.min(1.2,e))}
 else if(o.t=='L')sut(u=>[Math.sin(Math.PI*u)*e*(2.9*Math.sin(t*2.1+f)+1.9*Math.sin(u*6-t*3.3+f)),1],4);
 else if(o.t=='W')sat(A,ax,ay,w,v=>v*e*(4.2*Math.sin(t*2+f)+1*Math.sin(t*4.3+f)));
 else if(o.t=='T')sat(A,ax,ay,w,v=>(1-v)**1.6*e*(5*Math.sin(t*1.5+f)+1.5*Math.sin(t*3.4+v*4+f)+1.5));
 else{// palmiye: göbek sabit, yaprak ucuna doğru artan salınım ve titreme
  const T=ruzgarAra(o.v.width,o.v.height),[cx,cy]=o.c,R_=w*.5;T.clearRect(0,0,o.v.width,o.v.height);
  for(let i=0;i<w;i+=2){const d=(i-cx)/R_,a=Math.abs(d)**1.5,q=Math.min(2,w-i);T.drawImage(A,ax+i,ay,q,H_,RP+i,RP+a*e*R_/75*(6.5*Math.sin(t*2+f+(d<0?1.1:0))+2.8*Math.sin(t*5+Math.abs(d)*5+f)),q,H_)}
  for(let j=-RP;j<H_+RP;j+=2){const d=(j-cy)/R_,a=Math.abs(d)**1.3;g.drawImage(RT.canvas,0,RP+j,o.v.width,2,a*e*R_/75*(3+5.5*Math.sin(t*2+f+.5)+1.6*Math.sin(t*4.4+d*4)),RP+j,o.v.width,2)}}}
function ruzgarAra(w,h){if(!RT||RT.canvas.width<w||RT.canvas.height<h)RT=cvs(Math.max(w,RT?RT.canvas.width:380),Math.max(h,RT?RT.canvas.height:280))[1];return RT}
function ruzgarCiz(c,R,T,t){if(EKZ){const{k,x}=R.o;EKZ.ruzgarBas(c,R,t,HV[T.id]||1);for(const s of[0,1]){const E=s?x+RW*k:x;c.fillStyle=s?lgr(c,E,0,E+300,0,'rgba(5,8,26,0)','rgba(5,8,26,.85)'):lgr(c,E-300,0,E,0,'rgba(5,8,26,.85)','rgba(5,8,26,0)');c.fillRect(s?E:BX,BY,s?BX+BW-E:E-BX,BH)}return}const N=R.par.length,h=HV[T.id]||1,pay=Math.ceil(N/(HAFIF?4:TEL?2:SEV>2?1:2));for(let i=0;i<pay;i++){const o=R.par[R.no=(R.no+1)%N];ruzgarBuk(o,R.rz,t,h)}
 const{k,x,y}=R.o;for(const o of R.par)c.drawImage(o.v,x+(o.x-RP)*k,y+(o.y-RP)*k,o.v.width*k,o.v.height*k);
 // resmin dışında kalan yanlar aynadır: kenara yakın parçalar orada da çizilir, sonra yanlar koyulaşır
 for(const s of[0,1]){const E=s?x+RW*k:x;c.save();c.beginPath();c.rect(s?E:BX,BY,s?BX+BW-E:E-BX,BH);c.clip();c.translate(2*E,0);c.scale(-1,1);for(const o of R.par)if(s?o.x+o.w>RW-280:o.x<280)c.drawImage(o.v,x+(o.x-RP)*k,y+(o.y-RP)*k,o.v.width*k,o.v.height*k);c.restore();
  c.fillStyle=s?lgr(c,E,0,E+300,0,'rgba(5,8,26,0)','rgba(5,8,26,.85)'):lgr(c,E-300,0,E,0,'rgba(5,8,26,.85)','rgba(5,8,26,0)');c.fillRect(s?E:BX,BY,s?BX+BW-E:E-BX,BH)}}

const ALEV={7:[[157,162,54],[1513,162,54],[551,314,40],[1122,314,40],[315,492,40],[756,488,40],[920,488,40],[1357,492,40]],8:[[107,462,40],[735,466,40],[958,466,40],[1581,460,40]]};
const PARLA={5:[[836,232,110,'#ff9d2a'],[836,560,90,'#ff9d2a']],6:[[836,215,120,'#ffb42a'],[836,480,80,'#ffb42a']],1:[[836,210,120,'#3f9cff']],3:[[836,236,120,'#3f9cff']],4:[[836,200,120,'#3f9cff']]};
const LAMBA={1:[245,90],3:[232,125],4:[230,90],5:[235,92],6:[218,102]};
function drawArena(c,T,t,hype){const i=SAHA.indexOf(T),R=SR[i],calm=RM?0:1;
 if(!R||!R.hazir){c.fillStyle=lgr(c,0,0,0,H,T.alt,'#0b1030');c.fillRect(BX,BY,BW,BH);c.fillStyle=T.gr;c.fillRect(BX,560,BW,BH);return}
 const{k,x,y}=R.o,X=a=>x+a*k,Y=b=>y+b*k;c.drawImage(R.t,BX,BY,BW,BH);
 // tribün
 if(calm&&(hype>.02||!HAFIF)){const n=22,w=RW/n;for(let j=0;j<n;j++){const f=(j*.618)%1*TAU,b=(1+Math.sin(t*2.1+f))*.9+hype*(4+Math.abs(Math.sin(t*8.5+f))*9);c.drawImage(R.kal,j*w,0,w,330,X(j*w),Y(R.ty)-b,w*k+.4,330*k)}}
 if(SALEV[T.no])alevCiz(c,R,T,t);
 ruzgarCiz(c,R,T,t);
 c.globalCompositeOperation='lighter';
 for(let j=0;j<3+hype*12;j++){const a=Math.floor(t*2.3+j*.37),f=(t*2.3+j*.37)%1,h=Math.abs(Math.sin(a*91.7+j*37.1)*43758.5);if(f<.13&&calm)gl_(c,'#ffffff',X(h%1*RW),Y(330+(h*7.3)%1*220),24,.9)}
 const L=LAMBA[T.no];if(L)for(const s of[L[0],RW-L[0]])gl_(c,T.lamp,X(s),Y(L[1]),150+8*Math.sin(t*1.7),.34+.05*Math.sin(t*2.3+s));
 for(const[a,b,r,q]of PARLA[T.no]||[])gl_(c,q,X(a),Y(b),r*k*1.4,.2+.1*Math.sin(t*2.2+b)+hype*.3);
 if(!HAFIF)for(const[j,[a,b,q]]of T.isik.entries()){const s=Math.sin(t*2.6+j*2.4);if(s>-.2)gl_(c,q,X(a),Y(b),15,.75*(s+.2))}
 c.globalCompositeOperation='source-over';
 for(const[j,[a,b,g]]of(ALEV[T.no]||[]).entries())alev(c,X(a),Y(b),g*k,t+j*1.7);
 if(T.kar)kar_(c,t,0)}
function alevCiz(c,R,T,t){const{k,x,y}=R.o;if(RM)t=.4;for(const e of SALEV[T.no]){const N=e.s.length/2,f=((t/e.d+e.f)%1)*N,i=f|0,q=f-i,X=x+e.x*k,Y=y+(e.y-RUST)*k,cz=n=>c.drawImage(R.al,e.s[n*2],e.s[n*2+1],e.w,e.h,X,Y,e.w*k,e.h*k);hep=()=>{cz(i%N);if(!HAFIF&&q>.08&&!RM){c.globalAlpha=q;cz((i+1)%N);c.globalAlpha=1}};hep();
 // resmin dışı aynadır: kenara yakın meşale orada da yanar
 for(const E of[x,x+RW*k]){const A=2*E-X-e.w*k;if(A>BX+BW||A+e.w*k<BX)continue;c.save();c.translate(2*E,0);c.scale(-1,1);hep();c.restore()}}}
// alevin çevresindeki ışık ve yükselen kıvılcımlar
function alev(c,x,y,g,t){if(RM)t=.4;c.globalCompositeOperation='lighter';gl_(c,'#ff8a2a',x,y-g*.7,g*(2.7+.25*Math.sin(t*9)+.15*Math.sin(t*17)),.36+.06*Math.sin(t*13));c.globalCompositeOperation='source-over';
 if(!RM)for(let j=0,n=HAFIF?3:6;j<n;j++){const q=(t*(.42+j%3*.09)+j/n)%1;gl_(c,j%2?'#ffd98a':'#ff9a3a',x+Math.sin(j*9+t*2.2)*g*(.35+q*.4),y-g*.5-q*g*2.9,(4.6-q*2.2)*(g>45?1.25:1),(1-q)*.95)}}
const KRTN=(()=>{const[k,c]=cvs(32,32);c.fillStyle='#fff';c.beginPath();c.arc(16,16,15,0,TAU);c.fill();return k})();
function kar_(c,t,on){c.globalAlpha=on?.8:.6;for(let j=0,n=HAFIF?14:(on?16:54)*(SEV>2?2.2:SEV>1?1.4:1)|0;j<n;j++){const h=(j*.618+on*.31)%1,z=on?1.5+h:.6+h*.7,y=((t*(34+z*46)+h*4100+j*61)%860)-70,x=BX+(((h*7919+j*137+Math.sin(t*.7+j)*30+t*14)%BW)+BW)%BW,r=1.2+z*1.5;c.drawImage(KRTN,x-r*1.07,y-r*1.07,r*2.13,r*2.13)}c.globalAlpha=1}

/* ================= KALE =================
   Direkler saha resminden kesilmiştir. File her karede çözülen yaylı bir ağdır: top iterse esner, direğe vurunca titrer. */
const KG=[null,null],KSX=1.1;
/* Kale görünümleri (KALE, data.js): mağazadan alınır, oyuncunun savunduğu kaleye konur. Yalnız görüntüdür:
   topun durduğu yer (agX) her zaman saha kalesinden (PA) hesaplanır, iki cihaz görünümden etkilenmez. */
const KIM={};
function kaleHazir(id){const g=KALE[id];if(!g)return true;let r=KIM[g.q];if(!r){r=KIM[g.q]={};const C=KALECAN[g.q],L=['a','o'];if(C){if(C.p)L.push('p');if(C.i)L.push('i')}r.n=L.length;r.y=0;for(const k of L){const m=new Image();m.onload=()=>{r[k]=m;r.y++};m.onerror=()=>{setTimeout(()=>{if(KIM[g.q]==r)delete KIM[g.q]},3000)};m.src='k/'+g.q+k+'.webp?2'}}return r.y==r.n}
const kaleNo=s=>{const e=M&&M.p&&M.p[s]&&M.p[s].P.eq,k=e&&e.k;return k&&KALE[k]&&kaleHazir(k)?k:''};
const kaleKose=g=>{const P=[];for(let j=0;j<16;j+=2)P.push([g.n[j],g.n[j+1]]);return P};
// köşe sırası: ön direk üst/alt, arka direk üst/alt, yan arka üst/alt, uzak arka üst/alt
function agKur(P){const[Nt,Nb,Ft,Fb,At,Ab,Ct,Cb]=P,ag=(a,b,d,e,nu,nv,al,w,on)=>{const N=(nu+1)*(nv+1),q={nu,nv,al,w,on,x0:new Float32Array(N),y0:new Float32Array(N),x:new Float32Array(N),y:new Float32Array(N),vx:new Float32Array(N),vy:new Float32Array(N)};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,n=j*(nu+1)+i;q.x0[n]=lerp(lerp(a[0],b[0],u),lerp(d[0],e[0],u),v);q.y0[n]=lerp(lerp(a[1],b[1],u),lerp(d[1],e[1],u),v)}return q};
 return{uzak:ag(Ct,Ft,Cb,Fb,7,13,.5,1.5),ust:ag(At,Ct,Nt,Ft,8,5,.6,1.5),arka:ag(At,Ct,Ab,Cb,9,14,.72,1.7),yan:ag(At,Nt,Ab,Nb,7,13,.95,2,1)}}
function kaleKur(T,s_){for(const s of s_==null?[0,1]:[s_]){const sy=GHT/(T.m[1]-T.bar),PA=[],id=kaleNo(s),S=KALE[id]||null;for(let j=0;j<16;j+=2)PA.push([GX+(T.n[j]-T.m[0])*KSX,G+(T.n[j+1]-T.m[1])*sy]);
 const P=S?kaleKose(S):PA;KG[s]={T,sy,P,PA,S,id,a:0,va:0,b:0,vb:0,kar:[],...agKur(P)}}}
const agList=K=>[K.uzak,K.ust,K.arka,K.yan];
// (x,y) çevresini (ix,iy) hızıyla iter; koordinat sol kale düzenindedir
function agVur(q,x,y,r,ix,iy){const w=q.nu+1;for(let j=1;j<q.nv;j++)for(let i=1;i<q.nu;i++){const n=j*w+i,d=((q.x0[n]-x)**2+(q.y0[n]-y)**2)/(r*r);if(d<6){const e=Math.exp(-d);q.vx[n]+=ix*e;q.vy[n]+=iy*e}}}
function kaleVur(s,g,x,y){const K=KG[s];if(!K)return;const X=s?W-x:x;K.va+=g*6*(X>GX-30?-1:.6);K.vb+=g*270;for(const q of agList(K))agVur(q,X,y,70,rnd(60,-60)*g-60*g,g*330);
 agVur(K.ust,X,y,90,0,g*260);if(K.T.kar&&!K.S)for(let j=0;j<10+g*16;j++)fx({x:x+rnd(70,-70),y:y-6,vx:rnd(120,-120),vy:rnd(20,-160),g:620,tip:'kar',c:'#f4faff',s:rnd(9,4),om:rnd(1,.5),vr:5});
 else for(let j=0;j<5+g*7;j++)fx({x:x+rnd(20,-20),y,vx:rnd(200,-200),vy:-rnd(200),g:700,c:K.S?K.S.f:K.T.no>6?'#d9a05a':'#ffffff',s:rnd(6,3),om:rnd(.5,.25)})}
// topun fileye ilk değdiği an: sert bir dalga yayılır
function agCarp(s,x,y,vx,vy){const K=KG[s];if(!K)return;SES.ag();const g=clamp(Math.abs(vx)/700,.45,1.3);agVur(K.arka,x-30,y,62,-1500*g,vy*.5);agVur(K.yan,x-10,y,80,-420*g,260*g);agVur(K.uzak,x,y,90,-420*g,160*g);agVur(K.ust,x-20,y-60,110,-120*g,-520*g);K.va-=4.5*g;K.vb-=110*g}
function agCoz(q,dt,K,s,t){const w=q.nu+1,k=2300,m=dt/2,b=M.top,bx=s?W-b.x:b.x,ic=M.hal!='oyun'&&bx<GX+6&&b.y>G-GHT-20;
 for(let z=0;z<2;z++)for(let j=1;j<q.nv;j++)for(let i=1;i<q.nu;i++){const n=j*w+i,ax=k*((q.x[n-1]+q.x[n+1]+q.x[n-w]+q.x[n+w])/4-q.x[n])-34*q.x[n]-2.6*q.vx[n],ay=k*((q.y[n-1]+q.y[n+1]+q.y[n-w]+q.y[n+w])/4-q.y[n])-34*q.y[n]-2.6*q.vy[n];
  q.vx[n]+=(ax+Math.sin(t*1.3+i*.7+j*.5)*26)*m;q.vy[n]+=ay*m;if(j==q.nv-1&&i==q.nu-1)for(let e=0;e<q.x.length;e++){q.x[e]+=q.vx[e]*m;q.y[e]+=q.vy[e]*m}}
 // top arka fileye yaslanınca ağ topun biçimini alır
 if(ic&&q==K.arka){const R=b.r+16;for(let j=1;j<q.nv;j++)for(let i=1;i<q.nu;i++){const n=j*w+i,dy=q.y0[n]-b.y;const u=i/q.nu-.5,e=Math.exp(-u*u*7);if(Math.abs(dy)<R*2.3){const h=Math.exp(-.8*(dy/R)**2),hed=bx-R*.92-lerp(q.x0[j*w],q.x0[j*w+q.nu],.5);if(hed<0){const d=hed*h*e;if(q.x[n]>d){q.vx[n]=(d-q.x[n])*8;q.x[n]=lerp(q.x[n],d,.55)}q.y[n]=lerp(q.y[n],-dy*.18*h*e,.3)}}}}}
function kaleAdim(dt){for(const s of[0,1]){const K=KG[s];if(!K)continue;for(const q of agList(K))agCoz(q,dt,K,s,M.t+s*3);
 K.va+=(-K.a*900-K.va*7)*dt;K.a+=K.va*dt;K.vb+=(-K.b*1500-K.vb*9)*dt;K.b+=K.vb*dt}}
// topun derinlik düzleminde arka filenin dinlenme yeri
const agX=(s,y)=>{const K=KG[s];if(!K)return 0;const P=K.PA,v=clamp((y-P[4][1])/(P[5][1]-P[4][1]),0,1);return lerp((P[4][0]+P[6][0])/2,(P[5][0]+P[7][0])/2,v)};
function agCiz(c,q,T){if(c.gx){c.ag(q,q.w+1.9,'#0b1230',q.al*.55);c.ag(q,q.w,T.net,q.al);return}const w=q.nu+1,X=n=>q.x0[n]+q.x[n],Y=n=>q.y0[n]+q.y[n];c.beginPath();
 // ipler düğümden düğüme hafif sarkar
 for(let j=0;j<=q.nv;j++)for(let i=0;i<=q.nu;i++){const n=j*w+i,x=X(n),y=Y(n);if(i<q.nu){const a=X(n+1),b=Y(n+1);c.moveTo(x,y);c.quadraticCurveTo((x+a)/2,(y+b)/2+2.6,a,b)}if(j<q.nv){c.moveTo(x,y);c.lineTo(X(n+w),Y(n+w))}}
 c.lineCap='round';c.globalAlpha=q.al*.55;c.lineWidth=q.w+1.9;c.strokeStyle='#0b1230';c.stroke();c.globalAlpha=q.al;c.lineWidth=q.w;c.strokeStyle=T.net;c.stroke();
 if(q.on){c.fillStyle='#ffffff';c.beginPath();for(let j=1;j<q.nv;j++)for(let i=1;i<q.nu;i++){const n=j*w+i,x=X(n),y=Y(n);c.moveTo(x+1.9,y);c.arc(x,y,1.9,0,TAU)}c.fill()}c.globalAlpha=1}
const kaleTit=(c,K)=>{c.translate(GX-40,G);c.transform(1,0,K.a*.16,1+K.b*.0022,0,0);c.translate(-(GX-40),-G)};
function kaleCiz(c,K,s,on){const S=K.S,P=K.P,r=KIM[S.q],T={net:S.f};c.save();if(s){c.translate(W,0);c.scale(-1,1)}
 if(!on){c.fillStyle='rgba(6,8,28,.26)';poly(c,...P[1],...P[3],...P[7],...P[5]);c.fill();kaleTit(c,K);agCiz(c,K.uzak,T);agCiz(c,K.arka,T);agCiz(c,K.ust,T);c.drawImage(r.a,-12,270,300,420);if(!KIsus)kaleCanli(c,S,0,M?M.t:mt,K.a)}
 else{kaleTit(c,K);agCiz(c,K.yan,T);c.drawImage(r.o,-12,270,300,420);if(!KIsus)kaleCanli(c,S,1,M?M.t:mt,K.a)}c.restore()}
// mağaza ve dolap: bir kalenin durgun hâli, ara tuvalde saklanır (a: arka katman, o: ön katman); hareketli parçalar aralarına canlı çizilir
const KON={};
function kaleOn(id){const S=KALE[id];if(KON[id])return KON[id];if(!S||!kaleHazir(id))return null;const r=KIM[S.q],K=agKur(kaleKose(S)),T={net:S.f},yeni=()=>{const[v,c]=cvs(600,840);c.scale(2,2);c.translate(12,-270);return[v,c]},[a,c]=yeni(),[o,d]=yeni();
 for(const k of['uzak','arka','ust'])agCiz(c,K[k],T);c.drawImage(r.a,-12,270,300,420);agCiz(d,K.yan,T);d.drawImage(r.o,-12,270,300,420);return KON[id]={a,o}}
function kaleTam(c,id,t){const k=kaleOn(id);if(!k)return false;const S=KALE[id];c.drawImage(k.a,-12,270,300,420);kaleCanli(c,S,0,t,0);c.drawImage(k.o,-12,270,300,420);kaleCanli(c,S,1,t,0);return true}
// ışıklı süsler: nefes alan parıltı, alevlerde yükselen kıvılcım
function kaleIsik(c,S,t){S.i.forEach(([x,y,r,k,kv],n)=>{const q=RM?.5:.5+.5*Math.sin(t*(kv?7.3:2.1)+n*2.4)*(kv?.6+.4*Math.sin(t*17+n):1);c.globalCompositeOperation='lighter';gl_(c,k,x,y,r*(.9+q*.16),.2+q*.26);c.globalCompositeOperation='source-over';
 if(kv&&!RM)for(let j=0,m=HAFIF?2:5;j<m;j++){const u=(t*(.5+j*.07)+j*.27+n*.4)%1;gl_(c,k,x+Math.sin(j*5+t*2.2)*r*.3,y-r*.2-u*r*1.5,5*(1-u*.5),(1-u)*.95)}})}
/* --- kale canlandırması ---
   Hareketli parçalar (alev, bayrak, fener, yaprak, kanat, top) resimden ayrılmıştır (KALECAN, araclar/kale_can.py): alev, bayrak ve yaprak
   hazır karelerden film gibi oynar, fener ile kanat askı noktasında salınır. Işıyan yerler (neon, lav, buz) ayrı bir resimdir, üstünde dalga gezer.
   KSUS: kaleye özel süsler; yerler 600x840 kale resminin pikselidir. Hepsi yalnız görüntüdür. */
const KISI={0:'akim',3:'parla',4:'lav',6:'akim',10:'akim',12:'parla',13:'lav',16:'lav',23:'akim',26:'mum',28:'parla'};
const KSUS={0:[['yildiz','#8ff4ff',[290,212,30],[455,262,16]]],1:[['toz','#e8c890',14,[10,480,560,780]]],2:[['yildiz','#fff0b0',[84,98,20],[410,118,20],[330,160,24],[212,262,18],[480,204,16]]],
 3:[['kar','#ffffff',16,[10,490,60,760]],['yildiz','#e6fbff',[256,96,26],[92,214,20],[418,212,20],[30,570,20],[462,590,20],[280,250,24]]],
 4:[['koz','#ffb04a',[60,430,40],[96,690,60],[450,640,40],[290,330,50],[440,250,40]]],
 6:[['yildiz','#fff6b0',[258,134,24],[190,186,18],[342,170,18]],['kivilcim','#ff5af0',[140,250],[440,250]]],
 7:[['yildiz','#fff0b0',[132,150,20],[386,146,20],[150,230,16],[370,226,16]]],
 8:[['koz','#c77bff',[90,90,40],[404,80,40]]],
 9:[['yildiz','#fff0b0',[273,122,26],[158,164,18],[370,166,18],[286,226,24],[92,210,16],[440,212,16]]],
 10:[['kivilcim','#7fd8ff',[62,366],[112,260]],['yildiz','#d8f6ff',[134,262,18],[448,240,18]]],
 11:[['yildiz','#ffffff',[24,180,24],[506,150,24],[108,150,18],[428,130,18],[52,546,18]]],
 12:[['kar','#ffffff',14,[10,470,80,780]],['damla','#c8f4ff',[194,412,320],[270,390,320],[340,384,320]],['yildiz','#ffffff',[130,240,22],[420,214,22],[120,790,24],[440,720,22]]],
 13:[['koz','#ffb04a',[74,250,40],[400,230,30],[280,330,60],[60,740,50],[430,720,40]],['damla','#ffae3a',[262,346,330],[210,338,360]]],
 14:[['yildiz','#fff6c0',[190,122,20],[340,128,20],[262,214,18]],['tuy','#ffffff',5,[20,470,150,760]]],
 15:[['yaprak','#ff9cc8',12,[0,540,200,800]]],
 16:[['koz','#a86bff',[80,180,40],[420,160,40],[266,220,20],[30,680,30],[470,690,30]]],
 17:[['konfeti','',16,[0,480,60,780]],['yildiz','#fff2a8',[62,520,30],[474,520,16]]],
 18:[['siren','#ff2a1c',[98,172,0],[413,154,1.6]]],
 20:[['gez','#ffffff',[[122,800],[122,300],[466,270],[452,740]]]],
 21:[['kar','#ffffff',20,[0,480,60,780]],['gez','#ffffff',[[124,800],[124,280],[440,262],[440,730]]]],
 22:[['yildiz','#fff0b0',[230,118,26],[112,176,18],[340,170,18],[242,248,24],[438,262,18]]],
 23:[['kivilcim','#7ff0ff',[100,300],[430,250]]],
 24:[['yildiz','#ffffff',[250,236,14]]],
 26:[['yarasa','#241436',[150,150,130,46,0],[380,120,110,40,2.2],[270,210,190,60,4]],['koz','#ffb04a',[72,330,30],[420,300,30]]],
 27:[['cim','#8fe05a',8,[20,460,700,800]]],
 28:[['yildiz','#ffe0ff',[255,96,28],[118,190,20],[400,190,20],[60,300,18],[440,280,18],[256,190,26]],['koz','#d98aff',[150,240,40],[360,240,40]]]};
const ks_=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const kYagis={kar:[46,18,1],yaprak:[70,46,0],konfeti:[110,34,0],tuy:[42,60,0],toz:[-14,30,1],cim:[-26,40,0]};
function kaleSus(c,L,t){for(const[y,k,...v]of L){
 if(y=='yildiz'){v.forEach(([x,Y,r],n)=>{const u=(t/2.6+ks_(n*3.1+x))%1,q=u<.34?Math.sin(u/.34*Math.PI):0;if(q<.03)return;c.save();c.translate(x,Y);c.rotate(.2+u);c.globalCompositeOperation='lighter';gl_(c,k,0,0,r*.9,q*.6);for(let j=0;j<2;j++){c.save();c.rotate(j*Math.PI/2);c.scale(1,.1);gl_(c,'#ffffff',0,0,r*1.7*q,q);c.restore()}c.restore()})}
 else if(y=='koz'){v.forEach(([x,Y,g],n)=>{const m=HAFIF?2:4;for(let j=0;j<m;j++){const h=ks_(n*7+j*1.7),u=(t*(.32+h*.2)+j/m+h)%1;gl_(c,k,x+(h-.5)*2*g+Math.sin(u*7+j*2+n)*12,Y-u*150,(9-6*u)*(.7+h*.6),Math.sin(u*Math.PI)**.6*.95)}})}
 else if(y=='damla'){v.forEach(([x,Y,h],n)=>{const u=(t/2.4+n*.37)%1;if(u<.55){c.globalAlpha=.95;c.fillStyle=k;c.beginPath();c.ellipse(x,Y+u*5,4,3+u*9,0,0,TAU);c.fill()}else{const q=(u-.55)/.45,z=q*q*h;if(q<.93){c.globalAlpha=.95;c.fillStyle=k;c.beginPath();c.ellipse(x,Y+4+z,3.6,8,0,0,TAU);c.fill()}else{c.globalAlpha=(1-q)*10;c.strokeStyle=k;c.lineWidth=2.5;c.beginPath();c.ellipse(x,Y+h,8+(q-.93)*260,3,0,0,TAU);c.stroke()}}c.globalAlpha=1})}
 else if(y=='siren'){for(const[x,Y,f]of v){const a=t*5.6+f,b=Math.cos(a),z=Math.sin(a),o=Math.max(0,b);// dönen lamba: ışık öne gelince parlar, yanlara huzme atar
   for(const n of[-1,1]){const h=Math.max(0,z*n);if(h<.05)continue;c.save();c.translate(x+n*(24+h*64),Y);c.scale(1,.36);gl_(c,k,0,0,40+h*105,h*.8);c.restore()}
   c.globalCompositeOperation='lighter';   gl_(c,k,x,Y,70+o*50,.3+o*.5);gl_(c,'#ffd9b0',x+z*18,Y+4,16+o*20,.35+o*.65);c.globalCompositeOperation='source-over'}}
 else if(y=='gez'){const P=v[0],B=[];let T_=0;for(let j=1;j<P.length;j++){const l=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);B.push(l);T_+=l}let u=(t/4.2%1)*1.7*T_;if(u<T_){let j=0;while(u>B[j])u-=B[j++];const q=u/B[j],x=lerp(P[j][0],P[j+1][0],q),Y=lerp(P[j][1],P[j+1][1],q);c.save();c.globalCompositeOperation='lighter';c.translate(x,Y);c.rotate(Math.atan2(P[j+1][1]-P[j][1],P[j+1][0]-P[j][0]));c.scale(1,.3);gl_(c,k,0,0,58,.75);gl_(c,k,0,0,26,1);c.restore()}}
 else if(y=='kivilcim'){v.forEach(([x,Y],n)=>{const u=(t*.8+n*.43)%1;if(u>.2)return;const s=Math.floor(t*22)+n*9;c.save();c.globalCompositeOperation='lighter';gl_(c,k,x,Y,46,.8);c.lineCap='round';for(const[w,q]of[[7,k],[2.5,'#ffffff']]){c.strokeStyle=q;c.lineWidth=w;c.globalAlpha=w>5?.5:1;c.beginPath();for(let j=0;j<3;j++){const a=ks_(s+j)*TAU;c.moveTo(x,Y);for(let i=1;i<4;i++)c.lineTo(x+Math.cos(a)*i*15+(ks_(s+j*5+i)-.5)*22,Y+Math.sin(a)*i*15+(ks_(s*2+j*3+i)-.5)*22)}c.stroke()}c.restore()})}
 else if(y=='yarasa'){c.fillStyle=k;v.forEach(([x,Y,a,b,f])=>{const u=t*.9+f,X_=x+Math.sin(u)*a,Y_=Y+Math.sin(u*2.1+f)*b,k_=Math.sin(t*15+f*3),s=1.3+.3*Math.cos(u);c.save();c.translate(X_,Y_);c.scale(s,s);c.rotate(Math.cos(u)*.2);c.strokeStyle='#ff9a3a';c.lineWidth=2;c.beginPath();for(const n of[-1,1]){c.moveTo(0,-2);c.quadraticCurveTo(n*12,-14-k_*8,n*28,-6-k_*16);c.quadraticCurveTo(n*22,0-k_*6,n*18,5-k_*6);c.quadraticCurveTo(n*10,0,0,8)}c.fill();c.beginPath();c.ellipse(0,1,5,9,0,0,TAU);c.fill();c.beginPath();c.moveTo(-5,-5);c.lineTo(-4,-14);c.lineTo(0,-8);c.lineTo(4,-14);c.lineTo(5,-5);c.fill();c.restore();c.fillStyle='#ffcf4a';c.beginPath();c.arc(X_-2,Y_-3*s,1.4,0,TAU);c.arc(X_+2,Y_-3*s,1.4,0,TAU);c.fill();c.fillStyle=k})}
 else{const[hz,sav,yv]=kYagis[y],n=HAFIF?v[0]>>1:v[0],[x0,x1,y0,y1]=v[1],H=y1-y0,D='#ff4a5a #ffd23a #3fd07a #48b4ff #ffffff'.split(' ');c.fillStyle=k||'#fff';// yağan ya da uçuşanlar
  for(let j=0;j<n;j++){const h=ks_(j*2.7+x0),g=ks_(j*5.3+1),u=((t*hz*(.7+g*.6))/H+h*7+j/n)%1,q=(u+1)%1,Y=y0+q*H,x=x0+(j+.5)/n*(x1-x0)+Math.sin(t*(.7+g)+j*2)*sav,r=3+g*3.5;c.globalAlpha=Math.min(1,q*7,(1-q)*7)*(y=='toz'?.45:.95);
   if(!k)c.fillStyle=D[j%5];c.beginPath();if(yv)c.arc(x,Y,y=='toz'?r*1.3:r,0,TAU);else{const a=t*(1+g)+j,z=Math.cos(t*(2+g*2)+j);y=='konfeti'?c.ellipse(x,Y,6,1.5+4*Math.abs(z),a,0,TAU):y=='tuy'?c.ellipse(x,Y,13,3+2*Math.abs(z),a*.4,0,TAU):y=='cim'?c.ellipse(x,Y,7,2,a,0,TAU):c.ellipse(x,Y,8,3+3.5*Math.abs(z),a,0,TAU)}c.fill()}c.globalAlpha=1}}}
// ışıyan yerlerin üstünde gezen dalga: 35 yatay şerit, her biri kendi parlaklığıyla
function kaleIsi(c,r,on,y,t){c.globalCompositeOperation='lighter';if(y=='mum'){const q=.45+.25*Math.sin(t*9.3)*Math.sin(t*5.1)+.2*Math.sin(t*2.7);c.globalAlpha=clamp(q,.1,1);c.drawImage(r.i,on*300,0,300,420,-12,270,300,420)}
 else for(let j=0;j<35;j++){const v=j*12,q=y=='akim'?.12+.88*Math.max(0,Math.sin(v*.021+t*3.1))**4+.1*Math.sin(t*2.2):y=='lav'?.42+.36*Math.sin(v*.034-t*1.7)+.26*Math.sin(v*.083+t*2.3+on):.1+.95*Math.max(0,Math.sin(v*.0135-t*1.9))**14;if(q<.04)continue;c.globalAlpha=Math.min(1,q);c.drawImage(r.i,on*300,v,300,12,-12,270+v,300,12)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function kaleCanli(c,S,on,t,sar){const r=KIM[S.q],C=KALECAN[S.q],G_=on||0;if(RM)t=.4;if(C&&r&&r.y==r.n){
 if(C.i)kaleIsi(c,r,G_,KISI[S.q],t);
 if(C.p)for(const e of C.p){if(e.o!=G_)continue;const[sx,sy,w,h]=e.s,x=e.x/2-12,y=e.y/2+270,W_=e.w/2,H_=e.h/2;
  if(e.t){c.save();if(e.t==2)c.translate(0,Math.sin(t*TAU/e.d)*e.g/2);else{const mx=e.m[0]/2-12,my=e.m[1]/2+270,a=t*TAU/e.d+e.f*TAU;c.translate(mx,my);c.rotate(e.t==3?t*TAU/e.d:e.g*Math.PI/180*(Math.sin(a)+.25*Math.sin(a*2.3+1))+clamp((sar||0)*1.6,-.3,.3));c.translate(-mx,-my)}c.drawImage(r.p,sx,sy,w,h,x,y,W_,H_);c.restore();continue}
  // film: iki komşu kare birbirine karışır, geçiş belli olmaz
  let f=((t/e.d+(e.f||0))%1)*(e.g?2*(e.n-1):e.n),i=f|0,q=f-i;const ks=n=>{n=e.g?(n<e.n?n:2*(e.n-1)-n):n%e.n;c.drawImage(r.p,sx+n%e.c*(w+6),sy+(n/e.c|0)*(h+6),w,h,x,y,W_,H_)};ks(i);if(!HAFIF&&q>.08&&!RM){c.globalAlpha=q;ks(i+1);c.globalAlpha=1}}}
 if(on){if(S.q!=18)kaleIsik(c,S,t);const L=KSUS[S.q];if(L&&!RM){c.save();c.translate(-12,270);c.scale(.5,.5);kaleSus(c,L,t);c.restore()}}}
function goal(c,s,on,T){let K=KG[s];if(!K||K.T!=T||K.id!=kaleNo(s)){kaleKur(T,K&&K.T==T?s:null);K=KG[s]}if(K.S)return kaleCiz(c,K,s,on);const R=SR[SAHA.indexOf(T)],P=K.P,odun=T.no>6;c.save();if(s){c.translate(W,0);c.scale(-1,1)}
 // çarpınca bütün kale tabanından yaylanır
 const tit=()=>{c.translate(GX-40,G);c.transform(1,0,K.a*.16,1+K.b*.0022,0,0);c.translate(-(GX-40),-G)};
 const kare=(x0,x1)=>{if(!R||!R.hazir)return;const L=GX+(-10-T.m[0])*KSX,U=G+(480-T.m[1])*K.sy,S=492/246,a=(x0-L)/KSX*S,b=(x1-L)/KSX*S;c.drawImage(R.ka,Math.max(0,a),0,Math.min(R.ka.width,b)-Math.max(0,a),544,L+Math.max(0,a)/S*KSX,U,(Math.min(R.ka.width,b)-Math.max(0,a))/S*KSX,544/S*K.sy)};
 const cub=(a,b,w)=>{c.lineCap='round';for(const[l,q]of odun?[[w+4,'#2a170c'],[w,'#8a5226'],[w*.4,'#b87434']]:[[w+4,'#141d3e'],[w,'#8fa3d8'],[w*.4,'#c3d0f2']]){c.lineWidth=l;c.strokeStyle=q;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}};
 const orta=(P[0][0]+P[2][0])/2;
 if(!on){c.fillStyle='rgba(6,8,28,.26)';poly(c,...P[1],...P[3],...P[7],...P[5]);c.fill();tit();
  agCiz(c,K.uzak,T);cub(P[5],P[7],8);cub(P[7],P[3],8);agCiz(c,K.arka,T);agCiz(c,K.ust,T);cub(P[6],P[7],7);cub(P[6],P[2],7);kare(orta,GX+400)}
 else{tit();agCiz(c,K.yan,T);kare(-400,orta)}c.restore()}

/* ================= TELEFON ÖNBELLEĞİ =================
   Arka plan iki karede bir ara tuvale çizilir, durgun file de resim olarak saklanır; ikisi de yalnız görüntüdür. */
const AO={k:'',a:null,n:0},KO={};
function arenaH(c,T,t,hype){const m=c.getTransform(),s=m.a,z=M&&(M.sine||M.hal=='gol'||M.hal=='tekrar'||M.sars>4);if(!TEL||EKZ||z||TK.ic)return drawArena(c,T,t,hype);
 // ekranda görünen bölge ve kamera payı
 const P=36,cw=c.canvas.width,x0=Math.max(BX,-m.e/s-P),x1=Math.min(BX+BW,(cw-m.e)/s+P),y0=Math.max(BY,-m.f/s-P),y1=Math.min(BY+BH,(c.canvas.height-m.f)/s+P),k=[T.id,!!SR[SAHA.indexOf(T)]?.hazir,cw,c.canvas.height,Math.round(s*60)].join();
 if(AO.k!=k||AO.x0>-m.e/s&&AO.x0>BX||AO.x1<(cw-m.e)/s&&AO.x1<BX+BW){Object.assign(AO,{k,x0,x1,y0,y1,s,n:0});const w=Math.ceil((x1-x0)*s),h=Math.ceil((y1-y0)*s);if(!AO.a)AO.a=cvs(w,h);else if(AO.a[0].width!=w||AO.a[0].height!=h){AO.a[0].width=w;AO.a[0].height=h}}
 const[A_,a]=AO.a;if(!(AO.n++&1)){a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,A_.width,A_.height);a.setTransform(AO.s,0,0,AO.s,-AO.x0*AO.s,-AO.y0*AO.s);drawArena(a,T,t,hype)}
 c.drawImage(A_,AO.x0,AO.y0,A_.width/AO.s,A_.height/AO.s)}
const KOX=-72,KOY=254,KOW=346,KOH=440;
const agDurgun=K=>{if(Math.abs(K.a)>.004||Math.abs(K.b)>.4||Math.abs(K.va)>.12||Math.abs(K.vb)>12)return false;for(const q of agList(K))for(let i=0;i<q.x.length;i++)if(Math.abs(q.x[i])>1.6||Math.abs(q.y[i])>1.2||Math.abs(q.vx[i])>16||Math.abs(q.vy[i])>10)return false;return true};
let KIsus=false;
function goalH(c,s,on,T){const K=KG[s];if(!TEL||!K||K.T!=T||K.id!=kaleNo(s)||!agDurgun(K)||K.S&&!kaleHazir(K.id))return goal(c,s,on,T);const m=c.getTransform(),q=m.a,ad=s+'_'+on,hz=!!SR[SAHA.indexOf(T)]?.hazir;let o=KO[ad];
 if(!o||o.K!=K||o.hz!=hz||o.q>q*1.7||o.q<q*.6||Math.abs(o.q/q-1)>.04&&!(M.sine||M.hal=='gol'||M.hal=='tekrar'||M.sars)){const w=Math.ceil(KOW*q),h=Math.ceil(KOH*q);if(!o)o=KO[ad]={a:cvsG(w,h)};o.K=K;o.hz=hz;o.q=q;const a=o.a[0];boyG(a,w,h);const x=o.a[1],sx=s?W-KOX-KOW:KOX;x.setTransform(q,0,0,q,-sx*q,-KOY*q);KIsus=true;try{goal(x,s,on,T)}finally{KIsus=false}}
 const a=o.a[0];c.drawImage(a,s?W-KOX-KOW:KOX,KOY,a.width/o.q,a.height/o.q);if(K.S){c.save();if(s){c.translate(W,0);c.scale(-1,1)}kaleCanli(c,K.S,on,M?M.t:mt,0);c.restore()}}
