'use strict';
/* ================= RAKİP ARAMA =================
   İki büyük oyuncu kartı: solda sen, sağda adayların döndüğü makara. Rakip belli olunca makara yavaşlar ve onda durur.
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
const GRI_=['#b9caf0','#7f96cf','#53669a'],KY0=112,KAY=428;// boş kart rengi, kartın üstü, ayak hizası
/* oyuncu kartı: çerçeve, ışıklı sahne, altta ad, seviye ve güçler. icerik: sahnenin içine çizilen */
function oyuncuKart(c,x,R,o,icerik){levha(c,x-184,KY0,368,488,36,R,{k:9,l:15,g:13});tab_(c,x-166,KY0+20,332,304,26,HI);c.save();c.beginPath();c.roundRect(x-161,KY0+25,322,294,22);c.clip();c.fillStyle=rgr(c,x,KY0+180,240,'#ffffff',[.32,R[0]],[1,R[1]]);c.fillRect(x-161,KY0+25,322,294);isin(c,x,KY0+180,300,.55,mt*.6*(x>640?-1:1),'#ffffff');icerik?.(c);c.restore();
 if(!o)return;const ch=CH[o.i];yz(c,o.takma,x,KY0+352,sigdir(c,o.takma,36,320));yz(c,ch.ad,x,KY0+386,sigdir(c,ch.ad,22,300),'#ffe766',{st:5});
 const n=o.guc.length;if(n)o.guc.forEach((id,k)=>{const u=x+(k-(n-1)/2)*66,v=KY0+433;oval(c,u,v+3,29,29);c.fillStyle='rgba(8,14,56,.35)';c.fill();oval(c,u,v,29,29);c.fillStyle=HI;c.fill();c.drawImage(gucIkon(id),u-26,v-26,52,52)});else yz(c,ch.gad,x,KY0+432,sigdir(c,ch.gad,24,300))}
const rozetler=(c,x,o)=>{const y=KY0+14;levha(c,x-196,y-22,86,40,14,LCV,{k:5,l:6,g:0});yz(c,'Sv. '+o.sv,x-153,y-4,22);yildiz_(c,x+160,y+2,5,40,22);c.lineJoin='round';c.lineWidth=11;c.strokeStyle=HI;c.stroke();c.fillStyle=lgr(c,0,y-34,0,y+34,'#fff3a0','#ffc21f','#ff9a14');c.fill();yz(c,CH[o.i].yil,x+160,y+4,CH[o.i].yil>9?23:27,'#fff',{st:6})};
function araCiz(dt){const c=X,g=gorus(),L=-g.ox/g.s-20,R=W+g.ox/g.s+20,U=-g.oy/g.s-20,D=U+vh/g.s+40;AR.t+=dt;const t=AR.t;
 if(AR.hal=='ara'){if(AR.on&&!AR.r)onRakipAl();if(ekran!='ara')return;const n=Math.floor(AR.k);if(RM){if(t-n*.6>.6)AR.k=n+1}else AR.k+=dt*HIZ_;if(Math.floor(AR.k)!=n)cal('tik',{v:.2,p:1.15});
  const r=AR.r,hz=r&&hazirK(r.i)&&kaleHazir(r.eq.k)&&topHazir(r.eq.b)&&Object.values(r.eq).every(k=>!RES[k]||hazir_(RES[k]));if(r&&t>AR.sure&&(hz||t>AR.sure+5))aramaDur()}
 else if(AR.hal=='dur'){AR.bt+=dt;const n=Math.floor(AR.k),u=Math.min(1,AR.bt/AR.dt);AR.k=lerp(AR.k0,AR.k1,1-(1-u)**2);if(Math.floor(AR.k)!=n)cal('tik',{v:.26,p:1.05});if(u>=1)aramaBul()}else if(AR.hal=='bul')AR.bt+=dt;
 const bul=AR.hal=='bul',b=bul?AR.bt:0,sr=bul&&!RM?Math.max(0,.3-b)*30:0,e=1-Math.pow(1-Math.min(1,t/.42),3),gir=e+Math.sin(Math.min(1,t/.42)*Math.PI)*.06,cik=bul&&!AR.on?clamp((b-2.4)/.28,0,1)**2:0;
 // zemin: ortadan açılan ışınlı mavi; rakip bulununca sağ yan kızarır
 c.fillStyle=rgr(c,640,300,900,'#5fa6ff',[.4,'#2e70ea'],[1,'#163f9f']);c.fillRect(L,U,R-L,D-U);isin(c,640,300,1150,.32,mt*.5,'#ffffff');
 if(bul){const a=Math.min(1,b*4);c.fillStyle=lgr(c,640,0,R,0,'rgba(245,64,79,0)',[.5,`rgba(245,64,79,${.62*a})`],[1,`rgba(190,30,60,${.85*a})`]);c.fillRect(640,U,R-640,D-U)}
 c.save();c.translate(rnd(sr,-sr),rnd(sr,-sr));
 // sen
 const ben=ben_(),bn={i:ben,takma:OB?.ad||'Sen',sv:EKO?EKO.seviye(ben):1,guc:EKO?EKO.guclerim():[]},q=1.13,zip=bul&&!RM?Math.abs(Math.sin(b*7))*26*Math.exp(-b*1.6):0;
 c.save();c.translate(-(1-gir)*620-cik*760,0);oyuncuKart(c,246,TKM[0],bn);const P=idle(mt,ben);P.eq=eq_();golge(c,246,KAY+4,84*q,.45);drawChar(c,ben,246,KAY-zip,q,1,P,mt);sus(c,CH[ben],246,KAY-zip,q,mt,1);rozetler(c,246,bn);c.restore();
 // sağ: makara ya da rakip
 const rx=1034,r=AR.r;c.save();c.translate((1-gir)*620+cik*760,0);
 if(!bul){oyuncuKart(c,rx,GRI_,null,c=>{const n=Math.floor(AR.k);for(const j of[n,n+1]){const a=adayAl(j),y=KAY+(AR.k-j)*330,Q=idle(mt,a.i);Q.eq=a.eq;golge(c,rx,y+4,84*q,.3);drawChar(c,a.i,rx,y,q,-1,Q,mt)}c.fillStyle=lgr(c,0,KY0+25,0,KY0+319,'rgba(40,62,130,.75)',[.24,'rgba(40,62,130,0)'],[.76,'rgba(40,62,130,0)'],[1,'rgba(40,62,130,.75)']);c.fillRect(rx-161,KY0+25,322,294)});
  yz(c,'? ? ?',rx,KY0+356,44,'#e7eeff');for(let k=0;k<3;k++){const u=rx+(k-1)*66,v=KY0+433;oval(c,u,v,29,29);c.fillStyle=HI;c.fill();oval(c,u,v,24,24);c.fillStyle='#6f86c2';c.fill();yz(c,'?',u,v,30,'#c9d7f7',{st:5})}}
 else{const z=RM?1:1+.12*Math.sin(Math.min(1,b/.34)*Math.PI);c.translate(rx,360);c.scale(z,z);c.translate(-rx,-360);oyuncuKart(c,rx,TKM[1],r);const Q=idle(mt,r.i);Q.eq=r.eq;Q.flash=Math.max(0,1-b*3.2);golge(c,rx,KAY+4,84*q,.45);drawChar(c,r.i,rx,KAY-zip,q,-1,Q,mt);sus(c,CH[r.i],rx,KAY-zip,q,mt,-1);rozetler(c,rx,r);if(b<.25){c.globalAlpha=(.25-b)*3.4;tab_(c,rx-184,KY0,368,488,36,'#fff');c.globalAlpha=1}}
 c.restore();
 // orta: dönen top ve süre; bulununca VS
 if(!bul){const y=262,h=RM?0:Math.abs(Math.sin(t*4.4))*20;c.save();c.translate(640,y);c.scale(gir,gir);for(let k=0;k<10;k++){const a=k/10*TAU+t*2.6,w=5+7*(k/9);oval(c,Math.cos(a)*112,Math.sin(a)*112,w+3.5,w+3.5);c.fillStyle=HI;c.fill();oval(c,Math.cos(a)*112,Math.sin(a)*112,w,w);c.fillStyle=k>6?'#ffe766':'#fff';c.fill()}
  oval(c,0,8,90,90);c.fillStyle='rgba(8,14,56,.35)';c.fill();oval(c,0,0,90,90);c.fillStyle=HI;c.fill();oval(c,0,0,82,82);c.fillStyle=lgr(c,0,-82,0,82,...ALT_);c.fill();oval(c,0,0,69,69);c.fillStyle=HI;c.fill();oval(c,0,0,64,64);c.fillStyle=rgr(c,0,-14,80,'#8fc6ff','#2458c6');c.fill();oval(c,0,40,30-h*.4,7);c.fillStyle='rgba(8,14,56,.4)';c.fill();c.drawImage(ballTex(t*4),-40,-34-h,80,80);c.restore();
  levha(c,580,404,120,40,18,LCV,{k:5,l:6});yz(c,`${t/60|0}:${String((t|0)%60).padStart(2,'0')}`,640,421,28,'#ffe766');
  c.globalAlpha=clamp(t*3-1,0,1);yz(c,'İpucu',640,482,21,'#ffe766');sar(c,IPU[(AR.ip+(t/6|0))%IPU.length],19,262).forEach((s,k)=>yz(c,s,640,509+k*25,19,'#fff',{st:4.5}));c.globalAlpha=1}
 else{const z=RM?1:b<.16?2.6-1.6*(b/.16):1+Math.exp(-(b-.16)*8)*Math.sin((b-.16)*30)*.16,o=1-cik;c.save();c.translate(640,290);c.scale(z*o,z*o);c.globalAlpha=Math.min(1,b*9);const w=RM?0:t*.25;yildiz_(c,0,9,14,128,100,w);c.fillStyle='rgba(8,14,56,.4)';c.fill();yildiz_(c,0,0,14,122,94,w);c.lineJoin='round';c.lineWidth=16;c.strokeStyle=HI;c.stroke();c.fillStyle=lgr(c,0,-120,0,120,'#fff3a0',[.5,'#ffc21f'],[1,'#ff8a14']);c.fill();oval(c,0,0,80,80);c.fillStyle='rgba(255,255,255,.28)';c.fill();yz(c,'VS',0,2,92,'#fff',{st:20});c.restore();
  if(o>.1){const s=AR.on?'Sahaya çıkılıyor':alt=='lig'?'Lig maçı':alt=='cilgin'?'Çılgın maç':'Serbest maç';c.globalAlpha=clamp(b*4-1,0,1)*o;c.font=`700 24px ${FN}`;const w=c.measureText(s).width/2+22;levha(c,640-w,446,w*2,42,18,LCV,{k:5,l:6});yz(c,s,640,464,24,'#ffe766');c.globalAlpha=1}
  if(!RM&&b<1.5)for(let k=0;k<(TEL?18:34);k++){const h=(k*.618)%1,a=k*2.4,v=300+h*620,x=640+Math.cos(a)*v*b*(1-b*.22),y=290+Math.sin(a)*v*b*.8+520*b*b;c.save();c.translate(x,y);c.rotate(a+b*9*(h-.5));c.globalAlpha=clamp(1.5-b,0,1);c.fillStyle=KNF[k%5];c.fillRect(-9,-5,18,10);c.restore()}}
 // başlık levhası
 {const s=bul?'Rakip bulundu!':'Rakip aranıyor',px=bul?46:38;c.font=`700 ${px}px ${FN}`;const w=c.measureText('Rakip aranıyor').width/2+(bul?52:44),z=bul&&!RM?1+.14*Math.sin(Math.min(1,b/.4)*Math.PI):1,y=Math.max(U+60,50);c.save();c.translate(640,y-(1-gir)*160-cik*200);c.scale(z,z);levha(c,-w,-32,w*2,64,24,bul?ALT_:LCV,{k:7,l:9,g:9});if(bul)yz(c,s,0,-4,px);else{yz(c,s,-12,-4,px);for(let k=0;k<3;k++){const h=RM?0:Math.max(0,Math.sin(t*5-k*.7))*7;oval(c,w-46+k*13,6-h,5.6,5.6);c.fillStyle=HI;c.fill();oval(c,w-46+k*13,6-h,3.8,3.8);c.fillStyle='#ffe766';c.fill()}}c.restore()}
 c.restore();
 if(bul&&!RM&&b<.22){c.fillStyle=`rgba(255,255,255,${(.22-b)*3})`;c.fillRect(L,U,R-L,D-U)}
 if(bul&&!AR.on&&b>2.7){AR.hal='yok';mac()}}
