'use strict';
/* ================= MAÇ İÇİ GÖSTERGELER =================
   Üstte skor tablosu, altta güç yuvaları. Her şey tuvale 1280×720 ölçüsünde çizilir. */
const HI='#050b1a',TKM=[['#4fd9ff','#1194ee','#0a4596'],['#ff7d90','#ee2b50','#8a0f35']];// kontur, takım renkleri
const HD={g:[0,0],gt:[9,9],en:[0,0],son:0};// sayı değişimi ve çubuk yumuşatma, yalnız görüntü
const kutu=(c,P,f,w=5)=>{c.lineJoin='miter';poly(c,...P.map((v,i)=>v+(i%2?6:5)));c.fillStyle='rgba(2,6,16,.45)';c.fill();poly(c,...P);c.lineWidth=w;c.strokeStyle=HI;c.stroke();c.fillStyle=f;c.fill()};
// Portreler küçük tuvalde durur, dönüşümlü olarak birkaç karede bir yenilenir
const PR=[cvsG(1,1),cvsG(1,1)];let PF=0;
function portre(c,p,k,x,y,r){const m=c.getTransform(),q=Math.hypot(m.a,m.b),w=Math.ceil(r*2.7*q),h=Math.ceil(r*3*q),R=PR[k],[v,g]=R,d=p.dir;
 if(v.width!=w||v.height!=h||R.i!=p.i||(PF+k*3)%6==0){if(v.width!=w||v.height!=h)boyG(v,w,h);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(q,0,0,q,w/2,h-r*q-2*q);g.save();g.beginPath();g.rect(-r*1.35,-r*2,r*2.7,r*2);g.arc(0,0,r-2,0,Math.PI);g.clip();
  R.i=drawChar(g,p.i,d*2,r*1.92,r/98,d,{...idle(M.t,p.i),hx:0,bl:p.P.bl,lo:p.P.lo,br:p.P.br,ce:p.P.ce,gx:p.P.gx,gy:p.P.gy,tint:p.P.tint,eq:p.P.eq},M.t)?p.i:-1;g.restore()}
 c.drawImage(v,x-w/q/2,y-(h/q-r-2),w/q,h/q)}
const tusK=(c,s,x,y,o=1)=>{c.font=`700 19px ${FN}`;const w=Math.max(24,c.measureText(s).width+13);c.globalAlpha=o;c.beginPath();c.roundRect(x-w/2-2.5,y-12.5,w+5,27,8);c.fillStyle=HI;c.fill();c.beginPath();c.roundRect(x-w/2,y-10,w,20,5.5);c.fillStyle='#8fa6cf';c.fill();c.beginPath();c.roundRect(x-w/2,y-10,w,17,5.5);c.fillStyle='#fff';c.fill();txt(c,s,x,y-.5,19,'#07101f',{st:0});c.globalAlpha=1};
// telefonda tabela üç karede bir ara tuvale çizilir; sayı zıplarken her karede
const SO={a:null,n:0,m:null};
function skorH(c){if(!TEL)return skor(c);const q=c.getTransform().a,w=Math.ceil(1200*q),h=Math.ceil(132*q);if(!SO.a||SO.a[0].width!=w||SO.a[0].height!=h){SO.a=cvsG(w,h);SO.n=0}if(SO.m!=M){SO.m=M;SO.n=0}
 const[A_,x]=SO.a;if(!(SO.n++%5)||Math.min(HD.gt[0],HD.gt[1])<.8||M.p.some((p,i)=>p.gol!=HD.g[p.dir>0?0:1])){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.setTransform(q,0,0,q,-40*q,8*q);skor(x)}c.drawImage(A_,40,-8,w/q,h/q)}
function skor(c){PF++;const m=M,T=12,dt=clamp(m.t-HD.son,0,.05);HD.son=m.t;
 for(const p of m.p){const k=p.dir>0?0:1,s=p.dir,R=TKM[k],X=u=>640-s*u,ben=AG.on?k==AG.ben:p.kim=='k';HD.en[k]=lerp(HD.en[k],p.arm>0?p.arm/6:p.en/100,Math.min(1,dt*9+.02));if(HD.g[k]!=p.gol){if(p.gol>HD.g[k])HD.gt[k]=0;HD.g[k]=p.gol}HD.gt[k]+=Math.max(dt,.008);
  const P=(...a)=>a.map((v,i)=>i%2?v:X(v)),dolu=p.en>=100||p.arm>0,rc=GUC[p.ch.guc][0];
  // isim plakası
  kutu(c,P(176,T+4,480,T+4,480,T+44,184,T+44),lgr(c,0,T+4,0,T+44,'#1b3160','#0a1328'));c.save();poly(c,...P(176,T+4,480,T+4,480,T+44,184,T+44));c.clip();c.fillStyle=lgr(c,X(176),0,X(480),0,hexA(R[1],.95),hexA(R[1],.2));c.fillRect(Math.min(X(480),X(176)),T,304,50);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(Math.min(X(480),X(176)),T+4,304,3);c.restore();
  const ad=(AG.on&&m.adlar?m.adlar[k]:m.ad2&&k?m.ad2:p.ch.ad).toLocaleUpperCase('tr');let px=34;c.font=`700 ${px}px ${FN}`;const w_=c.measureText(ad).width;if(w_>208)px*=208/w_;txt(c,ad,X(450),T+26,px,'#fff',{al:s>0?'left':'right',st:5,sc:HI});
  // enerji çubuğu
  const ew=268,ex=X(192+ew),ey=T+53,eh=15,f=HD.en[k],E=P(188,ey,192+ew,ey,192+ew,ey+eh,192,ey+eh);kutu(c,E,'#081126',4);c.save();poly(c,...E);c.clip();const bx=u=>s>0?ex:ex-ew*u;
  if(f>.004){c.fillStyle=dolu?lgr(c,0,ey,0,ey+eh,'#fff',[.45,rc],[1,rc]):lgr(c,0,ey,0,ey+eh,'#fff3b0','#ffb520','#e07a10');c.fillRect(bx(f),ey,ew*f,eh);if(dolu){c.globalAlpha=.55;c.fillStyle='#fff';const q=(m.t*360)%(ew+90)-60;for(const o of[0,14])poly(c,bx(1)+q+o,ey,bx(1)+q+o+(o?5:9),ey,bx(1)+q+o-3+(o?5:9),ey+eh,bx(1)+q+o-8,ey+eh),c.fill();c.globalAlpha=1}}
  c.fillStyle='rgba(3,8,20,.6)';for(let i=1;i<5;i++)c.fillRect(ex+s*ew*i/5-1,ey,2,eh);c.restore();
  // portre: halka enerjiyle dolar
  const px_=X(498),py=T+36,r=38;if(dolu&&!RM){c.globalCompositeOperation='lighter';gl_(c,rc,px_,py,86,.55+.25*Math.sin(m.t*9));c.globalCompositeOperation='source-over'}
  oval(c,px_,py,r+9,r+9);c.fillStyle=HI;c.fill();oval(c,px_,py,r,r);c.fillStyle=rgr(c,px_,py-10,r*1.3,R[0],R[1],R[2]);c.fill();c.lineWidth=6;c.beginPath();c.arc(px_,py,r+3.5,0,TAU);c.strokeStyle='#1d3468';c.stroke();if(f>.004){c.beginPath();c.arc(px_,py,r+3.5,Math.PI/2,Math.PI/2+s*TAU*f,s<0);c.strokeStyle=dolu?rc:'#ffc93a';c.lineCap='round';c.stroke();c.lineCap='butt'}
  portre(c,p,k,px_,py,r);
  // durum: karşı güç altında kalan süre
  let n=0;for(const[v,q,g]of[[p.buy,'#58c8ff','B'],[p.kuc,'#c87aff','K'],[p.ters,'#b4f03a','T'],[p.don,'#8fe4ff','D']]){const t=v&&v.t!=null?v.t:v;if(!(t>0))continue;const x=X(562),y=T+16+n*30;n++;oval(c,x,y,13,13);c.fillStyle=HI;c.fill();oval(c,x,y,10,10);c.fillStyle=q;c.fill();txt(c,Math.ceil(t),x,y+1,18,HI,{st:0});void g}
  // skor kutusu
  const g=HD.gt[k],yk=clamp(1-g/.55,0,1),K=P(82,T-2,170,T-2,180,T+62,70,T+62);kutu(c,K,lgr(c,0,T,0,T+62,...R),6);c.save();poly(c,...K);c.clip();c.fillStyle='rgba(255,255,255,.18)';c.fillRect(Math.min(X(66),X(184)),T-2,118,31);if(yk>0){c.fillStyle=`rgba(255,255,255,${yk*.8})`;c.fillRect(X(125)-90,T-6,180,90)}
  const e=g<.45?1-(1-g/.45)**3:1;if(g<.45)txt(c,Math.max(0,p.gol-(m.golN?.n||1)),X(126),T+34+74*e,70,'#fff',{st:6,sc:HI});txt(c,p.gol,X(126),T+34-74*(1-e),70,'#fff',{st:6,sc:HI});c.restore();void ben}
 // süre
 const az=m.sure<=10&&!m.altin&&m.hal!='bitti',S=[566,T-6,714,T-6,700,T+60,580,T+60];kutu(c,S,az?lgr(c,0,T,0,T+60,'#ff6a82','#a5123a'):m.altin?lgr(c,0,T,0,T+60,'#ffe27a','#f08a10'):lgr(c,0,T,0,T+60,'#1f3a72','#081126'),6);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(571,T-6,138,3.5);
 if(m.altin){txt(c,'ALTIN',640,T+17,33,'#3a1702',{st:0});txt(c,'GOL',640,T+44,33,'#3a1702',{st:0})}else if(m.sure>900)txt(c,'ANTRENMAN',640,T+31,27,'#ffd23f',{st:0});else{const n=Math.ceil(m.sure),b=az?1+.12*Math.max(0,Math.sin((1-m.sure%1)*Math.PI)):1;c.save();c.translate(640,T+30);c.scale(b,b);txt(c,`${n/60|0}:${String(n%60).padStart(2,'0')}`,0,0,56,az?'#fff':'#ffd23f',{st:0});c.restore()}
 const K=KRL[m.kural];if(K){const s=K.ad.toLocaleUpperCase('tr')+(K.son2&&m.sure<=20&&!m.altin?'  ×2':'');c.font=`700 24px ${FN}`;const w=c.measureText(s).width/2+16;c.beginPath();c.roundRect(640-w-3,T+70,w*2+6,33,12);c.fillStyle=HI;c.fill();c.beginPath();c.roundRect(640-w,T+73,w*2,27,9);c.fillStyle=K.c;c.fill();txt(c,s,640,T+88,24,HI,{st:0})}
 // son saniyelerde kenar kızarması
 if(az&&!RM&&m.hal=='oyun'){const a=.28*Math.max(0,Math.sin((1-m.sure%1)*Math.PI));c.fillStyle=lgr(c,0,0,220,0,`rgba(255,40,70,${a})`,'rgba(255,40,70,0)');c.fillRect(-900,-900,1120,2600);c.fillStyle=lgr(c,W-220,0,W,0,'rgba(255,40,70,0)',`rgba(255,40,70,${a})`);c.fillRect(W-220,-900,1120,2600)}}

/* --- alt yuvalar: özel şut, üç güç, tos --- */
function yuva(c,x,y,r,o){const{ic,f=1,hz,rc,tus,say,ak=0,sn}=o;c.save();c.translate(x,y);if(hz&&rc&&!RM){c.globalCompositeOperation='lighter';gl_(c,rc,0,0,r*1.9,.42+.14*Math.sin(M.t*(o.hizli||4)+x));c.globalCompositeOperation='source-over'}const k=1+ak*.45;c.scale(k,k);
 oval(c,0,2,r+5,r+5);c.fillStyle='rgba(3,8,20,.5)';c.fill();oval(c,0,0,r+4.5,r+4.5);c.fillStyle=HI;c.fill();c.globalAlpha=hz?1:o.sol??.5;ic(c,r);c.globalAlpha=1;
 if(f<1){c.save();oval(c,0,0,r,r);c.clip();c.fillStyle='rgba(3,8,20,.62)';c.beginPath();c.moveTo(0,0);c.arc(0,0,r*1.6,-Math.PI/2+TAU*f,Math.PI*1.5);c.closePath();c.fill();c.restore();c.beginPath();c.arc(0,0,r+1.5,-Math.PI/2,-Math.PI/2+TAU*f);c.lineWidth=4.5;c.lineCap='round';c.strokeStyle=o.fc||'#7ff0ff';c.stroke()}
 if(sn)txt(c,sn,0,1,r*1.05,'#fff',{st:7,sc:HI});if(say!=null)txt(c,'×'+say,r*.78,r*.72,24,say?'#ffd23f':'#ff7088',{st:6,sc:HI});if(tus)tusK(c,tus,0,-r-7,hz?1:.6);c.restore()}
const ozelIk=rc=>(c,r)=>{c.save();oval(c,0,0,r,r);c.clip();c.fillStyle=rgr(c,0,-r*.3,r*1.5,'#ffffff',[.3,rc],[1,'#0a1430']);c.fillRect(-r,-r,r*2,r*2);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2.5;for(let i=0;i<9;i++){const a=i*TAU/9+M.t*.6;c.beginPath();c.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);c.lineTo(Math.cos(a)*r*1.1,Math.sin(a)*r*1.1);c.stroke()}c.restore();const b=ballTex(M.t*2),s=r*.62;c.drawImage(b,-s,-s,s*2,s*2)};
const tosIk=(c,r)=>{oval(c,0,0,r,r);c.fillStyle=lgr(c,0,-r,0,r,'#7ff0ff','#1a78d8');c.fill();c.strokeStyle='#fff';c.lineWidth=r*.2;c.lineCap=c.lineJoin='round';for(const o of[-.32,.18]){c.beginPath();c.moveTo(r*(o-.12),-r*.38);c.lineTo(r*(o+.24),0);c.lineTo(r*(o-.12),r*.38);c.stroke()}};
function gucHud(c){M.p.forEach((p,s)=>{const bn=p.kim=='k'&&(!AG.on||s==AG.ben),k=AG.on?0:s,tu=q=>bn&&!DK.on?tusAd(A.tus[k][q]):'',d=s?-1:1,y=674;if(DK.on)return;let x=s?W-54:54;const git_=v=>{x+=d*v};
  if(!bn&&M.mod!='on'&&!p.gucler.length)return;const rc=GUC[p.ch.guc][0],do_=p.en>=100||p.arm>0;
  if(bn){yuva(c,x,y,35,{sol:.8,ic:ozelIk(rc),f:p.arm>0?p.arm/6:p.en/100,hz:do_,rc:do_?rc:null,hizli:9,fc:do_?rc:'#ffc93a',tus:tu('guc')});if(do_){const w=p.arm>0?'TOPA DOKUN!':p.ch.gad.toLocaleUpperCase('tr');txt(c,w,s?W-14:14,y-72,30,p.arm>0?'#fff':rc,{al:s?'right':'left',st:7,sc:HI})}git_(80)}else git_(-14);
  const r=bn?28:20,ara=bn?70:50;for(const[n,q]of p.gucler.entries()){const hz=q.cd<=0&&!(p.stoklu&&q.stok<1);yuva(c,x,y+(bn?6:10),r,{ic:(c,r)=>c.drawImage(gucIkon(q.id),-r*1.08,-r*1.08,r*2.16,r*2.16),f:q.cd>0?1-q.cd/q.cdm:1,hz,rc:bn?GR[(EKO&&EKO.db.getPower(q.id).category)||'attack'][0]:null,tus:tu('g'+n),say:bn&&p.stoklu?q.stok:null,ak:q.ak,sn:q.cd>0?Math.ceil(q.cd):0});git_(ara)}
  if(bn){const f=clamp(1-p.tosB/1.9,0,1);yuva(c,x-d*4,y+11,22,{ic:tosIk,f,hz:f>=1,tus:tu('tos')})}})}

/* --- maç anları --- */
const harfler=(c,s,x,y,px,t,fill,o={})=>{c.font=`700 ${px}px ${FN}`;const L=[...s],w=L.map(h=>c.measureText(h).width+px*.02),T=w.reduce((a,b)=>a+b,0);let q=x-T/2;const yer=L.map((h,i)=>{const v=q+w[i]/2;q+=w[i];return v});for(const kat of[0,1])L.forEach((h,i)=>{const u=t-i*(o.ara||.045);if(u<=0)return;const e=Math.min(1,u*5.5),z=1-(1-e)**3,sek_=e<1?1.9-.9*z:1+Math.sin(u*9+i)*.018,Y=y+(1-z)*-90+(e>=1?Math.max(0,Math.sin((t*7)-i*.6))*-px*.05*Math.exp(-u*1.2):0);c.save();c.translate(yer[i],Y);c.scale(sek_,sek_);c.rotate((1-z)*(i%2?.4:-.4));if(!kat)txt(c,h,0,px*.05,px,o.alt||'#8a3c08',{sc:HI,st:px*.15});else txt(c,h,0,0,px,fill,{st:0});c.restore()})};
function hudCiz(c){const m=M;
 if(m.hal!='giris'||m.ht>0){skorH(c);if(!m.bildi&&!m.sine)gucHud(c)}
 if(m.sine){const p=m.sine.p,q=m.sine.t,rc=GUC[p.ch.guc][0],d=p.dir,e=1-(1-Math.min(1,q*4.5))**3,o=q>.62?(q-.62)*7:0;c.save();c.translate(-d*(1-e)*1500+d*o*1500,0);poly(c,-400,190,1700,136,1700,282,-400,336);c.fillStyle=HI;c.fill();poly(c,-400,200,1700,146,1700,272,-400,326);c.fillStyle=lgr(c,0,0,1280,0,...(d>0?[rc,hexA(rc,.8),'#0a1734']:['#0a1734',hexA(rc,.8),rc]));c.fill();c.save();c.clip();for(let i=0;i<18;i++){c.fillStyle=`rgba(255,255,255,${.1+.12*(i%3)/2})`;const x=((i*131+q*2300*d)%1700+1700)%1700-200;c.fillRect(x,140+(i*47)%180,240,2+i%5)}c.fillStyle='rgba(255,255,255,.25)';poly(c,-400,200,1700,146,1700,152,-400,206);c.fill();c.restore();
  c.globalCompositeOperation='lighter';gl_(c,rc,640-d*400,250,300,.6);c.globalCompositeOperation='source-over';drawChar(c,p.i,640-d*400,392,1.26,d,{...idle(q*2,p.i),eq:p.P.eq,ha:-.06,bl:.25,lag:-.9,br:-.6,kz:1.1,ce:.8},q*3);sus(c,p.ch,640-d*400,392,1.22,q*3,d);
  c.translate(640+d*90,234);c.rotate(-.026);const ad=p.ch.gad.toLocaleUpperCase('tr');txt(c,ad,0,5,112,'#0a1734',{sc:HI,st:18});txt(c,ad,0,0,112,lgr(c,0,-46,0,46,'#ffffff',[.55,'#ffffff'],[1,rc]),{st:0});c.restore()}
 if(m.hal=='giris'){// karşılaşma tabelası ve geri sayım
  const e=1-(1-clamp(m.ht*4,0,1))**3,o=clamp((m.ht-1.2)*4,0,1)**2;for(const p of m.p){const k=p.dir>0?0:1,s=p.dir,R=TKM[k],x=X=>640-s*X;c.save();c.translate(-s*(1-e+o)*700,0);poly(c,x(60),500,x(660),500,x(660),590,x(20),590);c.lineJoin='round';c.lineWidth=12;c.strokeStyle=HI;c.stroke();c.fillStyle=lgr(c,0,500,0,590,...R);c.fill();c.fillStyle='rgba(255,255,255,.22)';c.fillRect(Math.min(x(660),x(58)),500,602,6);
   txt(c,(AG.on&&m.adlar?m.adlar[k]:m.ad2&&k?m.ad2:p.ch.ad).toLocaleUpperCase('tr'),x(84),534,54,'#fff',{al:s>0?'right':'left',st:7,sc:HI});txt(c,p.ch.gad.toLocaleUpperCase('tr'),x(76),570,29,'#ffe9a8',{al:s>0?'right':'left',st:5,sc:HI});c.restore()}
  const n=3-Math.floor(m.ht/.5),q=(m.ht%.5)/.5,s_=1.9-.9*(1-(1-Math.min(1,q*4))**3);if(n>0){c.save();c.translate(640,322);c.globalAlpha=1-Math.max(0,q-.72)*3.2;c.lineWidth=14*(1-q);c.strokeStyle='#ffd23f';c.beginPath();c.arc(0,0,70+q*120,0,TAU);c.stroke();c.scale(s_,s_);txt(c,n,0,8,230,'#8a3c08',{sc:HI,st:26});txt(c,n,0,0,230,lgr(c,0,-90,0,90,'#fff6c0','#ffd23f','#ff8a1c'),{st:0});c.restore()}}
 if(m.hal=='oyun'&&m.ht<.6&&m.t<3.4){c.globalAlpha=Math.min(1,(.6-m.ht)*5);harfler(c,'BAŞLA!',640,322,170,m.ht+.06,'#fff',{alt:'#1194ee',ara:.02});c.globalAlpha=1}
 if(m.hal=='gol'&&m.ht>.22){const q=m.ht-.22,T=(m.tkr?TKG:1.9)-.22,r=m.golc,g=m.golN||{},R=TKM[r.dir>0?0:1],cik=clamp((q-(T-.2))*5,0,1);c.save();c.translate(0,-cik*40);c.globalAlpha=1-cik;c.translate(640,292);c.rotate(-.035);
  harfler(c,'GOOOL!',0,0,232,q,lgr(c,0,-90,0,90,'#fff8d0','#ffd23f','#ff8a1c'));const e=1-(1-clamp((q-.26)*5,0,1))**3;if(e>0){const t1=r.ch.ad.toLocaleUpperCase('tr'),t2=GOLT[g.tip]||(g.uz?'UZAKTAN':'');c.font=`700 46px ${FN}`;const w1=c.measureText(t1).width;c.font=`700 38px ${FN}`;const t3=[t2,g.n>1?'ÇİFT SAYILIR':'',g.kmh?g.kmh+' km/sa':''].filter(Boolean).join('  ·  '),w=Math.max(w1,c.measureText(t3).width)/2+44;c.translate(0,142);c.scale(e,1);poly(c,-w-12,-34,w+12,-34,w-4,50,-w+4,50);c.lineJoin='round';c.lineWidth=11;c.strokeStyle=HI;c.stroke();c.fillStyle=lgr(c,0,-34,0,50,...R);c.fill();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-w-8,-34,w*2+16,5);txt(c,t1,0,-7,46,'#fff',{st:6,sc:HI});txt(c,t3,0,30,32,'#ffe27a',{st:5,sc:HI})}c.restore()}
 if(m.hal=='bitti'&&!m.bildi)harfler(c,'MAÇ BİTTİ',640,300,170,m.ht,'#fff',{alt:'#1194ee',ara:.03})}
