'use strict';
/* ================= ŞANS ÇARKI =================
   Çarkın çizimi ve dönüşü. Sonuç önceden bellidir (ekonomi/WheelManager.js); çark o dilimde duracak şekilde döner.
   Disk, çerçeve ve göbek bir kez çizilip saklanır; her karede yalnız döndürülür. */
const CK={a:0,ha:0,hv:0,no:0,don:null,sec:-1,son:0,t0:0,w:null};
const CKR={wheel_altin:['#ffc23a','#f2661c'],wheel_elmas:['#3db4ff','#5b3fe0']},CKB=900,CKD={};
const ckKoyu=(h,k)=>'#'+[1,3,5].map(i=>Math.round(clamp(parseInt(h.slice(i,i+2),16)*k+(k>1?(k-1)*90:0),0,255)).toString(16).padStart(2,'0')).join('');
// etiket: para miktarı ya da ödülün türü
const ckYazi=o=>o.type=='coins'||o.type=='diamonds'?say_(o.maxAmount):{character:'Karakter',accessory:'Aksesuar',power:'Güç'}[o.type];
// karakter resimleri sonradan inebilir: hepsi gelene kadar disk arada bir yeniden çizilir
const CKC={common:'Şampiyon',rare:'Ninja',legendary:'Aslan',super:'Yıldırım'};
function ckDisk(w){const e=CKD[w.id];if(e&&(e.tam||performance.now()-e.t<400))return e.k;let tam=SETH;const[k,c]=cvs(CKB,CKB),n=w.outcomes.length,ad=TAU/n,R=400;c.translate(CKB/2,CKB/2);
 w.outcomes.forEach((o,i)=>{const r=o.rarity?EKO.db.getRarity(o.rarity).color:CKR[w.id][i%2],b=-Math.PI/2+i*ad;c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,R,b-ad/2,b+ad/2);c.closePath();c.fillStyle=rgr(c,0,0,R,ckKoyu(r,1.35),[.35,ckKoyu(r,1.12)],[.8,r],[1,ckKoyu(r,.62)]);c.fill();c.clip();
  c.rotate(b+Math.PI/2);c.fillStyle='rgba(255,255,255,.13)';poly(c,0,0,-R*Math.sin(ad/2)-4,-R,-R*.05,-R,0,0);c.fill();// parlak yarı
  const im=o.type=='character'?null:o.type=='power'?gucIkon({common:'pow_ates_topu',rare:'pow_buz_sutu',legendary:'pow_buz_kale',super:'pow_zaman_yavaslat'}[o.rarity]):simge(o.symbol,208),z=Math.min(150,R*ad*.72);
  gl_(c,'#000000',0,-R*.54+10,z*.62,.35);if(im)c.drawImage(im,-z/2,-R*.54-z/2,z,z);else{c.save();tam=!!drawChar(c,CH.findIndex(q=>q.ad==CKC[o.rarity]),0,-R*.54+70,.46,1,{still:1},0)&&tam;c.restore()}const y=ckYazi(o),p=y.length>6?31:46;txt(c,y,0,-R*.795,p,'#fff',{st:p*.24});c.restore()});
 c.lineCap='round';for(let i=0;i<n;i++){const b=-Math.PI/2+(i+.5)*ad,x=Math.cos(b),y=Math.sin(b);for(const[l,q]of[[13,'#6b2d06'],[7,'#ffd35a'],[2.5,'#fff6cf']]){c.beginPath();c.moveTo(x*60,y*60);c.lineTo(x*R,y*R);c.lineWidth=l;c.strokeStyle=q;c.stroke()}}
 c.beginPath();c.arc(0,0,R-6,0,TAU);c.lineWidth=26;c.strokeStyle='rgba(20,8,30,.22)';c.stroke();
 for(let i=0;i<n;i++){const b=-Math.PI/2+(i+.5)*ad,x=Math.cos(b)*(R-14),y=Math.sin(b)*(R-14);oval(c,x,y+3,13,13);c.fillStyle='rgba(20,8,30,.45)';c.fill();oval(c,x,y,12,12);c.fillStyle=rgr(c,x-4,y-5,15,'#ffffff',[.4,'#ffe27a'],[1,'#b8690e']);c.fill()}
 CKD[w.id]={k,tam,t:performance.now()};return k}
// sabit çerçeve ve göbek
function ckCerceve(){if(CKD.c)return CKD.c;const[k,c]=cvs(CKB,CKB);c.translate(CKB/2,CKB/2);const hk=(r,l,q)=>{c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=l;c.strokeStyle=q;c.stroke()};
 hk(419,60,'#3a1604');hk(419,50,lgr(c,-420,-420,420,420,'#fff1a8',[.25,'#ffc02e'],[.5,'#c9720c'],[.72,'#ffcf4a'],[1,'#a4520a']));hk(438,5,'rgba(255,255,255,.55)');hk(399,6,'rgba(90,36,4,.6)');hk(419,30,'#8e2410');hk(419,24,lgr(c,0,-420,0,420,'#e8482a','#a81c1c'));CKD.c=k;return k}
function ckGobek(c,s){const b=s?.94:1;gl_(c,'#000000',0,10,150,.5);c.save();c.scale(b,b);oval(c,0,0,98,98);c.fillStyle='#3a1604';c.fill();oval(c,0,0,91,91);c.fillStyle=lgr(c,0,-91,0,91,'#fff1a8',[.45,'#ffb91f'],[1,'#b8620a']);c.fill();oval(c,0,0,72,72);c.fillStyle=lgr(c,0,-72,0,72,'#ff7a4a',[.5,'#e23c22'],[1,'#a01818']);c.fill();c.beginPath();c.ellipse(0,-32,50,26,0,0,TAU);c.fillStyle='rgba(255,255,255,.26)';c.fill();txt(c,'ÇEVİR',0,1,39,'#fff',{st:9});c.restore()}
function ckCiz(){const k=$('crC'),en=Math.min(k.clientWidth,k.clientHeight);if(!en||!CK.w)return;const e=Math.min(TEL?1.6:2,devicePixelRatio||1),b=Math.round(en*e);if(k.width!=b){k.width=k.height=b}const c=k.getContext('2d'),n=CK.w.outcomes.length,z=b/CKB;c.setTransform(z,0,0,z,b/2,b/2);c.clearRect(-450,-450,900,900);c.imageSmoothingQuality='high';
 c.save();c.rotate(CK.a);c.drawImage(ckDisk(CK.w),-450,-450);if(CK.sec>=0){const m=-Math.PI/2+CK.sec*TAU/n;c.beginPath();c.moveTo(0,0);c.arc(0,0,398,m-Math.PI/n,m+Math.PI/n);c.closePath();c.fillStyle=`rgba(255,255,220,${RM?.3:.22+.22*Math.sin(performance.now()/90)})`;c.fill();c.lineWidth=9;c.strokeStyle='#fffbe0';c.stroke()}c.restore();
 // cam yansıması ve çerçeve; ampuller dönerken koşar, dururken sırayla yanar
 c.fillStyle=lgr(c,-250,-400,120,120,'rgba(255,255,255,.2)',[.6,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,0)']);oval(c,0,0,392,392);c.fill();c.drawImage(ckCerceve(),-450,-450);
 const f=performance.now()/(CK.don?70:CK.sec>=0?160:420)|0;for(let i=0;i<24;i++){const q=i*TAU/24+TAU/48,x=Math.cos(q)*419,y=Math.sin(q)*419,on=CK.don?(i+f)%4<2:CK.sec>=0?f%2:(i+f)%2;if(on){c.globalCompositeOperation='lighter';gl_(c,'#ffe27a',x,y,30,.8);c.globalCompositeOperation='source-over'}oval(c,x,y,9.5,9.5);c.fillStyle=on?'#fffbe2':'#c9862a';c.fill()}
 ckGobek(c,CK.don);
 // ibre: çivilere takılıp yaylanır
 c.save();c.translate(0,-424);c.rotate(CK.ha);poly(c,-40,-24,40,-24,11,38,0,52,-11,38);c.lineJoin='round';c.lineWidth=16;c.strokeStyle='#2a1006';c.stroke();c.fillStyle=lgr(c,-40,0,40,0,'#fff3b0',[.45,'#ffc02e'],[.55,'#e8900f'],[1,'#a8540a']);c.fill();oval(c,0,-6,17,17);c.fillStyle='#8e2410';c.fill();oval(c,0,-6,12,12);c.fillStyle='#ff5a36';c.fill();oval(c,-4,-10,4,4);c.fillStyle='#ffd0c0';c.fill();c.restore()}
function ckAdim(t){const dt=Math.min(.05,(t-CK.t)/1000),n=CK.w.outcomes.length;CK.t=t;const d=CK.don;
 if(d){d.t+=dt*(d.hizli?3.5:1);const g=RM?0:.34,e=CK.a,u=clamp((d.t-g)/d.sr,0,1);CK.a=d.t<g?d.a0-.13*Math.sin(d.t/g*Math.PI/2):d.a0-.13+(d.a1-d.a0+.13)*(1-Math.pow(1-u,3.3));
  const s=x=>Math.floor(x/TAU*n+.5),v=(CK.a-e)/Math.max(.004,dt);if(s(CK.a)!=s(e)&&d.t>g){CK.hv=-Math.min(15,5+Math.abs(v)*2.4);if(t-CK.son>46){CK.son=t;cal('tik',{v:.34,p:1.25+Math.random()*.12})}}
  if(u>=1){CK.don=null;CK.a=d.a1%TAU;CK.sec=d.ix;d.bitti()}}
 CK.hv+=(-CK.ha*420-CK.hv*17)*dt;CK.ha=clamp(CK.ha+CK.hv*dt,-.6,.25);
 const h=!!CK.don||Math.abs(CK.ha)>.002||CK.sec>=0||t-CK.cz>200;if(h){CK.cz=t;ckCiz()}}
/** Ekrana çarkı koyar; ekran kapanınca kendiliğinden durur. */
function ckKur(w){CK.w=w;CK.sec=-1;CK.cz=0;CK.t=performance.now();const no=++CK.no,f=t=>{if(CK.no!=no||ekran!='cark')return;ckAdim(t);requestAnimationFrame(f)};requestAnimationFrame(f)}
/** ix numaralı dilimde durur, sonra bitti() */
function ckDon(ix,bitti){const n=CK.w.outcomes.length,ad=TAU/n,h=-ix*ad+(Math.random()-.5)*ad*.76;let d=(h-CK.a)%TAU;if(d<0)d+=TAU;CK.sec=-1;CK.don={ix,bitti,a0:CK.a,a1:CK.a+d+TAU*(RM?1:6),t:0,sr:RM?.9:5.4}}
$('crC').onclick=e=>{const b=$('crC').getBoundingClientRect(),m=Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2);if(CK.don){CK.don.hizli=1;return}if(m<b.width*.12)$('crB')?.click()};
