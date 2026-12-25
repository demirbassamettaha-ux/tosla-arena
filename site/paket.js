'use strict';
/* ================= PAKET YIRTMA =================
   Folyo paketin üst dikişi parmakla ya da fareyle yırtılır. Kopan şerit parmağın önünde kıvrılıp öne döner: dar dilimlere bölünür, her dilim eğrinin o noktasındaki açıyla çizilir.
   İki tuval vardır: #acA ağzın içi (kartların arkasında), #acP paketin önü (kartların önünde). Kartlar aradan çıkar. Ölçüler paketin ortasına göre, yön p: 0 yırtmanın başladığı kenar, 1 öbür kenar. */
const PA={on:0},PAV=.125,PAN=150;
const paMask=(k,h,f)=>{const m=document.createElement('canvas'),x=m.getContext('2d');m.width=k.width;m.height=h;x.drawImage(k,0,0);x.globalCompositeOperation='source-in';f(x,m.width,h);return m};
function paDokuAl(k){const h=Math.ceil(k.height*(PAV+.09));PA.d=k;PA.kara=paMask(k,h,(x,w)=>{x.fillStyle='#050912';x.fillRect(0,0,w,h)});PA.ak=paMask(k,h,(x,w)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h)});
 // folyonun arkası: gümüş, dikiş olukları
 PA.arka=paMask(k,h,(x,w)=>{x.fillStyle=lgr(x,0,0,w,h,'#eef3fa',[.3,'#aeb9ca'],[.55,'#f6f9fd'],[.8,'#9aa6ba'],[1,'#dfe6f0']);x.fillRect(0,0,w,h);x.globalCompositeOperation='source-atop';const a=k.height*.105;for(let y=k.height*.02;y<a;y+=k.height*.0145){x.fillStyle='rgba(40,54,84,.3)';x.fillRect(0,y,w,k.height*.004);x.fillStyle='rgba(255,255,255,.7)';x.fillRect(0,y+k.height*.004,w,k.height*.003)}})}
function paOlc(){const w=innerWidth,h=innerHeight,o=PA.d.width/PA.d.height;PA.e=Math.min(TEL?1.5:2,devicePixelRatio||1);PA.ph=Math.min(h*.66,w*.74/o);PA.pw=PA.ph*o;PA.w=w;PA.h=h;
 for(const id of['acA','acP']){const c=$(id);c.width=w*PA.e;c.height=h*PA.e}}
/** doku(): paketin resmi (yalnız paket, taşan ışık yok). renk: ağızdan taşan ışık. dagit(ağız): kartlar çıkarken, bitti(): paket gidince */
function paBasla(o){Object.assign(PA,{on:1,st:'bekle',f:0,hd:0,hiz:0,yon:1,o,t0:performance.now(),t:performance.now(),ts:0,agz:0,x:0,y:0,z:1,egim:0,kal:0,ser:null,pr:[],tut:null,sal:0,isk:0,yen:0,J:new Float32Array(PAN+1),oto:0,ip:'',don:1});
 paDokuAl(o.doku());paOlc();let g=0;for(let i=0;i<=PAN;i++){g=g*.72+(Math.random()-.5)*.011;PA.J[i]=PAV+g+(i%2?.0022:-.0022)}
 for(const c of[$('acA'),$('acP')])c.hidden=false;const n=PA.no=(PA.no||0)+1,don_=t=>{if(!PA.on||ekran!='ac'||PA.no!=n){if(PA.no==n){PA.on=0;paSesBit()}return}paAdim(t);requestAnimationFrame(don_)};requestAnimationFrame(don_)}
const paYer=e=>{const l=(e.clientX-(PA.w/2+PA.x))/PA.pw+.5;return PA.yon>0?l:1-l};
function paOto(){if(!PA.on||PA.oto||PA.st!='bekle'&&PA.st!='yirt')return;PA.oto=1;PA.st='yirt';PA.tut=null;paSesAc()}
/* --- girdi --- */
{const c=$('acP');
 c.onpointerdown=e=>{if(!PA.on||PA.oto||PA.st!='bekle'&&PA.st!='yirt')return;sesAc();try{c.setPointerCapture(e.pointerId)}catch{}PA.tut={id:e.pointerId,x:e.clientX,y:e.clientY,p0:null,f0:PA.f};PA.sal=1;paHisir(.5)};
 c.onpointermove=e=>{const q=PA.tut;if(!q||q.id!=e.pointerId)return;
  if(q.p0==null){const dx=e.clientX-q.x;if(Math.abs(dx)<7)return;if(PA.st=='bekle'){PA.yon=dx>0?1:-1;PA.st='yirt'}q.p0=clamp(paYer({clientX:q.x}),0,1);q.f0=PA.f;q.k=(1-q.f0)/Math.max(.34,1-q.p0);paSesAc()}
  PA.hd=clamp(Math.max(PA.hd,q.f0+(paYer(e)-q.p0)*q.k),0,1);q.sy=e.clientY};
 c.onpointerup=c.onpointercancel=e=>{if(PA.tut?.id==e.pointerId)PA.tut=null};
 c.onclick=e=>{if(e.detail===0)paOto()};// oyun kolu ve klavye
 c.onkeydown=e=>{if(e.code=='Enter'||e.code=='Space'){e.preventDefault();paOto()}}}
addEventListener('resize',()=>{if(PA.on)paOlc()});
/* --- ses: folyo hışırtısı parmağın hızıyla açılır, üstüne tek tek çıtırtı biner --- */
let paG=null;
function paHam(n,f){const b=ac.createBuffer(1,n*ac.sampleRate|0,ac.sampleRate),d=b.getChannelData(0);f(d,ac.sampleRate);return b}
function paTampon(){if(PA.bf&&PA.bfA==ac)return;PA.bfA=ac;PA.bf={
 his:paHam(1.6,(d,s)=>{let g=.4,h=.4,o=0;for(let i=0;i<d.length;i++){if(i%90==0)h=.15+Math.random()**2.2*1.1;g+=(h-g)*.03;const n=Math.random()*2-1;d[i]=(n-o*.75)*g*.55;o=n}}),
 cit:paHam(1.3,(d,s)=>{for(let i=0;i<d.length;){const L=30+Math.random()*190,v=.25+Math.random()**2*.9;for(let j=0;j<L&&i+j<d.length;j++)d[i+j]+=(Math.random()*2-1)*v*Math.exp(-j/L*5);i+=L+Math.random()**2*s*.03|0}}),
 kop:paHam(.42,(d,s)=>{for(let i=0;i<d.length;i++){const t=i/s,k=Math.random()<.035?2.2:1;d[i]=(Math.random()*2-1)*Math.min(1,t*160)*Math.exp(-t*9.5)*.8*k}})}}
function paCal(n,v,p,fr,q=.7){if(!ac||!efG)return null;paTampon();const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=PA.bf[n];s.playbackRate.value=p;f.type='bandpass';f.frequency.value=fr;f.Q.value=q;g.gain.value=v;s.connect(f).connect(g).connect(efG);return{s,f,g}}
function paSesAc(){if(paG||!ac)return;const a=paCal('his',0,1,3400),b=paCal('cit',0,1,5200,.5);if(!a)return;for(const q of[a,b]){q.s.loop=true;q.s.start(0,Math.random())}paG=[a,b]}
function paSesHiz(v){if(!paG)return;const t=ac.currentTime,[a,b]=paG;a.g.gain.setTargetAtTime(Math.min(.8,v*.42),t,.028);b.g.gain.setTargetAtTime(v>.05?Math.min(1.5,.35+v*.55):0,t,.02);a.f.frequency.setTargetAtTime(2500+Math.min(3,v)*900,t,.05);b.s.playbackRate.setTargetAtTime(.75+Math.min(3,v)*.28,t,.05)}
function paSesBit(){if(!paG)return;const t=ac.currentTime;for(const q of paG){q.g.gain.setTargetAtTime(0,t,.03);q.s.stop(t+.3)}paG=null}
function paHisir(v){const q=paCal('cit',v,.7+Math.random()*.4,3000);if(!q)return;q.s.start(0,Math.random()*.9,.16);q.g.gain.setTargetAtTime(0,ac.currentTime+.09,.03)}
function paKopus(){const a=paCal('kop',1.5,1,2600,.45),b=paCal('kop',.8,.55,900,.6);if(a){a.f.frequency.exponentialRampToValueAtTime(1200,ac.currentTime+.35);a.s.start();b.s.start()}}
/* --- akış --- */
function paAdim(t){const dt=Math.min(.05,(t-PA.t)/1000);PA.t=t;PA.ts+=dt;const f0=PA.f,yum=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k));
 if(PA.yen<2&&PA.st=='bekle'&&t-PA.t0>[350,1400][PA.yen]){PA.yen++;paDokuAl(PA.o.doku())}// karakter resmi sonradan inmiş olabilir
 if(PA.st=='yirt'){if(PA.oto)PA.hd=Math.min(1,PA.hd+dt*(RM?6:1.25+.5*Math.sin(PA.ts*17)));if(PA.hd>.9)PA.hd=1;PA.f=yum(PA.f,PA.hd,PA.oto?30:19);if(PA.hd-PA.f<.004)PA.f=PA.hd}
 const v=(PA.f-f0)/Math.max(.004,dt);PA.hiz=yum(PA.hiz,v,16);
 if(PA.st=='yirt'){paSesHiz(PA.hiz);const q=PA.tut,ky=q&&q.sy!=null?clamp((PA.h/2+PA.y-PA.ph*(.5-PAV)-q.sy)/PA.ph,-.25,.45):.1;PA.kal=yum(PA.kal,ky,9);PA.egim=yum(PA.egim,PA.yon*(Math.min(1.4,PA.hiz)*.045+(q?.02:0)),8);
  // yırtık çizgisi parmağın yüksekliğini biraz izler
  const a=Math.floor(f0*PAN),b=Math.floor(PA.f*PAN);if(q)for(let i=a+1;i<=PAN;i++)PA.J[i]-=clamp(ky-.05,-.1,.1)*.0016*(b-a);for(let i=0;i<=PAN;i++)PA.J[i]=clamp(PA.J[i],PAV-.022,PAV+.05);
  if(v>.12)for(let i=0;i<(TEL?1:2);i++)if(Math.random()<.55)paKirinti(1);
  if(navigator.vibrate&&TEL&&b>>4!=a>>4)try{navigator.vibrate(7)}catch{}
  if(PA.f>=1)paTam()}
 else PA.egim=yum(PA.egim,PA.st=='bekle'?Math.sin(PA.ts*1.7)*.012:0,6);
 PA.sal=yum(PA.sal,0,7);PA.isk=yum(PA.isk,0,2.6);
 if(PA.st=='acik'){PA.ta+=dt;const u=clamp((PA.ta-(RM?0:.42))/(RM?.05:.5),0,1),k=u*u*(3-2*u),y=PA.h*(PA.w>PA.h?.31:.2);PA.agz=yum(PA.agz,1,10);PA.y=y*k;PA.z=1-.14*k;
  if(u>=1&&!PA.ver){PA.ver=1;PA.cik=PA.ta+PA.o.dagit({x:PA.w/2+PA.x,y:PA.h/2+PA.y-PA.ph*(.5-PAV)*PA.z,w:PA.pw*PA.z,h:PA.ph*PA.z})/1000}
  if(PA.ver&&PA.ta>PA.cik){PA.gv=(PA.gv||0)+dt*3400;PA.dus=(PA.dus||0)+PA.gv*dt;PA.y=y+PA.dus;PA.egim+=dt*.5*PA.yon;if(PA.dus>PA.h){PA.on=0;for(const c of[$('acA'),$('acP')])c.hidden=true;PA.o.bitti();return}}}
 if(PA.ser){const s=PA.ser;s.vy+=1500*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=s.vr*dt;if(s.y>PA.h*1.4)PA.ser=null}
 for(const p of PA.pr){p.t+=dt;p.vy+=p.g*dt;p.vx*=1-dt*1.6;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt}PA.pr=PA.pr.filter(p=>p.t<p.s);
 paCiz()}
function paKirinti(g){const[x,y]=paNok(PA.f),a=Math.random();PA.pr.push({x:PA.w/2+PA.x+x,y:PA.h/2+PA.y+y,vx:(Math.random()-.5)*230-PA.yon*60*g,vy:-60-Math.random()*200*g,g:620,r:Math.random()*6,vr:(Math.random()-.5)*16,t:0,s:.5+Math.random()*.6,b:2+Math.random()*4.5,c:a<.4?'#fff':a<.7?'#c3cede':PA.o.renk})}
function paTam(){PA.f=1;PA.st='acik';PA.ta=0;PA.ver=0;PA.gv=PA.dus=0;PA.isk=1;PA.tut=null;paSesBit();paKopus();PA.ser={x:0,y:0,r:0,vx:PA.yon*(210+Math.random()*120),vy:-560,vr:PA.yon*2.1};
 for(let i=0;i<(TEL?16:30);i++){const f=PA.f;PA.f=Math.random();paKirinti(1.5);PA.f=f}if(navigator.vibrate&&TEL)try{navigator.vibrate(28)}catch{}PA.o.yirtildi?.()}
/* --- çizim --- */
const paJ=p=>{const i=clamp(p,0,1)*PAN,a=Math.floor(i);return PA.J[a]+((PA.J[a+1]??PA.J[a])-PA.J[a])*(i-a)},paX=p=>PA.yon*(p-.5)*PA.pw,paNok=p=>[paX(p),(paJ(p)-.5)*PA.ph];
// ağız açıklığı: ortada en geniş
const paAgz=p=>Math.pow(Math.sin(Math.PI*clamp(PA.f?p/PA.f:0,0,1)),.75)*PA.pw*(PA.f<1?.03*Math.min(1,PA.f*2):.035+.085*PA.agz);
function paDur(c){const x=c.getContext('2d'),e=PA.e,r=PA.egim+PA.sal*Math.sin(PA.ts*46)*.012,k=Math.cos(r)*PA.z*e,s=Math.sin(r)*PA.z*e;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);const m=[k,s,-s,k,(PA.w/2+PA.x)*e,(PA.h/2+PA.y+(PA.st=='bekle'?Math.sin(PA.ts*2)*5:0))*e];x.setTransform(...m);return[x,m]}
function paCiz(){const W=PA.pw,H=PA.ph,f=PA.f,Y=PA.yon,N=Math.max(2,Math.ceil(f*PAN));
 // arka tuval: ışık ve ağzın içi
 const[a]=paDur($('acA'));a.globalCompositeOperation='lighter';gl_(a,PA.o.renk,0,0,H*.72,.26+.07*Math.sin(PA.ts*2)+PA.isk*.5);a.globalCompositeOperation='source-over';
 if(f>0){a.beginPath();for(let i=0;i<=N;i++){const p=f*i/N;a.lineTo(paX(p),(paJ(p)-.5)*H-paAgz(p)*.42)}for(let i=N;i>=0;i--){const p=f*i/N;a.lineTo(paX(p),(paJ(p)-.5)*H+paAgz(p)+4)}a.closePath();const y=(PAV-.5)*H;a.fillStyle=lgr(a,0,y-W*.05,0,y+W*.12,'#b9c5d8',[.3,'#5d6a80'],[1,'#0c1220']);a.fill();a.lineWidth=1.6;a.strokeStyle='#0c121e';a.stroke();
  if(PA.st=='acik'){a.save();a.clip();a.globalCompositeOperation='lighter';gl_(a,PA.o.renk,0,y+W*.07,W*.5,.9*PA.agz);a.restore()}}
 // ön tuval: gövde
 const[x,m]=paDur($('acP')),yol=()=>{x.beginPath();if(f>0)for(let i=0;i<=N;i++){const p=f*i/N;x.lineTo(paX(p),(paJ(p)-.5)*H+paAgz(p))}else x.moveTo(paX(0),-H/2-9);if(f<1){x.lineTo(paX(f),-H/2-9);x.lineTo(paX(1)+Y*9,-H/2-9)}x.lineTo(paX(1)+Y*9,H/2+9);x.lineTo(paX(0)-Y*9,H/2+9);x.closePath()};
 if(!TEL){x.shadowColor='rgba(4,10,16,.5)';x.shadowBlur=26*PA.e;x.shadowOffsetY=16*PA.e;x.fillStyle='#0a1220';x.fillRect(-W*.4,-H*.3,W*.8,H*.74);x.shadowColor='transparent';x.shadowBlur=x.shadowOffsetY=0}
 x.save();yol();x.clip();x.imageSmoothingQuality='high';x.drawImage(PA.d,-W/2,-H/2,W,H);
 if(f>0){// dudağın altında gölge kıvrım, yırtığın ucunda gerilme çizgileri
  x.globalCompositeOperation='source-atop';x.lineJoin='round';for(const[o,l,c]of[[W*.035,W*.035,'rgba(6,12,24,.2)'],[W*.014,W*.012,'rgba(255,255,255,.4)']]){x.beginPath();for(let i=0;i<=N;i++){const p=f*i/N;x.lineTo(paX(p),(paJ(p)-.5)*H+paAgz(p)+o)}x.lineWidth=l;x.strokeStyle=c;x.stroke()}
  if(f<1){const[u,v]=paNok(f),g=.35+Math.min(1,PA.hiz)*.65;x.lineCap='round';for(let i=0;i<8;i++){const q=.12+i*.3+Math.sin(i*7)*.07,l=W*(.13+.09*Math.abs(Math.sin(i*4.3)))*(.7+g*.5);x.beginPath();x.moveTo(u+Y*Math.cos(q)*5,v+Math.sin(q)*5);x.quadraticCurveTo(u+Y*Math.cos(q+.12)*l*.6,v+Math.sin(q+.12)*l*.6,u+Y*Math.cos(q)*l,v+Math.sin(q)*l);x.lineWidth=i%2?2.4:1.5;x.strokeStyle=i%2?`rgba(8,14,28,${.3*g})`:`rgba(255,255,255,${.75*g})`;x.stroke()}}
  x.globalCompositeOperation='source-over'}
 x.restore();
 if(f>0){x.beginPath();for(let i=0;i<=N;i++){const p=f*i/N;x.lineTo(paX(p),(paJ(p)-.5)*H+paAgz(p))}x.lineJoin='round';x.lineWidth=3.4;x.strokeStyle='rgba(12,18,32,.75)';x.stroke();x.lineWidth=1.9;x.strokeStyle='#f7fbff';x.stroke()}
 if(f>0&&PA.st!='acik')paSerit(x,m);else if(PA.ser){const s=PA.ser,e=PA.e,c=Math.cos(s.r)*e,n=Math.sin(s.r)*e;paSerit(x,[c,n,-n,c,(PA.w/2+s.x+paX(1)*.6)*e,(PA.h/2+s.y-H*(.5-PAV/2))*e],-paX(1)*.6,H*(.5-PAV/2))}
 if(PA.st=='bekle')paIpucu(x);
 x.setTransform(PA.e,0,0,PA.e,0,0);for(const p of PA.pr){x.save();x.globalAlpha=clamp((p.s-p.t)*4,0,1);x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.t*13+p.r));x.fillStyle=p.c;x.beginPath();x.moveTo(-p.b,-p.b*.4);x.lineTo(p.b*.8,-p.b*.6);x.lineTo(p.b*.3,p.b*.7);x.closePath();x.fill();x.restore()}
 if(PA.isk>.02){x.globalCompositeOperation='lighter';gl_(x,'#ffffff',PA.w/2,PA.h/2+PA.y-H*(.5-PAV)*PA.z,W*(1.5-PA.isk*.5),PA.isk*.75);x.globalCompositeOperation='source-over'}}
// kopan şerit: yırtığın ucundan geriye doğru yürür, açı arttıkça öne kıvrılır ve arkası görünür
function paSerit(x,m,ox=0,oy=0){const W=PA.pw,H=PA.ph,Y=PA.yon,T=PA.d,f=PA.f,n=Math.max(2,Math.ceil(f*W/(TEL?6:4))),dp=f/n,ds=dp*W,R=W*.17,kv=Math.min(1,f*5),lf=.16+PA.kal*1.1+(PA.st=='acik'?.1:0);
 let px=paX(f)+ox,py=-H/2+oy,z=0;const im=(q,g,u0,w,h)=>{x.globalAlpha=g;x.drawImage(q,u0,0,w,h,0,0,w,h)};
 for(let i=0;i<n;i++){const p=f-i*dp,s=(i+.5)*ds,te=Math.min(2.85,s/R)*kv,co=Math.cos(te),si=Math.sin(te),qx=px-Y*co*ds,qy=py-(lf*Math.min(1,te/1.3))*ds,q=1+z/(W*2.4);z+=si*ds;
  const u=Y>0?p-dp:1-p,h=Math.ceil(paJ(p-dp/2)*T.height),w=Math.max(1,dp*T.width),L=Y>0?[qx,qy,px,py]:[px,py,qx,qy],ax=(L[2]-L[0])/w,ay=(L[3]-L[1])/w,sy=q*H/T.height,ey=-(q-1)*paJ(p)*H*.5,sk=-Y*si*.12*sy;
  x.setTransform(m[0]*ax+m[2]*ay,m[1]*ax+m[3]*ay,m[0]*sk+m[2]*sy,m[1]*sk+m[3]*sy,m[0]*L[0]+m[2]*(L[1]+ey)+m[4],m[1]*L[0]+m[3]*(L[1]+ey)+m[5]);
  const u0=clamp(u*T.width,0,T.width-w),ww=Math.min(w+1.5,T.width-u0),on=co>0;im(on?T:PA.arka,1,u0,ww,h);
  const k=on?(1-co)*.5:.08+.34*Math.max(0,1+co*1.05),b=on?.55*Math.exp(-(((te-.6)/.24)**2)):.6*Math.exp(-(((te-2.25)/.22)**2));if(k>.02)im(PA.kara,k,u0,ww,h);if(b>.02)im(PA.ak,b,u0,ww,h);
  x.globalAlpha=1;x.fillStyle='#f7fbff';x.fillRect(0,h-3,w+1,3.4);x.fillStyle='rgba(12,18,32,.6)';x.fillRect(0,h+.4,w+1,1.8);px=qx;py=qy}
 x.setTransform(...m)}
// ilk dokunuştan önce: kesik çizgi, çentik ve kayan ok
function paIpucu(x){const W=PA.pw,H=PA.ph,y=(PAV-.5)*H,u=(PA.ts*.55)%1.35,q=clamp(u,0,1),k=q*q*(3-2*q),g=u<1?Math.min(1,u*6,(1-u)*6+.15):0;x.save();x.setLineDash([W*.035,W*.028]);x.lineWidth=3.4;x.lineCap='round';x.strokeStyle='rgba(8,16,28,.55)';x.beginPath();x.moveTo(-W*.45,y);x.lineTo(W*.45,y);x.stroke();x.lineWidth=2;x.strokeStyle='rgba(255,255,255,.95)';x.stroke();x.setLineDash([]);
 x.translate(-W*.44+k*W*.88,y);x.globalAlpha=g;x.globalCompositeOperation='lighter';gl_(x,'#ffffff',0,0,W*.17,.8);x.globalCompositeOperation='source-over';x.globalAlpha=g;x.lineJoin='round';poly(x,-W*.045,-W*.06,W*.055,0,-W*.045,W*.06);x.lineWidth=6;x.strokeStyle='#0a1a26';x.stroke();x.fillStyle='#ffd637';x.fill();x.restore()}
