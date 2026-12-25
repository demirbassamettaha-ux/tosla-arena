'use strict';
/* ================= AYARLAR ================= */
const $=i=>document.getElementById(i),cv=$('oyun'),X=EKZ?EKZ.X:cv.getContext('2d');
let A={ses:true,muz:true,tus:JSON.parse(JSON.stringify(TUS0)),sec:[1,14],zor:1,sure:75,kupa:0,gal:0};
try{const o=JSON.parse(localStorage.getItem('tosla-arena')||'null');if(o)A={...A,...o}}catch{}
const rmKur=()=>{RM=!!A.rm;document.documentElement.classList.toggle('rm',RM)};rmKur();
A.tus=[0,1].map(n=>({...TUS0[n],...(A.tus&&A.tus[n])}));
if(!A.sec.every(i=>CH[i]))A.sec=[1,14];
const yaz_=()=>{try{localStorage.setItem('tosla-arena',JSON.stringify(A))}catch{}};
let ekran='menu',mod='bot',taraf=0,sek=7,dur=false,K=null,mt=0;
// Tek kişilikte karakterin dolaptan gelir; iki kişilikte herkes açık
const ben_=()=>mod!='iki'&&EKO?EKO.secili():A.sec[0],eq_=()=>EKO?EKO.eq():null,acik=i=>mod=='iki'||!EKO||EKO.sahip(i);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),yl=n=>`<span class="yl">${n}</span>`,ik=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const NADC={7:'#8fa9dc',8:'#3a9bf0',9:'#f7a01c',10:'#d64af0'},STI=['hiz','sut','zip','den'];// yıldıza göre kart rengi, özellik simgeleri
const istat=(sv,k)=>`<div class="ist">${STN.map((s,j)=>`<div title="${s}">${ik(STI[j])}<span>${s}</span><b>${k?sv[j].toFixed(1).replace('.',','):sv[j]}</b><u style="--v:${Math.min(100,sv[j]*(k?5.6:10))}%"></u></div>`).join('')}</div>`;
const statim=()=>{const Z=mod!='iki'&&EKO?EKO.oyuncu():null;return Z?[Z.stats.hiz,Z.stats.sut,Z.stats.zip,Z.stats.den]:CH[ben_()].st};

/* ================= KLAVYE ================= */
const bas={};let bekle=null;
const EK={sol:'ArrowLeft',sag:'ArrowRight',zip:'ArrowUp',tos:'ArrowDown',vur:'Space',guc:'Enter'};
const DK={on:false};// dokunmatik düğmeler (dokun.js)
function girdi(n){const o={};for(const k of AGT)o[k]=bas[A.tus[n][k]]||(M.mod!='iki'&&(bas[A.tus[1][k]]||bas[EK[k]]||KL[1][k]))||(!n&&DB[k])||KL[n][k]?1:0;return o}
addEventListener('keydown',e=>{sesAc();if(bekle){e.preventDefault();const[n,k]=bekle;bekle=null;if(e.code!='Escape'){for(const q of A.tus)for(const z of AGT)if(q[z]==e.code)q[z]=A.tus[n][k];A.tus[n][k]=e.code;yaz_()}tuslar();return}
 if(ekran=='mac'){if(e.code=='Escape'||e.code=='KeyP'&&!A.tus.some(q=>Object.values(q).includes('KeyP'))){e.preventDefault();if(M&&M.hal!='bitti')git('mola');return}if(!e.ctrlKey&&!e.metaKey)e.preventDefault();bas[e.code]=1;return}
 if(e.code=='Escape'){if(ekran=='mola')git('mac');else if(ekran=='ara'){if(AR.hal=='ara')$('araI').click()}else if(ekran=='lobi')$('lbCik').click();else if(!$('odul').hidden)$('odT').click();else if(ekran!='menu'&&ekran!='ac'&&ekran!='kazi'){const g=document.querySelector(`#${ekran}>.bas>.geri[data-git]`);git(g?g.dataset.git:'menu')}return}
 if(ekran=='menu'&&$('odul').hidden&&!e.target.closest?.('button')&&(e.code=='ArrowLeft'||e.code=='ArrowRight'))kahDeg(e.code=='ArrowLeft'?-1:1);
 if(ekran=='sec'&&e.code.startsWith('Arrow')){const D=[...$('deste').children],i=D.indexOf(document.activeElement),q={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.code];e.preventDefault();D[clamp((i<0?0:i+q),0,D.length-1)].focus()}});
addEventListener('keyup',e=>{bas[e.code]=0});
addEventListener('blur',()=>{for(const k in bas)bas[k]=0;if(ekran=='mac'&&M&&M.hal!='bitti'&&M.mod!='on')git('mola')});
addEventListener('pointerdown',()=>sesAc());

/* ================= EKRANLAR =================
   Her ekranın çizimi SCR'dedir; kendi dosyaları ekler (modlar.js, ilerleme.js, magaza.js). */
const SCR={};
function git(e){const onc=ekran;ekran=e;if(TEL)glBoy(e=='mac'?560:872);KDO.n=-40;KDO.t=0;if(e=='menu'&&typeof surumBak=='function')surumBak();for(const s of document.querySelectorAll('.ek'))s.classList.toggle('on',s.id==e);for(const k in bas)bas[k]=0;document.activeElement?.blur?.();
 if(e=='menu'){M=null;mMod='menu';ortam(0,0);mod='bot'}
 if(typeof OD!='undefined')onEkran(e,onc);if(EKO)EKO.ekran(e,onc);SCR[e]?.(onc);if(typeof dokCiz!='undefined')dokCiz();$('antP').hidden=!(e=='mac'&&M?.alt=='ant')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SES.tik();const d=b.dataset;if(d.git)git(d.git);if(d.md)modGit(d.md)});
/* --- ana ekran --- */
function kah(){const c=CH[ben_()];$('kahA').innerHTML=`<div class="kad">${yl(c.yil)}${esc(c.ad)}${EKO?`<em>Sv. ${EKO.seviye(c.i)}</em>`:''}</div><p class="kgu" style="--r:${GUC[c.guc][0]}"><strong>${esc(c.gad)}</strong>: ${GUC[c.guc][1]}</p>`}
function tuval(c,f){const w=c.clientWidth,h=c.clientHeight;if(!w)return;const e=Math.min(2,devicePixelRatio||1),nw=w*e|0,nh=h*e|0;if(c.width!=nw||c.height!=nh){c.width=nw;c.height=nh}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,nw,nh);f(x,nw,nh)}
SCR.menu=()=>{kah();kartlar=[];const p=$('pro').querySelector('canvas');kartlar.push([p,c=>tuval(c,(x,w,h)=>{const i=ben_(),s=h/175;drawChar(x,i,w*.5,h*1.5,s,1,{...idle(mt,i),hx:0,eq:eq_()},mt)})]);menuSag()};
function kahDeg(d){let i=ben_();do i=(i+d+CH.length)%CH.length;while(!acik(i));if(EKO)EKO.kusan(i);else A.sec[0]=i;yaz_();kah();SES.sec();kahS=.3}
let kahS=0;$('kG').onclick=()=>kahDeg(-1);$('kI').onclick=()=>kahDeg(1);

/* --- karakter seçimi --- */
let kartlar=[];
const kart=(c,ek='')=>`<button class="krt ${ek}" style="--c:${NADC[c.yil]}" data-i="${c.i}" aria-label="${esc(c.ad)}, ${c.yil} yıldız"><canvas></canvas><em>${esc(c.ad)}</em>${yl(c.yil)}</button>`;
SCR.sec=secCiz;function secCiz(){if(mod=='bot'){taraf=0;araOnYukle()}$('secB').textContent=mod=='iki'?(taraf?'2. oyuncu seçiyor':'1. oyuncu seçiyor'):mod=='kupa'?'Kupa karakterin':'Karakterini seç';
 $('sek').innerHTML=[7,8,9,10].map(n=>{const L=CH.filter(c=>c.yil==n);return`<button class="${n==sek?'on':''}" data-s="${n}" aria-label="${n} yıldız">${yl(n)}${taraf==0?L.filter(c=>acik(c.i)).length+'/'+L.length:L.length}</button>`}).join('');
 const L=CH.filter(c=>c.yil==sek);$('deste').innerHTML=L.map(c=>kart(c,(ben_()==c.i?'s0 ':'')+(taraf==0&&!acik(c.i)?'kilit ':'')+(A.sec[1]==c.i&&mod=='iki'?'s1':''))).join('')+'<button class="krt ras" data-i="-1" aria-label="Rastgele karakter"><i>?</i><em>Rastgele</em></button>'.repeat(L.length<10?1:0);
 kartlar=[...$('deste').querySelectorAll('.krt[data-i]')].filter(k=>k.dataset.i>=0).map(k=>[k.querySelector('canvas'),+k.dataset.i,.86,1]);
 [0,1].forEach(n=>{const c=CH[n?A.sec[1]:ben_()],t=$('t'+n),Z=!n&&mod!='iki'&&EKO?EKO.oyuncu():null;t.classList.toggle('on',taraf==n);t.hidden=n==1&&mod=='kupa';if(n&&mod=='bot'){t.classList.add('soru');t.innerHTML='<span>Rakip</span><em>?</em><div class="bl"><b>Sürpriz</b><i>Karakteri, kıyafeti ve güçleri her maçta değişir.</i></div>';return}t.classList.remove('soru');t.innerHTML=`<span>${n?'2. oyuncu':mod=='iki'?'1. oyuncu':'Sen'}</span><canvas></canvas><div class="bl"><b>${esc(c.ad)}</b><i><strong>${esc(c.gad)}</strong><br>${GUC[c.guc][1]}</i>${istat(Z?statim():c.st,Z)}</div>`;if(!t.hidden)kartlar.push([t.querySelector('canvas'),c.i,.98,n?-1:1,Z?{eq:Z.eq}:null])});if(EKO)EKO.takviyeCiz();
 const sg=(id,L,k,f=x=>x.ad)=>{$(id).innerHTML=L.map((x,i)=>{const v=k=='sure'?x:i;return`<button class="${A[k]==v?'on':''}" data-k="${k}" data-v="${v}">${f(x)}</button>`}).join('')};
 sg('oZ',ZOR,'zor');sg('oD',[45,75,120],'sure',x=>x+' sn');$('gZ').hidden=mod!='bot';$('basla').textContent=mod=='kupa'?'Kupaya başla':mod=='bot'?'Maç ara':'Maça çık'}
$('sek').onclick=e=>{const b=e.target.closest('button');if(b){sek=+b.dataset.s;secCiz()}};
$('deste').onclick=e=>{const b=e.target.closest('.krt');if(!b)return;let i=+b.dataset.i;if(i<0){const h=CH.filter(c=>taraf||acik(c.i));i=pick(h).i}if(!taraf&&!acik(i)){EKO.bildir('Kilitli. Mağazadaki paketlerden çıkar.');return}if(!taraf&&mod!='iki'&&EKO)EKO.kusan(i);else A.sec[taraf]=i;SES.sec();if(mod=='iki'&&taraf==0)taraf=1;yaz_();secCiz()};
for(const n of[0,1])$('t'+n).onclick=()=>{if(n&&mod=='bot'){aramaBasla();return}taraf=n;sek=CH[n?A.sec[1]:ben_()].yil;secCiz()};
document.querySelector('#sec .altb').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){A[b.dataset.k]=+b.dataset.v;yaz_();secCiz()}});
$('basla').onclick=()=>{if(mod=='kupa'){K={tur:0,r:[7,8,9,10].map(y=>pick(CH.filter(c=>c.yil==y&&c.i!=ben_())).i)};git('kupa')}else if(mod=='bot')aramaBasla();else mac()};
/* --- ayarlar ve tuşlar --- */
const TUSL=[...AGT],TUSN=[...EYN,'1. ifade','2. ifade','3. ifade','4. ifade'];
SCR.ayar=SCR.nasil=()=>tuslar();SCR.mola=()=>{sustur();tuslar();const lg=M?.alt=='lig';$('mB').hidden=M?.mod=='on'||lg;$('mola').querySelector('h2').textContent=M?.mod=='on'?'Maç sürüyor':'Mola';$('mC').lastChild.textContent=lg?'Pes et':'Menü';$('mD').focus()};
function tuslar(){const b='<span></span><b>1. oyuncu</b><b>2. oyuncu</b>';$('tusA').innerHTML=b+TUSL.map((k,i)=>`<span>${TUSN[i]}</span>`+[0,1].map(n=>`<button data-n="${n}" data-e="${k}" class="${bekle&&bekle[0]==n&&bekle[1]==k?'bek':''}">${bekle&&bekle[0]==n&&bekle[1]==k?'Tuşa bas':esc(tusAd(A.tus[n][k])||'Yok')}</button>`).join('')).join('');
 $('tusG').innerHTML=b+TUSL.map((k,i)=>`<span>${TUSN[i]}</span>`+[0,1].map(n=>`<kbd>${esc(tusAd(A.tus[n][k])||'Yok')}</kbd>`).join('')).join('')+'<span class="not" style="grid-column:1/-1">Tek kişilik maçta iki tuş takımı da seni oynatır. Boşluk şut, Enter özel şuttur. Esc molaya alır.</span>';
 for(const[L,v]of[[[$('aS'),document.querySelector('[data-anh=ses]')],A.ses],[[$('aM'),document.querySelector('[data-anh=muz]')],A.muz],[[$('aR')],A.tkr!==false],[[$('aD')],DK.on],[[$('aZ')],A.sar!==false],[[$('aF')],!!document.fullscreenElement],[[$('aG')],!!A.fps],[[$('aH')],!!A.rm]])for(const e of L){e.classList.toggle('on',v);e.setAttribute('aria-checked',v)}
 for(const[i,k]of[['aSv','sv'],['aMv','mv']]){$(i).value=(A[k]??1)*100;$(i).style.setProperty('--v',(A[k]??1)*100+'%')}
 $('kolD').textContent=typeof kolAd=='function'&&kolAd()||'Oyun kolu takarsan kendiliğinden çalışır.'}
$('tusA').onclick=e=>{const b=e.target.closest('button');if(b){bekle=[+b.dataset.n,b.dataset.e];tuslar()}};
const UYG=/ToslaApp/.test(navigator.userAgent);// telefon uygulamasının içinde miyiz (android/)
const anahtar=k=>{if(k=='ses')A.ses=!A.ses;if(k=='muz')A.muz=!A.muz;sesDuzey();yaz_();tuslar()};
for(const[i,k,q]of[['aSv','sv','ses'],['aMv','mv','muz']]){$(i).oninput=()=>{A[k]=$(i).value/100;$(i).style.setProperty('--v',$(i).value+'%');if(A[k]&&!A[q])A[q]=true;sesDuzey()};$(i).onchange=()=>{yaz_();tuslar();if(k=='sv')SES.sec()}}
$('aG').onclick=()=>{A.fps=!A.fps;yaz_();tuslar()};$('aH').onclick=()=>{A.rm=!A.rm;rmKur();yaz_();tuslar()};$('aZ').onclick=()=>{A.sar=A.sar===false;yaz_();tuslar()};$('aF').hidden=UYG||!document.documentElement.requestFullscreen;$('aF').onclick=()=>{const e=document;(e.fullscreenElement?e.exitFullscreen():e.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape').catch(()=>{}))).catch(()=>haber('Tam ekran bu görünümde açılamadı'))};document.addEventListener('fullscreenchange',()=>{if(ekran=='ayar')tuslar()});
$('aS').onclick=()=>anahtar('ses');$('aM').onclick=()=>anahtar('muz');$('aR').onclick=()=>{A.tkr=A.tkr===false;yaz_();tuslar()};$('aD').onclick=()=>{A.dok=!DK.on;yaz_();dokKur();tuslar()};$('aT').onclick=()=>{A.tus=JSON.parse(JSON.stringify(TUS0));yaz_();tuslar()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-anh]');if(b)anahtar(b.dataset.anh)});

/* ================= DÖNGÜ ================= */
let vw=0,vh=0,dpr=1;
let KGEN=1280;// telefonda oyun yüzeyinin genişliği (kadeKur)
function boy(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,SEV?2:1);const mx=TEL?KGEN:SEV?2560:1280;if(vw*dpr>mx)dpr=mx/vw;const w=vw*dpr|0,h=vh*dpr|0;if(!EKZ||cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}}addEventListener('resize',boy);boy();
// dokunmatikte saha biraz yukarı alınır, düğmeler oyuncuların üstüne binmez
function gorus(){const yt=DK.on&&vw>vh,s=Math.min(vw/W,vh/(yt?H+100:H)),ox=(vw-W*s)/2,ex=vh-H*s,oy=yt?Math.max(0,ex-100*s)*.5:ex*.55;if(EKZ){X.sifirla();X.taban=s*dpr}X.setTransform(1,0,0,1,0,0);X.fillStyle='#0d0733';X.fillRect(0,0,cv.width,cv.height);X.setTransform(s*dpr,0,0,s*dpr,ox*dpr,oy*dpr);return{s,ox,oy}}
function menuCiz(dt){const s=Math.max(vw/W,vh/H),t=mt,sh=SAHA[MN];kahS=Math.max(0,kahS-dt);if(EKZ){X.sifirla();X.taban=s*dpr}
 X.setTransform(1,0,0,1,0,0);X.fillStyle='#0d0733';X.fillRect(0,0,cv.width,cv.height);
 if(menuIsik(sh,s)){}else if(EKZ){X.setTransform(s*dpr,0,0,s*dpr,(vw-W*s)/2*dpr,(vh-H*s)*dpr);drawArena(X,sh,t,0);X.setTransform(1,0,0,1,0,0)}else X.drawImage(arkaPlan(sh,s),0,0,cv.width,cv.height);if(ekran!='menu'){if(ekran=='magaza'&&window.KAR)karYag(s,t);return}
 X.setTransform(s*dpr,0,0,s*dpr,(vw-W*s)/2*dpr,(vh-H*s)*dpr);ISIK={ust:sh.lamp,alt:sh.alt};
 const dar=vw<820,L=-(vw-W*s)/2/s,sag=L+vw/s,kah_=$('kah').getBoundingClientRect(),hx=L+(kah_.left+kah_.width/2)/s,hy=720-(vh-kah_.top)/s-16,q=Math.max(.2,dar?Math.min(.9,(hy-330)/330+.45):Math.min(1.42,(hy-720+vh/s-75)/303)),c=CH[ben_()];
 const T=1.15,u=(t%T)/T,by=1-(2*u-1)**2,vur=Math.max(0,1-u*6)+Math.max(0,(u-.93)*10),P=idle(t,c.i);// kafada top sektirme
 P.hy+=vur*9;P.qy-=vur*.035+kahS*.25;P.qx+=vur*.03+kahS*.2;P.ha-=.05+by*.07;P.lag=Math.sin(u*TAU)*.35;P.sa=0;P.eq=eq_();P.gx=.05+Math.sin(t*.8)*.2;P.gy=-.35-by*.65;P.yx=.1+Math.sin(t*.8)*.35;P.yy=-.2-by*.7;P.br=.35+by*.5;P.kz=0;P.ce=vur*.35;P.hs=-vur*.05+Math.sin(u*TAU*2)*.008;P.ly=(u<.5?-1:1)*Math.sin(u*TAU)*.55+vur*.9;P.te=-vur*.3;P.bl=Math.max(P.bl*(by>.3?1:.2),vur>.55?.5:0);
 X.globalCompositeOperation='lighter';for(const[a,d]of[[-.34,.13],[.02,.2],[.36,.13]]){X.save();X.translate(hx+a*760,hy-900);X.rotate(a*.78);X.fillStyle=lgr(X,0,0,0,900,hexA(sh.lamp,d),hexA(sh.lamp,0));poly(X,-26,0,26,0,170,960,-170,960);X.fill();X.restore()}gl_(X,c.renk,hx,hy-170*q,360*q,.5);
 X.save();X.translate(hx,hy+8);X.scale(1,.2);gl_(X,c.renk,0,0,300*q,.75);X.restore();X.globalCompositeOperation='source-over';
 // sahne plakası
 for(const[r,y,f]of[[176*q,22,'#0b0522'],[170*q,15,lgr(X,hx-180*q,0,hx+180*q,0,'#2a1870','#8c74f4','#2a1870')],[158*q,8,lgr(X,hx-160*q,0,hx+160*q,0,'#1a0f48','#4a34a8','#1a0f48')]]){oval(X,hx,hy+y,r,r*.17);X.fillStyle=f;X.fill()}oval(X,hx,hy+8,118*q,118*q*.15);X.lineWidth=2.5;X.strokeStyle=hexA(c.renk,.9);X.stroke();
 golge(X,hx,hy+6,92*q,.6);if(drawChar(X,c.i,hx,hy,q,-1,P,t)){sus(X,c,hx,hy,q,t,-1);
  const us=Math.max(tepeY(c.i,P.eq),P.eq&&RES[P.eq.h]&&!RES[P.eq.h].bas?0:UST[c.no]||262),r=30*q/1.46*1.1,ty=hy-us*q-r*.8-by*Math.max(40,Math.min(150,hy-us*q-60+(dar?200:90)))+vur*12;topCiz(X,P.eq&&P.eq.b,hx,ty,r,t*2.2,t)}
 // havada parlayan tozlar
 X.globalCompositeOperation='lighter';for(let k=0;k<26;k++){const h=(k*.618)%1,q_=(t*(.03+h*.04)+h*7)%1;gl_(X,k%3?sh.lamp:c.renk,L+((h*7919+Math.sin(t*.5+k)*26)%1)*vw/s+Math.sin(t*.4+k)*20+(k*137%(vw/s)),720-q_*760,3+h*7,.5*Math.sin(q_*Math.PI))}X.globalCompositeOperation='source-over';
 const v=lgr(X,L,0,L+vw/s*(dar?1.4:.62),0,'rgba(11,5,40,.86)','rgba(11,5,40,0)');X.fillStyle=v;X.fillRect(L,-1200,vw/s,2600);X.fillStyle=lgr(X,0,-20,0,150,'rgba(11,5,40,.7)','rgba(11,5,40,0)');X.fillRect(L,-1200,vw/s,1360)}
// Menü arkası canlı saha: saha resminin kendi çözünürlüğünde ara tuvale, iki karede bir çizilir. Rüzgâr, alev, ışık ve kar burada da sürer.
let AP={};
// Yüksek ve Destansı: ana menünün arkası da ışık motorundan geçer; motor çözünürlük düşürdüyse net kalsın diye düz çizime dönülür
function menuIsik(T,s){if(TEL||ekran!='menu'||SEV<2||PQ<.8||!sahneHazir(MN))return false;X.setTransform(s*dpr,0,0,s*dpr,(vw-W*s)/2*dpr,(vh-H*s)*dpr);const g=PG.basla(X,Math.min(1,1920/Math.min(2560,cv.width)));if(!g){X.setTransform(1,0,0,1,0,0);return false}
 drawArena(g.b,T,mt,0);zerre(g.f,T,mt);g.bitir(X,T,mt,[],null,{par:Math.sin(mt*.22)*20});X.setTransform(1,0,0,1,0,0);return true}
function arkaPlan(T,s){const q=Math.min(dpr,(HAFIF?1100:1672)/vw),w=vw*q|0,h=vh*q|0,k=w+'x'+h;if(AP.k!=k){const a=cvs(w,h);a[1].imageSmoothingQuality='high';AP={k,a,n:0}}
 const[A_,c]=AP.a;if(AP.T==T&&AP.n++%(HAFIF||TEL?3:2))return A_;AP.T=T;c.setTransform(s*q,0,0,s*q,(vw-W*s)/2*q,(vh-H*s)*q);drawArena(c,T,mt,0);return A_}
function karYag(s,t){X.setTransform(s*dpr,0,0,s*dpr,(vw-W*s)/2*dpr,(vh-H*s)*dpr);const L=-(vw-W*s)/2/s;for(let k=0;k<130;k++){const h=(k*.618)%1,z_=.5+((k*.37)%1),y=((t*(38+z_*60)+h*3000)%860)-60;X.fillStyle=`rgba(255,255,255,${.35+z_*.35})`;X.beginPath();X.arc(L+((h*7919+Math.sin(t*.8+k)*22+k*97)%(vw/s)),y,1.4+z_*2.6,0,TAU);X.fill()}}
// başın üst sınırı (sprite birimi): top buraya konar
const UST={0:258,1:285,2:272,3:282,4:260,5:282,6:276,7:270,8:285,9:276,10:248,11:247,12:248,13:256,14:260,15:285,16:262,17:276,18:258,19:285,20:276,21:270,22:262,23:247,24:262,25:272,26:262,27:278,28:252,29:280,30:248,32:270,33:248,35:276,36:270,37:256,38:262,39:285,40:285,41:290,...UST1};
// Kartlar sırayla yenilenir: ekran açılırken hepsi, sonra her karede bir bölümü. Kilitli kart bir kez çizilir.
let KRS=[],ki=0;const KRD=new WeakSet;
const kartHazir=k=>KRD.has(k)&&k[0].width==(k[0].clientWidth*Math.min(2,devicePixelRatio||1)|0);
const KRC=new WeakSet,kartGor=k=>{const b=k[0].getBoundingClientRect();return b.width&&b.bottom>-60&&b.top<innerHeight+60&&b.right>-60&&b.left<innerWidth+60};// ekranda görünen kart
function kartCiz(){const n=kartlar.length;if(!n)return;const yeni=KRS!=kartlar;KRS=kartlar;const a=HAFIF||EKZ&&TEL?1:Math.min(6,Math.ceil(n/(ekran=='menu'||ekran=='modlar'||ekran=='cilgin'?3:5))),ilk=yeni?TEL?6:14:TEL?2:5;let L=[];
 // önce hiç çizilmemiş görünen kartlar, sonra sırayla yenileme
 for(const k of kartlar){if(L.length>=ilk)break;if(!KRC.has(k)&&kartGor(k))L.push(k)}
 if(!L.length){for(let j=0;j<n&&L.length<a;j++){const k=kartlar[ki=(ki+1)%n];if(!kartHazir(k)&&kartGor(k))L.push(k)}}for(const k of kartlar)if(k.hep&&!L.includes(k)&&(!TEL||ki&1))L.push(k);
 for(const kr of L){const[c,i,q,d,ek]=kr;if(typeof i=='function'){i(c);KRC.add(kr);continue}const w=c.clientWidth,h=c.clientHeight;if(!w)continue;if(!sprite(i).img)continue;const e=Math.min(2,devicePixelRatio||1),nw=w*e|0,nh=h*e|0;if(c.width!=nw||c.height!=nh){c.width=nw;c.height=nh}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,nw,nh);const z=ek&&ek.z,s=z?Math.min(nw,nh)/z[2]:Math.min(nw/250,nh/(ek&&ek.eq?352:318))*(d<0||c.parentNode.classList.contains('tar')?1:.98),ust=c.parentNode.matches(':hover,:focus-visible');const X0=z?nw/2+(AX-z[0])*s*d:nw/2,Y0=z?nh/2+(AY-z[1])*s:nh-10*s;
  if(!z)golge(x,X0,Y0+2*s,84*s,.5);const P=idle(mt,i);if(ek)P.eq=ek.eq;const kb=!z&&P.eq&&RES[P.eq.h]&&RES[P.eq.h].agiz;if(z){P.hx=P.hy=0;P.ha=0;P.qx=P.qy=1}if(ust&&!z){const z=Math.abs(Math.sin(mt*7));P.hy-=z*10;P.sy=-z*7;P.sa=-z*.2;P.te=-(1-z)*.25;P.lo=.6;P.ce=.5;P.br=.9;P.ly=Math.cos(mt*14)*.8;P.lag+=Math.sin(mt*7)*.6}KRC.add(kr);if(drawChar(x,i,X0+(kb?14*s*d:0),Y0,kb?s*.82:s,d,P,mt)&&c.closest('.kilit,.yok'))KRD.add(kr);else sus(x,CH[i],X0,Y0,s,mt,d)}}
let son=performance.now();
// Cihaz yetişemiyorsa: ışık motorunun çözünürlüğü iner; seçim otomatikse Orta'ya, orada da yetmezse hafif çizime geçilir.
// Elle seçilen seviye değişmez, ayarlarda uyarı görünür.
const OL={n:0,t:0,b:0,y:0};document.addEventListener('visibilitychange',()=>{OL.b=0});
/* --- telefonda 60 kare ---
   Ekran 120 Hz ise iki yenilemede bir çizilir. Işık motoru kare süresine göre kademe değiştirir: önce çözünürlük, sonra ayrıntı.
   Bulunan kademe saklanır (A.kx), sonraki maç akıcı başlar. */
// kademe: yüzey genişliği, ışık çözünürlüğü, az ayrıntı, hafif çizim
const KADE2=[[1600,1,0,0],[1600,.8,0,0],[1440,.64,0,0],[1280,.56,1,0],[1280,.46,1,0],[1120,.38,1,0],[960,.34,1,0],[960,.3,1,1]],KADE1=[[1600,1,0,0],[1280,1,0,0],[1120,1,0,0],[960,1,0,0],[960,1,0,1]];let KADE=KADE1;const KDO={i:3,n:0,t:0,iyi:0,kilit:0,yuk:0},HZ={hizli:false,k:0,n:0,b:0};
function kadeKur(i){KADE=SEV>1?KADE2:KADE1;KDO.i=clamp(i,0,KADE.length-1);const k=KGEN;[KGEN,PQ,AZ,HAFIF]=KADE[KDO.i];if(!SEV)HAFIF=1;if(k!=KGEN)boy();KDO.n=-12;KDO.t=KDO.iyi=0}
function hzOlc(n){const d=n-HZ.b;HZ.b=n;if(d<10.4)HZ.k++;if(++HZ.n>=60){HZ.hizli=HZ.k>20;HZ.k=HZ.n=0}}// 120 Hz ekran
function kadeOlc(n,d){const mn=ekran=='menu';if(ekran!='mac'&&!mn||d>400)return;if(++KDO.n<=0)return;KDO.t+=d;if(KDO.n<40&&KDO.t<1500)return;const o=KDO.t/KDO.n;KDO.n=KDO.t=0;
 if(mn){// ana ekran kademeyi yalnız indirir, o da ölçülü
  if(o>21&&KDO.i<(SEV>1?5:2)){kadeKur(KDO.i+1);kadeSakla()}return}
 if(o>18.7){if(n-KDO.yuk<12e3)KDO.kilit=n+9e4;if(KDO.i<KADE.length-1){kadeKur(KDO.i+(o>34?3:o>25?2:1));kadeSakla()}else if(o>24&&SEV>1){if(A.gr==null){OTO=false;grafikUygula()}else YAVAS=true;grafikYaz()}}
 else if(o<17.5&&KDO.i>0&&n>KDO.kilit){if(++KDO.iyi>11){kadeKur(KDO.i-1);KDO.yuk=n;kadeSakla()}}else KDO.iyi=0}
const kadeSakla=()=>{(A.kx??={})[SEV]=KDO.i;yaz_()};
const FO={n:0,b:0};function fpsYaz(n){const e=$('fps');e.hidden=!A.fps;if(!A.fps)return;FO.n++;if(n-FO.b<500)return;const k=` · ${cv.width}`+(SEV>1&&ekran=='mac'?` · ışık %${Math.round(PQ*100)}`:'');e.textContent=Math.round(FO.n*1000/(n-FO.b))+' fps'+k;FO.n=0;FO.b=n}
function sureOlc(n){if(TEL)return kadeOlc(n,OL.b?n-OL.b:0,OL.b=n);const d=OL.b?Math.min(n-OL.b,600):0;OL.b=n;if(!SEV||!d||document.hidden)return;OL.t+=d;OL.n++;if(d>24)OL.y++;if(OL.n<60&&!(OL.t>2600&&OL.n>4))return;
 const o=OL.t/OL.n,yv=OL.y>OL.n*.6;OL.n=OL.t=OL.y=0;if(!yv)return;// tek tük takılma sayılmaz
 if(SEV>1){if(PQ>.55)PQ=Math.max(.5,PQ-(o>40?.3:.17));else if(o>27){if(A.gr==null){OTO=false;grafikUygula();grafikYaz()}else if(!YAVAS){YAVAS=true;grafikYaz()}}}else if(o>27&&!HAFIF)HAFIF=1}
// ayarlardaki ve moladaki dörtlü seçim
function grafikYaz(){const s=A.gr==null?SEV:A.gr;for(const e of document.querySelectorAll('.grf')){e.querySelector('div').innerHTML=GRF.map((g,i)=>`<button role="radio" aria-checked="${i==s}" class="${i==s?'on':''} g${i}" data-gr="${i}">${g.ad}</button>`).join('');
  e.querySelector('p').textContent=s>1&&!PG.ok?'Bu cihaz ışık motorunu açamıyor, Orta görünüm kullanılıyor.':YAVAS?'Cihazın bu seviyede zorlanıyor. Bir alt seviye daha akıcı olur.':GRF[s].ac}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gr]');if(!b)return;A.gr=+b.dataset.gr;yaz_();grafikUygula();grafikYaz()});

// iki karakterin resmi inmeden santra yapılmaz (en çok 5 sn beklenir)
const macHazir=n=>M.hzr||(M.hzr=M.p.every(p=>sprite(p.i).img)||n-(M.hzb??=n)>5000);
let kn_x=0;const KRE=()=>!['mac','ara','mola','ayar','nasil','kazi'].includes(ekran);
function don(n){hzOlc(n);if(TEL&&HZ.hizli&&n-son<12.5){requestAnimationFrame(don);return}fpsYaz(n);const dt=Math.min(.05,(n-son)/1000);son=n;mt+=dt;
 kolAdim();if(ekran=='mac')dokAdim();if(M&&M.mod=='on'){if(AG.on&&['mac','mola','son'].includes(ekran))AG.adim(dt)}else if(M&&(ekran=='mac'||ekran=='son')&&macHazir(n))macAdim(dt)
 // telefonda kartlar yüzeyi geçici kullanır, önce çizilir; karta kopya pahalı: ana ekranda seyrek, öbür ekranlarda iki karede bir
 if(EKZ&&KRE()){const yeni=KRS!=kartlar;kn_x=yeni?0:kn_x+1;if(yeni||(TEL&&ekran=='menu'?kn_x%(kn_x<240?30:400)==0:kn_x%2==0)){X.sifirla();kartCiz()}else if(TEL&&ekran!='menu'&&ekran!='son'){sureOlc(n);requestAnimationFrame(don);return}}
 if(M&&['mac','mola','son'].includes(ekran)){gorus();if(AG.on)AG.ciz(X);else macCiz(X)}else if(ekran=='ara')araCiz(dt);else menuCiz(dt);
 ISIK={ust:'#d9cfff',alt:'#2a1470'};sureOlc(n);if(!EKZ&&KRE())kartCiz();if(ekran=='mac'&&M?.alt=='ant')antAdim();if(EKZ)EKZ.bitir();requestAnimationFrame(don)}
grafikUygula();grafikYaz();sprite(ben_());
(document.fonts?.load?Promise.all([document.fonts.load(`700 40px Teko`,'TOSLAĞ'),document.fonts.load('600 17px Barlow')]):Promise.resolve()).catch(()=>{}).then(()=>document.readyState!='loading'?0:new Promise(r=>addEventListener('DOMContentLoaded',r,{once:true}))).then(()=>requestAnimationFrame(don));// bütün dosyalar yüklenmeden döngü başlamaz
