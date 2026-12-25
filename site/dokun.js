'use strict';
/* ================= EKRAN TUŞLARI, OYUN KOLU, MENÜDE YÖN TUŞLARI =================
   Hepsi girdi() içinden okunur: online maçta da klavyeyle aynı yoldan gider. */
// tuş: [kenar, yandan, alttan, çap, simge, açık renk, koyu renk]  (birim rem)
const DT={sol:['left',2,2.4,7.6,'geri'],sag:['left',10.8,2.4,7.6,'ileri'],vur:['right',2,2.4,8.6,'sut','#ffd76a','#f0861a'],zip:['right',11.6,2.4,7.6,'zip','#7ff0c0','#199a68'],tos:['right',10.9,11.2,6,'hiz','#8fdcff','#1a78d8'],guc:['right',3,12.2,7,null,'#ff9db0','#d8204a'],
 g0:['left',2,11.8,5.4],g1:['left',8.2,11.8,5.4],g2:['left',14.4,11.8,5.4]};
// mola ve ifade yukarıdan ölçülür (son sayı 1)
const DTU={mola:['right',1.6,1.4,4.8],ifa:['right',1.6,7.4,4.8]};
// tuşun yeri: oyuncu taşıdıysa ekranın oranı (duzen.js), yoksa hazır yer
function dkYer(k){const q=DT[k]||DTU[k],b=A.dkd?.b?.[k],r=q[5]?`;--u:${q[5]};--a:${q[6]}`:'';if(b){const z=+(q[3]*b[2]).toFixed(2);return`left:clamp(0px,calc(${b[0]*100}% - ${z/2}rem),calc(100% - ${z}rem));top:clamp(0px,calc(${b[1]*100}% - ${z/2}rem),calc(100% - ${z}rem));width:${z}rem;height:${z}rem${r}`}
 return`${q[0]}:max(${q[1]}rem,env(safe-area-inset-${q[0]}));${DTU[k]?'top':'bottom'}:${q[2]}rem;width:${q[3]}rem;height:${q[3]}rem${r}`}
const dkOrnek=()=>M?M.p[0].gucler.length>2?M.p[0]:{...M.p[0],gucler:EKO.db.data.powers.slice(0,3)}:{gucler:EKO.db.data.powers.slice(0,3),ifs:EKO.inv.getEquipped().emoteIds};
const DB={},KL=[{},{}],dkIc=k=>`<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`,KABA=matchMedia('(pointer:coarse)').matches;
let dkOto=KABA,dkP={},dkIz='',dkIf=false;
const dkSifir=()=>{for(const k in DB)DB[k]=0;dkP={};document.querySelectorAll('#dok .bs').forEach(e=>e.classList.remove('bs'))};
function dokKur(){DK.on=A.dok??dkOto;dkSifir();dokCiz()}
function dokCiz(){document.body.classList.toggle('dkt',DK.on);const d=$('dok'),dz=ekran=='duzen',ac=dz||DK.on&&ekran=='mac'&&!!M;d.classList.toggle('duz',dz);d.style.setProperty('--op',A.dkd?.op??.86);d.hidden=!ac;dkIz='';dkIf=false;if(!ac){dkSifir();return}
 const p=dz?dkOrnek():M.p[AG.on?AG.ben:0];
 d.innerHTML=Object.entries(DT).filter(([k])=>k[0]!='g'||k=='guc'||p.gucler[k[1]]).map(([k,q])=>`<button data-t="${k}" style="${dkYer(k)}" tabindex="-1">${k=='guc'?`<img alt="" src="${dkOz()}">`:k[0]=='g'?`<img alt="" src="${gucIkon(p.gucler[k[1]].id).toDataURL()}">`:dkIc(q[4])}<i></i><u></u></button>`).join('')+
  `<button data-d="mola" style="${dkYer('mola')}" tabindex="-1">${dkIc('dur')}</button><button data-d="ifa" style="${dkYer('ifa')}" tabindex="-1"><img alt="" src="${ifResim(p.ifs[0])}"></button><div class="dkf" hidden>${p.ifs.map((id,i)=>`<button data-t="i${i}" tabindex="-1"><img alt="" src="${ifResim(id)}"></button>`).join('')}</div><p class="dky">Telefonu yan çevirirsen saha büyür</p>`}
// özel şut simgesi: beyaz yıldızlı top
const dkOz=()=>resimYap('dkoz',96,96,c=>{c.translate(48,48);const b=ballTex(0);c.shadowColor='#fff';c.shadowBlur=14;c.drawImage(b,-30,-30,60,60)});
// her karede: enerji ve bekleme halkaları
function dokAdim(){if($('dok').hidden||!M)return;const p=M.p[AG.on?AG.ben:0],o={guc:[p.arm>0?p.arm/6:p.en/100,p.en>=100||p.arm>0,''],tos:[clamp(1-p.tosB/1.9,0,1),p.tosB<=0,'']};
 p.gucler.forEach((q,i)=>o['g'+i]=[q.cd>0?1-q.cd/q.cdm:1,q.cd<=0&&!(p.stoklu&&q.stok<1),q.cd>0?Math.ceil(q.cd):p.stoklu?'×'+q.stok:'']);
 const iz=Object.values(o).map(q=>[(q[0]*50|0),+q[1],q[2]]).join('|');if(iz==dkIz)return;dkIz=iz;
 for(const k in o){const e=document.querySelector(`#dok [data-t=${k}]`);if(!e)continue;e.style.setProperty('--f',o[k][0]);e.classList.toggle('hz',o[k][1]);e.children[2].textContent=o[k][2]}}
{const d=$('dok'),bul=e=>e.target.closest?.('[data-t],[data-d]'),yak=(id,k)=>{const o=dkP[id];if(o&&o!=k)DB[o]=0;dkP[id]=k;if(k)DB[k]=1;for(const b of d.querySelectorAll('[data-t]'))b.classList.toggle('bs',!!DB[b.dataset.t])};
 const uz_=(k,e)=>{const r=d.querySelector(`[data-t=${k}]`).getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)},yon=e=>uz_('sol',e)<=uz_('sag',e)?'sol':'sag';// parmak hangisine yakınsa
 d.addEventListener('pointerdown',e=>{if(ekran=='duzen')return dzBas(e);const b=bul(e);if(!b)return;e.preventDefault();sesAc();if(b.dataset.d=='mola'){if(M&&M.hal!='bitti')git('mola');return}if(b.dataset.d=='ifa'){dkIf=!dkIf;const f=d.querySelector('.dkf'),r=b.getBoundingClientRect(),sg=r.left+r.width/2>innerWidth/2;f.hidden=!dkIf;f.style.cssText=(sg?`right:${innerWidth-r.left+10}px`:`left:${r.right+10}px`)+`;top:${clamp(r.top+r.height/2-f.offsetHeight/2,4,innerHeight-f.offsetHeight-4)}px`;return}
  try{d.setPointerCapture(e.pointerId)}catch{}const k=b.dataset.t;yak(e.pointerId,k);if(k[0]=='i'){dkIf=false;setTimeout(()=>{const f=d.querySelector('.dkf');if(f)f.hidden=true},120)}if(k=='guc'||k[0]=='g')navigator.vibrate?.(12)});
 d.addEventListener('pointermove',e=>{if(ekran=='duzen')return dzCek(e);const k=dkP[e.pointerId];if(k=='sol'||k=='sag'){const y=yon(e);if(y!=k)yak(e.pointerId,y)}});
 // kısa dokunuş da en az üç kare basılı sayılır
 for(const t of['pointerup','pointercancel'])d.addEventListener(t,e=>{if(DZ.sur)return dzBirak(e);const k=dkP[e.pointerId];delete dkP[e.pointerId];if(k)setTimeout(()=>{if(!Object.values(dkP).includes(k)){DB[k]=0;d.querySelector(`[data-t=${k}]`)?.classList.remove('bs')}},50)});
 d.addEventListener('contextmenu',e=>e.preventDefault())}
// ayar "otomatik" iken son kullanılan aygıt belirler
addEventListener('touchstart',()=>{if(A.dok==null&&!DK.on){dkOto=true;dokKur()}},{passive:true});
addEventListener('keydown',()=>{if(A.dok==null&&DK.on&&ekran=='mac'){dkOto=false;dokKur()}});

/* --- oyun kolu (standart düzen) --- */
const KLT={zip:[0,12],vur:[2],tos:[1],guc:[3],g0:[4],g1:[5],g2:[7],sol:[14],sag:[15]},klO=[{},{}];
const kollar=()=>[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected&&g.buttons.length>9);
const kolAd=()=>kollar().length?'Oyun kolu bağlı: A zıpla, X şut, B tos, Y özel şut, LB RB RT süper güçler, sağ çubuk ifadeler.':'';
function kolAdim(){const G=kollar();if(!G.length){if(KL.v)KL.v=0,KL[0]={},KL[1]={};return}KL.v=1;const iki=M?.mod=='iki',Y=[{},{}];
 G.forEach((g,i)=>{const o=Y[iki?Math.min(i,1):0],b=n=>g.buttons[n]?.pressed,[x=0,y=0,u=0,v=0]=g.axes;for(const k in KLT)if(KLT[k].some(b))o[k]=1;if(x<-.35)o.sol=1;if(x>.35)o.sag=1;if(v<-.6)o.i0=1;if(u>.6)o.i1=1;if(v>.6)o.i2=1;if(u<-.6)o.i3=1;
  const s={ok:b(0),geri:b(1),mola:b(9),yu:b(12)||y<-.6,as:b(13)||y>.6,so:b(14)||x<-.6,sa:b(15)||x>.6},e=klO[i]||(klO[i]={}),yeni=k=>s[k]&&!e[k];
  if(ekran=='mac'){if(yeni('mola')&&M&&M.hal!='bitti')git('mola')}
  else if(!bekle){for(const[k,dx,dy]of[['yu',0,-1],['as',0,1],['so',-1,0],['sa',1,0]])if(yeni(k))odak(dx,dy);if(yeni('ok')){const a=document.activeElement;a&&a!=document.body&&a.offsetParent?a.click():odak(0,1)}if(yeni('geri')||yeni('mola'))dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}))}
  klO[i]=s});KL[0]=Y[0];KL[1]=Y[1]}
// menülerde yön tuşuyla dolaşma: o yöndeki en yakın düğme
function odak(dx,dy){const kok=!$('odul').hidden?$('odul'):$(ekran);if(!kok)return;document.body.classList.add('kf');
 const L=[...kok.querySelectorAll('button:not([disabled]),input')].filter(e=>e.offsetParent||e.getClientRects().length),a=document.activeElement;if(!L.length)return;
 if(!kok.contains(a)||!L.includes(a)){(kok.querySelector('#oyna,.bt.al:not([disabled]),.on')||L[0]).focus();return}
 const m=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r]},[x,y,ra]=m(a);let en=1e9,s=null;
 for(const e of L){if(e==a)continue;const[u,v,r]=m(e),i=(u-x)*dx+(v-y)*dy;if(i<6)continue;const yan=dx?Math.max(0,Math.max(r.top,ra.top)-Math.min(r.bottom,ra.bottom)):Math.max(0,Math.max(r.left,ra.left)-Math.min(r.right,ra.right)),p=i+yan*3+Math.abs(dx?v-y:u-x)*.4;if(p<en){en=p;s=e}}
 if(s){s.focus();s.scrollIntoView({block:'nearest',inline:'nearest'});SES.tik?.()}}
addEventListener('keydown',e=>{if(bekle||ekran=='mac'||/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))return;const y={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(y){if(ekran=='menu'&&y[0]&&(!document.activeElement||document.activeElement==document.body))return;e.preventDefault();odak(...y)}},true);
addEventListener('pointerdown',()=>document.body.classList.remove('kf'),true);
dokKur();
/* --- telefon ve açık kalan uygulama --- */
// Android geri tuşu: oyunda bir adım geri gider, 1 dönerse kabuk uygulamadan çıkabilir
function geriTus(){if(ekran=='menu'&&$('odul').hidden)return 1;dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));return 0}
// Uygulama açık kalmışken oyun güncellendiyse ana ekranda yeni sürüme geçer (açılışta zaten index.html bakıyor)
let surT=Date.now();
async function surumBak(){if(!window.SURUM||ekran!='menu'||!$('odul').hidden||Date.now()-surT<18e4)return;surT=Date.now();try{const r=await fetch('surum.txt?'+surT,{cache:'no-store'}),v=r.ok?(await r.text()).trim():'';if(/^[0-9a-f]{10}$/.test(v)&&v!=SURUM&&ekran=='menu'&&!location.search.includes(v))location.replace('?s='+v)}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)surumBak();if(KABA&&ac)document.hidden?ac.suspend():ac.resume()});// telefonda arka plandayken ses susar
// Uygulamada klavye ekranın altını kaplar: yazılan kutu yukarı alınır
if(UYG){let yk=null,z=0;const yaz=e=>e?.matches?.('input:not([type=range])'),in_=()=>{if(yk)yk.style.translate='';yk=null};
 addEventListener('focusin',e=>{if(!yaz(e.target))return;clearTimeout(z);in_();yk=$(ekran);yk.style.translate='0 '+Math.min(0,innerHeight*.16-e.target.getBoundingClientRect().top)+'px'});
 addEventListener('focusout',()=>{clearTimeout(z);z=setTimeout(()=>{if(!yaz(document.activeElement))in_()},300)})}// hemen inerse basılan düğme parmağın altından kaçar
