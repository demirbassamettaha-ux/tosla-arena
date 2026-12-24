'use strict';
/* ================= ONLINE MAÇ MOTORU =================
   İki cihaz aynı maçı aynı anda yürütür, ağdan yalnız tuşlar geçer. Rakibin tuşu gelene kadar son hâli sürüyor sayılır;
   farklı çıkarsa o kareye dönülüp yeniden oynatılır. Kurucu ara sıra denetim noktası yollar, sapma olursa durum eşitlenir. */
let KR=null;const krnd=(a=1,b=0)=>b+(KR?KR():Math.random())*(a-b);// oynanışı etkileyen rastgelelik: online'da iki tarafta aynıdır
const AG={on:false,N:128,GEC:2,ONDE:26,f:0,ben:0,n:0,gir:[{},{}],tekrar:false,sayac:{geri:0,esit:0,enUzun:0}};
const AG_CANLI=new Set(['fx','yz','sars','flash','coş','bildi','saha','iz','ch','lv','eq','ekA','ekB','ben','adlar','kz','terk','kural','tkr','ifs']);// geri sarılmayan alanlar
const AGT=[...EY,'i0','i1','i2','i3'];// ağdan geçen tuşlar
const agBit=o=>AGT.reduce((t,k,i)=>t|(o[k]?1<<i:0),0),agTus=b=>{const o={};AGT.forEach((k,i)=>o[k]=b>>i&1);return o};
function agKlon(o,h){if(o===null||typeof o!='object')return o;let r=h.get(o);if(r)return r;r=Array.isArray(o)?[]:{};h.set(o,r);for(const k in o)r[k]=AG_CANLI.has(k)?o[k]:agKlon(o[k],h);return r}
const agKaydet=()=>({m:agKlon(M,new Map()),birik});
function agYukle(s){const m=s.m,h=new Map([[m,M],[m.p[0],M.p[0]],[m.p[1],M.p[1]],[m.top,M.top]]);
 const dol=(t,k,at)=>{for(const q in t)if(!(q in k)&&!AG_CANLI.has(q))delete t[q];for(const q in k)if(!AG_CANLI.has(q)&&!(at&&at.includes(q)))t[q]=agKlon(k[q],h)};
 dol(M,m,['p','top']);dol(M.p[0],m.p[0]);dol(M.p[1],m.p[1]);dol(M.top,m.top);birik=s.birik}
// Ses ve parçacık: yeniden oynatılan karede yalnız daha önce gösterilmemiş olanlar çıkar
AG.goster=function(k){if(!this.on)return true;const f=this.sf;if(!this.tekrar){this.log[k]=f;return true}if(this.izin.has(k))return true;const l=this.log[k];if(l!==undefined&&Math.abs(l-f)<9)return false;this.log[k]=f;this.izin.add(k);return true};
for(const k in SES)if(!['tik','sec','kazan','kaybet'].includes(k)){const f=SES[k];SES[k]=(...a)=>{if(AG.goster('s'+k))f.apply(SES,a)}}
AG.basla=function(o){Object.assign(this,{on:true,ben:o.ben,tohum:o.tohum,n:o.n,f:0,sf:0,kay:[],benim:[],onun:[],kul:[],log:{},izin:new Set(),geri:1e9,bt:0,durak:0,durT:0,fark:0,fark2:0,al_:0,rf:-1,sonG:0,duz:[[0,0],[0,0],[0,0]],den:[],bak:new Set(),iste:0,istek:0,anlik:null,uyg:0,sayac:{geri:0,esit:0,enUzun:0}});
 for(let i=0;i<this.GEC;i++)this.benim[i]=this.onun[i]=0;this.sonB=this.sonO=this.ack=this.GEC-1};
AG.bitir=function(){this.on=false;KR=null};
AG.kare=function(i){this.sf=i;this.izin.clear();const a=this.benim[i]||0,b=this.onun[i]??(this.kul[i]=this.onun[this.sonO]||0);if(this.onun[i]!==undefined)this.kul[i]=b;
 this.gir[this.ben]=agTus(a);this.gir[1-this.ben]=agTus(b);KR=rng((this.tohum+Math.imul(i,7919))|0);macFiz(1/60);KR=null};
AG.oynat=function(bas){// bas karesinden şimdiye kadar yeniden oynat
 const L=[M.p[0],M.p[1],M.top],e=L.map(q=>[q.x,q.y]),g=M.p[0].gol+M.p[1].gol,s=this.f;agYukle(this.kay[bas%this.N]);this.tekrar=true;for(let i=bas;i<s;i++){this.kay[i%this.N]={f:i,...agKaydet()};this.kare(i)}this.tekrar=false;this.sf=s;
 this.sayac.geri++;this.sayac.enUzun=Math.max(this.sayac.enUzun,s-bas);
 L.forEach((q,i)=>{const d=this.duz[i];if(i==this.ben)return;d[0]+=e[i][0]-q.x;d[1]+=e[i][1]-q.y;if(Math.hypot(d[0],d[1])>260||g!=M.p[0].gol+M.p[1].gol)d[0]=d[1]=0})};
AG.adim=function(dt){this.cek();if(this.geri<this.f){const b=this.geri;this.oynat(b)}this.geri=1e9;this.esitle();
 const sk=(this.fark-this.fark2)/2,hiz=this.al_<12?1:1-clamp(sk*.03,-.1,.1)-(Math.abs(sk)>6?Math.sign(sk)*.2:0);
 this.bt=Math.min(this.bt+dt*hiz,.1);let n=0;
 while(this.bt>=1/60&&n<6){if(this.f-this.sonO>this.ONDE){this.bt=0;const t=performance.now();this.durT||=t;this.durak=(t-this.durT)/1000;break}this.durak=0;this.durT=0;this.bt-=1/60;n++;const f=this.f;
  this.benim[f+this.GEC]=ekran=='mac'&&!M.terk?agBit(girdi(0)):0;this.sonB=f+this.GEC;this.kay[f%this.N]={f,...agKaydet()};this.kare(f);this.f++;this.sf=this.f}
 for(const d of this.duz){const k=Math.exp(-dt*13);d[0]*=k;d[1]*=k}
 if(!M.sine&&!(M.hs>0))macGor(Math.min(dt,.05));this.yolla()};
/* --- ağ paketi: son durum olarak yollanır, kaybolan paketin tuşları sonrakinde de vardır --- */
const agSik=(L,b,s)=>{const o=[];for(let i=b;i<=s;i++){const v=L[i]||0,q=o.at(-1);if(q&&q[0]==v&&q[1]<999)q[1]++;else o.push([v,1])}return o.map(q=>q[0].toString(36)+'.'+q[1].toString(36)).join('_')};
AG.paket=function(){const o={n:this.n,f:this.f,k:this.sonO,b:this.ack+1,g:agSik(this.benim,this.ack+1,this.sonB),a:+this.fark.toFixed(1)};
 if(this.ben==0){const F=Math.min(this.sonO+1,this.f-1),q=F-F%20;if(q>0&&this.den.at(-1)?.[0]!=q&&this.kay[q%this.N]?.f==q)this.den=[...this.den.slice(-2),agOzet(q,this.kay[q%this.N].m)];o.d=this.den;
  if(this.istek>this.uyg&&!this.anlik&&this.kay[F%this.N]?.f==F)this.anlik={F,d:durumPaket(this.kay[F%this.N])};if(this.anlik)o.s=this.anlik}
 else{if(this.iste)o.i=this.iste;o.y=this.uyg}return o};
AG.al=function(m){if(!m||m.n!==this.n||typeof m.f!='number')return;
 if(m.f>this.rf){this.rf=m.f;this.fark=this.al_?lerp(this.fark,this.f-m.f,.12):this.f-m.f;this.fark2=+m.a||0;this.al_++}
 if(m.k>this.ack&&m.k<=this.sonB)this.ack=m.k;
 if(typeof m.g=='string'&&m.g.length<3000){let i=m.b|0;for(const q of m.g.split('_')){const[v,c]=q.split('.').map(x=>parseInt(x,36));if(!(v>=0&&v<1<<13&&c>0&&c<1000))break;for(let j=0;j<c;j++,i++)if(i==this.sonO+1&&i<this.f+400){this.onun[i]=v;this.sonO=i;if(i<this.f&&this.kul[i]!==v)this.geri=Math.min(this.geri,i)}}}
 if(this.ben==0){if(m.i>this.istek)this.istek=m.i;if(this.anlik&&m.y>=this.anlik.F){this.uyg=Math.max(this.istek,m.y);this.anlik=null}}else{if(Array.isArray(m.d))this.den=m.d;if(m.s&&m.s.F>this.uyg)this.anlik=m.s}};
const agOzet=(F,m)=>[F,Math.round(m.top.x),Math.round(m.top.y),Math.round(m.p[0].x),Math.round(m.p[0].y),Math.round(m.p[1].x),Math.round(m.p[1].y),m.p[0].gol*100+m.p[1].gol,m.hal];
AG.esitle=function(){if(this.ben==0)return;
 for(const d of this.den){const F=d[0];if(this.bak.has(F)||F>this.sonO+1||F>=this.f)continue;this.bak.add(F);const k=this.kay[F%this.N];if(!k||k.f!=F)continue;const o=agOzet(F,k.m);if(o[7]!==d[7]||o[8]!==d[8]||[1,2,3,4,5,6].some(i=>Math.abs(o[i]-d[i])>(k.m.hal=='gol'&&i<3?90:2))){if(F>this.uyg)this.iste=F}}
 const s=this.anlik;if(s&&s.F<this.f&&s.F<=this.sonO+1){const k=this.kay[s.F%this.N];this.anlik=null;if(!k||k.f!=s.F){this.uyg=s.F;this.iste=s.F+1;return}
  const once=this.f;agYukle(k);try{durumAc(s.d)}catch{}this.kay[s.F%this.N]={f:s.F,...agKaydet()};const L=[M.p[0],M.p[1],M.top];void L;this.uyg=s.F;this.iste=0;this.sayac.esit++;this.f=once;this.oynat(s.F)}};
// Tam durum: yalnız sapma görülünce yollanır
const AG_M=['sure','t','hal','ht','yavas','sine','altin','say','kale','klon','bomba','zaman','hs','golc','kf','golN','atl'],AG_YOK=new Set(['P','ch','iz','bot','g','lv','kim_','gucler','ifs']);
function durumPaket(s){const m=s.m,p=m.p,w=(o,d)=>{if(typeof o=='number')return Number.isFinite(o)?Math.round(o*1e4)/1e4:0;if(o===undefined)return null;if(o===null||typeof o!='object')return o;if(o===p[0])return'@0';if(o===p[1])return'@1';if(d>5)return null;if(Array.isArray(o))return o.map(q=>w(q,d+1));const r={};for(const k in o)if(!AG_YOK.has(k))r[k]=w(o[k],d+1);return r},A_=o=>{const r={};for(const k in o)if(!AG_YOK.has(k))r[k]=w(o[k],1);return r};
 const mm={};for(const k of AG_M)mm[k]=w(m[k],1);return{m:mm,p:p.map(q=>({...A_(q),gu:q.gucler.map(g=>[w(g.cd),w(g.ak),w(g.cdm||0)])})),t:A_(m.top),b:s.birik}}
function durumAc(d){const c=o=>o==='@0'?M.p[0]:o==='@1'?M.p[1]:o===null||typeof o!='object'?o:Array.isArray(o)?o.map(c):Object.fromEntries(Object.entries(o).map(([k,v])=>[k,c(v)]));
 for(const k of AG_M)M[k]=c(d.m[k]);d.p.forEach((q,i)=>{const p=M.p[i];for(const k in q)if(k!='gu'&&!AG_YOK.has(k)&&!AG_CANLI.has(k)&&k!='__proto__')p[k]=c(q[k]);q.gu.forEach((g,j)=>{if(p.gucler[j])[p.gucler[j].cd,p.gucler[j].ak,p.gucler[j].cdm]=g})});for(const k in d.t)if(k!='iz'&&k!='__proto__')M.top[k]=c(d.t[k]);birik=+d.b||0}
AG.yolla=function(){const t=performance.now();if(t-this.sonG<30)return;this.sonG=t;this.gonder(this.paket())};
AG.gonder=()=>{};AG.cek=()=>{};
AG.gecikme=function(){return Math.max(0,Math.round((this.fark+this.fark2)/2*1000/60))};// tek yön, ms
// Düzeltme sonrası rakip ve top sıçramasın diye fark çizimde eritilir
AG.ciz=function(c){const L=[M.p[0],M.p[1],M.top];L.forEach((q,i)=>{q.x+=this.duz[i][0];q.y+=this.duz[i][1]});try{macCiz(c)}finally{L.forEach((q,i)=>{q.x-=this.duz[i][0];q.y-=this.duz[i][1]})}
 if(this.durak>.5&&ekran=='mac'){c.fillStyle='rgba(8,3,28,.55)';c.fillRect(-900,-900,3200,2600);txt(c,'Rakip bekleniyor',640,330,74,'#fff');txt(c,'Bağlantı yavaşladı ya da rakip sekmeyi arkaya aldı',640,392,30,'#cfc6ea')}
 else if(ekran=='mac'){const g=this.gecikme(),r=g<80?'#36d889':g<160?'#ffc93a':'#ff5470';for(let i=0;i<3;i++){c.fillStyle=i<(g<80?3:g<160?2:1)?r:'rgba(255,255,255,.22)';c.fillRect(1236+i*8,34-i*6,5,8+i*6)}}};
AG.isim=function(c){M.p.forEach((p,i)=>{const b=i==this.ben,y=p.y-(p.don>0?272:214)*p.ol;if(M.hal=='gol'||p.ifa)return;txt(c,M.adlar[i],p.x,y-(b?14:0),24,b?'#ffe27a':'#ffd3da',{st:5});if(b){poly(c,p.x-8,y,p.x+8,y,p.x,y+10);c.fillStyle='#ffc93a';c.strokeStyle='#0b0522';c.lineWidth=5;c.lineJoin='round';c.stroke();c.fill()}})};
