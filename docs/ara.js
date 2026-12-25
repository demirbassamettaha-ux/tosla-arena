'use strict';
/* ================= RAKİP ARAMA (yalnız bota karşı) =================
   Arama sahtedir: rakip daha baştan üretilir, bulunana kadar sağda solgun adaylar döner. */
const AR={t:0,hal:'yok',r:null,sure:0,aday:null,son:0,bt:0,gec:0,n:0};
const TAK1='Gol Çalım Kafa Şut Tribün Fileler Korner Volkan Turbo Kaptan Efsane Röveşata Rüzgâr Çelik Kral Son'.split(' '),TAK2='Ustası Makinesi Avcısı Canavarı Fırtınası Reis Sihirbazı Baba Kralı Topçusu'.split(' ');
const takma=()=>pick(TAK1)+pick(TAK2)+(Math.random()<.6?(Math.random()*98+1|0):'');
const YERI={h:[],y:[],s:[],t:[],g:[]};for(const k in RES)YERI[RES[k].yer].push(k);const GZL=YERI.g;
// Rastgele kıyafet; hazir verilirse yalnız inmiş resimlerden seçer
function giydir(hazir){const E={},yer=['h','y','s','t'];for(const y of yer)if(Math.random()<.62)sec_(E,y,hazir);if(!E.h&&!E.y&&!E.s&&!E.t)sec_(E,pick(yer),hazir);if(Math.random()<.22)E.g=pick(GZL);if(!hazir&&Math.random()<.45)E.k=pick(Object.keys(KALE));if(!hazir&&Math.random()<.35)E.b=pick(Object.keys(TOPG));return E}
function sec_(E,y,hazir){const L=hazir?YERI[y].filter(k=>hazir_(RES[k])):YERI[y];if(L.length)E[y]=pick(L)}
const hazirK=i=>{const s=sprite(i);return maske(i)&&s.img?1:0};
// adaylar yalnız inmiş kıyafetleri giyer: her yerden birkaç tane yeter, hepsini indirmek gereksiz
function araOnYukle(){for(const y in YERI)for(let j=0;j<9;j++)hazir_(RES[pick(YERI[y])]);for(let j=0;j<(TEL?10:16);j++)hazirK(pick(CH).i)}
function aramaBasla(){let i;do i=pick(CH).i;while(i==ben_()||i==(AR.r&&AR.r.i));
 AR.r={i,takma:takma(),eq:giydir(),...(EKO?EKO.rakipUret(gucNo()):{sv:1,guc:[]})};
 Object.assign(AR,{t:0,hal:'ara',sure:2.8+Math.random()*2.6,aday:null,son:-9,bt:0,gec:0});araOnYukle();adayDeg();
 $('araD').textContent='Rakip aranıyor';$('araI').hidden=false;git('ara')}
function adayDeg(){hazirK(pick(CH).i);const L=CH.filter(c=>c.i!=(AR.aday&&AR.aday.i)&&SP[c.no]&&hazirK(c.i));AR.aday={i:(L.length?pick(L):CH[AR.r.i]).i,eq:giydir(true)};AR.son=AR.t}
function aramaBul(){const c=CH[AR.r.i];AR.hal='bul';AR.bt=0;$('araI').hidden=true;$('araD').textContent=`Rakip bulundu: ${AR.r.takma}, ${c.ad}`;SES.carp(900);SES.hazir()}
$('araI').onclick=()=>{AR.hal='yok';git(alt=='serbest'?'sec':alt=='cilgin'?'cilgin':'menu')};
const [arT,arC]=cvsG(760,900);// solgun adayın ara tuvali
function solgun(c,i,P,x,y,q,t){const k=2;arC.setTransform(1,0,0,1,0,0);arC.globalCompositeOperation='source-over';arC.clearRect(0,0,760,900);drawChar(arC,i,380,840,q*k,-1,P,t);
 arC.globalCompositeOperation='source-atop';arC.fillStyle='rgba(130,160,210,.34)';arC.fillRect(0,0,760,900);arC.globalCompositeOperation='source-over';c.save();c.globalAlpha=.9;c.drawImage(arT,x-380/k,y-840/k,760/k,900/k);c.restore()}
function kunye(c,x,o,al){const ch=CH[o.i],d=al=='left'?1:-1;txt(c,o.takma,x,496,30,'#ffffffcc',{al,st:5});txt(c,ch.ad.toLocaleUpperCase('tr'),x,538,64,'#fff',{al});
 txt(c,`${ch.yil} yıldız  •  Sv. ${o.sv}`,x,578,28,'#ffd23f',{al,st:5});txt(c,ch.gad,x,609,28,GUC[ch.guc][0],{al,st:5});
 o.guc.forEach((id,n)=>c.drawImage(gucIkon(id),x+d*(28+n*62)-29,630,58,58))}
function araCiz(dt){const c=X,g=gorus(),L=-g.ox/g.s-20,R=W+g.ox/g.s+20,U=-g.oy/g.s-20,D=U+vh/g.s+40;AR.t+=dt;const t=AR.t,bul=AR.hal=='bul';if(bul)AR.bt+=dt;const b=AR.bt;
 if(AR.hal=='ara'){// sona doğru yavaşlar
  const kal=AR.sure-t,ara=RM?.5:kal<.9?.26:.13;if(t-AR.son>ara){adayDeg();cal('tik',{v:.22,p:1.15})}
  const r=AR.r,hz=hazirK(r.i)&&kaleHazir(r.eq.k)&&topHazir(r.eq.b)&&Object.values(r.eq).every(k=>!RES[k]||hazir_(RES[k]));if(t>AR.sure&&(hz||t>AR.sure+5))aramaBul()}
 const gir=1-Math.pow(1-Math.min(1,t/.45),3),sr=bul&&!RM?Math.max(0,.35-b)*30:0;c.save();c.translate(rnd(sr,-sr),rnd(sr,-sr));
 // iki renkli zemin
 const kx=y=>690-(y-U)/(D-U)*100;
 const yari=(sag)=>{c.save();c.translate((sag?1:-1)*(1-gir)*900,0);c.beginPath();c.moveTo(kx(U),U);c.lineTo(kx(D),D);c.lineTo(sag?R:L,D);c.lineTo(sag?R:L,U);c.closePath();const x=sag?960:320;
  c.fillStyle=rgr(c,x,340,760,sag?(bul?'#ff4766':'#4a5f8c'):VR,[1,sag?(bul?'#4a0c2c':'#121f3d'):'#0a1734']);c.fill();c.clip();c.globalAlpha=sag&&!bul?.05:.1;c.fillStyle='#fff';
  const a0=RM?0:mt*.12*(sag?-1:1);for(let k=0;k<14;k++){const a=a0+k*TAU/14;c.beginPath();c.moveTo(x,340);c.lineTo(x+Math.cos(a)*1500,340+Math.sin(a)*1500);c.lineTo(x+Math.cos(a+.2)*1500,340+Math.sin(a+.2)*1500);c.fill()}
  c.globalAlpha=1;const v=c.createLinearGradient(0,430,0,D);v.addColorStop(0,'rgba(4,9,22,0)');v.addColorStop(.45,'rgba(4,9,22,.72)');v.addColorStop(1,'rgba(4,9,22,.94)');c.fillStyle=v;c.fillRect(L,430,R-L,D-430);c.restore()};
 yari(0);yari(1);c.lineCap='butt';c.globalAlpha=gir;for(const[w,f]of[[26,'#050b1a'],[12,'#ffffff']]){c.beginPath();c.moveTo(kx(U),U);c.lineTo(kx(D),D);c.lineWidth=w;c.strokeStyle=f;c.stroke()}c.globalAlpha=1;
 // sol: biz
 const ben=ben_(),Z=EKO?EKO.oyuncu():null,E=eq_(),q=1.12,y=462,sx=300-(1-gir)*500,P=idle(mt,ben);P.eq=E;golge(c,sx,y+5,86*q,.5);drawChar(c,ben,sx,y,q,1,P,mt);sus(c,CH[ben],sx,y,q,mt,1);
 c.globalAlpha=gir;kunye(c,70,{i:ben,takma:'Sen',sv:EKO?EKO.seviye(ben):1,guc:EKO?EKO.guclerim():[]},'left');c.globalAlpha=1;
 // sağ: adaylar ya da rakip
 const rx=980+(1-gir)*500;
 if(!bul){const a=AR.aday,u=Math.min(1,(t-AR.son)/.1),Q=idle(mt,a.i);Q.eq=a.eq;golge(c,rx,y+5,86*q,.3);solgun(c,a.i,Q,rx,y+(RM?0:(1-u)*-16),q,mt);
  txt(c,'?',W-70,540,92,'#b4c8ec',{al:'right'});txt(c,'Rakip aranıyor'+'.'.repeat(1+(t*2.5|0)%3).padEnd(3,' '),W-150,528,40,'#fff',{al:'right'});txt(c,`0:${String(t|0).padStart(2,'0')}`,W-150,566,30,'#ffd23f',{al:'right',st:5});
  // dönen top
  const tx_=640,ty=350,bz=RM?0:Math.abs(Math.sin(t*4.2))*34;c.save();c.globalAlpha=gir;oval(c,tx_,ty+58,40-bz*.4,9);c.fillStyle='rgba(12,5,42,.45)';c.fill();c.drawImage(ballTex(t*4),tx_-54,ty-54-bz,108,108);c.restore()}
 else{const r=AR.r,k=RM?1:1+Math.max(0,.28-b)*1.3,Q=idle(mt,r.i);Q.eq=r.eq;Q.flash=Math.max(0,1-b*3.2);golge(c,rx,y+5,86*q,.5);drawChar(c,r.i,rx,y,q*k,-1,Q,mt);sus(c,CH[r.i],rx,y,q*k,mt,-1);kunye(c,W-70,r,'right');
  const z=RM?1:1+Math.pow(Math.max(0,1-b*4),2)*2.4;c.save();c.translate(640,330);c.scale(z,z);c.globalAlpha=Math.min(1,b*7);txt(c,'VS',0,6,150,'#ffd23f');c.restore()}
 const by=Math.max(U+62,58);txt(c,bul?'RAKİP BULUNDU!':'MAÇ ARANIYOR',640,by,bul?76*(RM?1:1+Math.max(0,.2-b)*1.6):58,bul?'#ffd23f':'#fff');c.restore();
 if(bul&&!RM&&b<.3){c.fillStyle=`rgba(255,255,255,${(.3-b)*2.2})`;c.fillRect(L,U,R-L,D-U)}
 if(bul&&b>2.7){AR.hal='yok';mac()}}
