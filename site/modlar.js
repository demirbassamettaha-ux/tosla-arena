'use strict';
/* ================= OYUN MODLARI =================
   mod: motorun türü (bot, iki, kupa, on). alt: bota karşı oynanan maçın çeşidi (lig, normal, serbest, macera, cilgin, ant). */
const MODL=[['lig','Lig maçı','Kazan, puan topla, küme atla','#ffc43a','#ee7a12'],['normal','Normal maç','Derecesiz, puan kaybetme derdi yok','#6fe0ff','#1a86c4'],['online','Online','Gerçek rakiplere karşı oyna','#46dba6','#128a68'],['macera','Macera','30 bölüm, 6 patron, 90 yıldız','#58c9ff','#1c66d8'],['kupa','Kupa','Dört rakip, tek kupa','#a98aff','#5a36d0'],
 ['cilgin','Çılgın maç','Her maçta başka kural','#ff86c0','#cc2f76'],['serbest','Serbest maç','Zorluğu ve süreyi sen seç','#7c98ff','#3450c8'],['iki','İki kişi','Aynı klavyede kapışın','#ff9a66','#d0421e'],['ant','Antrenman','Hareketleri öğren, ödülü al','#a2e452','#458f1a']];
const modu=k=>MODL.find(m=>m[0]==k)||MODL[0];
let alt='lig',K_=0;const MC={b:0,sec:1},CG={k:''};
const noIx=no=>CH.findIndex(c=>c.no==no),bugunKural=()=>Object.keys(KRL)[EKO.prog.today()%10];
// Zorluk sürekli bir sayıdır: 0 Kolay, 1 Orta, 2 Zor, 3 Efsane; aradakiler karışım, 3'ün üstü patronlar
function zrKar(s){const i=clamp(Math.floor(s),0,2),u=clamp(s-i,0,1.6),a=ZOR[i],b=ZOR[i+1],k=q=>lerp(a[q],b[q],u);return{re:Math.max(.02,k('re')),no:Math.max(2,k('no')),hz:k('hz'),ak:clamp(k('ak'),0,1)}}
const gucum=()=>mod=='bot'&&alt!='serbest'&&EKO?EKO.prog.getLeagueSkill():A.zor,gucNo=()=>clamp(Math.round(gucum()),0,3);
function modGit(k){A.son=k;yaz_();mod='bot';alt='lig';taraf=0;sek=CH[ben_()].yil;
 if(k=='online')return git('online');if(k=='macera')return git('macera');if(k=='cilgin')return git('cilgin');
 if(k=='kupa'){mod='kupa';return git(K&&!K.bit?'kupa':'sec')}if(k=='iki'){mod='iki';return git('sec')}
 alt=k;if(k=='serbest')git('sec');else if(k=='ant')mac();else aramaBasla()}
$('oyna').onclick=()=>modGit(A.son||'lig');
SCR.modlar=()=>{const L=EKO?.prog.getLeague(),b={lig:L&&`${L.tier.name} ${L.points}`,macera:EKO&&`${EKO.prog.getStars()}/90 yıldız`,kupa:A.kupa?`${A.kupa} kupa`:'',ant:EKO&&`${EKO.prog.getDrills().filter(d=>d.done).length}/6`};
 $('mdg').innerHTML=MODL.map(([k,a,y,u,v])=>`<button class="mdc" data-md="${k}" style="--u:${u};--a:${v}"><canvas data-m="${k}"></canvas>${b[k]?`<i class="et">${b[k]}</i>`:''}<span><b${k=='online'?' lang="en"':''}>${a}</b><small>${y}</small></span></button>`).join('');
 kartlar=[...$('mdg').querySelectorAll('canvas')].map(c=>[c,c=>modCiz(c,c.dataset.m)])};

/* --- lig --- */
SCR.lig=()=>{const P=EKO.prog,L=P.getLeague(),T=EKO.db.data.league,s=P.getStats();
 $('lgg').innerHTML=`<div class="pnl lgs"><img src="${ligResim(L.index)}" alt=""><h2>${L.tier.name}</h2><div class="cb" style="--v:${L.progress*100}%"><i></i><b>${L.next?`${L.points} / ${L.next.points} puan`:`${L.points} puan`}</b></div><p>${L.next?`${L.next.name} için ${L.next.points-L.points} puan kaldı.`:'En üst kümedesin.'}</p><p>Galibiyet +${T.win}, fark başına +${T.diffBonus}. Yenilgi ${L.tier.loss?'−'+L.tier.loss:'puan götürmez'}. Online hızlı maçta galibiyet +${T.win+T.onlineBonus}.</p><p>Üst üste ${s.streak} galibiyet, en iyisi ${s.bestStreak}</p><button class="bt oy buy" data-md="lig">${DUD}Maç ara</button></div>
 <div class="lgy">${T.tiers.map((t,i)=>`<div class="${i==L.index?'ben_':i>L.index?'son_':''}" style="--c:${t.color}"><img src="${ligResim(i)}" alt="">${i<=EKO.inv.saves.data.progress.leagueClaimed&&i?ik('tik').replace('class="ic"','class="ic tk"'):''}<b>${t.name}</b><small>${t.points} puan</small><div class="odl">${odl(t.reward)||'Başlangıç'}</div></div>`).join('')}</div>`;kartlar=[]};

/* --- macera --- */
const HRY=[[11,72],[30,40],[49,68],[67,34],[86,56]],yldz=n=>'★'.repeat(n)+`<i>${'★'.repeat(3-n)}</i>`;
SCR.macera=onc=>{const P=EKO.prog,L=P.getLevels(),n=P.getNextLevel(),B=EKO.db.data.adventure.regions;if(onc!='macera'){MC.sec=Math.min(n,L.length);MC.b=L[MC.sec-1].region}
 const b=B[MC.b],S=L.filter(l=>l.region==MC.b),ys=k=>L.filter(l=>l.region==k).reduce((t,l)=>t+l.stars,0);sahneYukle(sahaIx(b.arena));
 $('mcY').innerHTML=`${yl('★')}${P.getStars()} / 90`;$('mcS').innerHTML=B.map((r,i)=>`<button class="${i==MC.b?'on':''} ${L.find(l=>l.region==i).no>n?'kp':''}" data-b="${i}">${r.name}<small>${ys(i)}/15</small></button>`).join('');
 const yol='M'+HRY.map(([x,y],i)=>{if(!i)return`${x} ${y}`;const[a,c]=HRY[i-1];return`C${(a+x)/2} ${c} ${(a+x)/2} ${y} ${x} ${y}`}).join(' ');
 $('mcH').style.backgroundImage=`url(h/${SAHA[sahaIx(b.arena)].no}.webp)`;$('mcH').innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${yol}"/><path d="${yol}"/></svg>`+S.map((l,i)=>`<button class="dgm ${l.boss?'pat':''} ${l.no>n?'kp':''} ${l.no==MC.sec?'sec_':''} ${l.no==n&&!l.stars?'sir':''}" style="left:${HRY[i][0]}%;top:${HRY[i][1]}%;--c:${b.color}" data-l="${l.no}" aria-label="Bölüm ${l.no}, ${CH[noIx(l.rival)].ad}, ${l.stars} yıldız"><span class="yv"><canvas></canvas></span><span class="no">${l.boss?'Patron':l.no}</span><span class="yy">${yldz(l.stars)}</span></button>`).join('');
 const l=L[MC.sec-1],c=CH[noIx(l.rival)],kp=l.no>n,A_=EKO.db.data.adventure,k=KRL[l.rule];
 $('mcD').innerHTML=`<div class="kr"><div class="sah"><canvas></canvas></div></div><h3>${l.no}. ${esc(c.ad)}</h3><div class="kvr"><span class="et" style="--c:#07101f">${l.seconds} sn</span>${k?`<span class="et" style="--c:color-mix(in srgb,${k.c} 72%,#0a1328)">${k.ad}</span>`:''}${l.boss?'<span class="et">Patron</span>':''}</div>${k?`<p>${k.ac}</p>`:''}<ul>${['Maçı kazan','En az iki farkla kazan',`En çok ${l.maxConceded} gol ye`].map((y,i)=>`<li class="${l.stars>i?'on':''}"><b>★</b>${y}</li>`).join('')}</ul><div class="odl">Yıldız başına ${odl([{type:'coins',amount:A_.starCoins+A_.starCoinsPerLevel*l.no}])}</div>${l.boss&&!l.stars?`<div class="odl">Patron ödülü ${odl(A_.bossReward)}</div>`:''}<button class="bt oy buy" id="mcO" ${kp?'disabled':''}>${kp?'Kilitli':DUD+'Oyna'}</button>`;
 const R=[...$('mcH').querySelectorAll('canvas')];kartlar=[[$('mcD').querySelector('canvas'),c.i,1,-1],...S.map((l,i)=>[R[i],cv=>tuval(cv,(x,w,h)=>{const s=h/(l.boss?262:246);drawChar(x,noIx(l.rival),w*.5,h*1.02,s,-1,idle(mt,l.no),mt)})])]};
$('mcS').onclick=e=>{const b=e.target.closest('button');if(!b)return;MC.b=+b.dataset.b;const L=EKO.prog.getLevels().filter(l=>l.region==MC.b),n=EKO.prog.getNextLevel();MC.sec=(L.find(l=>l.no==n)||L[0]).no;SCR.macera('macera')};
$('mcH').onclick=e=>{const b=e.target.closest('.dgm');if(!b)return;MC.sec=+b.dataset.l;SES.sec();SCR.macera('macera')};
$('mcD').onclick=e=>{if(e.target.closest('#mcO')){mod='bot';alt='macera';mac()}};

/* --- çılgın maç --- */
SCR.cilgin=()=>{const g=bugunKural(),ks=(k,c,a,y,ek='')=>`<button class="klc ${ek} ${CG.k===k?'secili':''}" style="--c:${c}" data-k="${k}"><canvas></canvas>${ek?'<i class="et">Günün kuralı</i>':''}<b>${a}</b><small>${y}</small></button>`;if(CG.k===''&&!CG.ac){CG.k=g;CG.ac=1}
 const Q=[g,...Object.keys(KRL).filter(k=>k!=g)];$('clg').innerHTML=Q.map(k=>ks(k,KRL[k].c,KRL[k].ad,KRL[k].ac,k==g?'gn':'')).join('')+ks('?','#5b86ff','Sürpriz','Kuralı maç başlayınca görürsün');
 const k=KRL[CG.k];$('clA').textContent=k?`${k.ad}: ${k.ac}.`:'Kural her maçta kurayla seçilir.';kartlar=[...$('clg').querySelectorAll('canvas')].map((c,i)=>[c,c=>kuralCiz(c,Q[i])])};
$('clg').onclick=e=>{const b=e.target.closest('.klc');if(b){CG.k=b.dataset.k;SES.sec();SCR.cilgin()}};$('clO').onclick=()=>{mod='bot';alt='cilgin';aramaBasla()};

/* --- maçı kur --- */
function mac(){const bt=mod=='bot',L=bt&&alt=='macera'?EKO.prog.getLevels()[MC.sec-1]:null,ant=bt&&alt=='ant',bul=bt&&!L&&!ant?AR.r:null,kp=mod=='kupa',sk=kp?K.tur:L?L.skill:ant?0:gucum(),z=clamp(Math.round(sk),0,3);
 const rk=kp?K.r[K.tur]:L?noIx(L.rival):ant?noIx(18):bul?bul.i:A.sec[1],E=EKO?EKO.macHazirla(ant?'ant':mod,rk,z,bul):{};
 macKur({mod,alt:bt?alt:mod,a:ben_(),b:rk,...E,saha:L?sahneKoy(L.arena):sahneSec(),zor:z,botz:ant?{re:.7,no:190,hz:.4,ak:0}:bt&&alt!='serbest'?zrKar(sk):null,kural:L?L.rule:bt&&alt=='cilgin'?(CG.k=='?'?pick(Object.keys(KRL)):CG.k):'',
  ad2:bul?bul.takma:null,sure:ant?1e7:(L?L.seconds:bt&&(alt=='lig'||alt=='normal')?75:bt&&alt=='cilgin'?60:A.sure)+(E.ekSure||0),tkr:A.tkr!==false&&!ant,lv:L?L.no:0});birik=0;antCiz();git('mac')}
$('mD').onclick=()=>git('mac');$('mB').onclick=()=>mac();
// lig maçını ya da online hızlı maçı yarıda bırakmak yenilgi sayılır
$('mC').onclick=()=>{const hz=M?.mod=='on'&&!!OD.lb?.hizli&&!OD.lb.dz;if((M?.alt=='lig'||hz)&&M.hal!='bitti'&&!M.terk&&EKO){const n=hz?AG.ben:0,r=EKO.prog.record({mode:hz?'online':'lig',won:false,online:hz,ranked:hz,goals:M.p[n].gol,conceded:M.p[1-n].gol,moves:hamle(M.p[n])});if(r.league?.change)haber(`Maçı bıraktın, ${r.league.change} lig puanı`)}git('menu')};

/* --- antrenman: yapılan hareketler sağdaki listeden silinir --- */
const ANT={n:-1};
const antDeg=(d,p)=>({combo:p.ist.kmb,volleys:p.ist.vole,bicycles:p.ist.rov,perfects:p.ist.tam,dashes:p.ist.tos,specials:p.ist.ozs})[d.stat]||0;
function antCiz(){const a=$('antP');a.hidden=!(M&&M.alt=='ant');if(a.hidden)return;const D=EKO.prog.getDrills(),s=D.find(d=>!d.done);a.innerHTML=s?`<div class="simdi"><img src="${madalya(ANTI[s.stat]||'top',2)}" alt=""><span><b>${s.name}</b><small>${s.hint}</small></span><span class="odl">${odl(s.reward)}</span></div><div class="nok">${D.map(d=>`<i class="${d.done?'bit':d==s?'simdi':''}"></i>`).join('')}</div>`:'<div class="simdi"><span><b>Hepsi tamam</b><small>İstediğin kadar oyna, çıkmak için molaya al.</small></span></div>'}
const ANTI={combo:'top',volleys:'vole',bicycles:'rov',perfects:'tam',dashes:'tos',specials:'ozel'};
function antAdim(){const n=(M.t*4|0);if(n==ANT.n)return;ANT.n=n;const p=M.p[0];if(p.en<100&&!EKO.prog.getDrills().find(d=>d.stat=='specials').done)p.en=Math.min(100,p.en+2);
 for(const d of EKO.prog.getDrills())if(!d.done&&antDeg(d,p)>=d.target){const r=EKO.prog.finishDrill(d.id);if(!r.ok)continue;SES.hazir();EKO.bildir(`${d.name}: +${d.reward[0].amount} altın`,1);antCiz();if(r.all)setTimeout(()=>{if(ekran=='mac')git('mola');odulGoster('Antrenman tamam!',r.given.filter(g=>g.type!='coins'))},900)}}

/* --- kupa --- */
const TUR=['Son 16','Çeyrek final','Yarı final','Final'];
SCR.kupa=()=>{$('kupB').textContent=TUR[K.tur];$('yol').innerHTML=K.r.map((i,n)=>`<div class="${n<K.tur?'gecti':n==K.tur?'simdi':''}">${kart(CH[i])}${n<K.tur?'Geçildi':TUR[n]}</div>`).join('');kartlar=[...$('yol').querySelectorAll('.krt')].map(k=>[k.querySelector('canvas'),+k.dataset.i,.86,1])};
$('kupO').onclick=()=>mac();

/* --- maç sonu: kim kazandı, sırada ne var --- */
const hamle=p=>({volleys:p.ist.vole,bicycles:p.ist.rov,perfects:p.ist.tam,dashes:p.ist.tos,combo:p.ist.kmb,saves:p.kurt,headers:p.ist.kaf||0,specials:p.ist.oz||0,longShots:p.ist.uz||0});
function macBitti(){const on=M.mod=='on',[a,b]=on&&AG.ben?[M.p[1],M.p[0]]:M.p,k=M.terk?!!M.kz:a.gol>b.gol,iki=M.mod=='iki',mc=M.alt=='macera';let bs=iki?`${(k?a:b).ch.ad} kazandı`:k?'Kazandın!':'Kaybettin',al='',d=iki||mc?'Rövanş':'Yeni rakip';
 if(mod=='kupa'){K.bit=0;if(k&&K.tur==3){A.kupa++;yaz_();bs='Kupa senin!';d='Yeni kupa';K.bit=1}else if(k){d='Sıradaki maç';al=`${TUR[K.tur]} geçildi. Sırada ${CH[K.r[K.tur+1]].ad} var.`}else{d='Tekrar dene';al=`${TUR[K.tur]} turunda kaldın. Aynı turdan sürdürebilirsin.`}}
 if(on){d='Lobiye dön';if(M.terk)al=M.terk}if(mc)d=k?'Haritaya dön':'Tekrar dene';
 const R=EKO&&!iki?EKO.macSonu({mode:on?'online':M.alt,won:k,goals:a.gol,conceded:b.gol,difficulty:M.zor,cupWon:mod=='kupa'&&k&&K.tur==3,level:M.lv,online:on,ranked:on&&!!OD.lb?.hizli&&!OD.lb.dz,moves:hamle(a)}):null;
 $('sonB').textContent=bs;$('sD').innerHTML=DUD+d;$('sK').hidden=on||mc;$('son').classList.toggle('kaz',k||iki);$('son').classList.toggle('kay',!k&&!iki);sonCiz(a,b,k,al,R);k||iki?SES.kazan():SES.kaybet();git('son');$('sD').focus()}
$('sD').onclick=()=>{if(mod=='on'){lobiDon();return}const k=M&&M.p[0].gol>M.p[1].gol;if(mod=='kupa'){if(k&&K.tur==3){git('sec');return}if(k)K.tur++;git('kupa')}else if(mod=='bot'&&alt=='macera')k?git('macera'):mac();else if(mod=='bot')aramaBasla();else mac()};
$('sM').onclick=()=>git('menu');$('sK').onclick=()=>{taraf=0;if(mod=='bot'&&alt!='serbest'){git('dolap');return}git('sec')};
