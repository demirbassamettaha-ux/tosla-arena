'use strict';
/* ================= BOT =================
   Yalnız tek kişilikte çalışır, tuşa basarak oynar: hızı, zıplaması ve şutu oyuncununkiyle aynı kurala bağlıdır.
   Topun yolunu önceden hesaplar, yetişebileceği ilk noktayı seçer, oraya koşar. Zorluk: tepki süresi, göz yanılması, karar kalitesi. */
const zr=p=>p.bot.z||M.botz||ZOR[M.zor];
const HUY=[{ad:'Forvet',sal:.95,zip:.6,tos:.45,geri:.25},{ad:'Kaleci',sal:.3,zip:.55,tos:.2,geri:.85},{ad:'Akrobat',sal:.7,zip:1,tos:.3,geri:.45},{ad:'Boğa',sal:.75,zip:.35,tos:1,geri:.35},{ad:'Usta',sal:.6,zip:.7,tos:.55,geri:.55}];
// golden sonra bazen ifade gösterir
const BIF=[['sasir','uzgun','kizgin','sans'],['gul','kolay','gel','ates','kral','bravo']];
function botIfade(p,atti){if(Math.random()<.5)p.ifa={n:ifBul(pick(BIF[+atti])).no,t:2},SES.ifa(p.x)}
// topun yolu: yer, duvar ve üst direk hesaba katılır; [x,y,vx,vy] dizisi, adım .025 sn
function topYolu(b,sn){const K=krl(),L=[];let x=b.x,y=b.y,vx=b.vx,vy=b.vy;const h=.025,r=b.r,ud=G-GHT;for(let t=0;t<sn;t+=h){L.push([x,y,vx,vy]);vy+=TOPYC*K.g*h;x+=vx*h;y+=vy*h;if(y>G-r){y=G-r;vy=-Math.abs(vy)*K.sek;if(vy>-60)vy=0;vx*=.985}if(x<r){x=r;vx=Math.abs(vx)*.7}if(x>W-r){x=W-r;vx=-Math.abs(vx)*.7}if((x<GX||x>W-GX)&&y<ud+r&&y>ud-r-30&&vy>0){y=ud-r-8;vy=-vy*.72}}return L}
function bot(p,o,dt){const z=zr(p),B=p.bot,b=M.top,d=p.dir,g=p.g={},H=B.st||(B.st=pick(HUY));B.t-=dt/TEMPO;if(M.hal!='oyun')return;
 if(p.don>0){B.bz=(B.bz??.5)-dt;if(B.bz<=0){g.vur=1;B.bz=rnd(1.25,.75)/(1.4+z.ak*3.4)}return}B.bz=.45;
 const K=krl(),O=p.ol,kendi=d>0?0:W,rk=d>0?W:0,mx=(310+p.ch.hiz*14)*z.hz*K.hz,v0=(735+p.ch.zip*13)*K.zp,yc=YC*K.oy,ot=x=>(x-kendi)*d;// ot: kendi kalesinden uzaklık
 const rel=(b.x-p.x)*d,ust=(p.y-b.y)/O,sp=b.sp&&b.sp.kim==o,benim=b.sp&&b.sp.kim==p,om=Math.abs(o.x-b.x),pm=Math.abs(p.x-b.x);
 if(B.t<=0){B.t=z.re*rnd(1.3,.7);B.nx=rnd(z.no,-z.no);B.ny=rnd(z.no,-z.no)*.55;const kor=b.gor>0&&b.gorK==o?170:0;if(kor)B.nx+=rnd(kor,-kor);
  B.at=Math.random()<z.ak;B.vz=Math.random()<.4+z.ak*.6;B.tz=Math.random();B.yol=topYolu(b,1.7);const L=B.yol;
  // kaleye gidiyor mu, nereye düşüyor
  let teh=0,dus=-1;for(let i=0;i<L.length;i++){const q=L[i];if(!teh&&ot(q[0])<GX+30&&q[1]>G-GHT-10)teh=i||1;if(dus<0&&i&&q[1]>G-150*O&&q[3]>-60)dus=i}
  B.teh=teh;
  // yetişilebilen ilk vuruş noktası
  const omx=(310+o.ch.hiz*14)*K.hz;let hx=null,en=-1e9,tb=9,to=9;for(let i=1;i<L.length;i++){const[x,y]=L[i],t=i*.025*1,yk=(G-y)/O,X=x-d*(yk<105?58:yk<200?26:14)*O,m=Math.abs(X-p.x),s=m/mx+.03;if(yk<=300&&to>8&&Math.max(0,Math.abs(x+d*50*O-o.x)-30)/omx<=t)to=t;if(yk>330||s>t+.05)continue;if(tb>8)tb=t;
   const erken=-t*300,yer=yk<115?60:yk<190?40:yk<330?H.zip*70-(z.ak<.4?90:0):0,yan=(p.x-X)*d>70?-160:0,git=ot(x)>1000-H.geri*260&&!B.at?-90:0;const p_=erken+yer+yan+git-m*.12;if(p_>en){en=p_;hx=X}}
  const uz=ot(b.x),onda=b.vx*d<420&&(uz<330?to<tb-.3:to<tb-.02||to<tb+.2&&uz>400+H.sal*170);
  let h;if(sp)h=kendi+d*(150+40*H.geri);
  else if(rel<-8)h=b.x-d*(130+Math.min(90,Math.abs(b.vx)*.12));// top arkada: önüne geç
  else if(teh&&!(hx!=null&&en>-420))h=kendi+d*clamp(ot(L[teh][0])+34,96,230);
  else if(onda&&uz>260)h=kendi+d*clamp(uz*(.3+.1*H.sal-.1*H.geri),110,300);// top rakipte: kale önünde açı daralt
  else if(hx!=null)h=hx;else if(dus>0)h=L[dus][0]-d*60*O;else h=b.x-d*62*O;
  if(ot(h)>1010)h=kendi+d*1010;B.tx=clamp(h+B.nx*(teh?.6:1),64,W-64);
  // özel şut: topa birazdan değecekse hazırlan
  B.gz=p.en>=100&&rel>-20&&rel<340&&(en>-330||Math.random()<.3)&&Math.random()<.3+z.ak*.6&&!(M.sure<1.2);
  // süper güçler: duruma uygun olanı seç
  if(p.gucler.length&&Math.random()<.08+z.ak*.2){const sal=rel>0&&rel<300&&ust<230,rh=uz>560&&om>150;const A=p.gucler.map((q,i)=>[q,i]).filter(([q])=>{if(q.cd>0)return 0;const k=q.id.slice(4);
    return k=='buz_kale'||k=='klon_kaleci'||k=='dev_kaleci'?uz<520&&(teh||onda):k=='ates_topu'||k=='buz_sutu'?sal:k=='bomba'?om<230||Math.abs(o.x-p.x)>200&&onda:k=='zaman_yavaslat'?teh||sal&&uz>500:k=='minik_top'?uz<480:k=='dev_top'?rh:onda||sal});if(A.length&&Math.random()<.35+z.ak*.6)gucKullan(p,o,pick(A)[1])}}
 // koşu
 const tx=B.tx,fark=tx-p.x,esik=B.kos?9:20;B.kos=Math.abs(fark)>esik;if(B.kos){if(fark>0)g.sag=1;else g.sol=1}
 // topun üstüne basmadan arkasına geç
 if(!sp&&rel<-6&&rel>-135*O&&ust<150&&p.yer&&B.vz&&(p.vx*d<-60||ot(b.x)<330))g.zip=1;
 if(p.ters>0&&z.ak>.7)[g.sag,g.sol]=[g.sol,g.sag];
 if(p.sers>0||benim)return;
 const bx=b.x+B.nx*.32,by=b.y+B.ny*.32,on_=t=>[bx+b.vx*t,Math.min(G-b.r,by+b.vy*t+.5*TOPYC*K.g*t*t)];
 if(sp){// özel şutu karşıla
  const v=Math.hypot(b.vx,b.vy)||1;if(rel>0&&rel<62+v*.078&&ust<150&&Math.random()<z.ak*dt*24)g.vur=1;if(b.y<G-210&&rel<270&&rel>0&&Math.random()<z.ak*.12)g.zip=1;if(p.tosB<=0&&rel>70&&rel<170&&ust<150&&z.ak>.85&&Math.random()<.01)g.tos=1;return}
 // vuruş: ayak topa .07 sn sonra değecek
 {const tm=B.tz<z.ak*.28,ts=tm?.1:.075,[qx,qy]=on_(ts),px=p.x+p.vx*ts,py=p.yer?p.y:p.y+p.vy*ts,hv=!p.yer,X=(qx-(px+d*50*O))*d,Y=(qy-(py-(hv?56:44)*O))*.82;
  if(B.vz&&p.vurT>.32&&Math.hypot(X,Y)<b.r+(tm?17:36)*O+z.no*.15){g.vur=p.on.vur?0:1;const eng=(o.x-p.x)*d;if(!hv&&eng>30&&eng<235&&B.tz<.25+z.ak*.4&&ot(b.x)<1010)g.zip=1}
  // röveşata: usta botlar top tepedeyken
  const hy=py-190*O;if(hv&&p.vurT>.32&&z.ak>=.5&&B.tz<z.ak*H.zip*.32&&(qx-px)*d>-80*O&&(qx-px)*d<85*O&&Math.abs(qy-hy)<b.r+38*O&&qy<py-140*O)g.vur=p.on.vur?0:1}
 // zıplama: kafanın topla buluşacağı an var mı
 if(p.yer&&(B.vz||B.teh)){for(const t of[.1,.16,.22,.28,.34]){const[qx,qy]=on_(t),px=p.x+clamp(p.vx,-mx,mx)*t,hy=p.y-114*O-(v0*t-.5*yc*t*t),X=(qx-px)*d;if(qy>p.y-172*O)continue;if(X>-34*O&&X<92*O&&Math.abs(qy-hy)<(b.r+44*O)&&Math.random()<(.18+z.ak*.5)*(.5+H.zip*.6)){g.zip=1;break}}}
 else if(!p.yer&&p.vy<0&&(p.y-114*O-b.y)>40)g.zip=1;// tepeye kadar basılı tut
 // tos: kurtarış, çalım bozma, kale önünde bitiriş
 if(B.at&&p.tosB<=0&&!p.on.tos){const kur=B.teh&&rel>40&&rel<330&&b.vx*d<-240&&ust<175,boz=(o.x-p.x)*d>40&&(o.x-p.x)*d<190&&om<120&&Math.abs(o.y-p.y)<90&&Math.random()<H.tos*.035,bit=rel>60&&rel<215&&ust>55&&ust<175&&ot(b.x)>820&&Math.random()<.08+H.tos*.1;if(kur&&Math.random()<.12||boz||bit)g.tos=1}
 if(B.gz&&!p.on.guc){g.guc=1;B.gz=0}}
