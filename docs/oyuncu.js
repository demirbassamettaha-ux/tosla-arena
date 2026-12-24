'use strict';
/* ================= OYUNCU: hareket, vuruşlar, topla temas =================
   Oynanıştır: online'da iki cihazda aynı sonucu vermeli. Rastgelelik yalnız krnd, cihaz ayarı hiç kullanılmaz. */
const krl=()=>KRL[M.kural]||KRL0;
// donma: donan oyuncu şut tuşuna art arda basarak buzu içeriden kırar; vuruş sayısı donma süresine göre değişir
function dondur(p,sn){p.don=sn;p.buzV=0;p.buzN=clamp(Math.round(sn*2.2),4,9);p.buzT=9;SES.buz()}
const buzParca=(p,n,h)=>{for(let i=0;i<n;i++)fx({x:p.x+rnd(55,-55)*p.ol,y:p.y-rnd(190,10)*p.ol,vx:rnd(h,-h),vy:-rnd(h,h*.2),g:1100,tip:'kirik',c:pick(['#bfeeff','#7fd4f7','#e2f8ff']),s:rnd(h>300?21:13,6),om:rnd(.8,.4),vr:rnd(9,-9)})};
function buzKir(p,el){p.don=0;p.buzV=0;p.vt=p.zt=0;p.P.flash=.7;p.sq=.2;SES.buz();buzParca(p,el?34:18,el?460:260);if(!el)return;SES.carp(p.x);halka(p.x,p.y-95*p.ol,'#8fe4ff',165);sars(7);p.vurT=9;p.vy=-300;p.yer=false;yaz('BUZ KIRILDI!',p.x,p.y-225*p.ol,'#8fe4ff',46,.8)}
function buzVur(p){if(p.buzT<.08)return;p.buzT=0;p.buzV++;if(p.buzV>=p.buzN)return buzKir(p,1);SES.kafa(.6);buzParca(p,7,250);sars(2.5)}
const kx=p=>p.x+p.dir*2,ky=p=>p.y-114*p.ol;       // kafa merkezi (yarıçap 53)
const enerji=(p,v)=>{p.en=Math.min(100,p.en+v)};
/* Hareket hissi: zıplamada kısa tolerans ve tuş hafızası, tepede hafif asılma, ters yöne sert dönüş */
const RVS=.44;// röveşata süresi
function oyuncu(p,o,dt){const ch=p.ch,b=M.top,g=p.g,K=krl(),hx=p.kim=='b'?zr(p).hz:1;
 const dn0=p.don;for(const k of['sers','don','ters'])p[k]=Math.max(0,p[k]-dt/TEMPO);for(const k of['arm','tosB','kay','zt','vt','kt'])p[k]=Math.max(0,p[k]-dt);
 p.vurT+=dt;p.tosT+=dt;p.rvT+=dt;p.gec=Math.max(0,(p.gec||0)-dt);p.topK-=dt;p.buzT=(p.buzT??9)+dt;
 if(dn0>0&&M.hal=='oyun'){if(p.don<=0)buzKir(p,0);else if(g.vur&&!p.on.vur)buzVur(p)}
 const srb=p.sers<=0&&p.don<=0&&M.hal=='oyun',bas=k=>g[k]&&!p.on[k];let yon=srb?((g.sag?1:0)-(g.sol?1:0)):0;if(p.ters>0)yon=-yon;
 const mx=(310+ch.hiz*14)*hx*K.hz*(p.buy?.86:1),fr=14*K.fr;
 if(p.tosT>.2||p.tosT<0){const don=yon&&p.vx*yon<-60;// ters yöne dönüş
  if(don&&p.yer&&Math.abs(p.vx)>mx*.62&&p.kay<=0){p.kay=.17;p.kayD=Math.sign(p.vx);toz(p.x+p.kayD*26*p.ol,5,p.kayD);SES.kay(p.x)}
  const iv=(p.yer?fr*(don?1.45:1):don?10.5:8.5)*300;if(yon)p.vx+=clamp(yon*mx-p.vx,-iv*dt,iv*dt);else if(p.sers<=0||p.yer)p.vx-=p.vx*Math.min(1,(p.yer?fr:1.4)*dt)}
 // zıplama
 if(p.yer){p.kt=.075;p.zs=0}if(srb&&bas('zip'))p.zt=.12;
 if(srb&&p.kt>0&&(g.zip&&p.yer||p.zt>0)){p.vy=-(735+ch.zip*13)*K.zp;p.yer=false;p.kt=p.zt=0;p.sq=.22;toz(p.x,4);SES.zip(p.x)}
 else if(srb&&K.cift&&p.zt>0&&!p.yer&&p.zs<1&&p.kt<=0){p.zs++;p.zt=0;p.vy=-(690+ch.zip*12);p.sq=.2;halka(p.x,p.y-10,'#dff4ff',95,.28);SES.zip(p.x)}
 if(!g.zip&&p.vy<-260&&!p.sers&&p.rvT>RVS)p.vy+=1500*dt;
 // vuruş: erken basılan tuş kısa süre hatırlanır; havadayken top tepedeyse röveşata
 if(srb&&bas('vur'))p.vt=.13;
 if(srb&&p.vt>0&&p.vurT>.3&&p.buzT>.08){p.vt=0;p.vurT=0;p.vurOk=1;p.hav=p.yer?0:1;const dx=(b.x-p.x)*p.dir,ust=p.y-b.y;
  if(!p.yer&&!b.sp&&ust>128*p.ol&&ust<330*p.ol&&dx>-125*p.ol&&dx<120*p.ol&&p.y<G-24){p.rvT=0;p.vy=Math.min(p.vy,-150);p.gec=.3;SES.tos(p.x)}else SES.savur(p.x)}
 if(srb&&bas('tos')&&p.tosB<=0){p.tosT=0;p.tosB=1.9;p.tosOk=1;p.vx=p.dir*(yon&&yon!=p.dir?-1:1)*(860+ch.hiz*8);p.tosD=Math.sign(p.vx);if(!p.yer)p.vy=Math.min(p.vy,-60);SES.tos(p.x);toz(p.x,7,-p.tosD)}
 if(srb&&bas('guc')&&p.en>=100){p.en=0;p.arm=6;SES.hazir();patla(p.x,p.y-90*p.ol,GUC[ch.guc][0],28,420);halka(p.x,p.y-90*p.ol,GUC[ch.guc][0],180,.5)}
 if(srb)for(let n=0;n<3;n++)if(bas('g'+n))gucKullan(p,o,n);
 if(p.tosT<.2)p.vy*=1-8*dt;
 p.on={...g};
 if(M.hal=='oyun')enerji(p,dt*4.2*K.en);
 p.vy+=YC*K.oy*(p.yer?1:p.vy>130?1.07:g.zip&&p.vy>-130&&p.sers<=0?.74:1)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.y>=G){if(!p.yer){p.sq=-clamp(p.vy/3600,.05,.26);if(p.vy>300){toz(p.x,p.vy>760?8:5);SES.kon(p.x,clamp(p.vy/1100,0,1))}}p.y=G;p.vy=0;p.yer=true}else if(p.y<G-1)p.yer=false;
 const s0=54,s1=W-54;if(p.x<s0){p.x=s0;p.vx=Math.max(0,p.vx)}if(p.x>s1){p.x=s1;p.vx=Math.min(0,p.vx)}
 // tos ile rakibe çarpma
 if(p.tosT<.2&&p.tosOk&&Math.abs(p.x-o.x)<62*(p.ol+o.ol)-12&&Math.abs(p.y-o.y)<62*(p.ol+o.ol)&&(o.x-p.x)*p.tosD>0){p.tosOk=0;const dn=1-(o.ch.den-5)*.06;o.vx=p.tosD*640*dn;o.vy=-250*dn;o.yer=false;o.sers=.42*dn+.1;o.sq=-.2;o.P.flash=.8;p.vx*=.15;const x=(p.x+o.x)/2;patla(x,p.y-100*p.ol,'#ffe9a0',18,420);halka(x,p.y-100*p.ol,'#ffffff',120);SES.carp(x);sars(8);yaz('TOS!',x,p.y-210*p.ol,'#ffd23f',56,.7);enerji(p,7);p.ist.tos++}
}
function itis(a,b){const d=b.x-a.x,w=44*(a.ol+b.ol);if(Math.abs(d)<w&&Math.abs(a.y-b.y)<75*(a.ol+b.ol)){const s=d<0?-1:1,k=(w-Math.abs(d))/2;if(Math.abs(a.y-b.y)>52*(a.ol+b.ol)){const u=a.y<b.y?a:b;u.x+=(u==a?-s:s)*k*.3;return}a.x-=s*k;b.x+=s*k;a.x=clamp(a.x,54,W-54);b.x=clamp(b.x,54,W-54);const m=(a.vx+b.vx)/2;if((a.vx-b.vx)*s>0){a.vx=lerp(a.vx,m,.35);b.vx=lerp(b.vx,m,.35)}}}
// Verilen yatay hızla topu rakip kalenin h yüksekliğine götüren dikey hız
const kaleyeVy=(p,vx,h=130)=>{const b=M.top,T=clamp(Math.abs((p.dir>0?W-GX:GX)-b.x)/Math.max(200,Math.abs(vx)),.1,1.15);return clamp((G-h-b.y)/T-.5*TOPYC*krl().g*T,-860,560)};
function topOyuncu(p,o,dt){const b=M.top,s=b.sp,O=p.ol;
 // röveşata: ayak başın üstünden döner
 if(p.rvT>.05&&p.rvT<.27&&p.vurOk&&!s){const dx=b.x-(p.x+p.dir*4*O),dy=b.y-(p.y-186*O);if(Math.hypot(dx,dy*.86)<b.r+66*O){p.vurOk=0;p.gec=.32;const v=(905+p.ch.sut*30)*(p.kuc?.8:1),vx=p.dir*v;
   topaVur(p,vx,lerp(-120,kaleyeVy(p,vx,105),.8),'sut','rov');p.sut++;p.ist.rov++;enerji(p,12);SES.vur(1.2);SES.carp(b.x);sars(9);M.hs=.075;yaz('RÖVEŞATA!',clamp(p.x,250,W-250),p.y-250*O,'#ffd23f',66,1);patla(b.x,b.y,'#ffe27a',22,520);halka(b.x,b.y,'#ffffff',150,.35);M.coş=Math.max(M.coş,.6);return}}
 // şut
 if(p.vurT>.03&&p.vurT<.19&&p.vurOk&&p.rvT>RVS){const hv=p.hav&&!p.yer,fx_=p.x+p.dir*50*O,fy=p.y-(hv?56:44)*O;const uk=Math.hypot(b.x-fx_,(b.y-fy)*.82);if(uk<b.r+(hv?47:42)*O){p.vurOk=0;const u=clamp((p.y-24*O-b.y)/(90*O),0,1),yk=p.g.zip&&!hv;
   // topu gelişine, bacak tam açılırken yakalamak: tam isabet
   const gel=((p.vx-b.vx)*p.dir>300||b.vy>430)&&!s,tam=gel&&p.vurT>.055&&p.vurT<.115&&uk<b.r+22*O,vole=hv&&!s&&p.y<G-58&&!tam;
   let gv=(690+p.ch.sut*30)*(p.kuc?.78:1)*(b.bo?(b.bo.m<1?1.14:.92):1)*(tam?1.14:hv&&!s?.93:1),vx=p.dir*(gv*(yk?.72:1))+p.vx*.25,vy=yk?-760:-(330-u*250);if(hv&&!s)vy=lerp(vy,kaleyeVy(p,vx,115),tam?.6:.22);
   const kars=!!s&&s.kim!=p;topaVur(p,vx,vy,'sut',tam?'tam':vole?'vole':yk?'asir':'sut');p.sut++;SES.vur(tam?1.15:1);sars(tam?7:4);M.hs=tam?.055:.035;patla(b.x,b.y,kars?'#7ff0ff':tam?'#ffd23f':'#ffffff',tam?20:10,tam?460:300);halka(b.x,b.y,tam?'#ffe27a':'#ffffff',tam?135:80,.24);
   if(tam){p.ist.tam++;enerji(p,7);yaz('TAM İSABET!',clamp(b.x,230,W-230),b.y-84,'#ffd23f',50,.75)}else if(vole){p.ist.vole++;enerji(p,5);yaz('VOLE!',b.x,b.y-78,'#ffffff',48,.65)}return}}
 // kafa ve gövde
 if(p.gec>0)return;
 const cs=[[kx(p),ky(p),53*O,'kafa'],[p.x+p.dir*2,p.y-62*O,38*O,'govde'],[p.x+p.dir*8*O,p.y-24*O,30*O,'ayak'],[p.x+p.dir*30*O,p.y-19*O,20*O,'ayak']];
 for(const[cx,cy,r,tip]of cs){let dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy)||1;if(d>=r+b.r)continue;
  if(s){if(s.kim==p||s.k=='hayalet'||(s.k=='isin'&&s.t<.55)||(s.k=='lazer'&&s.t<.8))return;gucDegdi(b,p);if(b.sp)return}
  if(b.et&&b.et.kim!=p){const q=b.et,D=q.kim.dir;b.et=null;if(q.k=='ates'){p.sers=Math.max(p.sers,.55);p.vx=D*460;p.vy=-220;p.yer=false;p.P.flash=.8;patla(b.x,b.y,'#ff7a1c',22,420);SES.carp();sars(8)}else{dondur(p,q.m);patla(b.x,b.y,'#bdf0ff',22,340)}b.vx=D*krnd(330,200);b.vy=-460;return}
  dx/=d;dy/=d;b.x=cx+dx*(r+b.r);b.y=cy+dy*(r+b.r);const rv=(b.vx-p.vx)*dx+(b.vy-p.vy)*dy;
  if(rv<0){if(tip=='kafa'&&rv<-60){const g=clamp(-rv/900,.1,1),P=p.P;P.hy_v=(P.hy_v||0)-dy*260*g;P.hx_v=(P.hx_v||0)-dx*p.dir*300*g;P.ha_v=(P.ha_v||0)-dx*p.dir*4.2*g;P.hs_v=(P.hs_v||0)+dy*2.6*g;P.kf=Math.min(1,.45+g)}const tos=p.tosT<.24,e=tip=='kafa'?.78:.45;b.vx-=(1+e)*rv*dx;b.vy-=(1+e)*rv*dy;
   if(tos&&p.tosOk){p.tosOk=0;const v=880+p.ch.sut*24;topaVur(p,p.tosD*v,dy*260-150,'sut','tos');yaz('TOS!',b.x,b.y-70,'#ffd23f',52,.6);patla(b.x,b.y,'#ffd23f',16,420);SES.vur(1.1);sars(6);M.hs=.04;return}
   const hz_=Math.hypot(b.vx,b.vy);if(tip=='kafa'){if(b.vy>-260&&dy<-.3)b.vy-=170;b.vx+=p.dir*40;if(p.topK<=0){SES.kafa(clamp(.3-rv/1100,.3,.95));if(-rv>420)patla(b.x-dx*b.r,b.y-dy*b.r,'#ffffff',6,180,{s:9})}}
   b.vr=b.vx/40;if(p.topK<=0||p.arm>0)topaVur(p,b.vx,b.vy,'kafa2',tip=='kafa'?'kafa':'govde');p.topK=.12}
  return}}
