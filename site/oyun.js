'use strict';
/* ================= MAÇ ================= */
const YC=2100,TOPYC=1180,SEK=.76,KS=.72,TEMPO=1.16,BOY=.76; // yerçekimi, top yerçekimi, sekme, çizim ölçeği, maç hızı, karakter boyu (1 = kale boyu)
let RM=false; // Ayarlar > Hareketi azalt. Windows'un 'Animasyon efektleri' ayarına bakılmaz: hız için kapatan oyuncuda oyunun bütün canlandırması donuyordu
let M=null;                                  // süren maç
const yeniO=(i,dir,kim,ek={})=>({i,ch:ek.stats?{...CH[i],...ek.stats}:CH[i],ol:1,buy:null,kuc:null,sonra:null,gucler:(ek.gucler||[]).map(g=>({...g,cd:0,ak:0})),stoklu:!!ek.stoklu,dir,kim,x:W/2-dir*330,y:G,vx:0,vy:0,yer:true,en:20,gol:0,vurT:9,vurOk:0,tosT:9,tosB:0,tosOk:0,sers:0,don:0,ters:0,arm:0,topK:0,kt:0,zt:0,vt:0,zs:0,kay:0,kayD:0,rvT:9,hav:0,kmb:0,sah:0,ist:{rov:0,vole:0,tam:0,tos:0,kmb:0,dok:0,oz:0,uz:0,kaf:0,ozs:0},g:{},on:{},
  P:{lean:0,ha:0,hx:0,hy:0,sa:0,sx:0,sy:0,qx:1,qy:1,lag:0,bl:0,lo:0,flash:0,tint:[0,0,0,0],eq:ek.eq||null},sq:0,sqv:0,faz:0,mut:0,uz:0,ifa:null,ifs:ifSuz(ek.ifs),sut:0,kurt:0,bot:{t:0,tx:0,no:0,st:ek.bot||null}});
function macKur(o){M={...o,p:[yeniO(o.a,1,'k',o.ekA),yeniO(o.b,-1,o.mod=='iki'||o.mod=='on'?'k':'b',o.ekB)],top:{x:W/2,y:250,vx:0,vy:0,r:BR,rot:0,vr:0,sp:null,iz:[],son:null,sik:0},
  sure:o.sure,t:0,hal:'giris',ht:0,fx:[],yz:[],sars:0,zoom:1,zx:W/2,zy:H/2,yavas:1,sine:null,coş:0,altin:false,say:4,flash:0,kale:[0,0],klon:[null,null],bomba:[],zaman:null,golN:null,atl:[0,0],kural:o.kural||null};for(const p of M.p)p.ol=olcu(p);kaleKur(M.saha);TK.sil();if(o.dolu)M.p[0].en=100;
 yerles(0);mMod='mac';return M}
function yerles(k){for(const p of M.p){p.x=W/2-p.dir*330;p.y=G;p.vx=p.vy=0;p.sers=p.don=p.ters=0;p.vurT=p.tosT=p.rvT=9;p.kt=p.zt=p.vt=p.kay=p.kmb=0;p.mut=p.uz=0;p.arm=0;p.buy=p.kuc=p.sonra=null}M.kale=[0,0];M.klon=[null,null];M.bomba.length=0;M.zaman=null;
 const b=M.top;b.x=W/2;b.y=210;b.vx=k*70;b.vy=0;b.sp=null;b.iz.length=0;b.vr=0;b.son=null;b.et=null;b.gor=0;b.bo=null;b.r=BR*krl().tr;b.tip='';b.yr=0;b.sk=(M.p[0].gol+M.p[1].gol)%2}
/* --- parçacıklar --- */
function fx(o){if(AG.goster('f'+(o.tip||'')+(o.c||''))&&M.fx.length<420)M.fx.push({t:0,om:.6,vx:0,vy:0,g:0,s:10,s2:0,tip:'isik',c:'#ffffff',a:1,r:rnd(TAU),vr:0,...o})}
function patla(x,y,c,n=16,v=360,o={}){for(let i=0;i<n;i++){const a=rnd(TAU),q=v*rnd(1,.25);fx({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,c,om:rnd(.6,.25),s:rnd(16,6),g:300,...o})}}
const halka=(x,y,c,s=130,om=.35)=>fx({x,y,c,tip:'halka',s:16,s2:s,om});
const toz=(x,n=6,d=0)=>{if(AG.goster('iz'))adim(x,n);for(let i=0;i<n;i++)fx({x:x+rnd(24,-24),y:G-3,vx:rnd(120,-120)+d*130,vy:-rnd(80,10),tip:'duman',c:M.saha.gr,om:rnd(.55,.3),s:rnd(12,6),s2:rnd(30,18),a:.5})};
const yaz=(s,x,y,c,px=54,om=1)=>{if(AG.goster('y'+s))M.yz.push({s,x,y,c,px,om,t:0})};
const sars=v=>{if(!RM&&A.sar!==false)M.sars=Math.max(M.sars,v)};

/* --- süper güçler: seviye değerleri itemsData.json'dan gelir (duration, cooldown, magnitude) --- */
const olcu=p=>BOY*(1+clamp(p.ch.den-7,-4,6)*.035)*krl().ol;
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
 b.gor=Math.max(0,(b.gor||0)-h);if(b.bo&&(b.bo.t-=h)<=0)b.bo=null;b.r=lerp(b.r,BR*krl().tr*(b.bo?b.bo.m:1),Math.min(1,h*8));if(b.et&&(b.et.t-=h)<=0)b.et=null;if(M.zaman&&(M.zaman.t-=h)<=0)M.zaman=null;
 for(const i of[0,1]){if(M.kale[i]>0&&(M.kale[i]-=h)<=0){M.kale[i]=0;SES.buz();for(let j=0;j<18;j++)fx({x:i?W-GX:GX,y:G-rnd(GHT),vx:rnd(200,-200),vy:-rnd(200),g:700,tip:'kar',c:'#dff6ff',s:rnd(10,5),om:.7,vr:6})}
  const k=M.klon[i];if(k){k.t-=h;k.f=Math.max(0,k.f-h*4);const d=k.p.dir;if(k.y>=G&&Math.abs(b.x-k.x)<190&&b.y<G-165*k.ol&&b.y>G-165*k.ol-150&&b.vx*d<40)k.vy=-690;k.vy+=YC*H;k.y=Math.min(G,k.y+k.vy*H);if(k.y>=G)k.vy=0;k.x+=clamp((i?W-150:150)+clamp((b.x-(i?W:0))*.06,-26,26)-k.x,-60*H*3,60*H*3);
   for(const[cx,cy,r]of[[k.x+d*2,k.y-114*k.ol,50*k.ol],[k.x,k.y-62*k.ol,38*k.ol],[k.x+d*8,k.y-24*k.ol,30*k.ol]]){const dx=b.x-cx,dy=b.y-cy,q=Math.hypot(dx,dy)||1;if(q<r+b.r){if(b.sp){if(b.sp.k=='hayalet'||b.sp.kim==k.p)break;const g=b.sp.dir;patla(b.x,b.y,b.sp.c,24,420);gucBitir(-g*320,-420);SES.carp();sars(8)}b.x=cx+dx/q*(r+b.r);b.y=cy+dy/q*(r+b.r);const v=b.vx*dx/q+b.vy*dy/q;if(v<0){b.vx-=1.75*v*dx/q;b.vy-=1.75*v*dy/q;b.vx+=d*90;k.f=.7;SES.kafa(.8)}break}}
   if(k.t<=0){patla(k.x,k.y-90,'#7ff0ff',22,260);M.klon[i]=null}}}
 for(const m of M.bomba){m.vy+=900*H;m.y+=m.vy*H;m.r+=h*5;const o=m.o;if(m.y>G-26||Math.hypot(o.x-m.x,o.y-95*o.ol-m.y)<78){m.bit=1;const R=135*m.m;SES.patla();sars(14);patla(m.x,m.y,'#ff8a2a',34,560);patla(m.x,m.y,'#ffe27a',16,300);halka(m.x,m.y,'#ffffff',R*1.3,.4);for(let i=0;i<12;i++)fx({x:m.x+rnd(40,-40),y:m.y-rnd(40),tip:'duman',c:'#3a3444',s:20,s2:62,vy:-rnd(90,20),vx:rnd(90,-90),om:rnd(1,.5),a:.55});
   if(Math.abs(o.x-m.x)<R&&o.y>G-260){o.sers=Math.max(o.sers,m.sure*(1-(o.ch.den-5)*.03));o.vx=(Math.sign(o.x-m.x)||1)*320;o.vy=-330;o.yer=false;o.P.flash=.9}if(!b.sp&&Math.hypot(b.x-m.x,b.y-m.y)<R){b.vx+=(Math.sign(b.x-m.x)||1)*420;b.vy-=380}}}
 M.bomba=M.bomba.filter(m=>!m.bit)}
/* --- vuruşlar --- */
function topaVur(p,vx,vy,kaynak,tip='kafa'){const b=M.top;
 if(b.sp){if(b.sp.kim==p||kaynak=='kafa')return;b.sp=null;yaz('KARŞILADI!',p.x,p.y-220*p.ol,'#7ff0ff',50);M.coş=.8;p.kurt++;patla(b.x,b.y,'#ffffff',22,480);sars(10)}
 if(b.son!=p||b.yr)p.kmb=0;b.yr=0;p.kmb++;p.ist.dok++;p.ist.kmb=Math.max(p.ist.kmb,p.kmb);if(p.kmb>=3){enerji(p,1+p.kmb);yaz('KOMBO ×'+p.kmb,p.x,p.y-236*p.ol,'#7ff0ff',34+Math.min(26,p.kmb*3),.7)}
 b.vx=vx;b.vy=vy;b.vr=vx/40;b.son=p;b.tip=tip;b.x0_=b.x;b.st=0;p.topK=.12;enerji(p,3.5);
 if(b.et&&b.et.kim!=p&&kaynak=='sut'){b.et=null}
 if(p.sonra&&!p.arm){const q=p.sonra;p.sonra=null;b.et={k:q.k,kim:p,t:1.7,m:q.m};if(q.k=='ates'){const v=Math.hypot(b.vx,b.vy)||1,h=clamp(v*q.m,980,1750);b.vx=(Math.sign(b.vx)==p.dir?b.vx/v:p.dir*.94)*h;b.vy=b.vy/v*h*.55;SES.sut('ates')}else{b.vx*=1.12;SES.sut('buz')}halka(b.x,b.y,q.k=='ates'?'#ff7a1c':'#8fe4ff',150)}
 if(p.arm>0){p.arm=0;gucBaslat(p);return}}
function gucBaslat(p){const b=M.top;p.ist.ozs++;M.sine={t:0,p};SES.guc();b.iz.length=0;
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

function topAdim(dt){const b=M.top;
 const K=krl();if(b.sp)gucAdim(b,dt);else{b.vy+=TOPYC*K.g*dt;const v=Math.hypot(b.vx,b.vy);if(v>1500){b.vx*=1500/v;b.vy*=1500/v}b.vx-=b.vx*.12*dt}
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vr*dt;b.st=(b.st||0)+dt;if(M.hal=='oyun')M.p[b.x<W/2?1:0].sah+=dt;
 if(b.y>G-b.r){b.y=G-b.r;if(!b.sp){const v=b.vy;if(v>60){b.vy=-v*K.sek;b.yr=1;if(v>160){SES.sek(clamp(v/900,.1,1));if(v>420)toz(b.x,4)}}else b.vy=0;b.vx-=b.vx*Math.min(1,dt*(v<60?1:6));b.vr=b.vx/b.r}else b.vy=Math.min(0,b.vy)}
 if(b.y<-120&&!b.sp){b.y=-120;b.vy=Math.abs(b.vy)*.4}
 // direk ve üst direk
 const dy=G-GHT,ic=b.x<GX||b.x>W-GX;
 if(!b.sp&&M.hal!='gol')for(const s of[0,1]){const ux=s?W-GX:GX,yon=s?-1:1;let cx=clamp(b.x,s?ux:-60,s?W+60:ux),ddx=b.x-cx,ddy=b.y-dy,d=Math.hypot(ddx,ddy)||1;if(d<b.r+8){ddx/=d;ddy/=d;b.x=cx+ddx*(b.r+8);b.y=dy+ddy*(b.r+8);const v=b.vx*ddx+b.vy*ddy;if(v<0){b.vx-=1.72*v*ddx;b.vy-=1.72*v*ddy;if(-v>140){SES.direk(clamp(-v/700,.3,1));AG.goster('kv')&&kaleVur(s,clamp(-v/700,.25,1.3),cx,dy);if(-v>520){yaz('DİREK!',ux+yon*70,dy-60,'#ff8a5a',60,.9);sars(6);SES.uuu();M.coş=Math.max(M.coş,.45)}}}if(ddy<-.7&&Math.abs(b.vx)<90)b.vx+=yon*260*dt*8}}
 if(M.hal=='gol'){// ağ
  // file topu yay gibi karşılar, sonra içeri doğru bırakır
  for(const s of[0,1]){const d=s?-1:1,X=s?W-b.x:b.x,L=agX(s,b.y)+b.r,e=L-X;if(e>0){if(!b.agda){b.agda=1;if(AG.goster('ag')){agCarp(s,X,b.y,b.vx*d,b.vy);TK.ag.push({t:M.t,a:[s,X,b.y,b.vx*d,b.vy]})}}b.vx+=d*(e*170-b.vx*d*9)*dt;b.vy-=b.vy*Math.min(1,5*dt);if(e>46){b.x=s?W-L+46:L-46;b.vx=Math.max(0,b.vx*d)*d}}}if(ic&&b.y<dy+b.r){b.y=dy+b.r;b.vy=Math.abs(b.vy)*.2}if(ic){b.vx*=1-3*dt}
  return}
 if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.7}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*.7}
 if(M.hal=='oyun'&&b.y>dy-10)for(const i of[0,1])if(M.kale[i]>0&&(i?b.x+b.r>W-GX-4:b.x-b.r<GX+4)){const d=i?-1:1,v=Math.abs(b.vx);if(b.sp)gucBitir(0,b.vy*.2-200);b.x=i?W-GX-4-b.r:GX+4+b.r;b.vx=d*Math.max(170,v*.72);if(v>120){SES.kafa(.8);SES.savur(b.x);M.kf=1;patla(b.x-d*b.r,b.y,'#dff8ff',12,300);if(v>600){yaz('BUZ TUTTU!',b.x+d*90,b.y-80,'#8fe4ff',48,.8);sars(5)}}}
 if(M.hal=='oyun'&&b.y>dy){if(b.x<GX-10)gol(M.p[1],0);else if(b.x>W-GX+10)gol(M.p[0],1)}
 // sıkışma çözücü
 if(Math.hypot(b.vx,b.vy)<70||(Math.abs(M.p[0].x-M.p[1].x)<130&&Math.abs(b.x-(M.p[0].x+M.p[1].x)/2)<70&&b.y>G-260))b.sik+=dt;else b.sik=Math.max(0,b.sik-dt*2);
 if(Math.hypot(b.x-(b.cx_??-99),b.y-(b.cy_??-99))>55||b.sp){b.cx_=b.x;b.cy_=b.y;b.ct=0}else if((b.ct=(b.ct||0)+dt)>1.7){b.ct=0;b.sik=9}
 if(b.sik>1.5&&!b.sp){b.sik=0;b.vy=-900;b.vx=(b.x<W/2?1:-1)*krnd(240,60);halka(b.x,b.y,'#ffffff',90)}}
function gol(p,s){const b0=M.top,o=M.p[p==M.p[0]?1:0],oz=b0.sp;M.hal='gol';M.ht=0;const dk=M.sure<=20&&krl().son2&&!M.altin?2:1,kk=b0.son&&b0.son!=p&&!oz&&(o.kmb>1||b0.st>.8);M.golN={i:M.p.indexOf(p),tip:oz?'ozel':kk?'kendi':b0.son==p?b0.tip:'',kmh:Math.round(Math.hypot(b0.vx,b0.vy)*.105),uz:!kk&&!oz&&Math.abs((b0.x0_??W/2)-(s?W-GX:GX))>640,n:dk,t:M.t,vt:M.t-(b0.st||0)/TEMPO};if(oz)p.ist.oz++;else if(!kk){if(b0.tip=='kafa')p.ist.kaf++;if(M.golN.uz)p.ist.uz++}p.gol+=dk;p.mut=1;o.uz=1;o.en=Math.min(100,o.en+22);M.coş=1;SES.gol();sars(16);M.flash=.7;M.yavas=.25;const b=M.top,c=oz?oz.c:p.ch.renk;b.sp=null;b.agda=0;b.vx=(s?1:-1)*clamp(Math.abs(b.vx)*.75,330,900);b.vy*=.4;
 patla(b.x,b.y,c,40,640);halka(b.x,b.y,'#ffffff',240,.5);if(!RM)for(let i=0;i<90;i++)fx({x:rnd(W),y:rnd(-20,-340),vx:rnd(60,-60),vy:rnd(260,120),tip:'konfeti',c:pick([p.ch.renk,'#ffd23f','#ffffff','#a566ff','#ff5aa0']),s:rnd(11,6),om:rnd(3.4,2),vr:rnd(9,-9),r:rnd(TAU)});M.golc=p}

/* --- poz --- */
// Yalnız görüntüdür (P alanları); geri sarmada aynı sonucu versin diye rastgelelik kullanmaz. Tek istisna: sevinçte zıplama (p.vy) ve adım sayacı.
// ifadelerin yüzü, IFD sırasıyla: gül, bravo, kızgın, üzgün, kolay, gel, şans, ateş, kral, uyku, pardon, şaşır
const IFYUZ=[t=>{const s=Math.abs(Math.sin(t*12));return{ce:.45+.5*s,br:.9,kz:-.5,bl:.55,ha:-.1+Math.sin(t*12)*.05,hy:-5*s}},t=>({ce:.35,br:.7,kz:-.3,ha:Math.abs(Math.sin(t*7))*.14}),t=>({ce:.35+.45*Math.abs(Math.sin(t*9)),br:0,kz:1.5,lo:.4,hx:Math.sin(t*44)*1.6}),t=>({ce:.15,br:1,kz:-1.1,gy:.9,ha:.15+Math.sin(t*2.4)*.03,hy:5}),
 t=>({ce:.2,br:.9,kz:.1,bl:.35,ha:-.12,gx:.7}),t=>({ce:.4,br:.7,kz:.1,ha:Math.sin(t*8)*.15,hx:Math.sin(t*8)*5}),t=>({ce:.1,br:.6,kz:-.2,gy:-.7,gx:Math.sin(t*3),ha:Math.sin(t*6)*.09}),t=>({ce:.9,br:.3,kz:1.2,lo:.5,ha:-.1,hy:-3*Math.abs(Math.sin(t*10))}),
 t=>({ce:.25,br:.8,kz:.2,bl:.3,ha:-.17,gy:-.3}),t=>({ce:.35+.35*Math.sin(t*2),br:.2,kz:-.4,bl:.92,ha:.2+Math.sin(t*2)*.05,hy:4}),t=>({ce:.2,br:1,kz:-.8,ha:.13,gy:.4}),t=>({ce:.95,br:1.25,kz:-.7,gx:0,gy:-.15,ha:-.08})];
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
 if(p.kay>0&&p.yer&&p.tosT>.26){const q=Math.sin(Math.min(1,p.kay/.17)*Math.PI*.8),s=p.kayD*p.dir;ln-=s*.24*q;sx=s*30*q;sy=0;te=-s*.2*q;sa=-s*.16*q;hx-=s*9*q;ce=.4*q;hizli=true}
 if(p.vurT<.42&&p.hav&&p.rvT>=RVS){const q=Math.sin(Math.min(1,p.vurT/.36)*Math.PI);ln-=.3*q;sy-=9*q;sx+=8*q;lo=Math.max(lo,.5*q)}
 if(p.sers>0){ha=Math.sin(t*15)*.17;hx=Math.cos(t*11)*5;bl=.5;lo=.3;ln=-.15*p.dir*Math.sign(p.vx||1);gx=Math.cos(t*13);gy=Math.sin(t*13);ce=.6;br=1;kz=-.6}
 if(don_){const q=p.buzT<.16?Math.sin(p.buzT/.16*Math.PI):0;ha=.04-.09*q;hx=hy=sy=0;ez=0;sa=-.3*q;sx=16*q;te=0;lo=.3;ce=.35;br=.8;kz=-.4;gx=.2;gy=.1}
 if(p.mut){// gol sevinci karaktere göre: takla, sağa sola dans ya da kafa sallama
  const z=(p.i+p.gol)%3,q=Math.abs(Math.sin(t*8));kz=-.3;br=1;ce=.75+.25*Math.sin(t*9);lo=.6;bl=.12;gx=.3;gy=-.3;
  if(z==1){ln=Math.sin(t*8)*.2;hx=Math.sin(t*8+.7)*11;ha=Math.sin(t*8+1.2)*.17;sa=-Math.sin(t*8)*.16;sy=-Math.max(0,Math.sin(t*8))*12;te=-q*.35;hy=-q*7}
  else if(z==2){ha=.05+Math.sin(t*13)*.24;hy=Math.sin(t*13)*7;sa=-Math.max(0,Math.sin(t*6.5))*.3;te=-q*.2;ez=Math.sin(t*13)*.03}
  else{hy=-9*q;sy=-6*q;ha=Math.sin(t*8)*.12}
  const tr=p.ch.cins;if(tr=='h'){ha+=Math.sin(t*34)*.05;kz=.8;ce=.7+.3*Math.sin(t*9)}else if(tr=='r'){const k=Math.round(Math.sin(t*6)*2)/2;hx+=k*10;ha=k*.17}else if(tr=='c'){kz=1.1;lo=.25;ce=.5+.5*Math.abs(Math.sin(t*14))}// türe göre yüz
  if(!p.yer&&M.hal=='gol'){const u=clamp((p.vy+(z?430:640))/(z?860:1280),0,1),e=u*u*(3-2*u);if(!z&&P.tk)tak=-TAU*e;sa=.2-.5*u;ez=.015}
  if(p.yer&&M.hal=='gol'&&M.ht>.5&&M.yavas>.9){p.vy=z?-430:-640;p.yer=false;p.sq=.16;P.tk=1}}else P.tk=0;
 if(p.rvT<RVS){// röveşata: gövde geriye döner, ayak tepede topla buluşur
  const u=p.rvT/RVS,e=u<.45?1-(1-u/.45)**2:1,f=u<.45?.56*e:.56+.44*((u-.45)/.55)**1.25;tak=-TAU*f;hizli=true;kz=1.2;ce=.9;bl=.1;lo=.4;sa=u<.5?-.5:.05;sx=u<.5?22:0;sy=-10;te=.3;ha=-.12;hx=-5;ln=0}
 if(p.uz){const i=Math.sin(t*1.9);ha=.25+Math.sin(t*4.6)*.05*(Math.sin(t*.9)>0?1:0);hx=3+Math.sin(t*4.6)*3;hy=10-i*2.5;ez=-.03+i*.014;bl=.5;ln=.06;gx=.2;gy=1;br=.9;kz=-1;ce=i>.6?.3:0;sa=0;te=0}
 // ifade gösterirken yüz de ona uyar
 if(p.ifa&&!don_&&p.sers<=0&&p.vurT>.42&&IFYUZ[p.ifa.n]){const q=IFYUZ[p.ifa.n](t);ha+=q.ha||0;hx+=q.hx||0;hy+=q.hy||0;({ce=ce,br=br,kz=kz,bl=bl,lo=lo,gx=gx,gy=gy}=q)}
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
  const[a,b]=m.p,ham=[a,b].map((p,i)=>p.kim=='b'?{}:AG.on?AG.gir[i]:girdi(i));
  for(const i of[0,1]){const p=m.p[i],r=ham[i];if(p.ifa&&(p.ifa.t-=h)<=0)p.ifa=null;for(let n=0;n<4;n++)if(r['i'+n]&&!p.ion&&(!p.ifa||p.ifa.t<1.2)){p.ifa={n:ifBul(p.ifs[n]).no,t:2};SES.ifa(p.x)}p.ion=r.i0||r.i1||r.i2||r.i3?1:0}
  if(m.hal=='tekrar'){// süre iki tarafta aynıdır; geçmek için online'da iki oyuncu da basmalı
   m.p.forEach((p,i)=>{const v=ham[i].vur||ham[i].zip||ham[i].guc?1:0;if(v&&!p.atb&&m.ht>.25)m.atl[i]=1;p.atb=v});const k=m.p.filter(p=>p.kim=='k').length,n=m.atl[0]+m.atl[1];if(m.ht>=TKS||n&&(!AG.on||n>=k))devam(m);continue}for(const p of m.p){const o=p==a?b:a;if(p.kim=='b')bot(p,o,H);else p.g=m.hal=='oyun'?ham[p==a?0:1]:{};oyuncu(p,o,H*(m.zaman&&m.zaman.kim!=p?m.zaman.m:1))}
  if(m.hal=='oyun')(m.top.x>W/2?a:b).sah+=h;else if(m.hal=='gol'&&m.ht>=.7&&m.ht<.7+h)for(const p of m.p)if(p.kim=='b')botIfade(p,m.golc==p);
  itis(a,b);if(m.hal!='giris')gucZaman(h);if(m.hal!='giris'){topAdim(H*(m.zaman?m.zaman.m:1));if(m.hal=='oyun'||m.hal=='gol'){topOyuncu(a,b,H);if(!m.sine)topOyuncu(b,a,H)}}
  for(const p of m.p)poz(p,H);
  if(m.hal=='giris'){const n=3-Math.floor(m.ht/.5);if(n!=m.say){m.say=n;if(n>0)SES.say();else{SES.duduk();m.hal='oyun';m.ht=0}}}
  else if(m.hal=='oyun'){if(!m.altin){const e=Math.ceil(m.sure);m.sure-=h;const y=Math.ceil(m.sure);if(y!=e&&y<=5&&y>0)SES.say(1);if(m.sure<=0){m.sure=0;if(a.gol!=b.gol)bitir();else{m.altin=true;yaz('ALTIN GOL!',W/2,250,'#ffd23f',110,2);SES.duduk(2)}}}}
  else if(m.hal=='gol'&&m.ht>(m.tkr?TKG:1.9)){if(m.tkr){m.hal='tekrar';m.ht=0;m.atl=[0,0];for(const p of m.p)p.atb=1}else devam(m)}
  else if(m.hal=='bitti'&&m.ht>1.5&&!m.bildi){m.bildi=1;macBitti()}
  if(m.sine)break}
 return true}
function devam(m){if(m.altin)return bitir();yerles(m.golc==m.p[0]?1:-1);m.hal='oyun';m.ht=0;SES.duduk()}
/* Kamera yalnız görüntüdür, eşitlemeye girmez. PC'de ve telefonda aynıdır: kendi oyuncunla topu birlikte izler;
   aynı cihazda iki kişide iki oyuncunun ortasına bakar. Pay, iki kale ağzı da hep görünecek kadardır; saha resmi ekranın dışına taşar. */
const KAM={x:0,y:0,m:null},KYK=1.022;
function kamIzle(dt){const b=M.top,p=M.p,ox=M.mod=='iki'?(p[0].x+p[1].x)/2:p[AG.on?AG.ben:0].x,hx=clamp(((ox*.6+b.x*.4)-W/2)*.24,-65,65),hy=clamp((b.y-150)/170*2-1,-1,.5)*20;
 if(KAM.m!=M){KAM.m=M;KAM.x=hx;KAM.y=hy;return}KAM.x+=(hx-KAM.x)*(1-Math.exp(-dt*4));KAM.y+=(hy-KAM.y)*(1-Math.exp(-dt*2.2))}
function macGor(dt){const m=M;
 if(m.hal=='tekrar'){TK.adim(m,dt);m.flash=Math.max(0,m.flash-dt*2.4);m.sars=0;for(const f of m.fx){f.t+=dt*.6;f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt}m.fx=m.fx.filter(f=>f.t<f.om);ortam(.35,0);return}if(TK.o)TK.sil();
 kaleAdim(Math.min(.033,dt)*(m.hal=='gol'?Math.max(.55,m.yavas):1));m.coş=Math.max(0,m.coş-dt*.42);m.flash=Math.max(0,m.flash-dt*2.4);m.sars*=Math.exp(-dt*9);
 for(const f of m.fx){f.t+=dt;f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt}m.fx=m.fx.filter(f=>f.t<f.om);for(const y of m.yz)y.t+=dt;m.yz=m.yz.filter(y=>y.t<y.om);
 kamIzle(dt);
 const v=Math.hypot(m.top.vx,m.top.vy);m.top.iz.unshift([m.top.x,m.top.y]);if(m.top.iz.length>12)m.top.iz.pop();m.top.v=v;if(m.tkr&&(m.hal=='oyun'||m.hal=='gol'&&m.ht<.8))TK.yaz(m);ortam(m.coş,m.hal=='oyun'?clamp((Math.abs(m.top.x-W/2)-190)/330,0,1):0)}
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
function sus(c,ch,x,y,s,t,dir=1){const k=ch.sus;if(!k||RM)return;c.save();c.translate(x,y);c.scale(s*dir,s);const L=c.globalAlpha,isi=o=>c.globalCompositeOperation=o?'source-over':'lighter';isi();
 // n parça: yükselme süresi ve yanal yer sabit tohumdan gelir
 const S=SUSN[k]||[0],n=HAFIF?Math.ceil(S[0]*.6):S[0],hiz=S[1]||.42,yuk=S[2]||210;for(let i=0;i<n;i++){const h=(i*.618)%1,q=(t*hiz*(.8+h*.4)+h*3)%1,a=Math.sin(q*Math.PI),px=(h*2-1)*88+Math.sin(t*2+i*2)*9,py=S[3]?-265+q*yuk:-24-q*yuk,o=a*L;
  if(k=='buhar'||k=='golge'){isi(1);const r=(k=='golge'?26:20)+q*26;c.globalAlpha=o*(k=='golge'?.5:.32);c.drawImage(glow(k=='golge'?'#14051f':'#f2f7ff'),px*.8-r,py-60*(k=='buhar')-r,r*2,r*2);if(k=='golge'&&i%2){isi();c.globalAlpha=o*.7;c.drawImage(glow(ch.renk),px-9,py-9,18,18)}}
  else if(k=='yaprak'){isi(1);const X=px+Math.sin(t*1.7+i*1.9)*26,e=Math.cos(t*3+i*2.1);c.save();c.translate(X,py);c.rotate(t*1.4+i*1.3);c.scale(1,.35+.65*Math.abs(e));c.globalAlpha=o;c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(0,-7.5,9,0);c.quadraticCurveTo(0,7.5,-9,0);c.fillStyle=i%3==0?'#ffb43a':i%3==1?ch.renk:'#6fd04a';c.fill();c.strokeStyle='rgba(20,30,10,.5)';c.lineWidth=1.3;c.beginPath();c.moveTo(-9,0);c.lineTo(8,0);c.stroke();c.restore()}
  else if(k=='kabarcik'){isi(1);const r=5+h*9;c.globalAlpha=o*.85;oval(c,px,py,r,r);c.fillStyle=hexA(ch.renk,.18);c.fill();c.lineWidth=1.8;c.strokeStyle='rgba(225,248,255,.9)';c.stroke();oval(c,px-r*.35,py-r*.38,r*.22,r*.22);c.fillStyle='#fff';c.fill()}
  else{const r=(k=='ates'||k=='mavi'?14:k=='hayal'||k=='zehir'?19:10)*(1-q*.4);c.globalAlpha=o*.8;c.drawImage(glow(ch.renk),px-r,py-r*(k=='ates'||k=='mavi'?1.5:1),r*2,r*(k=='ates'||k=='mavi'?3:2));
   if(k=='yildiz'||k=='altin'){const z=(3+h*5)*a;c.globalAlpha=o;c.fillStyle='#fff';c.beginPath();for(let e=0;e<8;e++){const m=e*Math.PI/4+t,R=e%2?z*.32:z*1.5;c.lineTo(px+Math.cos(m)*R,py+Math.sin(m)*R)}c.closePath();c.fill()}
   else if(k!='hayal'&&k!='zehir'){c.globalAlpha=o;c.drawImage(glow('#ffffff'),px-4.5,py-4.5,9,9)}}}
 c.globalAlpha=L;isi();
 if(k=='simsek'){const f=Math.floor(t*11);for(let i=0;i<2;i++){const r=rng(f*7+i*13+ch.i);if(r()<.35)continue;let X=(r()*2-1)*80,Y=-240*r()-10;c.beginPath();c.moveTo(X,Y);for(let j=0;j<5;j++){X+=(r()-.5)*44;Y+=(r()-.3)*32;c.lineTo(X,Y)}c.strokeStyle=hexA(ch.renk,.6);c.lineWidth=7;c.stroke();c.strokeStyle='#fff';c.lineWidth=2.2;c.stroke()}}
 if(k=='neon'){const a=.16+.1*Math.sin(t*4);gl_(c,ch.renk,0,-26,92,a*L);const z=(t*.55)%1;c.lineWidth=3*(1-z);c.strokeStyle=hexA(ch.renk,(1-z)*.7);oval(c,0,-4-z*210,70,13);c.stroke()}
 c.restore()}
// [parça sayısı, hız, yükseklik, yukarıdan mı düşer]
const SUSN={ates:[11,.9,265],mavi:[11,.85,265],kar:[9,.42,250,1],hayal:[7],zehir:[7],yildiz:[7],altin:[7],buhar:[7,.5,230],golge:[9,.45,200],yaprak:[8,.34,255,1],kabarcik:[9,.4,250]};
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
// hızlı topun arkasında incelen ışık şeridi; rengi vuruşa göre
const IZR={vole:'#ffcf4a',rov:'#ff7ad0',tam:'#fff2a8',tos:'#7fe9ff'};
function izSerit(c,b,r,g){const L=[[b.x,b.y],...b.iz.slice(1)],n=L.length-1,A=[],B=[];for(let i=0;i<=n;i++){const p=L[Math.max(0,i-1)],q=L[Math.min(n,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],u=Math.hypot(dx,dy)||1,w=b.r*.86*(1-i/n)*(.55+.45*g);A.push([L[i][0]-dy/u*w,L[i][1]+dx/u*w]);B.unshift([L[i][0]+dy/u*w,L[i][1]-dx/u*w])}
 if(Math.hypot(L[n][0]-b.x,L[n][1]-b.y)<30)return;c.globalCompositeOperation='lighter';c.fillStyle=lgr(c,b.x,b.y,L[n][0],L[n][1],hexA(r,.95*g),[.45,hexA(r,.45*g)],[1,hexA(r,0)]);c.beginPath();[...A,...B].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.globalCompositeOperation='source-over'}
// maçın topu: tek oyuncunun topu varsa hep onunki, ikisinin de varsa her santrada sıra değişir (b.sk, yerles). Online'da iki tarafta aynıdır.
const topNo=()=>{const[a,b]=M.p.map(p=>{const k=p.P.eq&&p.P.eq.b;return k&&Object.hasOwn(TOPG,k)?k:''});return a&&b?(M.top.sk?b:a):a||b};
function cizTop(c,cb=c,cf=c){const ca=c;c=cb;const b=M.top,s=b.sp,gz=s&&((s.k=='isin'&&s.t<.55)),a=s&&s.k=='hayalet'?.13+.1*Math.sin(M.t*20):b.gor>0?.07+.07*Math.sin(M.t*9):1,et=b.et&&(b.et.k=='ates'?'#ff7a1c':'#8fe4ff');if(et){c.globalCompositeOperation='lighter';gl_(c,et,b.x,b.y,b.r*2.9,.9);b.iz.forEach((q,i)=>gl_(c,et,q[0],q[1],b.r*2*(1-i/12),.55*(1-i/12)));c.globalCompositeOperation='source-over'}if(!gz)golge(c,b.x,G+5,b.r*1.2*(1-clamp((G-b.y)/900,0,.6)),.4*a);
 if(b.v>560&&!et&&a==1&&b.iz.length>3)izSerit(c,b,s?s.c:IZR[b.tip]||TOPG[topNo()]?.iz||'#cfe0ff',s?1.5:clamp((b.v-560)/600,.25,1));
 if(s){c.globalCompositeOperation='lighter';b.iz.forEach((q,i)=>{if(i)gl_(c,s?s.c:'#bcd4ff',q[0],q[1],(s?44:27)*(1-i/12),(s?.5:.2)*(1-i/12)*a)});c.globalCompositeOperation='source-over'}
 c=cf;if(s&&s.k=='lazer'&&s.t<.8){c.globalCompositeOperation='lighter';c.strokeStyle=s.c;c.lineWidth=2+s.t*7;c.globalAlpha=.35+.35*Math.sin(s.t*60);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(s.kx,s.ky);c.stroke();c.globalAlpha=1;c.lineWidth=3;c.beginPath();c.arc(s.kx,s.ky,42-s.t*40,0,TAU);c.stroke();gl_(c,s.c,b.x,b.y,70+s.t*70,.7);c.globalCompositeOperation='source-over'}
 c=ca;const ck=(x,y,r)=>{c.save();c.translate(x,y);if(b.v>700&&!s){const q=Math.atan2(b.vy,b.vx);c.rotate(q);c.scale(1.1,.93);c.rotate(-q)}topCiz(c,topNo(),0,0,b.r*1.015,r,M.t);c.restore()};
 if(gz)return;c.globalAlpha=a;if(s&&s.k=='agir')gl_(cb,s.c,b.x,b.y,62,.8);if(s&&s.sah)for(const h of s.sah)if(h.v)ck(h.x,h.y,-b.rot);ck(b.x,b.y,b.rot);c.globalAlpha=1;
 c=cf;if(s&&s.k!='hayalet'){c.globalCompositeOperation='lighter';gl_(c,s.c,b.x,b.y,48,.55);c.globalCompositeOperation='source-over'}
 if(b.y<-30){poly(c,b.x-14,34,b.x+14,34,b.x,12);c.fillStyle='#ffd23f';c.fill();c.strokeStyle='#140b2e';c.lineWidth=4;c.stroke()}}
function macCiz(c){if(M.hal=='tekrar'&&!TK.ic)return TK.ciz(c);const m=M,t=m.t,T=m.saha,tkr=TK.ic;ISIK={ust:T.lamp,alt:T.alt};c.save();
 // kamera
 const sbt=RM||!EKZ&&(!SEV||HAFIF),y0=sbt?H/2:H/2+KAM.y,z0=sbt?1:KYK+Math.min(m.sars,16)*.0016,x0=sbt?W/2:W/2+KAM.x;let z=z0,cx=x0,cy=y0;if(tkr)[z,cx,cy]=TK.kamera(m);else if(m.sine){const q=Math.min(1,m.sine.t*5);z=lerp(z0,RM?1.1:1.5,1-(1-q)**3);cx=lerp(x0,clamp(m.sine.p.x,430,W-430),q);cy=lerp(y0,H-250,q)}else if(m.hal=='gol'&&m.ht<1.1&&!RM){const q=Math.sin(Math.min(1,m.ht/1.1)*Math.PI);z=z0+q*.16;cx=lerp(x0,m.top.x<W/2?380:900,q);cy=lerp(y0,430,q)}
 c.translate(W/2,H/2);c.scale(z,z);c.translate(-cx+rnd(m.sars,-m.sars),-cy+rnd(m.sars,-m.sars)*.6);
 const pg=PG.basla(c),cb=pg?pg.b:c,ca=pg?pg.a:c,cf=pg?pg.f:c;
 const N=pg?isikTopla(m):null,sn=pg?sinema(m,t):null;arenaH(cb,T,t,m.coş);if(pg){fisek(cb,m,N);sn.sim=simsek(cb,T,t);izCiz(cb,T,t)}goalH(ca,0,0,T);goalH(ca,1,0,T);
 if(m.sine){const q=Math.min(1,m.sine.t*6);cb.fillStyle=`rgba(10,4,34,${q*.72})`;cb.fillRect(BX,BY,BW,BH);if(pg){ca.save();ca.globalCompositeOperation='source-atop';ca.fillStyle=cb.fillStyle;ca.fillRect(BX,BY,BW,BH);ca.restore()}}
 cizFx(cb,false);const s=m.sine&&m.sine.p,sr=s?[...m.p].sort((a,b)=>(a==s)-(b==s)):[...m.p].sort((a,b)=>b.vurT-a.vurT);for(const p of sr){if(s&&p!=s)ca.globalAlpha=.35;cizOyuncu(ca,p,cb,cf);ca.globalAlpha=1}for(const i of[0,1]){const k=m.klon[i];if(k){golge(cb,k.x,G+5,60*k.ol,.35);ca.globalAlpha=(s?.3:.78)*Math.min(1,k.t*3);drawChar(ca,k.p.i,k.x,k.y,KS*k.ol,k.p.dir,{...idle(t,k.p.i),eq:k.p.P.eq,tint:[.55,.95,1.1,.62],flash:k.f*.6},t);ca.globalAlpha=1}}
 cizTop(ca,cb,cf);
 for(const q of m.bomba){const c=ca;golge(cb,q.x,G+5,46*(1-clamp((G-q.y)/900,0,.7)),.45);c.save();c.translate(q.x,q.y);c.rotate(Math.sin(q.r)*.4);c.scale(1.15,1.15);setCiz(c,'bomba',3,0,88);c.restore();c.strokeStyle='rgba(255,70,50,.75)';c.lineWidth=3.5;c.setLineDash([12,9]);c.beginPath();c.ellipse(q.x,G+4,120*q.m,22,0,0,TAU);c.stroke();c.setLineDash([])}
 cizFx(cf,true);
 goalH(ca,0,1,T);goalH(ca,1,1,T);if(T.kar)kar_(cf,t,1);if(pg)zerre(cf,T,t);for(const i of[0,1])if(m.kale[i]>0)buzDuvar(cf,i,m.kale[i],t);
 if(pg)pg.bitir(c,T,t,N,sokDalga(m),sn);
 if(m.zaman){c.fillStyle='rgba(110,60,220,.2)';c.fillRect(BX,BY,BW,BH);c.save();c.translate(W/2,330);c.strokeStyle='rgba(230,215,255,.28)';c.lineWidth=5;c.beginPath();c.arc(0,0,150,0,TAU);c.moveTo(0,0);c.lineTo(Math.sin(t*1.2)*95,-Math.cos(t*1.2)*95);c.moveTo(0,0);c.lineTo(Math.sin(t*.1)*60,-Math.cos(t*.1)*60);c.stroke();c.restore()}
 if(AG.on&&!tkr)AG.isim(c);if(!tkr&&!m.sine)for(const p of m.p)ifCiz(c,p,t);
 for(const y of m.yz){const q=y.t/y.om,e=Math.min(1,y.t*7),sc=e<1?1.7-.7*e:1+q*.04;c.save();c.translate(y.x,y.y-q*26);c.scale(sc,sc);c.rotate(-.05);c.globalAlpha=Math.min(1,(1-q)*4);txt(c,y.s,0,y.px*.045,y.px,'#0b0522',{st:y.px*.2,sc:'#0b0522'});txt(c,y.s,0,0,y.px,y.c=='#ffffff'?y.c:lgr(c,0,-y.px*.42,0,y.px*.4,'#ffffff',[.42,y.c],[1,y.c]),{st:0});c.restore()}
 c.restore();
 if(m.flash>0){c.fillStyle=`rgba(255,255,255,${m.flash*.5})`;c.fillRect(-900,-900,3200,2600)}
 if(tkr)return;hudCiz(c);}

function buzDuvar(c,i,kal,t){c.save();if(i){c.translate(W,0);c.scale(-1,1)}c.globalAlpha=Math.min(.86,kal*2.4);const x=GX-12,y=G-GHT;c.beginPath();c.moveTo(x-14,G+26);c.lineTo(x-16,y+26);c.lineTo(x-4,y-10);c.lineTo(x+7,y+14);c.lineTo(x+17,y-4);c.lineTo(x+28,y+30);c.lineTo(x+30,G+26);c.closePath();c.fillStyle=lgr(c,x-16,0,x+30,0,'#bff0ff','#f4feff','#6cc8f2');c.fill();c.lineWidth=4;c.strokeStyle='#fff';c.lineJoin='round';c.stroke();c.lineWidth=2;c.strokeStyle='rgba(40,120,190,.5)';c.beginPath();for(let k=0;k<5;k++){const Y=y+34+k*46;c.moveTo(x-14,Y);c.lineTo(x+4,Y+17);c.lineTo(x+29,Y-4)}c.stroke();c.globalCompositeOperation='lighter';gl_(c,'#8fe4ff',x+8,G-GHT/2,150,.3+.08*Math.sin(t*5));c.restore()}
