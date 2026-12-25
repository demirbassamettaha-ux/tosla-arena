'use strict';
/* ================= ONLINE: arkadaş, davet, lobi, hızlı maç =================
   Bağlantı artifact'te `room` özelliği, kendi adresinde baglan.js'dir: herkes kendi durumunu yayınlar, diğerleri okur. Sunucuda kayıt yoktur;
   arkadaş listesi bu cihazda durur, istek ve kabul iki taraf çevrimiçiyken tamamlanır. Gelen her değer süzülür. */
const SR_=window.SURUM||'';// iki tarafın oyun sürümü aynı değilse maç başlamaz
const HRF='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',kodUret=n=>{const a=crypto.getRandomValues(new Uint8Array(n));return[...a].map(v=>HRF[v%32]).join('')};
const temiz=(s,n=14)=>String(s??'').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,n),kodMu=(k,n)=>typeof k=='string'&&k.length==n&&[...k].every(h=>HRF.includes(h));
let OB={k:kodUret(6),ad:'',ark:[],is:[]};try{const o=JSON.parse(localStorage.getItem('tosla-online')||'null');if(o&&kodMu(o.k,6))OB={...OB,...o}}catch{}
if(!OB.ad)OB.ad='Oyuncu'+OB.k.slice(0,3);
const obYaz=()=>{try{localStorage.setItem('tosla-online',JSON.stringify(OB))}catch{}};obYaz();
const OD={R:null,hal:'bekle',lb:null,ara:0,dz:0,red:new Set(),davG:null,davS:new Map(),son:'',mesaj:''};
const eslikci=()=>OD.R?OD.R.peers().filter(p=>!p.sameTab&&p.kind=='viewer'&&p.presence&&kodMu(p.presence.k,6)):[];
const benP=()=>OD.R?.peers().find(p=>p.sameTab)?.peer;
const kisi=p=>({peer:p.peer,by:p.by,k:p.presence.k,ad:temiz(p.presence.ad)||'Oyuncu',c:CH[p.presence.c]?p.presence.c:0,sv:clamp(p.presence.sv|0,1,99),d:p.presence.d});
const ark=k=>OB.ark.find(a=>a.k==k),arkMi=x=>{const a=ark(x.k);return!!a&&!(a.by&&x.by&&a.by!=x.by)};
const DUR={menu:'Çevrimiçi',lobi:'Lobide',mac:'Maçta',ara:'Rakip arıyor'};
const arkEkle=x=>{if(x.k==OB.k||ark(x.k))return;OB.ark.push({k:x.k,ad:x.ad,by:x.by||null});if(OB.ark.length>60)OB.ark.shift();OB.is=OB.is.filter(q=>q!=x.k);obYaz();haber(`${x.ad} artık arkadaşın`)};
const haber=s=>{if(EKO)EKO.bildir(s)};

/* --- yayın --- */
function yayin(){if(!OD.R)return;const E=eslikci(),d=AG.on?'mac':OD.lb?'lobi':OD.ara?'ara':'menu';
 const o={sr:SR_,k:OB.k,ad:OB.ad,c:ben_(),sv:EKO?EKO.seviye(ben_()):1,d,o:OD.lb?.hizli?OD.lb.kod:null,es:OD.es||null,dz:OD.dz,is:OB.is.slice(0,20),kb:E.filter(p=>Array.isArray(p.presence.is)&&p.presence.is.includes(OB.k)&&ark(p.presence.k)).map(p=>p.presence.k).slice(0,20),dv:OD.davG};
 const s=JSON.stringify(o);if(s!=OD.son){OD.son=s;OD.R.presence(o).catch(()=>{})}}
function agBak(){// arkadaşlık, davet ve eşleşme: herkesin yayınından okunur
 if(!OD.R)return;const E=eslikci();
 for(const p of E){const x=kisi(p),q=p.presence;if(x.k==OB.k)continue;const a=ark(x.k);if(a&&arkMi(x)&&(a.ad!=x.ad||!a.by&&x.by)){a.ad=x.ad;a.by=x.by||a.by;obYaz()}
  if(OB.is.includes(x.k)&&(Array.isArray(q.kb)&&q.kb.includes(OB.k)||Array.isArray(q.is)&&q.is.includes(OB.k)))arkEkle(x);
  const v=q.dv;if(v&&v.k==OB.k&&kodMu(v.o,5)&&OD.davS.get(p.peer)!=v.n&&!AG.on&&OD.lb?.kod!=v.o){OD.davS.set(p.peer,v.n);davetGel(x,v.o)}}
 if(OD.ara&&!OD.lb&&performance.now()-OD.ara>900){const me=benP(),H=[...E.filter(p=>p.presence.d=='ara'&&!!p.presence.dz==!!OD.dz).map(p=>p.peer),me].sort(),es=H[H.indexOf(me)^1]||null;OD.es=es;
  const p=E.find(q=>q.presence.es==me&&!!q.presence.dz==!!OD.dz&&(q.peer==es||q.presence.d=='lobi'));if(p&&me){const kc=me<p.peer,kd=hizliKod(me,p.peer);if(p.presence.d=='ara'||p.presence.o==kd){OD.ara=0;lobiGir(kd,{kur:kc,hizli:true})}}}else if(!OD.ara&&!OD.lb?.hizli)OD.es=null;
 yayin();if(ekran=='online')onlineCiz();if(ekran=='lobi')lobiCiz()}
const hizliKod=(a,b)=>{let h=7;for(const q of[a,b].sort().join('-'))h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;let s='';for(let i=0;i<5;i++){s+=HRF[h&31];h=(h>>>5)^Math.imul(h,31)>>>0}return s};

/* --- lobi --- */
async function odaAc(kod){const R=OD.R,ad='oda-'+kod.toLowerCase();try{const r=await R.join(ad);return{pres:o=>r.presence(o),peers:()=>r.peers(),on:f=>r.onPeers(f,()=>{}),cik:()=>r.leave()}}
 catch(e){if(e&&e.code=='upstream_error')throw e;let me={};// adlı oda verilmiyorsa ortak odada lobi alanıyla sürer
  const yol=()=>R.presence({lb:{kod,p:me}});return{pres:o=>{me={...me,...o};for(const k in me)if(me[k]===null)delete me[k];return yol()},peers:()=>R.peers().filter(p=>p.presence.lb?.kod==kod).map(p=>({...p,presence:p.presence.lb.p||{}})),on:f=>R.onPeers(f,()=>{}),cik:()=>R.presence({lb:null})}}}
const lobiMe=()=>{const L=OD.lb;return{sr:SR_,k:OB.k,ad:OB.ad,c:ben_(),sv:EKO?EKO.seviye(ben_()):1,ek:EKO?EKO.online():{},kur:!!L.kur,kon:L.rk||null,hz:!!L.hz,sure:L.sure,esit:L.esit,kr:L.kr||'',bs:L.bs||null,yk:L.yk||0,m:null}};
const lobiYay=()=>{const L=OD.lb;if(!L||!L.oda||AG.on)return;const o=lobiMe(),s=JSON.stringify(o);if(s!=L.son_){L.son_=s;L.oda.pres(o).catch(()=>{})}};
async function lobiGir(kod,o={}){if(!OD.R||OD.lb)return;OD.ara=0;const L=OD.lb={kod,kur:!!o.kur,hizli:!!o.hizli,dz:!!o.hizli&&!!OD.dz,t:performance.now(),sure:A.sure,esit:true,kr:'',hz:!!o.hizli,rk:null,bs:null,yk:0,sonN:0};mod='on';if(!(L.hizli&&ekran=='ara'&&AR.on))git('lobi');
 try{const od=await odaAc(kod);if(OD.lb!=L){od.cik();return}L.oda=od;L.dur=od.on(()=>lobiBak());L.t=performance.now();lobiYay()}catch{if(OD.lb==L){OD.lb=null;haber('Lobiye bağlanılamadı, tekrar dene');git('online')}}}
function lobiCik(s){const L=OD.lb;OD.lb=null;OD.davG=null;OD.es=null;AG.bitir();if(L){L.dur?.();L.oda?.cik?.()?.catch?.(()=>{})}if(s)haber(s);yayin()}
const lobiRakip=()=>{const L=OD.lb;if(!L?.oda)return null;return L.oda.peers().find(p=>p.peer==L.rk)||null};
function lobiBak(){const L=OD.lb;if(!L||!L.oda)return;const me=benP(),D=L.oda.peers().filter(p=>!p.sameTab&&p.kind!='agent'&&kodMu(p.presence?.k,6)),yas=performance.now()-L.t;
 let r=D.find(p=>p.peer==L.rk);
 if(L.rk&&!r){if(!L.git_)L.git_=performance.now();if(performance.now()-L.git_>(AG.on?6000:2500)){L.git_=0;const ad=L.rkAd||'Rakip';L.rk=null;L.kur=true;L.hz=false;L.bs=null;L.yk=0;L.mac=null;if(AG.on){agTerk(`${ad} maçtan ayrıldı`,true)}else{haber(`${ad} lobiden ayrıldı`);if(L.hizli){lobiCik();git('online');return}}}}
 else L.git_=0;
 if(!L.rk&&!AG.on){const bos=D.filter(p=>!p.presence.kon||p.presence.kon==me);if(D.length>=2&&!bos.length&&!L.kur&&yas>700){lobiCik('Bu lobi dolu');git('online');return}
  r=bos.find(p=>p.presence.kon==me)||(yas>500||L.kur?bos.sort((a,b)=>a.peer<b.peer?-1:1)[0]:null);if(r){L.rk=r.peer;L.rkAd=temiz(r.presence.ad)||'Rakip';SES.sec();if(!L.hizli)L.hz=false}
  else if(!L.kur&&!D.length&&yas>(L.hizli?9000:5000)){lobiCik(L.hizli?'Eşleşme düştü, yeniden ara':'Bu kodda açık lobi yok');git('online');return}}
 if(r){const q=r.presence;if(!!q.kur==L.kur&&!AG.on){const b=me<r.peer;if(q.kur?!b:b)L.kur=!L.kur}
  if(!L.kur){if([45,75,120].includes(q.sure))L.sure=q.sure;L.esit=q.esit!==false;L.kr=KRL[q.kr]?q.kr:'';if(q.bs&&q.bs.kar==me&&q.bs.n!=L.sonN&&!AG.on&&(ekran=='lobi'||ekran=='ara'))macYukle(q.bs,1)}
  else if(L.hizli&&!L.oto&&q.hz&&yas>1200){L.oto=1;lobiBasla()}
  if(L.mac&&!AG.on&&L.yk==L.mac.n&&(q.yk==L.mac.n||q.m?.n==L.mac.n))macBaslat()}
 lobiYay();if(ekran=='lobi')lobiCiz()}
/* --- maça geçiş --- */
const ekSuz=(e,esit,i)=>{e=e&&typeof e=='object'?e:{};const eq={};for(const k of['h','s','t','y','g'])if(typeof e.eq?.[k]=='string'&&RES[e.eq[k]])eq[k]=e.eq[k];if(typeof e.eq?.k=='string'&&Object.hasOwn(KALE,e.eq.k))eq.k=e.eq.k;if(typeof e.eq?.b=='string'&&Object.hasOwn(TOPG,e.eq.b))eq.b=e.eq.b;const o={eq,ifs:ifSuz(e.ifs)};
 if(!esit&&e.st)o.stats=Object.fromEntries(['hiz','sut','zip','den'].map(k=>[k,clamp(+e.st[k]||5,1,18)]));o.gc=(Array.isArray(e.gc)?e.gc:[]).filter(g=>Array.isArray(g)&&EKO?.db.getPower(g[0])).slice(0,3).map(g=>[g[0],esit?1:clamp(g[1]|0,1,5)]);return o};
function lobiBasla(){const L=OD.lb,r=lobiRakip();if(!L||!L.kur||!r||!r.presence.hz||L.mac||(r.presence.sr||'')!=SR_)return;const q=r.presence,T=sahneSec();
 macYukle(L.bs={n:Date.now()%1e9,kar:r.peer,a:ben_(),b:CH[q.c]?q.c:0,ekA:ekSuz(lobiMe().ek,L.esit),ekB:ekSuz(q.ek,L.esit),ad:[OB.ad,temiz(q.ad)||'Rakip'],sh:T.no,su:L.sure,kr:L.hizli?'':L.kr,th:Math.random()*1e9|0},0)}
function macYukle(b,ben){const L=OD.lb,i=SAHA.findIndex(s=>s.no===b.sh);if(i<0||!CH[b.a]||!CH[b.b])return;L.sonN=b.n;L.mac={n:b.n,b,ben,i,t:performance.now()};
 if(ben)SN=i;sahneYukle(i);const E=[ekSuz(b.ekA,false),ekSuz(b.ekB,false)];L.mac.E=E;
 const bak=()=>{if(OD.lb!=L||!L.mac||L.mac.n!=b.n||AG.on)return;const t=performance.now()-L.mac.t,hz=sahneHazir(i)&&hazirK(b.a)&&hazirK(b.b)&&E.every(e=>kaleHazir(e.eq.k)&&topHazir(e.eq.b)&&Object.values(e.eq).every(k=>!RES[k]||hazir_(RES[k])));
  if(hz&&L.yk!=b.n&&(araBitti()||t>12000)){L.yk=b.n;lobiYay();lobiBak()}if(t>25000){L.mac=null;L.bs=null;L.yk=0;L.hz=false;if(ekran=='ara')git('lobi');haber('Maç açılamadı, tekrar deneyin');lobiYay();return}setTimeout(bak,120)};bak();lobiYay();if(ekran=='lobi')lobiCiz()}
function macBaslat(){const L=OD.lb,{b,ben,i,E}=L.mac,ek=e=>({eq:e.eq,ifs:e.ifs,...(e.stats?{stats:e.stats}:{}),gucler:e.gc.map(g=>EKO.gucYap(g[0],g[1]))});mod='on';
 macKur({mod:'on',tkr:true,a:b.a,b:b.b,ekA:ek(E[0]),ekB:ek(E[1]),saha:SAHA[i],zor:1,kural:KRL[b.kr]?b.kr:null,sure:[45,75,120].includes(b.su)?b.su:75,ben,adlar:[temiz(b.ad?.[0])||'Oyuncu',temiz(b.ad?.[1])||'Rakip']});birik=0;
 AG.cek=()=>{const r=lobiRakip();if(r&&r.presence.m&&r.presence!==AG.sp){AG.sp=r.presence;AG.al(r.presence.m)}if(!r||AG.durak>1)lobiBak();if(AG.durak>15&&!M.terk)agTerk(OD.R.connected()?'Rakip bağlantıyı kaybetti':'Bağlantın koptu',OD.R.connected())};
 AG.gonder=m=>{L.oda?.pres(L.macY?{m}:(L.macY=1,{m,ek:null,bs:null})).catch(()=>{})};L.macY=0;AG.basla({ben,tohum:b.th|0,n:b.n});SES.carp(640);git('mac');yayin()}
function agTerk(s,kz){if(!M||M.bildi||M.terk)return;M.terk=s;M.kz=kz;M.bildi=1;macBitti()}
// Maçtan lobiye dönüş
function lobiDon(){const L=OD.lb;M=null;mMod='menu';ortam(0,0);AG.bitir();if(!L){git('online');return}L.mac=null;L.bs=null;L.yk=0;L.oto=0;L.hz=false;L.son_='';if(L.hizli){L.hizli=false}L.t=performance.now();git('lobi');lobiYay();yayin()}
function onEkran(e,onc){if(e=='menu'&&(OD.lb||OD.ara||AG.on)){OD.ara=0;if(OD.lb)lobiCik()}if(e=='online'){mod='on';agBak();onlineCiz(1)}if(e=='lobi')lobiCiz(1);yayin()}

/* --- ekranlar --- */
const onKart=(x,ek)=>`<div class="ok_ ${x.d?'var':''}"><canvas data-c="${x.c}"></canvas><div><b>${esc(x.ad)}</b><small>${x.d?DUR[x.d]||'Çevrimiçi':'Çevrimdışı'}</small></div>${ek}</div>`;
let onS='';
function onlineCiz(z){const v=!!OD.R,E=eslikci().map(kisi).filter(x=>x.k!=OB.k),U=new Map(E.map(x=>[x.k,x]));
 $('onDur').textContent=OD.hal=='yok'?'Online kapalı':!v?'Bağlanıyor':OD.R.connected()?`${U.size+1} kişi çevrimiçi`:'Yeniden bağlanıyor';$('onDur').className='onDur '+(v&&OD.R.connected()?'iyi':'');
 $('onYok').hidden=!['yok','zor'].includes(OD.hal);if(OD.hal=='zor')$('onYok').textContent='Online sunucularına ulaşılamıyor. İnternetini kontrol et, kendiliğinden yeniden denenecek.';for(const i of['onHizli','onNormal','onKur','onKat'])$(i).disabled=!v;$('onAra').textContent='İkisinde de rastgele bir rakiple eşleşirsin. Hızlı maç lig puanını etkiler, Normal maç derecesizdir.';
 if(document.activeElement!=$('onAd'))$('onAd').value=OB.ad;$('onKod').textContent=OB.k;
 const is=eslikci().filter(p=>Array.isArray(p.presence.is)&&p.presence.is.includes(OB.k)).map(kisi).filter(x=>!ark(x.k)&&!OD.red.has(x.k)&&x.k!=OB.k);
 const b=(a,k,s,c='')=>`<button class="bt kc ${c}" data-on="${a}" data-k="${esc(k)}">${s}</button>`;
 const L=OB.ark.map(a=>{const x=U.get(a.k);return x&&arkMi(x)?x:{k:a.k,ad:a.ad,c:-1,d:null}}).sort((p,q)=>!!q.d-!!p.d),diger=[...U.values()].filter(x=>!arkMi(x)&&!is.some(q=>q.k==x.k));
 const h=(is.length?'<h3>Arkadaşlık isteği</h3>'+is.map(x=>onKart(x,b('kabul',x.k,'Kabul','al')+b('red',x.k,'Sil'))).join(''):'')+`<h3>Arkadaşların</h3>`+(L.length?L.map(x=>onKart(x,(x.d&&x.d!='mac'?b('davet',x.k,'Davet','al'):'')+b('cikar',x.k,'Çıkar'))).join(''):'<p class="onB">Henüz arkadaşın yok. Arkadaşının kodunu yaz ya da aşağıdan ekle.</p>')
  +(OB.is.length?'<h3>Gönderdiğin istekler</h3>'+OB.is.map(k=>onKart(U.get(k)||{k,ad:k,c:-1,d:null},b('vazgec',k,'Vazgeç'))).join(''):'')+(diger.length?'<h3>Şu an oyunda</h3>'+diger.slice(0,30).map(x=>onKart(x,(OB.is.includes(x.k)?'':b('ekle',x.k,'Ekle','al')))).join(''):'');
 if(z||h!=onS){onS=h;const s=$('onL').scrollTop;$('onL').innerHTML=h;$('onL').scrollTop=s}
 kartlar=[[$('onBen'),ben_(),1,1,{eq:eq_()}],...[...$('onL').querySelectorAll('canvas')].filter(c=>c.dataset.c>=0).map(c=>[c,+c.dataset.c,1,1])]}
let lbS='';
function lobiCiz(z){const L=OD.lb;if(!L)return;const r=lobiRakip(),q=r&&{ad:temiz(r.presence.ad)||'Rakip',c:CH[r.presence.c]?r.presence.c:0,sv:clamp(r.presence.sv|0,1,99),hz:!!r.presence.hz,eq:ekSuz(r.presence.ek,true).eq},yuk=!!L.mac;
 $('lbKod').textContent=L.hizli?(L.dz?'Normal maç':'Hızlı maç'):L.kod;$('lbK').hidden=L.hizli;
 $('lb0A').innerHTML=`<b>${esc(OB.ad)}</b><small>${esc(CH[ben_()].ad)}, Sv. ${EKO?EKO.seviye(ben_()):1}</small><em class="${L.kur||L.hz?'on':''}">${L.kur?'Lobi sahibi':L.hz?'Hazır':'Hazır değil'}</em>`;
 $('lb1A').innerHTML=q?`<b>${esc(q.ad)}</b><small>${esc(CH[q.c].ad)}, Sv. ${q.sv}</small><em class="${q.hz||!L.kur?'on':''}">${!L.kur?'Lobi sahibi':q.hz?'Hazır':'Hazır değil'}</em>`:'<b>Rakip bekleniyor</b><small>Kodu gönder ya da aşağıdan davet et</small>';$('lb1').classList.toggle('bos',!q);
 $('lbSure').innerHTML=[45,75,120].map(s=>`<button class="${L.sure==s?'on':''}" data-on="sure" data-k="${s}" ${L.kur&&!yuk?'':'disabled'}>${s} sn</button>`).join('');
 $('lbEsit').innerHTML=[['1','Eşit güç'],['0','Kendi seviyen']].map(([v,s])=>`<button class="${+v==+L.esit?'on':''}" data-on="esit" data-k="${v}" ${L.kur&&!yuk?'':'disabled'}>${s}</button>`).join('');
 $('lbKr').textContent=KRL[L.kr]?.ad||'Normal';for(const i of['lbKrG','lbKrI'])$(i).disabled=!L.kur||yuk||L.hizli;
 const bb=$('lbB');const esk=q&&(r.presence.sr||'')!=SR_;bb.disabled=yuk||!q||esk||L.kur&&!q.hz;bb.textContent=esk?'Sürümler farklı, oyunu kapatıp açın':yuk?'Sahaya çıkılıyor':!q?'Rakip bekleniyor':L.kur?(q.hz?'Maçı başlat':'Rakip hazır değil'):L.hz?'Hazırsın, bekleniyor':'Hazırım';
 for(const i of['lbG','lbI'])$(i).disabled=yuk;
 const D=L.hizli||q?[]:eslikci().map(kisi).filter(x=>x.k!=OB.k&&arkMi(x)&&x.d!='mac'),h=D.map(x=>`<button class="bt kc" data-on="davet" data-k="${x.k}">${OD.davG?.k==x.k?'Davet gitti: ':'Davet et: '}${esc(x.ad)}</button>`).join('');if(z||h!=lbS){lbS=h;$('lbD').innerHTML=h}
 kartlar=[[$('lb0'),ben_(),.98,1,{eq:eq_()}],...(q?[[$('lb1C'),q.c,.98,-1,{eq:q.eq}]]:[])]; if(!q){const c=$('lb1C');c.getContext('2d').clearRect(0,0,c.width,c.height)}}
function davetGel(x,o){if(['mac','ac','kazi'].includes(ekran)||ekran=='ara'&&!AR.on)return;OD.dvt={o,ad:x.ad};$('davA').textContent=`${x.ad} seni maça çağırıyor`;$('davet').hidden=false;SES.hazir();clearTimeout(OD.dvz);OD.dvz=setTimeout(()=>$('davet').hidden=true,25000)}
$('davE').onclick=()=>{$('davet').hidden=true;const o=OD.dvt?.o;if(!o)return;if(OD.lb)lobiCik();OD.ara=0;lobiGir(o)};$('davH').onclick=()=>$('davet').hidden=true;
const istekAt=k=>{k=String(k).toUpperCase().replace(/[^A-Z0-9]/g,'');if(k==OB.k)return haber('Bu senin kodun');if(!kodMu(k,6))return haber('Arkadaş kodu 6 haneli olmalı');if(ark(k))return haber('Zaten arkadaşsınız');const x=eslikci().map(kisi).find(q=>q.k==k),bn=eslikci().find(p=>p.presence.k==k&&Array.isArray(p.presence.is)&&p.presence.is.includes(OB.k));if(bn)arkEkle(x);else if(!OB.is.includes(k)){OB.is.push(k);if(OB.is.length>20)OB.is.shift();haber(x?`${x.ad} için istek gönderildi`:'İstek hazır, arkadaşın oyuna girince görecek')}obYaz();yayin();if(ekran=='online')onlineCiz()};
const davetEt=async k=>{if(!OD.R)return;if(!OD.lb)await lobiGir(kodUret(5),{kur:true});if(!OD.lb)return;OD.davG={k,o:OD.lb.kod,n:Date.now()%1e9};yayin();lobiCiz();haber('Davet gönderildi')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-on]');if(!b||b.disabled)return;const k=b.dataset.k,L=OD.lb,x=()=>eslikci().map(kisi).find(q=>q.k==k);
 switch(b.dataset.on){case'kabul':{const q=x();if(q)arkEkle(q);break}case'red':OD.red.add(k);break;case'davet':davetEt(k);return;case'ekle':istekAt(k);return;case'vazgec':OB.is=OB.is.filter(q=>q!=k);obYaz();break;case'cikar':OB.ark=OB.ark.filter(a=>a.k!=k);obYaz();break;
  case'sure':if(L?.kur){L.sure=A.sure=+k;yaz_();lobiYay()}break;case'esit':if(L?.kur){L.esit=k=='1';lobiYay()}break;case'kural':if(L?.kur){const Q=['',...Object.keys(KRL)];L.kr=Q[(Q.indexOf(L.kr||'')+ +k+Q.length)%Q.length];lobiYay()}break}
 yayin();if(ekran=='online')onlineCiz();if(ekran=='lobi')lobiCiz()});
// dz: derecesiz; iki kuyruk birbiriyle eşleşmez
const onAra_=dz=>{OD.dz=dz;OD.ara=performance.now();OD.es=null;aramaOnline();agBak()};$('onHizli').onclick=()=>onAra_(0);$('onNormal').onclick=()=>onAra_(1);$('onKur').onclick=()=>lobiGir(kodUret(5),{kur:true});
$('onF').onsubmit=e=>{e.preventDefault();const k=$('onGir').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!kodMu(k,5))return haber('Lobi kodu 5 haneli olmalı');$('onGir').value='';lobiGir(k)};
$('onAF').onsubmit=e=>{e.preventDefault();istekAt($('onArk').value);$('onArk').value=''};
$('onAd').onchange=()=>{OB.ad=temiz($('onAd').value)||'Oyuncu'+OB.k.slice(0,3);obYaz();$('onAd').value=OB.ad;yayin()};
const kopya=async s=>{try{if(window.Uyg?.kopya)Uyg.kopya(s);else await navigator.clipboard.writeText(s);haber('Kod kopyalandı: '+s)}catch{haber('Kod: '+s)}};$('onKopya').onclick=()=>kopya(OB.k);$('lbKopya').onclick=()=>kopya(OD.lb?.kod||'');
$('lbB').onclick=()=>{const L=OD.lb;if(!L)return;if(L.kur)lobiBasla();else{L.hz=!L.hz;lobiYay();lobiCiz()}};$('lbCik').onclick=()=>{lobiCik();git('online')};
const lbKah=d=>{kahDeg(d);if(!OD.lb.kur&&OD.lb.hz)OD.lb.hz=false;lobiYay();lobiCiz()};$('lbG').onclick=()=>lbKah(-1);$('lbI').onclick=()=>lbKah(1);
/* --- bağlan --- */
(async()=>{const kp=()=>{OD.R=null;OD.hal='yok';if(ekran=='online')onlineCiz();if(AG.on)agTerk('Bağlantın koptu',false);else if(OD.lb){lobiCik('Online bağlantısı kapandı');git('online')}};
 try{let R;if(window.claude?.use)R=await claude.use('room');else{const z=setTimeout(()=>{OD.hal='zor';if(ekran=='online')onlineCiz()},15000);R=await baglanAc();clearTimeout(z)}if(!R)return kp();OD.R=R;OD.hal='var';R.onPeers(()=>agBak(),kp);R.onConnection(()=>{OD.son='';agBak()},()=>{});yayin();setInterval(()=>{agBak();lobiBak()},500)}catch{kp()}})();
