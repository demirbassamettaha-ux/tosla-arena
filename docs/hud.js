'use strict';
/* ================= MAÇ İÇİ GÖSTERGELER =================
   Üstte skor tablosu, altta güç yuvaları. Her şey tuvale 1280×720 ölçüsünde çizilir.
   Dil menüyle aynı: kalın lacivert kontur, parlak üst yarı, koyu dudak, konturlu dolgun yazı. */
const HI='#0a0f16',TKM=[['#86cbff','#2f8dff','#1756c4'],['#ff9d8c','#f5404f','#b01c38']],// kontur, takım renkleri (açık, ana, dudak)
 ALT_=['#ffe766','#ffb11c','#d9760c'],LCV=['#3f7583','#1e4552','#112c36'];
const HD={g:[0,0],gt:[9,9],en:[0,0],son:0};// sayı değişimi ve çubuk yumuşatma, yalnız görüntü
const tab_=(c,x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()};
// dolgun levha: gölge, kontur, dudak, yüz, parlaklık
const levha=(c,x,y,w,h,r,[u,a,d],o={})=>{const k=o.k??5,l=o.l??7;if(o.g!==0)tab_(c,x-k,y-k+(o.g||6),w+k*2,h+k*2,r+k,'rgba(8,14,56,.34)');tab_(c,x-k,y-k,w+k*2,h+k*2,r+k,HI);tab_(c,x,y,w,h,r,d);tab_(c,x,y,w,h-l,r,lgr(c,0,y,0,y+h-l,u,a));tab_(c,x+4,y+3,w-8,(h-l)*.4,Math.max(2,r-4),'rgba(255,255,255,.26)')};
// konturlu yazı; dolgun yazıda büyük harfin ortası satır ortasının biraz üstündedir, ona göre indirilir
const yz=(c,s,x,y,px,f='#fff',o={})=>txt(c,s,x,y+px*.06,px,f,{sc:HI,st:px*.2,...o});
const sigdir=(c,s,px,en)=>{c.font=`700 ${px}px ${FN}`;const w=c.measureText(s).width;return w>en?px*en/w:px};
// Portreler küçük tuvalde durur, dönüşümlü olarak birkaç karede bir yenilenir
const PR=[cvsG(1,1),cvsG(1,1)];let PF=0;
function portre(c,p,k,x,y,r){const m=c.getTransform(),q=Math.hypot(m.a,m.b),w=Math.ceil(r*2.7*q),h=Math.ceil(r*3*q),R=PR[k],[v,g]=R,d=p.dir;
 if(v.width!=w||v.height!=h||R.i!=p.i||(PF+k*3)%6==0){if(v.width!=w||v.height!=h)boyG(v,w,h);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(q,0,0,q,w/2,h-r*q-2*q);g.save();g.beginPath();g.rect(-r*1.35,-r*2,r*2.7,r*2);g.arc(0,0,r-2,0,Math.PI);g.clip();
  R.i=drawChar(g,p.i,d*2,r*1.92,r/98,d,{...idle(M.t,p.i),hx:0,bl:p.P.bl,lo:p.P.lo,br:p.P.br,ce:p.P.ce,gx:p.P.gx,gy:p.P.gy,tint:p.P.tint,eq:p.P.eq},M.t)?p.i:-1;g.restore()}
 c.drawImage(v,x-w/q/2,y-(h/q-r-2),w/q,h/q)}
const tusK=(c,s,x,y,o=1)=>{c.font=`700 18px ${FN}`;const w=Math.max(25,c.measureText(s).width+13);c.globalAlpha=o;tab_(c,x-w/2-3,y-13,w+6,29,9,HI);tab_(c,x-w/2,y-10,w,23,6.5,'#a3b9e6');tab_(c,x-w/2,y-10,w,19,6.5,'#fff');txt(c,s,x,y+.8,18,'#142463',{st:0});c.globalAlpha=1};
// telefonda tabela üç karede bir ara tuvale çizilir; sayı zıplarken her karede
const SO={a:null,n:0,m:null};
// geniş telefonda tabela biraz büyür; altındaki yazılar SKZ kadar aşağı iner
let SKZ=0;
function skorH(c){if(!TEL)return skor(c);const q0=c.getTransform().a,z=vw>vh?clamp((cv.width/q0/2-110)/548,1,1.22):1,q=q0*z,w=Math.ceil(1200*q),h=Math.ceil(132*q);
 if(!SO.a||SO.a[0].width!=w||SO.a[0].height!=h){SO.a=cvsG(w,h);SO.n=0}if(SO.m!=M){SO.m=M;SO.n=0}
 const[A_,x]=SO.a;if(!(SO.n++%5)||Math.min(HD.gt[0],HD.gt[1])<.8||M.p.some((p,i)=>p.gol!=HD.g[p.dir>0?0:1])){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.setTransform(q,0,0,q,-40*q,8*q);skor(x)}SKZ=118*(z-1);c.drawImage(A_,640-600*z,-8,1200*z,132*z)}
function skor(c){PF++;const m=M,T=12,dt=clamp(m.t-HD.son,0,.05);HD.son=m.t;
 for(const p of m.p){const k=p.dir>0?0:1,s=p.dir,R=TKM[k],X=u=>640-s*u,sol=(a,b)=>Math.min(X(a),X(b));HD.en[k]=lerp(HD.en[k],p.arm>0?p.arm/6:p.en/100,Math.min(1,dt*9+.02));if(HD.g[k]!=p.gol){if(p.gol>HD.g[k])HD.gt[k]=0;HD.g[k]=p.gol}HD.gt[k]+=Math.max(dt,.008);
  const dolu=p.en>=100||p.arm>0,rc=GUC[p.ch.guc][0],f=HD.en[k];
  // isim ve enerji: koyu, yarı saydam yatak üstünde
  tab_(c,sol(164,520),T+2,356,56,18,'rgba(12,23,71,.5)');
  const ad=(AG.on&&m.adlar?m.adlar[k]:m.ad2&&k?m.ad2:p.ch.ad).toLocaleUpperCase('tr'),al=s>0?'left':'right';yz(c,ad,X(446),T+17,sigdir(c,ad,27,256),'#fff',{al});
  const ew=252,ex=sol(184,184+ew),ey=T+33,eh=17,yon=s>0?ex:ex+ew;tab_(c,ex-4,ey-4,ew+8,eh+8,12.5,HI);tab_(c,ex,ey,ew,eh,8.5,'#1b2f7d');
  if(f>.02){const w=Math.max(eh,ew*f),bx=s>0?ex:ex+ew-w;tab_(c,bx,ey,w,eh,8.5,dolu?lgr(c,0,ey,0,ey+eh,'#ffffff',[.4,rc],[1,rc]):lgr(c,0,ey,0,ey+eh,'#ffe766','#ff9f14'));tab_(c,bx+4,ey+2.5,w-8,5,2.5,'rgba(255,255,255,.6)');
   if(dolu&&!RM){const q=(m.t*1.1%1.5)/1.5,g=26,x0=bx+q*(w-g);c.globalAlpha=.7*Math.sin(q*Math.PI);tab_(c,x0,ey,g,eh,8.5,'#fff');c.globalAlpha=1}}
  if(dolu)yz(c,p.arm>0?'TOPA DOKUN':'HAZIR',ex+ew/2,ey+eh/2,17,'#fff',{st:4.5});else{c.fillStyle='rgba(12,23,71,.45)';for(let i=1;i<4;i++)c.fillRect(yon+s*ew*i/4-1.5,ey+2,3,eh-4)}
  // portre: takım renginde yuvarlak çerçeve
  const px_=X(498),py=T+34,r=37,b=dolu&&!RM?1+.03*Math.sin(m.t*9):1;if(dolu){oval(c,px_,py,(r+15)*b,(r+15)*b);c.fillStyle=hexA(rc,.55);c.fill()}
  oval(c,px_,py+5,r+11,r+11);c.fillStyle='rgba(8,14,56,.34)';c.fill();oval(c,px_,py,r+11,r+11);c.fillStyle=HI;c.fill();oval(c,px_,py,r+6.5,r+6.5);c.fillStyle=lgr(c,0,py-r,0,py+r,...R);c.fill();oval(c,px_,py,r+1,r+1);c.fillStyle='#fff';c.fill();oval(c,px_,py,r-2,r-2);c.fillStyle=rgr(c,px_,py-6,r*1.2,'#fff',[.3,R[0]],[1,R[1]]);c.fill();
  portre(c,p,k,px_,py,r-1);
  // durum: karşı güç altında kalan süre
  let n=0;for(const[v,q]of[[p.buy,'#ff8ad2'],[p.kuc,'#c08aff'],[p.ters,'#a8ec4a'],[p.don,'#7fdcff']]){const t=v&&v.t!=null?v.t:v;if(!(t>0))continue;const x=X(566),y=T+18+n*36;n++;oval(c,x,y,17,17);c.fillStyle=HI;c.fill();oval(c,x,y,13,13);c.fillStyle=q;c.fill();yz(c,Math.ceil(t),x,y,20,'#fff',{st:5})}
  // skor kutusu: gol olunca büyüyüp oturur, sayı yukarı kayar
  const g=HD.gt[k],yk=clamp(1-g/.55,0,1),z=RM?1:1+.2*Math.sin(clamp(g/.5,0,1)*Math.PI);c.save();c.translate(X(121),T+30);c.scale(z,z);levha(c,-40,-34,80,66,17,R);if(yk>0){c.globalAlpha=yk*.85;tab_(c,-40,-34,80,66,17,'#fff');c.globalAlpha=1}
  if(g<.45){c.save();c.beginPath();c.rect(-40,-34,80,66);c.clip();const e=1-(1-g/.45)**3;yz(c,Math.max(0,p.gol-(m.golN?.n||1)),0,-2+66*e,54);yz(c,p.gol,0,-2-66*(1-e),54);c.restore()}else yz(c,p.gol,0,-2,54);c.restore()}
 // süre
 const az=m.sure<=10&&!m.altin&&m.hal!='bitti';levha(c,571,T-6,138,70,19,az?TKM[1]:m.altin?ALT_:LCV,{l:8});
 if(m.altin){yz(c,'ALTIN',640,T+14,29,'#fff');yz(c,'GOL',640,T+41,29,'#fff')}else if(m.sure>900)yz(c,'ANTRENMAN',640,T+26,21,'#ffe766');else{const n=Math.ceil(m.sure),b=az?1+.13*Math.max(0,Math.sin((1-m.sure%1)*Math.PI)):1;c.save();c.translate(640,T+26);c.scale(b,b);yz(c,`${n/60|0}:${String(n%60).padStart(2,'0')}`,0,0,46,az?'#fff':'#ffe766');c.restore()}
 const K=KRL[m.kural];if(K){const s=K.ad+(K.son2&&m.sure<=20&&!m.altin?'  ×2':'');c.font=`700 20px ${FN}`;const w=c.measureText(s).width/2+15;levha(c,640-w,T+75,w*2,26,12,[K.c,K.c,HI],{k:4,l:3,g:0});yz(c,s,640,T+87,20)}
}

/* --- alt yuvalar: özel şut, üç güç, tos --- */
function yuva(c,x,y,r,o){const{ic,f=1,hz,rc,tus,say,ak=0,sn}=o;c.save();c.translate(x,y);const k=1+ak*.45+(hz&&o.hizli&&!RM?.035*Math.sin(M.t*o.hizli):0);c.scale(k,k);
 oval(c,0,6,r+8,r+8);c.fillStyle='rgba(8,14,56,.36)';c.fill();oval(c,0,0,r+8,r+8);c.fillStyle=HI;c.fill();oval(c,0,0,r+4,r+4);c.fillStyle=hz?rc?'#fff':'#dbe8ff':'#5b6fa8';c.fill();if(f<1){c.beginPath();c.arc(0,0,r+2.2,-Math.PI/2,-Math.PI/2+TAU*f);c.lineWidth=4.5;c.lineCap='round';c.strokeStyle=o.fc||'#ffd637';c.stroke()}
 oval(c,0,0,r,r);c.fillStyle=HI;c.fill();ic(c,r-.5);
 if(f<1||!hz){oval(c,0,0,r,r);c.fillStyle=`rgba(12,23,71,${o.sol??.55})`;c.fill()}
 oval(c,0,-r*.46,r*.62,r*.34);c.fillStyle='rgba(255,255,255,.24)';c.fill();
 if(sn)yz(c,sn,0,0,r*1.05,'#fff',{st:r*.26});if(say!=null)yz(c,'×'+say,r*.78,r*.74,21,say?'#ffe766':'#ff9d8c',{st:5.5});if(tus)tusK(c,tus,0,-r-10,hz?1:.75);c.restore()}
const ozelIk=rc=>(c,r)=>{c.save();oval(c,0,0,r,r);c.clip();c.fillStyle=rgr(c,0,-r*.3,r*1.7,'#ffffff',[.35,rc],[1,HI]);c.fillRect(-r,-r,r*2,r*2);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;for(let i=0;i<9;i++){const a=i*TAU/9+M.t*.6;c.beginPath();c.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);c.lineTo(Math.cos(a)*r*1.1,Math.sin(a)*r*1.1);c.stroke()}c.restore();const b=ballTex(M.t*2),s=r*.62;c.drawImage(b,-s,-s,s*2,s*2)};
const tosIk=(c,r)=>{oval(c,0,0,r,r);c.fillStyle=lgr(c,0,-r,0,r,'#8feaff','#1f97ee');c.fill();c.strokeStyle='#fff';c.lineWidth=r*.2;c.lineCap=c.lineJoin='round';for(const o of[-.32,.18]){c.beginPath();c.moveTo(r*(o-.12),-r*.38);c.lineTo(r*(o+.24),0);c.lineTo(r*(o-.12),r*.38);c.stroke()}};
function gucHud(c){M.p.forEach((p,s)=>{const bn=p.kim=='k'&&(!AG.on||s==AG.ben),k=AG.on?0:s,tu=q=>bn&&!DK.on?tusAd(A.tus[k][q]):'',d=s?-1:1,y=674;if(DK.on)return;let x=s?W-54:54;const git_=v=>{x+=d*v};
  if(!bn&&M.mod!='on'&&!p.gucler.length)return;const rc=GUC[p.ch.guc][0],do_=p.en>=100||p.arm>0;
  if(bn){yuva(c,x,y,35,{sol:.3,ic:ozelIk(rc),f:p.arm>0?p.arm/6:p.en/100,hz:do_,rc:do_?rc:null,hizli:9,fc:do_?rc:'#ffc93a',tus:tu('guc')});if(do_){const w=p.arm>0?'TOPA DOKUN!':p.ch.gad.toLocaleUpperCase('tr');yz(c,w,s?W-14:14,y-80,27,p.arm>0?'#ffe766':'#fff',{al:s?'right':'left'})}git_(80)}else git_(-14);
  const r=bn?28:20,ara=bn?70:50;for(const[n,q]of p.gucler.entries()){const hz=q.cd<=0&&!(p.stoklu&&q.stok<1);yuva(c,x,y+(bn?6:10),r,{ic:(c,r)=>c.drawImage(gucIkon(q.id),-r*1.08,-r*1.08,r*2.16,r*2.16),f:q.cd>0?1-q.cd/q.cdm:1,hz,rc:bn?GR[(EKO&&EKO.db.getPower(q.id).category)||'attack'][0]:null,tus:tu('g'+n),say:bn&&p.stoklu?q.stok:null,ak:q.ak,sn:q.cd>0?Math.ceil(q.cd):0});git_(ara)}
  if(bn){const f=clamp(1-p.tosB/1.9,0,1);yuva(c,x-d*4,y+11,22,{ic:tosIk,f,hz:f>=1,tus:tu('tos')})}})}

/* --- maç anları --- */
// harfler tek tek yaylanarak iner; altta kalın kontur ve dudak, üstte parlak yüz
const harfler=(c,s,x,y,px,t,fill,o={})=>{c.font=`700 ${px}px ${FN}`;const L=[...s],w=L.map(h=>c.measureText(h).width+px*.03),T=w.reduce((a,b)=>a+b,0);let q=x-T/2;const yer=L.map((h,i)=>{const v=q+w[i]/2;q+=w[i];return v});for(const kat of[0,1,2])L.forEach((h,i)=>{const u=t-i*(o.ara||.045);if(u<=0)return;const e=Math.min(1,u*4.6),z=1-(1-e)**3,yay=e<1?0:Math.exp(-(u-.217)*7)*Math.sin((u-.217)*26)*.13,b=(e<1?1.8-.8*z:1)+yay,Y=y+(1-z)*-110+Math.sin(t*3.4-i*.7)*px*.018+(o.yay||0)*Math.pow((yer[i]-x)/T*2,2);c.save();c.translate(yer[i],Y);c.scale(b,b*(1-yay*.6));c.rotate((1-z)*(i%2?.35:-.35)+(o.yay?(yer[i]-x)/T*.16:0));if(kat==0)txt(c,h,0,px*.1,px,HI,{sc:HI,st:px*.24});else if(kat==1)txt(c,h,0,px*.045,px,o.alt||'#d9760c',{sc:o.alt||'#d9760c',st:px*.05});else txt(c,h,0,0,px,fill,{st:0});c.restore()})};
const ALTYZ=(c,h)=>lgr(c,0,-h*.38,0,h*.36,'#fffbd8',[.42,'#ffe14a'],[.46,'#ffc21f'],[1,'#ff9a14']),MAVYZ=(c,h)=>lgr(c,0,-h*.38,0,h*.36,'#ffffff',[.44,'#e6f3ff'],[.48,'#b5dbff'],[1,'#8cc6ff']);
// yazının arkasında açılan ışınlar
const isin=(c,x,y,r,a,t,k='#ffe14a')=>{if(RM||a<=0)return;c.beginPath();for(let i=0;i<12;i++){const q=i/12*TAU+t*.5;c.moveTo(x,y);c.lineTo(x+Math.cos(q)*r,y+Math.sin(q)*r);c.lineTo(x+Math.cos(q+.26)*r,y+Math.sin(q+.26)*r);c.closePath()}c.fillStyle=rgr(c,x,y,r,hexA(k,.7*a),[.5,hexA(k,.3*a)],[1,hexA(k,0)]);c.fill()};
function hudCiz(c){const m=M;if(ekran=='son')return;
 // son on saniye: ekranın iki yanı kızarır
 if(!m.altin&&m.sure<=10&&!RM&&m.hal=='oyun'){const a=.3*Math.max(0,Math.sin((1-m.sure%1)*Math.PI));const q=c.getTransform(),l=-q.e/q.a-4,r=l+cv.width/q.a+8;c.fillStyle=lgr(c,l,0,l+240,0,`rgba(245,64,79,${a})`,'rgba(245,64,79,0)');c.fillRect(l,-900,240,2600);c.fillStyle=lgr(c,r-240,0,r,0,'rgba(245,64,79,0)',`rgba(245,64,79,${a})`);c.fillRect(r-240,-900,240,2600)}
 if(m.hal!='giris'||m.ht>0){skorH(c);if(!m.bildi&&!m.sine)gucHud(c)}
 if(m.sine){// özel şut anı: karakter kuşağa girer, şutun adı yanında patlar
  const p=m.sine.p,q=m.sine.t,rc=GUC[p.ch.guc][0],d=p.dir,e=1-(1-Math.min(1,q*4.5))**3,o=q>.62?(q-.62)*7:0,cx=640-d*400;c.save();c.translate(-d*(1-e)*1500+d*o*1500,SKZ);c.fillStyle=HI;c.fillRect(-500,132,2300,214);c.fillStyle='#ffd637';c.fillRect(-500,139,2300,200);c.fillStyle=HI;c.fillRect(-500,148,2300,182);c.save();c.beginPath();c.rect(-500,153,2300,172);c.clip();c.fillStyle=lgr(c,0,153,0,325,rc,[1,'#1c3a9a']);c.fillRect(-500,153,2300,172);isin(c,cx,250,1700,.75,q*3,'#ffffff');c.restore();
  drawChar(c,p.i,cx,392,1.26,d,{...idle(q*2,p.i),eq:p.P.eq,ha:-.06,bl:.25,lag:-.9,br:-.6,kz:1.1,ce:.8},q*3);sus(c,p.ch,cx,392,1.22,q*3,d);
  const ad=p.ch.gad.toLocaleUpperCase('tr'),px=sigdir(c,ad,88,760),z=RM?1:1+Math.max(0,.24-q)*2.6;c.translate(640+d*110,240);c.scale(z,z);txt(c,ad,0,px*.15,px,HI,{sc:HI,st:px*.24});txt(c,ad,0,px*.06,px,ALTYZ(c,px),{st:0});c.restore()}
 if(m.hal=='giris'){// karşılaşma levhaları ve geri sayım
  const e=1-(1-clamp(m.ht*4,0,1))**3,o=clamp((m.ht-1.2)*4,0,1)**2;for(const p of m.p){const k=p.dir>0?0:1,s=p.dir,x=X=>640-s*X,al=s>0?'right':'left',ad=(AG.on&&m.adlar?m.adlar[k]:m.ad2&&k?m.ad2:p.ch.ad).toLocaleUpperCase('tr');c.save();c.translate(-s*(1-e+o)*720,SKZ);levha(c,Math.min(x(46),x(520)),122,474,92,26,TKM[k],{k:7,l:10,g:9});yz(c,ad,x(76),153,sigdir(c,ad,44,410),'#fff',{al});yz(c,p.ch.gad,x(76),187,24,'#ffe766',{al,st:5.5});c.restore()}
  if(o<1){const z=1-o;c.save();c.translate(640,168+SKZ);c.scale(e*z,e*z);levha(c,-34,-34,68,68,34,ALT_,{k:7,l:8,g:0});yz(c,'VS',0,-4,34);c.restore()}
  const n=3-Math.floor(m.ht/.5),q=(m.ht%.5)/.5,s_=1.8-.8*(1-(1-Math.min(1,q*4))**3);if(n>0){c.save();c.translate(640,392);isin(c,0,0,330,1-q,m.ht*2);c.globalAlpha=1-Math.max(0,q-.72)*3.2;c.scale(s_,s_);txt(c,n,0,26,210,HI,{sc:HI,st:46});txt(c,n,0,12,210,'#d9760c',{sc:'#d9760c',st:8});txt(c,n,0,2,210,ALTYZ(c,210),{st:0});c.restore()}}
 if(m.hal=='oyun'&&m.ht<.6&&m.t<3.4){c.globalAlpha=Math.min(1,(.6-m.ht)*5);harfler(c,'BAŞLA!',640,372,158,m.ht+.06,MAVYZ(c,158),{alt:'#2f7fe6',ara:.02,yay:22});c.globalAlpha=1}
 if(m.hal=='gol'&&m.ht>.22){const q=m.ht-.22,T=(m.tkr?TKG:1.9)-.22,r=m.golc,g=m.golN||{},R=TKM[r.dir>0?0:1],cik=clamp((q-(T-.2))*5,0,1);c.save();c.translate(640,276-cik*40);c.globalAlpha=1-cik;isin(c,0,0,560,clamp(1.3-q,0,1)*(1-cik),q);
  harfler(c,'GOOOL!',0,0,208,q,ALTYZ(c,208),{yay:34});const e=clamp((q-.26)*4.4,0,1),z=e<=0?0:1-(1-e)**3+Math.sin(e*Math.PI)*.12;if(z>0){const t1=r.ch.ad.toLocaleUpperCase('tr'),t2=GOLT[g.tip]||(g.uz?'Uzaktan':''),t3=[t2,g.n>1?'Çift sayılır':'',g.kmh?g.kmh+' km/sa':''].filter(Boolean).join('  •  ');c.font=`700 40px ${FN}`;const w1=c.measureText(t1).width;c.font=`700 26px ${FN}`;const w=Math.max(w1,c.measureText(t3).width)/2+40,h=t3?92:62;c.translate(0,176);c.scale(z,z);levha(c,-w,-h/2,w*2,h,26,R,{k:7,l:10,g:9});yz(c,t1,0,t3?-20:-5,40);if(t3)yz(c,t3,0,18,26,'#ffe766',{st:6})}c.restore()}
 if(m.hal=='bitti'&&!m.bildi)harfler(c,'MAÇ BİTTİ',640,290,146,m.ht,MAVYZ(c,146),{alt:'#2f7fe6',ara:.03,yay:26})}
