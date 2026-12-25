'use strict';
/* ================= EKRAN TUŞLARINI YERLEŞTİRME =================
   Her tuş sürüklenir, boyu ve saydamlığı ayarlanır. Yerler ekranın oranı olarak bu cihazda saklanır: A.dkd = {b:{tuş:[x,y,boy]}, op}.
   Dokunulmayan tuş hazır yerinde kalır (dokun.js DT). */
const DZ={sec:null,don:'ayar',b:null,sur:null,ad:{sol:'Sol',sag:'Sağ',vur:'Şut',zip:'Zıpla',tos:'Tos',guc:'Özel şut',g0:'1. güç',g1:'2. güç',g2:'3. güç',mola:'Mola',ifa:'İfade'}};
const dzTus=()=>[...$('dok').querySelectorAll('[data-t]:not([data-t^=i]),[data-d]')],dzAd=e=>e.dataset.t||e.dataset.d,dzYaz=()=>{const o=A.dkd;if(o&&(!o.b||!Object.keys(o.b).length))delete o.b;if(o&&!Object.keys(o).length)delete A.dkd;yaz_()};
// tuşun şimdiki yerini oran olarak kaydeder
function dzAl(e,boy){const r=e.getBoundingClientRect(),k=dzAd(e),B=(A.dkd??={}).b??={},s=boy??(B[k]?B[k][2]:1);B[k]=[+((r.left+r.width/2)/innerWidth).toFixed(4),+((r.top+r.height/2)/innerHeight).toFixed(4),+s.toFixed(2)]}
function duzenAc(){DZ.don=ekran=='mola'?'mola':'ayar';DZ.b=JSON.stringify(A.dkd||null);DZ.sec=null;git('duzen')}
SCR.duzen=()=>{dokCiz();dzPanel()};
function dzPanel(){const k=DZ.sec,o=A.dkd||{},b=k?o.b?.[k]?.[2]??1:null;$('dzA').textContent=k?DZ.ad[k]:'Bütün tuşlar';
 const L=k?[b]:dzTus().map(e=>o.b?.[dzAd(e)]?.[2]??1),v=L.reduce((a,c)=>a+c,0)/L.length;$('dzB').value=v*100;$('dzB').style.setProperty('--v',(v*100-60)/1.1+'%');const op=o.op??.86;$('dzO').value=op*100;$('dzO').style.setProperty('--v',(op*100-25)/.75+'%');
 for(const e of dzTus())e.classList.toggle('dzs',dzAd(e)==k);
 const R=dzTus().map(e=>e.getBoundingClientRect()),ust=R.some((a,i)=>R.some((c,j)=>j>i&&Math.hypot(a.left+a.width/2-c.left-c.width/2,a.top+a.height/2-c.top-c.height/2)<(a.width+c.width)/2-4));$('dzN').textContent=ust?'İki tuş üst üste biniyor.':k?'Boyunu aşağıdan değiştir, boş yere dokun: bütün tuşlar.':'Tuşları parmağınla istediğin yere sürükle.';$('dzN').classList.toggle('uyr',ust)}
function dzBas(e){const b=e.target.closest?.('[data-t],[data-d]');e.preventDefault();if(!b){DZ.sec=null;return dzPanel()}const r=b.getBoundingClientRect();DZ.sec=dzAd(b);DZ.sur={id:e.pointerId,e:b,dx:e.clientX-r.left-r.width/2,dy:e.clientY-r.top-r.height/2,x:e.clientX,y:e.clientY,git:false};try{$('dok').setPointerCapture(e.pointerId)}catch{}dzPanel()}
// sürüklerken öbür tuşların hizasına yapışır, hiza çizgisi görünür
function dzCek(e){const s=DZ.sur;if(!s||s.id!=e.pointerId)return;if(!s.git&&Math.hypot(e.clientX-s.x,e.clientY-s.y)<5)return;s.git=true;const w=s.e.offsetWidth/2;let x=clamp(e.clientX-s.dx,w+2,innerWidth-w-2),y=clamp(e.clientY-s.dy,w+2,innerHeight-w-2),hx=null,hy=null;
 for(const o of dzTus()){if(o==s.e)continue;const r=o.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;if(hx==null&&Math.abs(cx-x)<7)hx=x=cx;if(hy==null&&Math.abs(cy-y)<7)hy=y=cy}
 const B=(A.dkd??={}).b??={},k=dzAd(s.e);B[k]=[x/innerWidth,y/innerHeight,B[k]?.[2]??1];s.e.style.cssText=dkYer(k);
 $('dzX').hidden=hx==null;$('dzY').hidden=hy==null;if(hx!=null)$('dzX').style.left=hx+'px';if(hy!=null)$('dzY').style.top=hy+'px'}
function dzBirak(e){const s=DZ.sur;if(!s||s.id!=e.pointerId)return;DZ.sur=null;$('dzX').hidden=$('dzY').hidden=true;if(s.git){dzAl(s.e);dzYaz();SES.tik()}dzPanel()}
$('dzB').oninput=()=>{const v=$('dzB').value/100;for(const e of dzTus())if(!DZ.sec||dzAd(e)==DZ.sec){const k=dzAd(e);if(!A.dkd?.b?.[k])dzAl(e,1);A.dkd.b[k][2]=v;e.style.cssText=dkYer(k)}dzPanel()};
$('dzO').oninput=()=>{(A.dkd??={}).op=$('dzO').value/100;$('dok').style.setProperty('--op',A.dkd.op);dzPanel()};$('dzB').onchange=$('dzO').onchange=()=>dzYaz();
// hazır düzenler: 0 standart, 1 solak (aynalı), 2 geniş aralık
const dzHazir=n=>{const op=A.dkd?.op;delete A.dkd;if(op!=null)A.dkd={op};dokCiz();if(n){for(const e of dzTus()){if(e.dataset.d)continue;dzAl(e)}const B=A.dkd.b;for(const k in B){if(n==1)B[k][0]=+(1-B[k][0]).toFixed(4);else{B[k][2]=1.18;const y=B[k][1];B[k][1]=+(1-(1-y)*1.16).toFixed(4);B[k][0]=+(B[k][0]<.5?B[k][0]*1.16:1-(1-B[k][0])*1.16).toFixed(4)}}if(n==1){const t=B.sol;B.sol=B.sag;B.sag=t}}
 dzYaz();DZ.sec=null;dokCiz();dzPanel()};
$('dzH').onclick=e=>{const b=e.target.closest('[data-hz]');if(b)dzHazir(+b.dataset.hz)};
$('dzT').onclick=()=>git(DZ.don);$('dzV').onclick=()=>{const o=JSON.parse(DZ.b);if(o)A.dkd=o;else delete A.dkd;yaz_();git(DZ.don)};
for(const i of['aK','mK'])$(i).onclick=duzenAc;
