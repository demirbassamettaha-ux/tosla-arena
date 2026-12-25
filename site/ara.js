'use strict';
/* ================= RAKİP ARAMA =================
   Hız çizgili iki yarım: solda sen, sağda yukarıdan akan adaylar. Rakip belli olunca makara yavaşlar ve onda durur.
   Bota karşı arama sahtedir (rakip baştan üretilir); online hızlı maçta rakip lobiden gelir (AR.on, online.js). Ekran ikisinde aynıdır.
   hal: ara -> dur (makara yavaşlıyor) -> bul (VS, sonra maç). */
const AR={t:0,hal:'yok',on:false,r:null,sure:0,bt:0,bz:0,k:0,k0:0,k1:0,dt:0,L:{},ip:0};
const TAK1='Gol Çalım Kafa Şut Tribün Fileler Korner Volkan Turbo Kaptan Efsane Röveşata Rüzgâr Çelik Kral Son'.split(' '),TAK2='Ustası Makinesi Avcısı Canavarı Fırtınası Reis Sihirbazı Baba Kralı Topçusu'.split(' ');
const takma=()=>pick(TAK1)+pick(TAK2)+(Math.random()<.6?(Math.random()*98+1|0):'');
const YERI={h:[],y:[],s:[],t:[],g:[]};for(const k in RES)YERI[RES[k].yer].push(k);const GZL=YERI.g;
// Rastgele kıyafet; hazir verilirse yalnız inmiş resimlerden seçer
function giydir(hazir){const E={},yer=['h','y','s','t'];for(const y of yer)if(Math.random()<.62)sec_(E,y,hazir);if(!E.h&&!E.y&&!E.s&&!E.t)sec_(E,pick(yer),hazir);if(Math.random()<.22)E.g=pick(GZL);if(!hazir&&Math.random()<.45)E.k=pick(Object.keys(KALE));if(!hazir&&Math.random()<.35)E.b=pick(Object.keys(TOPG));return E}
function sec_(E,y,hazir){const L=hazir?YERI[y].filter(k=>hazir_(RES[k])):YERI[y];if(L.length)E[y]=pick(L)}
const hazirK=i=>{const s=sprite(i);return maske(i)&&s.img?1:0};
// adaylar yalnız inmiş kıyafetleri giyer: her yerden birkaç tane yeter, hepsini indirmek gereksiz
function araOnYukle(){for(const y in YERI)for(let j=0;j<9;j++)hazir_(RES[pick(YERI[y])]);for(let j=0;j<(TEL?10:16);j++)hazirK(pick(CH).i)}
const HIZ_=4.6;// makara: saniyede geçen aday
function araKur(o){Object.assign(AR,{t:0,hal:'ara',on:false,r:null,sure:0,bt:0,bz:0,k:0,L:{},ip:Math.random()*IPU.length|0},o);araOnYukle();adayAl(0);adayAl(1);$('araD').textContent='Rakip aranıyor';$('araI').hidden=false;git('ara')}
function aramaBasla(){let i;do i=pick(CH).i;while(i==ben_()||i==(AR.r&&AR.r.i));
 araKur({r:{i,takma:takma(),eq:giydir(),...(EKO?EKO.rakipUret(gucNo()):{sv:1,guc:[]})},sure:2.2+Math.random()*2.4})}
// online hızlı maç: rakip lobide görününce kartı doldurulur
const aramaOnline=()=>araKur({on:true});
function onRakipAl(){const L=OD.lb,p=L?.hizli&&L.rk&&lobiRakip()?.presence;if(!p)return;if((p.sr||'')!=SR_){git('lobi');return}
 const e=ekSuz(p.ek,L.esit);AR.r={i:CH[p.c]?p.c:0,takma:temiz(p.ad)||'Rakip',eq:e.eq,sv:clamp(p.sv|0,1,99),guc:(e.gc||ekSuz(p.ek,false).gc||[]).map(g=>g[0])};AR.sure=Math.max(AR.t,1.4)}
// online maç, iki tarafın kartları da görülünce başlar (macYukle, online.js)
const araBitti=()=>ekran!='ara'||AR.hal=='bul'&&performance.now()-AR.bz>2300;
function adayAl(n){if(AR.L[n])return AR.L[n];hazirK(pick(CH).i);const o=AR.L[n-1],L=CH.filter(c=>c.i!=(o&&o.i)&&SP[c.no]&&hazirK(c.i));delete AR.L[n-3];return AR.L[n]={i:(L.length?pick(L).i:ben_()),eq:giydir(true)}}
function aramaDur(){AR.hal='dur';AR.k0=AR.k;AR.k1=Math.ceil(AR.k)+2;adayAl(AR.k1-1);AR.L[AR.k1]=AR.r;AR.dt=RM?.01:2*(AR.k1-AR.k0)/HIZ_;AR.bt=0;$('araI').hidden=true}
function aramaBul(){const c=CH[AR.r.i];AR.hal='bul';AR.bt=0;AR.bz=performance.now();$('araD').textContent=`Rakip bulundu: ${AR.r.takma}, ${c.ad}`;SES.carp(900);SES.hazir()}
$('araI').onclick=()=>{AR.hal='yok';if(AR.on){OD.ara=0;OD.es=null;if(OD.lb)lobiCik();yayin();git('online');return}git(alt=='serbest'?'sec':alt=='cilgin'?'cilgin':'menu')};
const IPU=['Havadayken şut çekersen vole olur, top daha sert gider.','Zıplama tuşunu basılı tutup vurursan top havadan aşar.','Enerjin dolunca özel güce bas, sonra topa dokun.','Tos rakibe gelirse onu savurur, topa gelirse sert vurur.','Hızlı gelen topa tam değerken vur, top patlar.','Donarsan şut tuşuna art arda bas, buz kırılır.','Rakibin özel şutunu tam zamanında şutla karşılayabilirsin.','Top başının üstündeyken havada şuta bas: röveşata!'];
const sar=(c,s,px,en)=>{c.font=`700 ${px}px ${FN}`;const L=[''];for(const w of s.split(' ')){const y=(L.at(-1)+' '+w).trim();if(c.measureText(y).width>en&&L.at(-1))L.push(w);else L[L.length-1]=y}return L};
// çok köşeli yıldız: köşe sayısı, dış ve iç yarıçap
const yildiz_=(c,x,y,n,r,q,a=0)=>{c.beginPath();for(let i=0;i<n*2;i++){const w=a+i*Math.PI/n-Math.PI/2,z=i%2?q:r;i?c.lineTo(x+Math.cos(w)*z,y+Math.sin(w)*z):c.moveTo(x+Math.cos(w)*z,y+Math.sin(w)*z)}c.closePath()};
/* hız çizgili yarım saha: a koyu, b ana, u ışık rengi; d çizgilerin akış yönü */
function hizZemin(c,x0,x1,U,D,[a,b,u],d,t,v=1){const w=x1-x0,h=D-U;c.save();c.beginPath();c.rect(x0,U,w,h);c.clip();c.fillStyle=lgr(c,0,U,0,D,a,[.3,b],[.55,u],[.8,b],[1,a]);c.fillRect(x0,U,w,h);const n=TEL?16:30;
 for(let k=0;k<n;k++){const r=(k*.618034)%1,q=(k*.381966+.2)%1,g=260+q*620,y=U+r*h,z=((q*3+(RM?0:t*v*(.7+q*1.1)))%1)*(w+g)-g;c.fillStyle=k%3?`rgba(255,255,255,${.1+q*.26})`:'rgba(4,12,16,.16)';c.fillRect(d>0?x0+z:x1-z-g,y,g,3+q*9)}c.restore()}
const YES_=['#0b6b3c','#21a95a','#7df0a0'],TUR_=['#a8310f','#ee6a1c','#ffc05a'],SIS_=['#16323c','#28505e','#5f8d99'];
/* oyuncunun altı: ad hapı, solunda seviye yıldızı; altında karakter adı ve güçler */
function kunye_(c,x,o){const w=330,y=560,ch=o&&CH[o.i];tab_(c,x-w/2-4,y-4,w+8,60,30,HI);tab_(c,x-w/2,y,w,52,26,'#1c2a34');if(!o){yz(c,'? ? ?',x,y+25,36,'#cfe6ea');return}
 yz(c,o.takma,x+16,y+25,sigdir(c,o.takma,31,232));yildiz_(c,x-w/2+8,y+28,5,44,24);c.lineJoin='round';c.lineWidth=11;c.strokeStyle=HI;c.stroke();c.fillStyle=lgr(c,0,y-14,0,y+64,'#c9a2ff','#5b2fc4');c.fill();yz(c,String(o.sv),x-w/2+8,y+31,25,'#fff',{st:6});
 const s=ch.ad+', '+ch.yil+' yıldız';yz(c,s,x,y+76,sigdir(c,s,23,320),'#ffe766');const n=o.guc.length;o.guc.forEach((id,k)=>{const u=x+(k-(n-1)/2)*62,v=y+121;oval(c,u,v,28,28);c.fillStyle=HI;c.fill();c.drawImage(gucIkon(id),u-25,v-25,50,50)})}
function araCiz(dt){const c=X,g=gorus(),L=-g.ox/g.s-20,R=W+g.ox/g.s+20,U=-g.oy/g.s-20,D=U+vh/g.s+40;AR.t+=dt;const t=AR.t;
 if(AR.hal=='ara'){if(AR.on&&!AR.r)onRakipAl();if(ekran!='ara')return;const n=Math.floor(AR.k);if(RM){if(t-n*.6>.6)AR.k=n+1}else AR.k+=dt*HIZ_;if(Math.floor(AR.k)!=n)cal('tik',{v:.2,p:1.15});
  const r=AR.r,hz=r&&hazirK(r.i)&&kaleHazir(r.eq.k)&&topHazir(r.eq.b)&&Object.values(r.eq).every(k=>!RES[k]||hazir_(RES[k]));if(r&&t>AR.sure&&(hz||t>AR.sure+5))aramaDur()}
 else if(AR.hal=='dur'){AR.bt+=dt;const n=Math.floor(AR.k),u=Math.min(1,AR.bt/AR.dt);AR.k=lerp(AR.k0,AR.k1,1-(1-u)**2);if(Math.floor(AR.k)!=n)cal('tik',{v:.26,p:1.05});if(u>=1)aramaBul()}else if(AR.hal=='bul')AR.bt+=dt;
 const bul=AR.hal=='bul',b=bul?AR.bt:0,sr=bul&&!RM?Math.max(0,.3-b)*30:0,e=1-Math.pow(1-Math.min(1,t/.42),3),gir=e+Math.sin(Math.min(1,t/.42)*Math.PI)*.06,cik=bul&&!AR.on?clamp((b-2.4)/.28,0,1)**2:0;
 // zemin: solda yeşil, sağda aranırken sisli, bulununca turuncu
 const G=Math.min(1,b*6);hizZemin(c,L,640,U,D,YES_,1,t);hizZemin(c,640,R,U,D,SIS_,-1,t,1.5);if(bul){c.globalAlpha=G;hizZemin(c,640,R,U,D,TUR_,-1,t);c.globalAlpha=1}
 c.fillStyle=HI;c.fillRect(633,U,14,D-U);
 c.save();c.translate(rnd(sr,-sr),rnd(sr,-sr));
 const ben=ben_(),bn={i:ben,takma:OB?.ad||'Sen',sv:EKO?EKO.seviye(ben):1,guc:EKO?EKO.guclerim():[]},q=1.4,Y=520,x0=290,rx=990,r=AR.r,zip=bul&&!RM?Math.abs(Math.sin(b*7))*30*Math.exp(-b*1.6):0;
 // sen
 c.save();c.translate(-(1-gir)*760-cik*900,0);const P=idle(mt,ben);P.eq=eq_();golge(c,x0,Y+6,96*q,.6);drawChar(c,ben,x0,Y-zip,q,1,P,mt);sus(c,CH[ben],x0,Y-zip,q,mt,1);kunye_(c,x0,bn);c.restore();
 // rakip: aranırken adaylar yukarıdan akar
 c.save();c.translate((1-gir)*760+cik*900,0);
 if(!bul){c.save();c.beginPath();c.rect(647,U,R-647,550-U);c.clip();const n=Math.floor(AR.k);for(const j of[n,n+1]){const a=adayAl(j),f=AR.k-j,Q=idle(mt,a.i);Q.eq=a.eq;c.globalAlpha=clamp(1.15-Math.abs(f)*1.1,0,1);drawChar(c,a.i,rx,Y+f*560,q,-1,Q,mt)}c.globalAlpha=1;c.restore();kunye_(c,rx,null)}
 else{const Q=idle(mt,r.i);Q.eq=r.eq;Q.flash=Math.max(0,1-b*3.2);const z=RM?q:q*(1+.16*Math.sin(Math.min(1,b/.34)*Math.PI));golge(c,rx,Y+6,96*q,.6);drawChar(c,r.i,rx,Y-zip,z,-1,Q,mt);sus(c,CH[r.i],rx,Y-zip,q,mt,-1);kunye_(c,rx,r)}
 c.restore();
 // başlık ve altındaki hap: aranırken süre, bulununca maçın türü
 {const y=Math.max(U+62,54)-(1-gir)*170-cik*220,z=bul&&!RM?1+.18*Math.sin(Math.min(1,b/.4)*Math.PI):1,s=bul?'Rakip Bulundu':'Rakip Aranıyor';c.save();c.translate(640,y);c.scale(z,z);yz(c,s,0,0,64,'#fff',{st:15});c.restore();
  const m=bul?(AR.on?'Sahaya çıkılıyor':alt=='lig'?'Lig maçı':alt=='cilgin'?'Çılgın maç':'Serbest maç'):`${t/60|0}:${String((t|0)%60).padStart(2,'0')}`;c.font=`700 27px ${FN}`;const w=Math.max(150,c.measureText(m).width+54);tab_(c,640-w/2-4,y+46,w+8,50,25,HI);tab_(c,640-w/2,y+50,w,42,21,'#1c2a34');yz(c,m,640,y+70,27,bul?'#ffe766':'#fff')}
 // orta: dönen top; bulununca VS
 if(!bul){const h=RM?0:Math.abs(Math.sin(t*4.4))*24;c.save();c.translate(640,330);c.scale(gir,gir);oval(c,0,0,92,92);c.fillStyle=HI;c.fill();oval(c,0,0,80,80);c.fillStyle='#1c2a34';c.fill();for(let k=0;k<9;k++){const a=k/9*TAU+t*3.4;oval(c,Math.cos(a)*68,Math.sin(a)*68,3+k*.75,3+k*.75);c.fillStyle=k>5?'#a6f24a':'rgba(255,255,255,.45)';c.fill()}c.drawImage(ballTex(t*4),-38,-34-h*.5,76,76);c.restore();
  c.globalAlpha=clamp(t*3-1,0,1);const I_=sar(c,IPU[(AR.ip+(t/6|0))%IPU.length],19,250),h_=44+I_.length*25;tab_(c,494,456,292,h_+8,22,HI);tab_(c,498,460,284,h_,18,'#1c2a34');yz(c,'İpucu',640,480,20,'#a6f24a');I_.forEach((s,k)=>yz(c,s,640,507+k*25,19,'#fff',{st:4}));c.globalAlpha=1}
 else{const z=RM?1:b<.16?2.8-1.8*(b/.16):1+Math.exp(-(b-.16)*8)*Math.sin((b-.16)*30)*.16,o=1-cik;c.save();c.translate(640,340);c.scale(z*o,z*o);c.globalAlpha=Math.min(1,b*9);oval(c,0,0,128,128);c.fillStyle=HI;c.fill();c.rotate(-.06);txt(c,'VS',0,24,178,'#8a2f08',{sc:HI,st:22});txt(c,'VS',0,10,178,'#b8460c',{sc:'#b8460c',st:12});txt(c,'VS',0,2,178,lgr(c,0,-80,0,70,'#ffe36a',[.5,'#ffa822'],[1,'#f2660f']),{st:0});c.restore()}
 c.restore();
 if(bul&&!RM&&b<.22){c.fillStyle=`rgba(255,255,255,${(.22-b)*3})`;c.fillRect(L,U,R-L,D-U)}
 if(bul&&!AR.on&&b>2.7){AR.hal='yok';mac()}}
