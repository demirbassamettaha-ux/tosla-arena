'use strict';
/* ================= MAÇ ================= */
const YC=2100,TOPYC=1180,SEK=.76,KS=.72,TEMPO=1.16,BOY=.76; // yerçekimi, top yerçekimi, sekme, çizim ölçeği, maç hızı, karakter boyu (1 = kale boyu)
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let M=null;                                  // süren maç
const yeniO=(i,dir,kim,ek={})=>({i,ch:ek.stats?{...CH[i],...ek.stats}:CH[i],ol:1,buy:null,kuc:null,sonra:null,gucler:(ek.gucler||[]).map(g=>({...g,cd:0,ak:0})),stoklu:!!ek.stoklu,dir,kim,x:W/2-dir*330,y:G,vx:0,vy:0,yer:true,en:20,gol:0,vurT:9,vurOk:0,tosT:9,tosB:0,tosOk:0,sers:0,don:0,ters:0,arm:0,topK:0,g:{},on:{},
  P:{lean:0,ha:0,hx:0,hy:0,sa:0,sx:0,sy:0,qx:1,qy:1,lag:0,bl:0,lo:0,flash:0,tint:[0,0,0,0],eq:ek.eq||null},sq:0,sqv:0,faz:0,mut:0,uz:0,sut:0,kurt:0,bot:{t:0,tx:0,no:0}});
function macKur(o){M={...o,p:[yeniO(o.a,1,'k',o.ekA),yeniO(o.b,-1,o.mod=='iki'||o.mod=='on'?'k':'b',o.ekB)],top:{x:W/2,y:250,vx:0,vy:0,r:BR,rot:0,vr:0,sp:null,iz:[],son:null,sik:0},
  sure:o.sure,t:0,hal:'giris',ht:0,fx:[],yz:[],sars:0,zoom:1,zx:W/2,zy:H/2,yavas:1,sine:null,coş:0,altin:false,say:4,flash:0,kale:[0,0],klon:[null,null],bomba:[],zaman:null};for(const p of M.p)p.ol=olcu(p);kaleKur(M.saha);if(o.dolu)M.p[0].en=100;
 yerles(0);mMod='mac';return M}
function yerles(k){for(const p of M.p){p.x=W/2-p.dir*330;p.y=G;p.vx=p.vy=0;p.sers=p.don=p.ters=0;p.vurT=p.tosT=9;p.mut=p.uz=0;p.arm=0;p.buy=p.kuc=p.sonra=null}M.kale=[0,0];M.klon=[null,null];M.bomba.length=0;M.zaman=null;
 const b=M.top;b.x=W/2;b.y=210;b.vx=k*70;b.vy=0;b.sp=null;b.iz.length=0;b.vr=0;b.son=null;b.et=null;b.gor=0;b.bo=null;b.r=BR}
/* --- parçacıklar --- */
function fx(o){if(AG.goster('f'+(o.tip||'')+(o.c||''))&&M.fx.length<420)M.fx.push({t:0,om:.6,vx:0,vy:0,g:0,s:10,s2:0,tip:'isik',c:'#ffffff',a:1,r:rnd(TAU),vr:0,...o})}
function patla(x,y,c,n=16,v=360,o={}){for(let i=0;i<n;i++){const a=rnd(TAU),q=v*rnd(1,.25);fx({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,c,om:rnd(.6,.25),s:rnd(16,6),g:300,...o})}}
const halka=(x,y,c,s=130,om=.35)=>fx({x,y,c,tip:'halka',s:16,s2:s,om});
const toz=(x,n=6,d=0)=>{if(AG.goster('iz'))adim(x,n);for(let i=0;i<n;i++)fx({x:x+rnd(24,-24),y:G-3,vx:rnd(120,-120)+d*130,vy:-rnd(80,10),tip:'duman',c:M.saha.gr,om:rnd(.55,.3),s:rnd(12,6),s2:rnd(30,18),a:.5})};
const yaz=(s,x,y,c,px=54,om=1)=>{if(AG.goster('y'+s))M.yz.push({s,x,y,c,px,om,t:0})};
const sars=v=>{if(!RM)M.sars=Math.max(M.sars,v)};

/* --- süper güçler: seviye değerleri itemsData.json'dan gelir (duration, cooldown, magnitude) --- */
const olcu=p=>BOY*(1+clamp(p.ch.den-7,-4,6)*.035);
const yanI=p=>p.dir>0?0:1; // savunduğu kale
function gucKullan(p,o,n){const q=p.gucler[n];if(!q||q.cd>0||(p.stoklu&&q.stok<1))return false;const L=q.lv,b=M.top,k=q.id.slice(4);
 if(p.stoklu){q.stok--;EKO&&EKO.harca(q.id)}q.cd=q.cdm=L.cooldown;q.ak=.5;const renk=GR[q.tur][0];SES.hazir();halka(p.x,p.y-95*p.ol,renk,150,.4);yaz(q.ad.toLocaleUpperCase('tr')+'!',clamp(p.x,220,W-220),p.y-232*p.ol,renk,46,.95);
 switch(k){
  case'ates_topu':p.sonra={k:'ates',t:L.duration+3,m:L.magnitude};break;
  case'buz_sutu':p.sonra={k:'buz',t:6,m:L.duration};break;
  case'gorunmez_top':b.gor=L.duration;b.gorK=p;patla(b.x,b.y,'#ffffff',16,220);SES.savur(b.x);break;
  case'dev_top':case'minik_top':b.bo={t:L.duration,m:L.magnitude};halka(b.x,b.y,renk,k=='dev_top'?150:70);b.vy-=120;break;
  case'buz_kale':M.kale[yanI(p)]=L.duration;SES.buz();for(let i=0;i<22;i++)fx({x:yanI(p)?W-GX:GX,y:G-rnd(GHT),vx:rnd(130,-130),vy:-rnd(120),g:400,tip:'kar',c:'#e8fbff',s:rnd(9,4),om:rnd(.9,.4),vr:5});break;
  case'dev_kaleci':p.buy={t:L.duration,m:L.magnitude};SES.tos(p.x);break;
  case'klon_kaleci':{const y=yanI(p);M.klon[y]={t:L.duration,x:y?W-150:150,y:G,vy:0,p,P:{...idle(0,p.i)},f:0,ol:olcu(p)};patla(y?W-150:150,G-90,'#7ff0ff',24,300);break}
  case'kucultme':o.kuc={t:L.duration,m:L.magnitude};halka(o.x,o.y-90*o.ol,renk,130);SES.savur(o.x);patla(o.x,o.y-90*o.ol,renk,18,260);break;
  case'ters_kontrol':o.ters=L.duration*(1-(o.ch.den-5)*.02);patla(o.x,o.y-100*o.ol,renk,20,260);break;
  case'bomba':M.bomba.push({x:clamp(o.x+o.vx*.32,90,W-90),y:-60,vy:260,r:0,o,p,sure:L.duration,m:L.magnitude});SES.savur(o.x);break;
  case'zaman_yavaslat':M.zaman={kim:p,t:L.duration,m:L.magnitude};SES.guc();break}
 return true}
function gucZaman(h){const b=M.top,H=h*TEMPO;for(const p of M.p){for(const q of p.gucler){q.cd=Math.max(0,q.cd-h);q.ak=Math.max(0,q.ak-h)}
  for(const k of['buy','kuc','sonra'])if(p[k]&&(p[k].t-=h)<=0)p[k]=null;p.ol=lerp(p.ol,olcu(p)*(p.buy?p.buy.m:1)*(p.kuc?p.kuc.m:1),Math.min(1,h*9))}
 b.gor=Math.max(0,(b.gor||0)-h);if(b.bo&&(b.bo.t-=h)<=0)b.bo=null;b.r=lerp(b.r,BR*(b.bo?b.bo.m:1),Math.min(1,h*8));if(b.et&&(b.et.t-=h)<=0)b.et=null;if(M.zaman&&(M.zaman.t-=h)<=0)M.zaman=null;
 for(const i of[0,1]){if(M.kale[i]>0&&(M.kale[i]-=h)<=0){M.kale[i]=0;SES.buz();for(let j=0;j<18;j++)fx({x:i?W-GX:GX,y:G-rnd(GHT),vx:rnd(200,-200),vy:-rnd(200),g:700,tip:'kar',c:'#dff6ff',s:rnd(10,5),om:.7,vr:6})}
  const k=M.klon[i];if(k){k.t-=h;k.f=Math.max(0,k.f-h*4);const d=k.p.dir;if(k.y>=G&&Math.abs(b.x-k.x)<190&&b.y<G-165*k.ol&&b.y>G-165*k.ol-150&&b.vx*d<40)k.vy=-690;k.vy+=YC*H;k.y=Math.min(G,k.y+k.vy*H);if(k.y>=G)k.vy=0;k.x+=clamp((i?W-150:150)+clamp((b.x-(i?W:0))*.06,-26,26)-k.x,-60*H*3,60*H*3);
   for(const[cx,cy,r]of[[k.x+d*2,k.y-114*k.ol,50*k.ol],[k.x,k.y-62*k.ol,38*k.ol],[k.x+d*8,k.y-24*k.ol,30*k.ol]]){const dx=b.x-cx,dy=b.y-cy,q=Math.hypot(dx,dy)||1;if(q<r+b.r){if(b.sp){if(b.sp.k=='hayalet'||b.sp.kim==k.p)break;const g=b.sp.dir;patla(b.x,b.y,b.sp.c,24,420);gucBitir(-g*320,-420);SES.carp();sars(8)}b.x=cx+dx/q*(r+b.r);b.y=cy+dy/q*(r+b.r);const v=b.vx*dx/q+b.vy*dy/q;if(v<0){b.vx-=1.75*v*dx/q;b.vy-=1.75*v*dy/q;b.vx+=d*90;k.f=.7;SES.kafa(.8)}break}}
   if(k.t<=0){patla(k.x,k.y-90,'#7ff0ff',22,260);M.klon[i]=null}}}
 for(const m of M.bomba){m.vy+=900*H;m.y+=m.vy*H;m.r+=h*5;const o=m.o;if(m.y>G-26||Math.hypot(o.x-m.x,o.y-95*o.ol-m.y)<78){m.bit=1;const R=135*m.m;SES.patla();sars(14);patla(m.x,m.y,'#ff8a2a',34,560);patla(m.x,m.y,'#ffe27a',16,300);halka(m.x,m.y,'#ffffff',R*1.3,.4);for(let i=0;i<12;i++)fx({x:m.x+rnd(40,-40),y:m.y-rnd(40),tip:'duman',c:'#3a3444',s:20,s2:62,vy:-rnd(90,20),vx:rnd(90,-90),om:rnd(1,.5),a:.55});
   if(Math.abs(o.x-m.x)<R&&o.y>G-260){o.sers=Math.max(o.sers,m.sure*(1-(o.ch.den-5)*.03));o.vx=(Math.sign(o.x-m.x)||1)*320;o.vy=-330;o.yer=false;o.P.flash=.9}if(!b.sp&&Math.hypot(b.x-m.x,b.y-m.y)<R){b.vx+=(Math.sign(b.x-m.x)||1)*420;b.vy-=380}}}
 M.bomba=M.bomba.filter(m=>!m.bit)}
/* --- vuruşlar --- */
function topaVur(p,vx,vy,kaynak){const b=M.top;
 if(b.sp){if(b.sp.kim==p||kaynak=='kafa')return;b.sp=null;yaz('KARŞILADI!',p.x,p.y-220*p.ol,'#7ff0ff',50);M.coş=.8;p.kurt++;patla(b.x,b.y,'#ffffff',22,480);sars(10)}
 b.vx=vx;b.vy=vy;b.vr=vx/40;b.son=p;p.topK=.12;p.en=Math.min(100,p.en+(kaynak=='kafa'?1.6:3.5));
 if(b.et&&b.et.kim!=p&&kaynak=='sut'){b.et=null}
 if(p.sonra&&!p.arm){const q=p.sonra;p.sonra=null;b.et={k:q.k,kim:p,t:1.7,m:q.m};if(q.k=='ates'){const v=Math.hypot(b.vx,b.vy)||1,h=clamp(v*q.m,980,1750);b.vx=(Math.sign(b.vx)==p.dir?b.vx/v:p.dir*.94)*h;b.vy=b.vy/v*h*.55;SES.sut('ates')}else{b.vx*=1.12;SES.sut('buz')}halka(b.x,b.y,q.k=='ates'?'#ff7a1c':'#8fe4ff',150)}
 if(p.arm>0){p.arm=0;gucBaslat(p);return}}
function gucBaslat(p){const b=M.top;M.sine={t:0,p};SES.guc();b.iz.length=0;
 const r=M.p[p.dir>0?1:0],kx=p.dir>0?W-GX+30:GX-30;b.sp={k:p.ch.guc,kim:p,t:0,dir:p.dir,r,kx,ky:G-krnd(150,70),x0:b.x,y0:b.y,c:GUC[p.ch.guc][0],deg:0,n:0,isab:false,hiz:.92+p.ch.sut*.016};
 const s=b.sp,d=Math.abs(kx-b.x);
 if(s.k=='cogul')s.sah=[{f:-1},{f:1}].map(q=>({f:q.f,x:b.x,y:b.y,v:true}));
 if(s.k=='muz')s.sur=clamp(d/560,.95,1.75);b.vr=p.dir*26}
function gucBitir(vx,vy){const b=M.top;b.sp=null;b.vx=vx;b.vy=vy}
function gucAdim(b,dt){const s=b.sp,o=s.r,d=s.dir;s.t+=dt;const nis=(v)=>{const a=Math.atan2(s.ky-b.y,s.kx-b.x);b.vx=Math.cos(a)*v*s.hiz;b.vy=Math.sin(a)*v*s.hiz};
 switch(s.k){
  case'ates':nis(1180);break;case'buz':nis(880);break;case'hayalet':nis(470+s.t*190);break;case'agir':nis(620);break;case'zehir':nis(760);break;
  case'yildirim':{s.n+=dt;if(s.n>.1){s.n=0;s.deg=(s.deg||1)>0?-1:1;const e=Math.abs(s.kx-b.x);b.y=clamp(lerp(b.y,s.ky,.35)+s.deg*Math.min(95,e*.22),250,G-b.r);fx({x:b.x,y:b.y,tip:'halka',c:s.c,s:8,s2:60,om:.2})}b.vx=d*1050*s.hiz;b.vy=0;break}
  case'muz':{const q=Math.min(1,s.t/s.sur),f=u=>{const tx=s.kx+d*20,cx=lerp(s.x0,tx,.62),cy=40;return[(1-u)**2*s.x0+2*u*(1-u)*cx+u*u*tx,(1-u)**2*s.y0+2*u*(1-u)*cy+u*u*(s.ky+30)]},[a,e]=f(q),[g,h]=f(Math.min(1.02,q+.02));b.vx=(g-a)/(.02*s.sur);b.vy=(h-e)/(.02*s.sur);b.x=a;b.y=e;if(q>=1)gucBitir(d*760,320);return}
  case'kasirga':{b.vx=d*(540+s.t*300)*s.hiz;const y=G-130+Math.sin(s.t*13)*95;b.vy=(clamp(y,G-250,G-28)-b.y)*14;if(Math.abs(o.x-b.x)<210&&!s.isab&&o.don<=0)o.vx-=Math.sign(o.x-b.x)*900*dt;break}
  case'lazer':if(s.t<.8){b.vx=(clamp(s.x0+d*40,200,W-200)-b.x)*7;b.vy=(G-330-b.y)*8;s.ax=b.x;s.ay=b.y}else{if(!s.n){s.n=1;s.ky=G-krnd(135,35);SES.simsek();sars(9)}nis(1330)}break;
  case'cogul':{nis(720);for(const h of s.sah)if(h.v){const e=clamp(Math.abs(s.kx-b.x)/500,0,1);h.x=b.x+h.f*14;h.y=clamp(b.y+h.f*105*Math.min(1,s.t*4)*Math.max(.25,e),190,G-b.r);if(Math.hypot(h.x-o.x,h.y-(o.y-95*o.ol))<82){h.v=false;patla(h.x,h.y,s.c,14,260)}}break}
  case'isin':if(s.t<.55){b.vx=b.vy=0;if(!s.n){s.n=1;patla(b.x,b.y,s.c,24,380);halka(b.x,b.y,s.c)}b.x=lerp(s.x0,s.kx-d*300,s.t/.55);b.y=G-370}else{if(s.n==1){s.n=2;b.x=s.kx-d*300;b.y=G-370;s.ky=G-50;patla(b.x,b.y,s.c,30,420);halka(b.x,b.y,s.c,170);SES.tos()}nis(920)}break;
  case'pence':{const q=s.t%.3;if(s.t-dt<=0||q<dt){SES.tos();s.aci=s.n%2?-.25:.22;s.n++;for(let i=-1;i<2;i++)fx({x:b.x+d*30,y:b.y+i*17,tip:'cizik',c:s.c,s:96,r:d*s.aci,om:.3})}if(q<.17){nis(1500);b.vy+=(s.n>2?0:Math.sin(s.aci*d)*700)}else{b.vx*=.8;b.vy*=.8}break}}
 if(s.k=='hayalet'&&(b.x-o.x)*d>70&&s.t>.25){patla(b.x,b.y,s.c,14,220);gucBitir(d*310,-340);return}
 if(s.t>3.2)gucBitir(b.vx*.4,-200);
 // iz
 if(!(s.k=='isin'&&s.t<.55)&&!(s.k=='hayalet')){const c=s.c;fx({x:b.x+rnd(12,-12),y:b.y+rnd(12,-12),vx:-b.vx*.1,vy:rnd(40,-60),c,s:rnd(30,15),om:.36});
  if(s.k=='ates')fx({x:b.x,y:b.y,vx:-b.vx*.12,vy:-rnd(140,30),c:pick(['#ffdf5a','#ff5a1c']),s:rnd(34,16),om:.4});if(s.k=='buz')fx({x:b.x,y:b.y+rnd(20,-20),tip:'kar',c:'#ffffff',s:rnd(9,5),vy:60,om:.6,vr:4});
  if(s.k=='zehir')fx({x:b.x,y:b.y,tip:'duman',c:'#9be02a',s:14,s2:48,om:.9,a:.4,vy:-20});if(s.k=='kasirga')fx({x:b.x-d*rnd(30),y:b.y+rnd(50,-50),tip:'halka',c:'#dff4ff',s:10,s2:44,om:.25});
  if(s.k=='agir')fx({x:b.x,y:b.y,tip:'halka',c,s:20,s2:52,om:.18})}
 else if(s.k=='hayalet'&&Math.random()<.35)fx({x:b.x,y:b.y,c:s.c,s:12,om:.5,vy:-40,a:.5})}
// Özel şut rakibin gövdesine değdi
function gucDegdi(b,o){const s=b.sp,d=s.dir;if(s.isab&&s.k!='agir')return;const ilk=!s.isab;s.isab=true;const dn=1-(o.ch.den-5)*.045;
 if(ilk){sars(12);SES.carp();patla(b.x,b.y,s.c,26,460);halka(b.x,b.y,s.c,150);o.P.flash=.9;o.sq=-.25}
 o.gec={ates:.45,pence:.5,cogul:.48,kasirga:.4,zehir:.2,yildirim:.22}[s.k]||0;const it=(v,h,t)=>{o.vx=d*v*dn;o.vy=-h;o.yer=false;o.sers=Math.max(o.sers,t*dn)};
 switch(s.k){case'ates':it(420,520,1.25);gucBitir(d*640,-260);break;case'buz':dondur(o,2*dn+.3);gucBitir(d*300,-430);break;case'yildirim':SES.simsek();it(260,240,1.2);gucBitir(d*440,-420);break;
  case'agir':o.vx=b.vx*(.8+.15*dn);if(ilk){o.sers=.3}s.it=(s.it||0)+1/120;if(s.it>.26*dn)gucBitir(d*260,-460);break;
  case'kasirga':it(180,880,1);gucBitir(d*520,-230);break;case'lazer':it(560,200,.6);gucBitir(d*520,-330);break;case'zehir':o.ters=3.8*dn;o.sers=Math.max(o.sers,.35);patla(o.x,o.y-100*o.ol,'#a6ee2a',16,170,{tip:'duman',s:18,s2:60,om:1,a:.5,g:0});gucBitir(d*430,-400);break;
  case'cogul':it(240,330,.8);gucBitir(d*680,-280);break;case'isin':it(200,120,.35);gucBitir(d*200,-480);break;case'pence':it(400,500,1.1);gucBitir(d*720,-250);break;case'muz':it(180,100,.3);gucBitir(d*240,-420);break;default:s.isab=true}}

/* --- oyuncu --- */
// donma: donan oyuncu şut tuşuna art arda basarak buzu içeriden kırar; vuruş sayısı donma süresine göre değişir
function dondur(p,sn){p.don=sn;p.buzV=0;p.buzN=clamp(Math.round(sn*2.2),4,9);p.buzT=9;SES.buz()}
const buzParca=(p,n,h)=>{for(let i=0;i<n;i++)fx({x:p.x+rnd(55,-55)*p.ol,y:p.y-rnd(190,10)*p.ol,vx:rnd(h,-h),vy:-rnd(h,h*.2),g:1100,tip:'kirik',c:pick(['#bfeeff','#7fd4f7','#e2f8ff']),s:rnd(h>300?21:13,6),om:rnd(.8,.4),vr:rnd(9,-9)})};
function buzKir(p,el){p.don=0;p.buzV=0;p.P.flash=.7;p.sq=.2;SES.buz();buzParca(p,el?34:18,el?460:260);if(!el)return;SES.carp(p.x);halka(p.x,p.y-95*p.ol,'#8fe4ff',165);sars(7);p.vurT=9;p.vy=-300;p.yer=false;yaz('BUZ KIRILDI!',p.x,p.y-225*p.ol,'#8fe4ff',46,.8)}
function buzVur(p){if(p.buzT<.08)return;p.buzT=0;p.buzV++;if(p.buzV>=p.buzN)return buzKir(p,1);SES.kafa(.6);buzParca(p,7,250);sars(2.5)}
const kx=p=>p.x+p.dir*2,ky=p=>p.y-114*p.ol;       // kafa merkezi (yarıçap 53)
function oyuncu(p,o,dt){const ch=p.ch,b=M.top,g=p.g,hx=ZOR[M.zor]&&p.kim=='b'?ZOR[M.zor].hz:1;
 const dn0=p.don;for(const k of['sers','don','ters'])p[k]=Math.max(0,p[k]-dt/TEMPO);for(const k of['arm','tosB'])p[k]=Math.max(0,p[k]-dt);p.vurT+=dt;p.tosT+=dt;p.gec=Math.max(0,(p.gec||0)-dt);p.topK-=dt;p.buzT=(p.buzT??9)+dt;
 if(dn0>0&&M.hal=='oyun'){if(p.don<=0)buzKir(p,0);else if(g.vur&&!p.on.vur)buzVur(p)}
 const srb=p.sers<=0&&p.don<=0&&M.hal=='oyun';let yon=srb?((g.sag?1:0)-(g.sol?1:0)):0;if(p.ters>0)yon=-yon;
 const mx=(310+ch.hiz*14)*hx*(p.buy?.86:1),fr=14;
 if(p.tosT>.2||p.tosT<0){const iv=(p.yer?fr:8)*300;if(yon)p.vx+=clamp(yon*mx-p.vx,-iv*dt,iv*dt);else if(p.sers<=0||p.yer)p.vx-=p.vx*Math.min(1,(p.yer?fr:1.4)*dt)}
 const bas=k=>g[k]&&!p.on[k];
 if(srb&&g.zip&&p.yer){p.vy=-(735+ch.zip*13);p.yer=false;p.sq=.22;toz(p.x,4);SES.zip(p.x)}
 if(!g.zip&&p.vy<-260&&!p.sers)p.vy+=1500*dt;
 if(srb&&bas('vur')&&p.vurT>.3&&p.buzT>.08){p.vurT=0;p.vurOk=1;SES.savur(p.x)}
 if(srb&&bas('tos')&&p.tosB<=0){p.tosT=0;p.tosB=1.9;p.tosOk=1;p.vx=p.dir*(yon&&yon!=p.dir?-1:1)*(860+ch.hiz*8);p.tosD=Math.sign(p.vx);if(!p.yer)p.vy=Math.min(p.vy,-60);SES.tos(p.x);toz(p.x,7,-p.tosD)}
 if(srb&&bas('guc')&&p.en>=100){p.en=0;p.arm=6;SES.hazir();patla(p.x,p.y-90*p.ol,GUC[ch.guc][0],28,420);halka(p.x,p.y-90*p.ol,GUC[ch.guc][0],180,.5)}
 if(srb)for(let n=0;n<3;n++)if(bas('g'+n))gucKullan(p,o,n);
 if(p.tosT<.2)p.vy*=1-8*dt;
 p.on={...g};
 if(M.hal=='oyun')p.en=Math.min(100,p.en+dt*4.2);
 p.vy+=YC*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.y>=G){if(!p.yer){p.sq=-clamp(p.vy/3600,.05,.26);if(p.vy>300){toz(p.x,5);SES.kon(p.x,clamp(p.vy/1100,0,1))}}p.y=G;p.vy=0;p.yer=true}else if(p.y<G-1)p.yer=false;
 const s0=54,s1=W-54;if(p.x<s0){p.x=s0;p.vx=Math.max(0,p.vx)}if(p.x>s1){p.x=s1;p.vx=Math.min(0,p.vx)}
 // tos ile rakibe çarpma
 if(p.tosT<.2&&p.tosOk&&Math.abs(p.x-o.x)<62*(p.ol+o.ol)-12&&Math.abs(p.y-o.y)<62*(p.ol+o.ol)&&(o.x-p.x)*p.tosD>0){p.tosOk=0;const dn=1-(o.ch.den-5)*.06;o.vx=p.tosD*640*dn;o.vy=-250*dn;o.yer=false;o.sers=.42*dn+.1;o.sq=-.2;o.P.flash=.8;p.vx*=.15;const x=(p.x+o.x)/2;patla(x,p.y-100*p.ol,'#ffe9a0',18,420);halka(x,p.y-100*p.ol,'#ffffff',120);SES.carp(x);sars(8);yaz('TOS!',x,p.y-210*p.ol,'#ffd23f',56,.7);p.en=Math.min(100,p.en+7)}
}
function itis(a,b){const d=b.x-a.x,w=44*(a.ol+b.ol);if(Math.abs(d)<w&&Math.abs(a.y-b.y)<75*(a.ol+b.ol)){const s=d<0?-1:1,k=(w-Math.abs(d))/2;if(Math.abs(a.y-b.y)>52*(a.ol+b.ol)){const u=a.y<b.y?a:b;u.x+=(u==a?-s:s)*k*.3;return}a.x-=s*k;b.x+=s*k;a.x=clamp(a.x,54,W-54);b.x=clamp(b.x,54,W-54);const m=(a.vx+b.vx)/2;if((a.vx-b.vx)*s>0){a.vx=lerp(a.vx,m,.35);b.vx=lerp(b.vx,m,.35)}}}
function topOyuncu(p,o,dt){const b=M.top,s=b.sp;
 // şut
 if(p.vurT>.03&&p.vurT<.19&&p.vurOk){const O=p.ol,fx_=p.x+p.dir*50*O,fy=p.y-44*O;if(Math.hypot(b.x-fx_,(b.y-fy)*.82)<b.r+42*O){p.vurOk=0;const u=clamp((p.y-24*O-b.y)/(90*O),0,1),yk=p.g.zip,gv=(690+p.ch.sut*30)*(p.kuc?.78:1)*(b.bo?(b.bo.m<1?1.14:.92):1);
   const kars=!!s&&s.kim!=p;topaVur(p,p.dir*(gv*(yk?.72:1))+p.vx*.25,yk?-760:-(330-u*250),'sut');p.sut++;SES.vur();sars(4);M.hs=.035;patla(b.x,b.y,kars?'#7ff0ff':'#ffffff',10,300);halka(b.x,b.y,'#ffffff',80,.22);return}}
 // kafa
 if(p.gec>0)return;
 const O=p.ol,cs=[[kx(p),ky(p),53*O,'kafa'],[p.x+p.dir*2,p.y-62*O,38*O,'govde'],[p.x+p.dir*8*O,p.y-24*O,30*O,'ayak'],[p.x+p.dir*30*O,p.y-19*O,20*O,'ayak']];
 for(const[cx,cy,r,tip]of cs){let dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy)||1;if(d>=r+b.r)continue;
  if(s){if(s.kim==p||s.k=='hayalet'||(s.k=='isin'&&s.t<.55)||(s.k=='lazer'&&s.t<.8))return;gucDegdi(b,p);if(b.sp)return}
  if(b.et&&b.et.kim!=p){const q=b.et,D=q.kim.dir;b.et=null;if(q.k=='ates'){p.sers=Math.max(p.sers,.55);p.vx=D*460;p.vy=-220;p.yer=false;p.P.flash=.8;patla(b.x,b.y,'#ff7a1c',22,420);SES.carp();sars(8)}else{dondur(p,q.m);patla(b.x,b.y,'#bdf0ff',22,340)}b.vx=D*krnd(330,200);b.vy=-460;return}
  dx/=d;dy/=d;b.x=cx+dx*(r+b.r);b.y=cy+dy*(r+b.r);const rv=(b.vx-p.vx)*dx+(b.vy-p.vy)*dy;
  if(rv<0){if(tip=='kafa'&&rv<-60){const g=clamp(-rv/900,.1,1),P=p.P;P.hy_v=(P.hy_v||0)-dy*260*g;P.hx_v=(P.hx_v||0)-dx*p.dir*300*g;P.ha_v=(P.ha_v||0)-dx*p.dir*4.2*g;P.hs_v=(P.hs_v||0)+dy*2.6*g;P.kf=Math.min(1,.45+g)}const tos=p.tosT<.24,e=tip=='kafa'?.78:.45;b.vx-=(1+e)*rv*dx;b.vy-=(1+e)*rv*dy;
   if(tos&&p.tosOk){p.tosOk=0;const v=880+p.ch.sut*24;topaVur(p,p.tosD*v,dy*260-150,'sut');yaz('TOS!',b.x,b.y-70,'#ffd23f',52,.6);patla(b.x,b.y,'#ffd23f',16,420);SES.vur(1.1);sars(6);M.hs=.04;return}
   const hz_=Math.hypot(b.vx,b.vy);if(tip=='kafa'){if(b.vy>-260&&dy<-.3)b.vy-=170;b.vx+=p.dir*40;if(p.topK<=0){SES.kafa(clamp(.3-rv/1100,.3,.95));if(-rv>420)patla(b.x-dx*b.r,b.y-dy*b.r,'#ffffff',6,180,{s:9})}}
   b.vr=b.vx/40;if(p.topK<=0||p.arm>0)topaVur(p,b.vx,b.vy,'kafa2');p.topK=.12}
  return}}
function topAdim(dt){const b=M.top;
 if(b.sp)gucAdim(b,dt);else{b.vy+=TOPYC*dt;const v=Math.hypot(b.vx,b.vy);if(v>1500){b.vx*=1500/v;b.vy*=1500/v}b.vx-=b.vx*.12*dt}
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vr*dt;
 if(b.y>G-b.r){b.y=G-b.r;if(!b.sp){const v=b.vy;if(v>60){b.vy=-v*SEK;if(v>160){SES.sek(clamp(v/900,.1,1));if(v>420)toz(b.x,4)}}else b.vy=0;b.vx-=b.vx*Math.min(1,dt*(v<60?1:6));b.vr=b.vx/b.r}else b.vy=Math.min(0,b.vy)}
 if(b.y<-120&&!b.sp){b.y=-120;b.vy=Math.abs(b.vy)*.4}
 // direk ve üst direk
 const dy=G-GHT,ic=b.x<GX||b.x>W-GX;
 if(!b.sp&&M.hal!='gol')for(const s of[0,1]){const ux=s?W-GX:GX,yon=s?-1:1;let cx=clamp(b.x,s?ux:-60,s?W+60:ux),ddx=b.x-cx,ddy=b.y-dy,d=Math.hypot(ddx,ddy)||1;if(d<b.r+8){ddx/=d;ddy/=d;b.x=cx+ddx*(b.r+8);b.y=dy+ddy*(b.r+8);const v=b.vx*ddx+b.vy*ddy;if(v<0){b.vx-=1.72*v*ddx;b.vy-=1.72*v*ddy;if(-v>140){SES.direk(clamp(-v/700,.3,1));AG.goster('kv')&&kaleVur(s,clamp(-v/700,.25,1.3),cx,dy);if(-v>520){yaz('DİREK!',ux+yon*70,dy-60,'#ff8a5a',60,.9);sars(6);SES.uuu();M.coş=Math.max(M.coş,.45)}}}if(ddy<-.7&&Math.abs(b.vx)<90)b.vx+=yon*260*dt*8}}
 if(M.hal=='gol'){// ağ
  // file topu yay gibi karşılar, sonra içeri doğru bırakır
  for(const s of[0,1]){const d=s?-1:1,X=s?W-b.x:b.x,L=agX(s,b.y)+b.r,e=L-X;if(e>0){if(!b.agda){b.agda=1;if(AG.goster('ag'))agCarp(s,X,b.y,b.vx*d,b.vy)}b.vx+=d*(e*170-b.vx*d*9)*dt;b.vy-=b.vy*Math.min(1,5*dt);if(e>46){b.x=s?W-L+46:L-46;b.vx=Math.max(0,b.vx*d)*d}}}if(ic&&b.y<dy+b.r){b.y=dy+b.r;b.vy=Math.abs(b.vy)*.2}if(ic){b.vx*=1-3*dt}
  return}
 if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.7}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*.7}
 if(M.hal=='oyun'&&b.y>dy-10)for(const i of[0,1])if(M.kale[i]>0&&(i?b.x+b.r>W-GX-4:b.x-b.r<GX+4)){const d=i?-1:1,v=Math.abs(b.vx);if(b.sp)gucBitir(0,b.vy*.2-200);b.x=i?W-GX-4-b.r:GX+4+b.r;b.vx=d*Math.max(170,v*.72);if(v>120){SES.kafa(.8);SES.savur(b.x);M.kf=1;patla(b.x-d*b.r,b.y,'#dff8ff',12,300);if(v>600){yaz('BUZ TUTTU!',b.x+d*90,b.y-80,'#8fe4ff',48,.8);sars(5)}}}
 if(M.hal=='oyun'&&b.y>dy){if(b.x<GX-10)gol(M.p[1],0);else if(b.x>W-GX+10)gol(M.p[0],1)}
 // sıkışma çözücü
 if(Math.hypot(b.vx,b.vy)<70||(Math.abs(M.p[0].x-M.p[1].x)<130&&Math.abs(b.x-(M.p[0].x+M.p[1].x)/2)<70&&b.y>G-260))b.sik+=dt;else b.sik=Math.max(0,b.sik-dt*2);
 if(Math.hypot(b.x-(b.cx_??-99),b.y-(b.cy_??-99))>55||b.sp){b.cx_=b.x;b.cy_=b.y;b.ct=0}else if((b.ct=(b.ct||0)+dt)>1.7){b.ct=0;b.sik=9}
 if(b.sik>1.5&&!b.sp){b.sik=0;b.vy=-900;b.vx=(b.x<W/2?1:-1)*krnd(240,60);halka(b.x,b.y,'#ffffff',90)}}
function gol(p,s){const o=M.p[p==M.p[0]?1:0],oz=M.top.sp;M.hal='gol';M.ht=0;p.gol++;p.mut=1;o.uz=1;o.en=Math.min(100,o.en+22);M.coş=1;SES.gol();sars(16);M.flash=.7;M.yavas=.25;const b=M.top,c=oz?oz.c:p.ch.renk;b.sp=null;b.agda=0;b.vx=(s?1:-1)*clamp(Math.abs(b.vx)*.75,330,900);b.vy*=.4;
 patla(b.x,b.y,c,40,640);halka(b.x,b.y,'#ffffff',240,.5);if(!RM)for(let i=0;i<90;i++)fx({x:rnd(W),y:rnd(-20,-340),vx:rnd(60,-60),vy:rnd(260,120),tip:'konfeti',c:pick([p.ch.renk,'#ffd23f','#ffffff','#a566ff','#ff5aa0']),s:rnd(11,6),om:rnd(3.4,2),vr:rnd(9,-9),r:rnd(TAU)});M.golc=p}

/* --- bot --- */
function bot(p,o,dt){const z=ZOR[M.zor],B=p.bot,b=M.top,d=p.dir,g=p.g={};B.t-=dt/TEMPO;if(M.hal!='oyun')return;
 if(p.don>0){B.bz=(B.bz??.5)-dt;if(B.bz<=0){g.vur=1;B.bz=rnd(1.25,.75)/(1.4+z.ak*3.4)}return}B.bz=.45;
 const kendi=d>0?0:W,rel=(b.x-p.x)*d,ust=(p.y-b.y)/p.ol,O=p.ol,yakin=Math.abs(b.x-p.x);
 if(B.t<=0){B.t=z.re*rnd(1.3,.7);
  // topun ineceği yer
  let x=b.x,y=b.y,vx=b.vx,vy=b.vy,t=0;while(t<1.3&&!(y>G-170*O&&vy>-50&&t>0)){vy+=TOPYC*.03;x+=vx*.03;y+=vy*.03;t+=.03;if(x<b.r||x>W-b.r)vx*=-.7;if(y>G-b.r){y=G-b.r;vy*=-SEK}}
  B.ix=x;B.it=t;const oyak=Math.abs(o.x-x)<Math.abs(p.x-x)-60,uz=(x-kendi)*d;
  let h=x-d*52*O;if(b.vx*d<-260&&uz<620)h=Math.min((x-kendi)*d-60,330)*d+kendi;
  if(oyak&&uz>560)h=kendi+d*(330+rnd(60,-60));
  if(rel<-10)h=b.x-d*120;
  const kor=b.gor>0&&b.gorK==o?170:0;B.tx=clamp(h+rnd(z.no+kor,-z.no-kor),70,W-70);
  // güçler
  if(p.gucler.length&&Math.random()<.1+z.ak*.16){const teh=uz<430&&b.vx*d<60,sal=rel>0&&rel<260&&ust<200;const A=p.gucler.map((q,i)=>[q,i]).filter(([q])=>q.cd<=0&&(q.tur=='defense'?teh:q.tur=='attack'?sal:Math.abs(b.x-W/2)<430));if(A.length)gucKullan(p,o,pick(A)[1])}B.at=Math.random()<z.ak;B.vz=Math.random()<.35+z.ak*.6;B.yk=Math.random()<.3}
 let tx=B.tx;const sp=b.sp&&b.sp.kim==o;if(sp){tx=kendi+d*150}
 if(Math.abs(p.x-tx)>14){if(p.x<tx)g.sag=1;else g.sol=1}if(p.ters>0&&z.ak>.7)[g.sag,g.sol]=[g.sol,g.sag];
 if(!B.vz&&!sp)return;
 if(sp){const v=Math.hypot(b.vx,b.vy)||1;if(rel>0&&rel<60+v*.075&&Math.random()<z.ak*dt*22)g.vur=1;if(b.y<G-210&&rel<260&&rel>0&&Math.random()<z.ak*.1)g.zip=1;return}
 if(rel>-14&&rel<92&&ust<135&&ust>-10){g.vur=p.on.vur?0:1;if(B.yk&&Math.abs(o.x-p.x)<230)g.zip=1}
 const sy=b.y+b.vy*.2+TOPYC*.02,sx=(b.x+b.vx*.2-p.x)*d;
 if(p.yer&&sx>-40&&sx<95&&p.y-sy>165*O&&p.y-sy<165*O+165&&Math.random()<.5)g.zip=1;
 if(p.yer&&rel<-20&&rel>-110&&ust<150)g.zip=1;
 if(B.at&&p.tosB<=0&&!p.on.tos){if((rel>60&&rel<210&&ust>70&&ust<170&&(kendi-b.x)*d<0)||(Math.abs(o.x-p.x)<170&&(o.x-p.x)*d>40&&Math.abs(b.x-o.x)<110&&Math.random()<.03))g.tos=1}
 if(p.en>=100&&!p.on.guc&&rel>0&&rel<320&&Math.random()<.02+z.ak*.03)g.guc=1}

/* --- poz --- */
// Yalnız görüntüdür (P alanları); geri sarmada aynı sonucu versin diye rastgelelik kullanmaz. Tek istisna: sevinçte zıplama (p.vy) ve adım sayacı.
function poz(p,dt){const P=p.P,b=M.top,k=Math.min(1,dt*18),h=Math.abs(p.vx),t=M.t,oy=M.hal=='oyun',don_=p.don>0;{const f0=Math.floor(p.faz/Math.PI+.5);p.faz+=h*dt*.052;if(p.yer&&h>90&&oy&&Math.floor(p.faz/Math.PI+.5)!=f0)SES.adim(p.x,.1+h/2600)}
 p.sqv+=(-p.sq*420-p.sqv*17)*dt;p.sq+=p.sqv*dt;const nef=Math.sin(t*3+p.i)*.011;
 let ha=0,hx=0,hy=0,sa=0,sx=0,sy=0,ln=0,bl=0,lo=0,te=0,ce=0,br=0,kz=.25,ez=0,tak=0,hizli=false;const ko=p.yer&&h>40?Math.min(1,h/300):0,yn=Math.sign(p.vx*p.dir)||1;
 // topa bakış: göz bebeği, kafa ve yüz birlikte döner
 let gx=clamp((b.x-p.x)*p.dir/260,-1,1),gy=clamp((b.y-(p.y-120*p.ol))/220,-1,1);const yakin=Math.hypot(b.x-p.x,b.y-(p.y-100))<230;if(yakin)kz=.6;
 const iv=clamp((p.vx-(P.v0??p.vx))/Math.max(dt,.001)/5200,-1,1)*p.dir;P.v0=p.vx;P.iv=lerp(P.iv||0,iv,Math.min(1,dt*12));
 if(ko){// adım: topuk basar, taban yuvarlanır, burunla iter, ayak öne savrulur
  const f=p.faz*2*yn,s=Math.sin(f),c=Math.cos(f),u=((f+.4)%TAU+TAU*1.5)%TAU-Math.PI;
  sa=(c*.32+.03)*ko;sx=-c*13*ko;sy=-Math.max(0,s)*17*ko;te=-.62*Math.exp(-u*u*3.2)*ko;hy=(-4-6.5*Math.sin(f-.55))*ko;hx=Math.sin(f+.9)*2.4*ko;ha=Math.cos(f+.7)*.05*ko;ez=(s>0?s*.022:s*.034)*ko;ln=yn*(.045+.05*ko*Math.min(1.2,h/420))}
 else if(p.yer&&!don_){// hazır bekleyiş: dizlerde yaylanma, arada ayak ucu vurma
  const q=Math.sin(t*5.2+p.i);hy=q*2.2;hx=Math.sin(t*1.7+p.i)*2;ha=Math.sin(t*1.3+p.i)*.025;ez=-q*.01;const v=(t+p.i*1.7)%4.2;if(v<.8)te=-Math.abs(Math.sin(v/.8*Math.PI*2))*.32}
 ln+=P.iv*.1;
 if(!p.yer){const v=p.vy;sa=clamp(-v/2200,-.2,.34);sy=v<0?clamp(v/90,-9,0):7;te=clamp(v/1500,-.35,.15);ha=clamp(-v/5200,-.12,.12);hy=clamp(-v/110,-6,7);ez=clamp(Math.abs(v)/12000,0,.055);br=v<0?.5:.25;ce=v<-300?.25:0;ln+=clamp(p.vx*p.dir/9000,-.06,.06)}
 ha+=clamp(Math.atan2(b.y-(p.y-120),Math.max(60,Math.abs(b.x-p.x)))*.17,-.17,.14);
 if(p.arm>0){kz=1;hx+=Math.sin(t*47)*.9;lo=Math.max(lo,.25)}
 if(p.vurT<.42){const v=p.vurT;hizli=v<.22;kz=1;if(v<.05){sa=.34;sy=-9;sx=-22;te=-.3;ha=.08;hx=5;bl=.3;ln+=.05}
  else if(v<.17){const q=(v-.05)/.12;sa=-.78-.1*Math.sin(q*3.1);sx=57;sy=-18;te=.22;ha=-.19;hx=-11;hy=3;ln-=.14;bl=.35;ce=.85;ez=.03}
  else{const q=1-(v-.17)/.25,e=q*q*(3-2*q);sa=lerp(sa,-.78,e);sx=lerp(sx,57,e);sy=lerp(sy,-18,e);te=.22*e;ha-=.15*e;hx-=6*e;ln-=.05*e;ce=.7*e}}
 if(p.tosT<.26){ln=p.tosD*p.dir*.42;ha=.3;hx=22;sa=.34;sx=-16;te=-.45;bl=.45;lo=.35;kz=1.2;ce=.6;ez=-.03;hizli=p.tosT<.1}
 if(p.sers>0){ha=Math.sin(t*15)*.17;hx=Math.cos(t*11)*5;bl=.5;lo=.3;ln=-.15*p.dir*Math.sign(p.vx||1);gx=Math.cos(t*13);gy=Math.sin(t*13);ce=.6;br=1;kz=-.6}
 if(don_){const q=p.buzT<.16?Math.sin(p.buzT/.16*Math.PI):0;ha=.04-.09*q;hx=hy=sy=0;ez=0;sa=-.3*q;sx=16*q;te=0;lo=.3;ce=.35;br=.8;kz=-.4;gx=.2;gy=.1}
 if(p.mut){// gol sevinci karaktere göre: takla, sağa sola dans ya da kafa sallama
  const z=(p.i+p.gol)%3,q=Math.abs(Math.sin(t*8));kz=-.3;br=1;ce=.75+.25*Math.sin(t*9);lo=.6;bl=.12;gx=.3;gy=-.3;
  if(z==1){ln=Math.sin(t*8)*.2;hx=Math.sin(t*8+.7)*11;ha=Math.sin(t*8+1.2)*.17;sa=-Math.sin(t*8)*.16;sy=-Math.max(0,Math.sin(t*8))*12;te=-q*.35;hy=-q*7}
  else if(z==2){ha=.05+Math.sin(t*13)*.24;hy=Math.sin(t*13)*7;sa=-Math.max(0,Math.sin(t*6.5))*.3;te=-q*.2;ez=Math.sin(t*13)*.03}
  else{hy=-9*q;sy=-6*q;ha=Math.sin(t*8)*.12}
  if(!p.yer&&M.hal=='gol'){const u=clamp((p.vy+(z?430:640))/(z?860:1280),0,1),e=u*u*(3-2*u);if(!z&&P.tk)tak=-TAU*e;sa=.2-.5*u;ez=.015}
  if(p.yer&&M.hal=='gol'&&M.ht>.5&&M.yavas>.9){p.vy=z?-430:-640;p.yer=false;p.sq=.16;P.tk=1}}else P.tk=0;
 if(p.uz){const i=Math.sin(t*1.9);ha=.25+Math.sin(t*4.6)*.05*(Math.sin(t*.9)>0?1:0);hx=3+Math.sin(t*4.6)*3;hy=10-i*2.5;ez=-.03+i*.014;bl=.5;ln=.06;gx=.2;gy=1;br=.9;kz=-1;ce=i>.6?.3:0;sa=0;te=0}
 const kr=(t+p.i*.77)%3.3;if(kr<.15&&!don_)bl=Math.max(bl,Math.sin(kr/.15*Math.PI));P.kf=Math.max(0,(P.kf||0)-dt*7);bl=Math.max(bl,P.kf);
 const hz=hizli?Math.min(1,dt*46):ko?Math.min(1,dt*30):k,k2=Math.min(1,dt*13),k3=Math.min(1,dt*20);
 yay(P,'ha',ha,340,21,dt);yay(P,'hx',hx,340,20,dt);yay(P,'hy',hy,420,21,dt);yay(P,'hs',clamp(p.sq*.4,-.09,.06),380,17,dt);P.hs=clamp(P.hs,-.13,.08);yay(P,'lean',ln,260,20,dt);yay(P,'ez',ez,420,24,dt);
 P.sa=lerp(P.sa,sa,hz);P.sx=lerp(P.sx,sx,hz);P.sy=lerp(P.sy,sy,hz);P.te=lerp(P.te||0,te,hz);P.bl=lerp(P.bl,bl,Math.min(1,dt*40));P.lo=lerp(P.lo,lo,k);
 P.gx=lerp(P.gx||0,gx,k2);P.gy=lerp(P.gy||0,gy,k2);P.yx=lerp(P.yx||0,gx*.7+P.iv*.4,k2*.7);P.yy=lerp(P.yy||0,gy*.75,k2*.7);P.ce=lerp(P.ce||0,ce,k3);P.br=lerp(P.br||0,br,k3);P.kz=lerp(P.kz||0,kz,k3);
 P.qy=1+p.sq+nef+P.ez;P.qx=1-p.sq*.75-nef-P.ez*.7;P.tak=tak;
 // savrulma: saç, kuyruk, atkı. lag yatay, ly dikey, l2 arkadan gelen ikinci dalga
 P.lagv=(P.lagv||0)+((-p.vx*p.dir/330-P.lag)*130-(P.lagv||0)*9)*dt;P.lag=clamp(P.lag+P.lagv*dt,-1.7,1.7);yay(P,'l2',P.lag,70,6,dt);P.l2=clamp(P.l2,-1.8,1.8);yay(P,'ly',clamp(-p.vy/560,-1.5,1.5)+(ko?Math.sin(p.faz*2*yn-1)*.32*ko:0),150,9,dt);P.ly=clamp(P.ly,-1.7,1.7);P.sv=P.ha_v*.05;
 P.flash=Math.max(0,P.flash-dt*5);P.still=don_;
 P.tint=don_?[.55,.85,1.05,.85]:p.ters>0?[.7,1.05,.3,.45]:[0,0,0,0]}

/* --- ana adım --- */
let birik=0;
function macAdim(dt){if(M&&macFiz(dt))macGor(Math.min(dt,.05))}
// macFiz oynanışı yürütür (online'da geri sarılıp yeniden çağrılır), macGor yalnız görüntüdür
function macFiz(dt){const m=M;
 if(m.sine){m.sine.t+=dt;if(m.sine.t>(RM&&!AG.on?.6:.8)){SES.patla();SES.sut(m.sine.p.ch.guc);m.sine=null;sars(14);M.flash=.5}for(const p of m.p)poz(p,dt*.25);return false}
 if(m.hs>0){m.hs-=dt;return false}
 dt=Math.min(dt,.05);m.yavas=lerp(m.yavas,1,Math.min(1,dt*(m.hal=='gol'?4:7)));birik+=dt*(m.yavas>.97?1:m.yavas);const h=1/120,H=h*TEMPO;
 while(birik>=h){birik-=h;m.t+=h;m.ht+=h;
  const[a,b]=m.p;for(const p of m.p){const o=p==a?b:a;if(p.kim=='b')bot(p,o,H);else p.g=m.hal=='oyun'?(AG.on?AG.gir[p==a?0:1]:girdi(p==a?0:1)):{};oyuncu(p,o,H*(m.zaman&&m.zaman.kim!=p?m.zaman.m:1))}
  itis(a,b);if(m.hal!='giris')gucZaman(h);if(m.hal!='giris'){topAdim(H*(m.zaman?m.zaman.m:1));if(m.hal=='oyun'||m.hal=='gol'){topOyuncu(a,b,H);if(!m.sine)topOyuncu(b,a,H)}}
  for(const p of m.p)poz(p,H);
  if(m.hal=='giris'){const n=3-Math.floor(m.ht/.5);if(n!=m.say){m.say=n;if(n>0)SES.say();else{SES.duduk();m.hal='oyun';m.ht=0}}}
  else if(m.hal=='oyun'){if(!m.altin){const e=Math.ceil(m.sure);m.sure-=h;const y=Math.ceil(m.sure);if(y!=e&&y<=5&&y>0)SES.say(1);if(m.sure<=0){m.sure=0;if(a.gol!=b.gol)bitir();else{m.altin=true;yaz('ALTIN GOL!',W/2,250,'#ffd23f',110,2);SES.duduk(2)}}}}
  else if(m.hal=='gol'&&m.ht>1.9){if(m.altin)bitir();else{yerles(m.golc==a?1:-1);m.hal='oyun';m.ht=0;SES.duduk()}}
  else if(m.hal=='bitti'&&m.ht>1.5&&!m.bildi){m.bildi=1;macBitti()}
  if(m.sine)break}
 return true}
function macGor(dt){const m=M;
 kaleAdim(Math.min(.033,dt)*(m.hal=='gol'?Math.max(.55,m.yavas):1));m.coş=Math.max(0,m.coş-dt*.42);m.flash=Math.max(0,m.flash-dt*2.4);m.sars*=Math.exp(-dt*9);
 for(const f of m.fx){f.t+=dt;f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt}m.fx=m.fx.filter(f=>f.t<f.om);for(const y of m.yz)y.t+=dt;m.yz=m.yz.filter(y=>y.t<y.om);
 const v=Math.hypot(m.top.vx,m.top.vy);m.top.iz.unshift([m.top.x,m.top.y]);if(m.top.iz.length>12)m.top.iz.pop();m.top.v=v;ortam(m.coş,m.hal=='oyun'?clamp((Math.abs(m.top.x-W/2)-190)/330,0,1):0)}
function bitir(){M.hal='bitti';M.ht=0;SES.duduk(3);const[a,b]=M.p,k=a.gol>b.gol?a:b;k.mut=1;k.uz=0;const y=k==a?b:a;y.uz=1;y.mut=0;M.coş=1;for(const p of M.p)p.g={}}

/* ================= MAÇ ÇİZİMİ ================= */
function cizFx(c,ust){for(const f of M.fx){const q=f.t/f.om,is=f.tip=='isik'||f.tip=='halka'||f.tip=='cizik';if((f.tip=='duman')==ust)continue;
  c.globalCompositeOperation=is?'lighter':'source-over';
  if(f.tip=='isik')gl_(c,f.c,f.x,f.y,f.s*(1-q*.6),(1-q)*f.a);
  else if(f.tip=='halka'){c.globalAlpha=(1-q)*.8;c.strokeStyle=f.c;c.lineWidth=9*(1-q)+1;c.beginPath();c.arc(f.x,f.y,lerp(f.s,f.s2,1-(1-q)**3),0,TAU);c.stroke()}
  else if(f.tip=='cizik'){c.save();c.translate(f.x,f.y);c.rotate(f.r-.5);c.globalAlpha=1-q;c.fillStyle='#fff';const L=f.s*(.5+q);c.beginPath();c.moveTo(-L,0);c.quadraticCurveTo(0,-8*(1-q),L,0);c.quadraticCurveTo(0,8*(1-q),-L,0);c.fill();gl_(c,f.c,0,0,L*.7,.5*(1-q));c.restore()}
  else{c.globalAlpha=f.a*(f.tip=='konfeti'?Math.min(1,(1-q)*4):1-q);c.fillStyle=f.c;
   if(f.tip=='duman'){c.beginPath();c.arc(f.x,f.y,lerp(f.s,f.s2,Math.sqrt(q)),0,TAU);c.fill()}
   else if(f.tip=='kirik'){const z=f.s;c.save();c.translate(f.x,f.y);c.rotate(f.r);c.globalAlpha=Math.min(1,(1-q)*2.5)*.92;poly(c,-z,-z*.35,z*.25,-z*.8,z,z*.2,-z*.2,z*.7);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();c.fillStyle='rgba(255,255,255,.6)';poly(c,-z,-z*.35,z*.25,-z*.8,0,0);c.fill();c.restore()}
   else if(f.tip=='kar'){c.save();c.translate(f.x,f.y);c.rotate(f.r);c.strokeStyle=f.c;c.lineWidth=1.8;c.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;c.moveTo(Math.cos(a)*f.s,Math.sin(a)*f.s);c.lineTo(-Math.cos(a)*f.s,-Math.sin(a)*f.s)}c.stroke();c.restore()}
   else{c.save();c.translate(f.x+Math.sin(f.t*4+f.r)*8,f.y);c.rotate(f.r);c.scale(1,Math.cos(f.t*8+f.s));c.fillRect(-f.s*.5,-f.s*.3,f.s,f.s*.6);c.restore()}}
  c.globalAlpha=1}c.globalCompositeOperation='source-over'}
// Karakterin kendi süsü (kor, kar, kıvılcım…): s ölçek
function sus(c,ch,x,y,s,t,dir=1){const k=ch.sus;if(!k||RM)return;c.save();c.translate(x,y);c.scale(s*dir,s);c.globalCompositeOperation='lighter';
 const n={ates:9,kar:8,simsek:0,hayal:7,zehir:7,yildiz:7,altin:5,neon:0}[k]||0;for(let i=0;i<n;i++){const h=(i*.618)%1,q=(t*(k=='ates'?.9:.42)+h*3)%1,a=Math.sin(q*Math.PI),px=(h*2-1)*88+Math.sin(t*2+i*2)*9;
  const py=k=='kar'?-255+q*250:-30-q*(k=='ates'?265:210);gl_(c,ch.renk,px,py,(k=='ates'?13:k=='hayal'||k=='zehir'?19:10)*(1-q*.4),a*.8);if(k=='yildiz'||k=='altin'||k=='kar')gl_(c,'#ffffff',px,py,4.5,a)}
 if(k=='simsek'){const f=Math.floor(t*11);for(let i=0;i<2;i++){const r=rng(f*7+i*13+ch.i);if(r()<.35)continue;let X=(r()*2-1)*80,Y=-240*r()-10;c.beginPath();c.moveTo(X,Y);for(let j=0;j<5;j++){X+=(r()-.5)*44;Y+=(r()-.3)*32;c.lineTo(X,Y)}c.strokeStyle='rgba(255,225,60,.55)';c.lineWidth=7;c.stroke();c.strokeStyle='#fff';c.lineWidth=2.2;c.stroke()}}
 if(k=='neon'){const a=.16+.1*Math.sin(t*4);gl_(c,ch.renk,0,-26,92,a)}c.restore()}
// yumuşak kenarlı zemin gölgesi: geniş yayılan + ayağın altında koyu temas
function golge(c,x,y,r,a){const g=c.globalAlpha,k=glow('#080318');for(const[w,h,o]of[[1.5,.34,1],[.95,.17,.9]]){c.globalAlpha=g*Math.min(1,a*1.5)*o;c.drawImage(k,x-r*w,y-r*h,r*w*2,r*h*2)}c.globalAlpha=g}
// ca: oyuncu katmanı, cb: arkadaki ışık ve gölge, cf: öndeki parıltı (ışık motoru kapalıyken üçü aynı tuvaldir)
// buz kalıbı: her vuruşta sallanır, vurulan yerden yeni çatlaklar yayılır
const BUZK=[-74,4,-84,-70,-62,-176,-18,-206,46,-196,80,-120,76,-30,62,6],BUZM=[[40,-30],[-46,-120],[34,-150],[-40,-36],[58,-88],[-8,-84],[-10,-180],[4,-20]];
const kut_=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
function buzCiz(c,cf,p,t){const o=p.buzV/(p.buzN||5),s=p.buzT<.22?Math.sin(p.buzT*95)*(1-p.buzT/.22):0;c.save();c.translate(p.x+s*(5+5*o),p.y);c.scale(p.ol,p.ol);c.rotate(s*.03);c.lineJoin=c.lineCap='round';
 const sf=SEV>1?.36:.55;c.globalAlpha=Math.min(sf,p.don*2);c.fillStyle=lgr(c,-60,-200,60,0,'#cdf2ff','#4fb4ea','#9adcff');poly(c,...BUZK);c.fill();c.globalAlpha=Math.min(.9,p.don*3);c.strokeStyle='#e6faff';c.lineWidth=3.5;c.stroke();
 c.globalAlpha=Math.min(sf*.7,p.don*2);c.fillStyle='#fff';poly(c,-56,-60,-44,-160,-30,-166,-42,-56);c.fill();poly(c,58,-40,62,-112,68,-108,66,-38);c.fill();
 c.globalAlpha=Math.min(1,p.don*3);poly(c,...BUZK);c.clip();
 for(let i=0;i<p.buzV;i++){const m=BUZM[i%BUZM.length],r=rng(i*37+p.i*11+5),q=i==p.buzV-1?Math.min(1,p.buzT/.07+.25):1;c.beginPath();
  for(let k=0;k<6;k++){let a=k/6*TAU+r()*.8,x=m[0],Y=m[1];c.moveTo(x,Y);for(let u=0;u<3;u++){a+=(r()-.5)*1.1;const l=(13+r()*17)*q;x+=Math.cos(a)*l;Y+=Math.sin(a)*l;c.lineTo(x,Y)}}
  c.strokeStyle='rgba(28,96,160,.75)';c.lineWidth=5;c.stroke();c.strokeStyle='#ffffff';c.lineWidth=2.2;c.stroke()}
 c.restore();
 if(p.kim!='b'&&M.hal=='oyun'&&(!AG.on||p==M.p[AG.ben])){const v=1+.09*Math.sin(t*16),X=p.x,Y=p.y-250*p.ol;txt(cf,'ŞUTA BAS!',X,Y,42*v,'#ffe14a');const n=p.buzN,w=24;for(let i=0;i<n;i++){cf.fillStyle='#0d0733';kut_(cf,X-n*w/2+i*w,Y+26,w-3,14,5);cf.fill();cf.fillStyle=i<p.buzV?'#6cd6ff':'rgba(255,255,255,.35)';kut_(cf,X-n*w/2+i*w+2,Y+28,w-7,10,3);cf.fill()}}}
function cizOyuncu(c,p,cb=c,cf=c){const t=M.t,yk=(G-p.y)/260,rc=GUC[p.ch.guc][0];const K=KS*p.ol,ca=c;c=cb;golge(c,p.x+p.dir*2,G+5,64*p.ol*(1-yk*.45),.44*(1-yk*.6));
 if(p.arm>0){c.globalCompositeOperation='lighter';const a=.5+.2*Math.sin(t*14);gl_(c,rc,p.x,p.y-95*p.ol,175*p.ol,a);c.strokeStyle=rc;c.lineWidth=4;for(let i=0;i<3;i++){const q=(t*1.4+i/3)%1;c.globalAlpha=(1-q)*.8;c.beginPath();c.ellipse(p.x,p.y-q*190*p.ol,(76-q*20)*p.ol,(16-q*4)*p.ol,0,0,TAU);c.stroke()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 if(p.tosT<.24){for(let i=1;i<4;i++){c.globalAlpha=.24-i*.055;drawChar(c,p.i,p.x-p.tosD*i*34,p.y,K,p.dir,p.P,t)}c.globalAlpha=1}

 if(p.sonra){const q=p.sonra.k=='ates'?'#ff7a1c':'#8fe4ff';c.globalCompositeOperation='lighter';gl_(c,q,p.x+p.dir*20,p.y-30*p.ol,84*p.ol,.6+.2*Math.sin(t*12));c.globalCompositeOperation='source-over'}
 if(p.buy){c.globalCompositeOperation='lighter';gl_(c,'#58c8ff',p.x,p.y-100*p.ol,150*p.ol,.4);c.globalCompositeOperation='source-over'}
 c=ca;drawChar(c,p.i,p.x,p.y,K,p.dir,p.P,t);sus(cf,p.ch,p.x,p.y,K,t,p.dir);
 if(p.don>0)buzCiz(c,cf,p,t);
 c=cf;if(p.sers>.15&&p.don<=0)for(let i=0;i<4;i++){const a=t*7+i*TAU/4,sx=p.x+Math.cos(a)*48*p.ol,sy=p.y-205*p.ol+Math.sin(a)*12;c.save();c.translate(sx,sy);c.rotate(a);yildiz(c,0,0,10,'#ffe14a');c.restore()}
 if(p.ters>0){txt(c,'?',p.x-30+Math.sin(t*5)*6,p.y-218*p.ol,44,'#b4f03a');txt(c,'?',p.x+26+Math.cos(t*5)*6,p.y-238*p.ol,56,'#d6ff6a')}}
function yildiz(c,x,y,r,f,st=2.5){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.lineJoin='round';if(st){c.lineWidth=st*2;c.strokeStyle='#2a1405';c.stroke()}c.fillStyle=f;c.fill()}
function cizTop(c,cb=c,cf=c){const ca=c;c=cb;const b=M.top,s=b.sp,gz=s&&((s.k=='isin'&&s.t<.55)),a=s&&s.k=='hayalet'?.13+.1*Math.sin(M.t*20):b.gor>0?.07+.07*Math.sin(M.t*9):1,et=b.et&&(b.et.k=='ates'?'#ff7a1c':'#8fe4ff');if(et){c.globalCompositeOperation='lighter';gl_(c,et,b.x,b.y,b.r*2.9,.9);b.iz.forEach((q,i)=>gl_(c,et,q[0],q[1],b.r*2*(1-i/12),.55*(1-i/12)));c.globalCompositeOperation='source-over'}if(!gz)golge(c,b.x,G+5,b.r*1.2*(1-clamp((G-b.y)/900,0,.6)),.4*a);
 if(b.v>520||s){c.globalCompositeOperation='lighter';b.iz.forEach((q,i)=>{if(i)gl_(c,s?s.c:'#bcd4ff',q[0],q[1],(s?44:27)*(1-i/12),(s?.5:.2)*(1-i/12)*a)});c.globalCompositeOperation='source-over'}
 c=cf;if(s&&s.k=='lazer'&&s.t<.8){c.globalCompositeOperation='lighter';c.strokeStyle=s.c;c.lineWidth=2+s.t*7;c.globalAlpha=.35+.35*Math.sin(s.t*60);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(s.kx,s.ky);c.stroke();c.globalAlpha=1;c.lineWidth=3;c.beginPath();c.arc(s.kx,s.ky,42-s.t*40,0,TAU);c.stroke();gl_(c,s.c,b.x,b.y,70+s.t*70,.7);c.globalCompositeOperation='source-over'}
 c=ca;const ck=(x,y,r)=>{const k=ballTex(r);c.save();c.translate(x,y);if(b.v>700&&!s){const q=Math.atan2(b.vy,b.vx);c.rotate(q);c.scale(1.1,.93);c.rotate(-q)}c.drawImage(k,-b.r*1.12,-b.r*1.12,b.r*2.24,b.r*2.24);c.restore()};
 if(gz)return;c.globalAlpha=a;if(s&&s.k=='agir')gl_(cb,s.c,b.x,b.y,62,.8);if(s&&s.sah)for(const h of s.sah)if(h.v)ck(h.x,h.y,-b.rot);ck(b.x,b.y,b.rot);c.globalAlpha=1;
 c=cf;if(s&&s.k!='hayalet'){c.globalCompositeOperation='lighter';gl_(c,s.c,b.x,b.y,48,.55);c.globalCompositeOperation='source-over'}
 if(b.y<-30){poly(c,b.x-14,34,b.x+14,34,b.x,12);c.fillStyle='#ffd23f';c.fill();c.strokeStyle='#140b2e';c.lineWidth=4;c.stroke()}}
/* skor tablosu */
// Skor portreleri küçük tuvalde durur, dönüşümlü olarak birkaç karede bir yenilenir
const PR=[cvs(1,1),cvs(1,1)];let PF=0;
function portre(c,p,ax,s,T,t){const m=c.getTransform(),q=Math.hypot(m.a,m.b),w=Math.ceil(128*q),h=Math.ceil((T+115)*q),k=s>0?0:1,R=PR[k],[v,x]=R;
 if(v.width!=w||v.height!=h||R.i!=p.i||(PF+k*3)%6==0){if(v.width!=w||v.height!=h){v.width=w;v.height=h}x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.setTransform(q,0,0,q,(64-ax)*q,60*q);R.i=drawChar(x,p.i,ax+s*2,T+88,.4,s,{...idle(t,p.i),bl:p.P.bl,lo:p.P.lo,tint:p.P.tint,eq:p.P.eq},t)?p.i:-1}
 c.drawImage(v,ax-64,-60,w/q,h/q)}
function skor(c){PF++;const m=M,[a,b]=m.p,T=14,I='#0b0522';
 const plaka=(P,f,w=5)=>{poly(c,...P);c.lineJoin='round';c.lineWidth=w*2;c.strokeStyle=I;c.stroke();c.fillStyle=f;c.fill()};
 for(const p of m.p){const s=p.dir,sol=s>0,X=640-s*92,R1=sol?['#6cc0ff','#2a72e6','#17348f']:['#ff9aa8','#e03a58','#7c1238'];c.save();c.translate(X,0);c.scale(-s,1);
  // takım plakası
  c.fillStyle='rgba(6,2,24,.35)';poly(c,6,T+10,424,T+10,404,T+72,-8,T+72);c.fill();plaka([0,T,418,T,400,T+56,-18,T+56],lgr(c,0,T,0,T+56,...R1));
  c.save();poly(c,0,T,418,T,400,T+56,-18,T+56);c.clip();c.fillStyle='rgba(255,255,255,.1)';for(let k=0;k<9;k++){poly(c,k*52,T,k*52+22,T,k*52+4,T+56,k*52-18,T+56);c.fill()}c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-20,T,440,3.5);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(-20,T,440,24);c.fillStyle=rgr(c,362,T+34,96,hexA(p.ch.renk,.95),hexA(p.ch.renk,0));c.fillRect(260,T,170,60);c.restore();
  // enerji: dilimli çubuk, dolunca karakterin renginde yanar
  const ex=4,ew=300,ey=T+68,eh=20,f=p.arm>0?p.arm/6:p.en/100,rc=GUC[p.ch.guc][0],do_=p.en>=100||p.arm>0;plaka([ex,ey,ex+ew,ey,ex+ew-7,ey+eh,ex-7,ey+eh],'#1a1046',4);c.save();c.clip();
  if(f>0){c.fillStyle=do_?lgr(c,0,ey,0,ey+eh,'#ffffff',[.35,rc],[1,rc]):lgr(c,0,ey,0,ey+eh,'#fff0a8','#ffb01f','#d06a0c');c.fillRect(ex-8,ey,(ew+8)*f,eh);if(!do_){c.globalCompositeOperation='lighter';gl_(c,'#ffd76a',ex+ew*f,ey+eh/2,22,.7);c.globalCompositeOperation='source-over'}}
  if(do_){c.fillStyle=`rgba(255,255,255,${.35+.25*Math.sin(m.t*9)})`;const q=(m.t*420)%(ew+120)-60;poly(c,q,ey,q+34,ey,q+26,ey+eh,q-8,ey+eh);c.fill()}
  c.fillStyle='rgba(11,5,34,.75)';for(let k=1;k<10;k++){const q=ex+k*ew/10;poly(c,q,ey,q+2.5,ey,q-4.5,ey+eh,q-7,ey+eh);c.fill()}c.restore();
  if(do_&&!RM){c.globalCompositeOperation='lighter';c.save();c.translate(ex+ew/2,ey+eh/2);c.scale(1,.16);gl_(c,rc,0,0,210,.35+.2*Math.sin(m.t*9));c.restore();c.globalCompositeOperation='source-over'}
  // tos dolumu
  const tq=clamp(1-p.tosB/1.9,0,1);plaka([ex+ew+16,ey+4,ex+ew+88,ey+4,ex+ew+84,ey+15,ex+ew+12,ey+15],'#1a1046',3);if(tq>0){c.save();c.clip();c.fillStyle=tq>=1?'#7ff0ff':'#5a6ab0';c.fillRect(ex+ew+8,ey,82*tq,20);c.restore()}c.restore();
  // portre plakadan taşar
  const ax=640-s*462;portre(c,p,ax,s,T,m.t);
  txt(c,p.ch.ad.toLocaleUpperCase('tr'),640-s*122,T+29,40,'#fff',{al:sol?'right':'left',st:7,sc:I});
  const hz_=p.en>=100&&!p.arm;txt(c,p.arm>0?'TOPA DOKUN!':hz_?p.ch.gad.toLocaleUpperCase('tr')+(p.kim=='k'&&(!AG.on||p==m.p[AG.ben])?'  ['+tusAd(A.tus[!AG.on&&p==b?1:0].guc)+']':''):p.ch.gad.toLocaleUpperCase('tr'),640-s*246,ey+eh/2+.5,18.5,'#fff',{st:5,sc:I})}
 // skor ve süre
 c.fillStyle='rgba(6,2,24,.35)';poly(c,548,T+8,732,T+8,718,T+84,562,T+84);c.fill();plaka([546,T-6,734,T-6,722,T+66,558,T+66],lgr(c,0,T-6,0,T+66,'#4a34a8','#1c1152','#0f0830'),6);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(551,T-6,178,3.5);poly(c,634,T,646,T,646,T+60,634,T+60);c.fillStyle=lgr(c,0,T,0,T+60,'rgba(255,255,255,0)','rgba(255,255,255,.14)','rgba(255,255,255,0)');c.fill();
 const gz=m.hal=='gol'?1+.22*Math.max(0,Math.sin(Math.min(1,m.ht*2.4)*Math.PI)):1;for(const[p,x]of[[a,596],[b,684]]){const g=m.hal=='gol'&&m.golc==p;c.save();c.translate(x,T+32);c.scale(g?gz:1,g?gz:1);txt(c,p.gol,0,0,72,g?'#ffc93a':'#fff',{st:7,sc:I});c.restore()}txt(c,'–',640,T+29,40,'#8d7ed0',{st:0});
 const az=m.sure<=10&&!m.altin,su=m.altin?'ALTIN GOL':`${Math.floor(Math.ceil(m.sure)/60)}:${String(Math.ceil(m.sure)%60).padStart(2,'0')}`,gw=m.altin?78:58;plaka([640-gw-6,T+72,640+gw+6,T+72,640+gw-6,T+106,640-gw+6,T+106],m.altin?lgr(c,0,T+72,0,T+106,'#ffe27a','#ffa61f'):az?lgr(c,0,T+72,0,T+106,'#ff7088','#c81f42'):lgr(c,0,T+72,0,T+106,'#2c1b72','#130a38'));c.save();const nb=az?1+.1*Math.max(0,Math.sin(m.t*TAU)):1;c.translate(640,T+89);c.scale(nb,nb);txt(c,su,0,0,m.altin?28:36,m.altin?'#3a1702':az?'#fff':'#ffc93a',{st:0});c.restore()}
function macCiz(c){const m=M,t=m.t,T=m.saha;ISIK={ust:T.lamp,alt:T.alt};c.save();
 // kamera
 let z=1,cx=W/2,cy=H/2;if(m.sine){const q=Math.min(1,m.sine.t*5);z=lerp(1,RM?1.1:1.5,1-(1-q)**3);cx=lerp(W/2,clamp(m.sine.p.x,430,W-430),q);cy=lerp(H/2,H-250,q)}else if(m.hal=='gol'&&m.ht<1.1&&!RM){const q=Math.sin(Math.min(1,m.ht/1.1)*Math.PI);z=1+q*.16;cx=lerp(W/2,m.top.x<W/2?380:900,q);cy=lerp(H/2,430,q)}
 c.translate(W/2,H/2);c.scale(z,z);c.translate(-cx+rnd(m.sars,-m.sars),-cy+rnd(m.sars,-m.sars)*.6);
 const pg=PG.basla(c),cb=pg?pg.b:c,ca=pg?pg.a:c,cf=pg?pg.f:c;
 const N=pg?isikTopla(m):null,sn=pg?sinema(m,t):null;drawArena(cb,T,t,m.coş);if(pg){fisek(cb,m,N);sn.sim=simsek(cb,T,t);izCiz(cb,T,t)}goal(ca,0,0,T);goal(ca,1,0,T);
 if(m.sine){const q=Math.min(1,m.sine.t*6);cb.fillStyle=`rgba(10,4,34,${q*.72})`;cb.fillRect(BX,BY,BW,BH);if(pg){ca.save();ca.globalCompositeOperation='source-atop';ca.fillStyle=cb.fillStyle;ca.fillRect(BX,BY,BW,BH);ca.restore()}}
 cizFx(cb,false);const s=m.sine&&m.sine.p,sr=s?[...m.p].sort((a,b)=>(a==s)-(b==s)):[...m.p].sort((a,b)=>b.vurT-a.vurT);for(const p of sr){if(s&&p!=s)ca.globalAlpha=.35;cizOyuncu(ca,p,cb,cf);ca.globalAlpha=1}for(const i of[0,1]){const k=m.klon[i];if(k){golge(cb,k.x,G+5,60*k.ol,.35);ca.globalAlpha=(s?.3:.78)*Math.min(1,k.t*3);drawChar(ca,k.p.i,k.x,k.y,KS*k.ol,k.p.dir,{...idle(t,k.p.i),eq:k.p.P.eq,tint:[.55,.95,1.1,.62],flash:k.f*.6},t);ca.globalAlpha=1}}
 cizTop(ca,cb,cf);
 for(const q of m.bomba){const c=ca;golge(cb,q.x,G+5,46*(1-clamp((G-q.y)/900,0,.7)),.45);c.save();c.translate(q.x,q.y);c.rotate(Math.sin(q.r)*.4);c.scale(1.15,1.15);IK.pow_bomba(c);c.restore();c.strokeStyle='rgba(255,70,50,.75)';c.lineWidth=3.5;c.setLineDash([12,9]);c.beginPath();c.ellipse(q.x,G+4,120*q.m,22,0,0,TAU);c.stroke();c.setLineDash([])}
 cizFx(cf,true);
 goal(ca,0,1,T);goal(ca,1,1,T);if(T.kar)kar_(cf,t,1);if(pg)zerre(cf,T,t);for(const i of[0,1])if(m.kale[i]>0)buzDuvar(cf,i,m.kale[i],t);
 if(pg)pg.bitir(c,T,t,N,sokDalga(m),sn);
 if(m.zaman){c.fillStyle='rgba(110,60,220,.2)';c.fillRect(BX,BY,BW,BH);c.save();c.translate(W/2,330);c.strokeStyle='rgba(230,215,255,.28)';c.lineWidth=5;c.beginPath();c.arc(0,0,150,0,TAU);c.moveTo(0,0);c.lineTo(Math.sin(t*1.2)*95,-Math.cos(t*1.2)*95);c.moveTo(0,0);c.lineTo(Math.sin(t*.1)*60,-Math.cos(t*.1)*60);c.stroke();c.restore()}
 if(AG.on)AG.isim(c);
 for(const y of m.yz){const q=y.t/y.om,e=Math.min(1,y.t*7),sc=e<1?1.7-.7*e:1+q*.04;c.save();c.translate(y.x,y.y-q*26);c.scale(sc,sc);c.rotate(-.05);c.globalAlpha=Math.min(1,(1-q)*4);txt(c,y.s,0,0,y.px,y.c);c.restore()}
 c.restore();
 if(m.flash>0){c.fillStyle=`rgba(255,255,255,${m.flash*.5})`;c.fillRect(-900,-900,3200,2600)}
 if(m.hal!='giris'||m.ht>0){skor(c);if(!m.bildi&&!m.sine)gucHud(c)}
 if(m.sine){const p=m.sine.p,q=m.sine.t,rc=GUC[p.ch.guc][0],d=p.dir,e=1-(1-Math.min(1,q*4.5))**3,o=q>.62?(q-.62)*7:0;c.save();c.translate(-d*(1-e)*1500+d*o*1500,0);poly(c,-400,196,1700,142,1700,272,-400,326);c.fillStyle=lgr(c,0,0,1280,0,...(d>0?[hexA(rc,.95),hexA(rc,.7),'#1a0d44']:['#1a0d44',hexA(rc,.7),hexA(rc,.95)]));c.fill();c.lineWidth=7;c.strokeStyle='#fff';c.stroke();c.save();c.clip();for(let i=0;i<14;i++){c.fillStyle='rgba(255,255,255,.17)';const x=((i*131+q*1900*d)%1700+1700)%1700-200;c.fillRect(x,150+(i*47)%160,200,3+i%4)}c.restore();
  drawChar(c,p.i,640-d*400,392,1.22,d,{...idle(q*2,p.i),ha:-.06,bl:.25,lag:-.9},q*3);sus(c,p.ch,640-d*400,392,1.22,q*3,d);
  c.translate(640+d*80,234);c.rotate(-.026);txt(c,p.ch.gad.toLocaleUpperCase('tr'),0,0,108,'#fff',{sc:'#1a0d44'});c.restore()}
 if(m.hal=='giris'){const n=3-Math.floor(m.ht/.5),q=(m.ht%.5)/.5,s_=1.7-.7*Math.min(1,q*5);if(n>0){c.save();c.translate(640,330);c.scale(s_,s_);c.globalAlpha=1-Math.max(0,q-.7)*3;txt(c,n,0,0,220,'#ffd23f');c.restore()}}
 if(m.hal=='oyun'&&m.ht<.7&&m.t<3.4)txt(c,'BAŞLA!',640,330,170,'#fff');
 if(m.hal=='gol'&&m.ht>.3){const q=m.ht-.3,e=Math.min(1,q*6),r=m.golc.ch;c.save();c.translate(640,300);c.rotate(-.045);const k=e<1?2.4-1.4*e:1+Math.sin(q*9)*.015;c.scale(k,k);c.globalAlpha=Math.min(1,(1.6-q)*5,e);const w='GOOOL!';txt(c,w,0,14,236,'#8a3c08',{sc:'#140b2e',st:34});txt(c,w,0,0,236,lgr(c,0,-90,0,90,'#fff6c0','#ffd23f','#ff8a1c'),{st:0});txt(c,r.ad.toLocaleUpperCase('tr'),0,138,66,'#fff');c.restore()}
 if(m.hal=='bitti'&&!m.bildi)txt(c,'MAÇ BİTTİ',640,300,170,'#fff')}

function buzDuvar(c,i,kal,t){c.save();if(i){c.translate(W,0);c.scale(-1,1)}c.globalAlpha=Math.min(.86,kal*2.4);const x=GX-12,y=G-GHT;c.beginPath();c.moveTo(x-14,G+26);c.lineTo(x-16,y+26);c.lineTo(x-4,y-10);c.lineTo(x+7,y+14);c.lineTo(x+17,y-4);c.lineTo(x+28,y+30);c.lineTo(x+30,G+26);c.closePath();c.fillStyle=lgr(c,x-16,0,x+30,0,'#bff0ff','#f4feff','#6cc8f2');c.fill();c.lineWidth=4;c.strokeStyle='#fff';c.lineJoin='round';c.stroke();c.lineWidth=2;c.strokeStyle='rgba(40,120,190,.5)';c.beginPath();for(let k=0;k<5;k++){const Y=y+34+k*46;c.moveTo(x-14,Y);c.lineTo(x+4,Y+17);c.lineTo(x+29,Y-4)}c.stroke();c.globalCompositeOperation='lighter';gl_(c,'#8fe4ff',x+8,G-GHT/2,150,.3+.08*Math.sin(t*5));c.restore()}
function gucHud(c){M.p.forEach((p,s)=>{const L=p.gucler;if(!L.length)return;const r=31,ara=82,x0=s?W-56-(L.length-1)*ara:56,y=676;
  // ortak yuva
  c.beginPath();c.roundRect(x0-r-13,y-22,(L.length-1)*ara+r*2+26,44,22);c.fillStyle='rgba(11,5,34,.72)';c.fill();c.lineWidth=2;c.strokeStyle='rgba(184,166,255,.28)';c.stroke();
  L.forEach((q,n)=>{const x=x0+n*ara,hz=q.cd<=0&&!(p.stoklu&&q.stok<1),k=1+q.ak*.5;c.save();c.translate(x,y);if(hz&&p.kim=='k'&&!RM){c.globalCompositeOperation='lighter';gl_(c,GR[(EKO&&EKO.db.getPower(q.id).category)||'attack'][0],0,0,56,.4+.12*Math.sin(M.t*4+n));c.globalCompositeOperation='source-over'}c.scale(k,k);oval(c,0,0,r+5,r+5);c.fillStyle='#0b0522';c.fill();c.globalAlpha=hz?1:.42;c.drawImage(gucIkon(q.id),-r*1.06,-r*1.06,r*2.12,r*2.12);c.globalAlpha=1;
  if(q.cd>0){const f=1-q.cd/q.cdm;c.beginPath();c.arc(0,0,r+1,-Math.PI/2,-Math.PI/2+TAU*f);c.lineWidth=5;c.lineCap='round';c.strokeStyle='#7ff0ff';c.stroke();txt(c,Math.ceil(q.cd),0,0,34,'#fff',{st:7,sc:'#0b0522'})}
  if(p.kim=='k'&&(!AG.on||s==AG.ben)){const a=tusAd(A.tus[AG.on?0:s]['g'+n]);c.beginPath();c.roundRect(-14,-r-15,28,22,6);c.fillStyle='#0b0522';c.fill();c.beginPath();c.roundRect(-11.5,-r-13,23,17,4);c.fillStyle=lgr(c,0,-r-13,0,-r+4,'#ffffff','#cfc6ee');c.fill();txt(c,a,0,-r-4.5,18,'#22145c',{st:0});if(p.stoklu)txt(c,'×'+q.stok,24,23,24,q.stok?'#ffc93a':'#ff7088',{st:6,sc:'#0b0522'})}c.restore()})})}
