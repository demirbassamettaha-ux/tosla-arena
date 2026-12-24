'use strict';
/* ================= SES: gerçek kayıtlar (kaynaklar: ses/KAYNAK.txt) =================
   Uzun döngülerin başında ve sonunda 0,3 sn sarma payı var; döngü noktaları payın içinden seçilir. */
let ac,ana,efG,muG,trG,mMod='menu',yuk=null;const BF={},DG={};
const WAVS='adim0 adim1 adim2 adim3 ag carp davul kafa0 kafa1 kaybol kon saat sarj savur sec sek0 sek1 tik tos uclu vur0 vur1 vur2 zip'.split(' '),
 MP3S='agir alkis ates buz cosku davulcu direk duduk1 duduk3 falso gol hayalet hazir kaybet kazan muzik patla ruzgar simsek sinema tribun uuu zehir'.split(' '),
 DONGU={tribun:20,cosku:12,davulcu:16*60/104,muzik:24*4*60/112};
const HAM={};// dosyalar önceden iner, ilk dokunuşta çözülür
for(const n of[...WAVS,...MP3S])HAM[n]=fetch(`ses/${n}.${WAVS.includes(n)?'wav':'mp3'}`).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
function sesAc(){if(ac){if(ac.state=='suspended')ac.resume();return}
 try{ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});ana=ac.createDynamicsCompressor();ana.threshold.value=-10;ana.ratio.value=5;ana.attack.value=.004;ana.release.value=.18;const cik=ac.createGain();cik.gain.value=.82;ana.connect(cik).connect(ac.destination);
  for(const f of[()=>efG=ac.createGain(),()=>muG=ac.createGain(),()=>trG=ac.createGain()])f().connect(ana);sesDuzey();
  yuk=Promise.all(Object.keys(HAM).map(n=>HAM[n].then(b=>b&&ac.decodeAudioData(b)).then(b=>{if(!b)return;BF[n]=b;if(DONGU[n])dongu(n)}).catch(()=>{})))}catch{ac=null}}
function dongu(n){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=BF[n];s.loop=true;s.loopStart=.15;s.loopEnd=.15+DONGU[n];g.gain.value=0;s.connect(g).connect(n=='muzik'?muG:trG);s.start(0,.15);DG[n]=g;if(n=='muzik')ortam(0,0)}
const git_=(n,v,t=.3)=>{if(DG[n])DG[n].gain.setTargetAtTime(v,ac.currentTime,t)};
function sesDuzey(){if(ac){const t=ac.currentTime;efG.gain.setTargetAtTime(A.ses?.85*(A.sv??1):0,t,.03);trG.gain.setTargetAtTime(A.ses?A.sv??1:0,t,.1);muG.gain.setTargetAtTime(A.muz?.42*(A.mv??1):0,t,.1)}}
/* Tribün: h coşku 0…1, y topun kaleye yakınlığı 0…1 */
let davT=0,davA=false;
function ortam(h,y,mac=mMod=='mac'){if(!ac)return;const t=ac.currentTime;
 if(!mac){git_('tribun',.16,.6);git_('cosku',0,.4);git_('davulcu',0,.5);git_('muzik',1,.5);return}
 if(t>davT){davA=!davA;davT=t+(davA?14+Math.random()*10:9+Math.random()*12)}
 git_('muzik',0,.35);git_('tribun',.34+y*.12,.35);git_('cosku',Math.min(.6,h*.5+y*y*.2),h>.5?.12:.7);git_('davulcu',davA?.2*(1-y*.4):0,.9)}
function sustur(){if(ac)for(const n of['cosku','davulcu','tribun'])git_(n,n=='tribun'?.08:0,.25)}
/* Kısa sesler: o={v şiddet, p perde, x sahadaki yer, d gecikme, s perde sapması} */
const SON={};
function cal(n,o={}){if(!ac)return;const c=o.k||1;if(c>1){let i;do i=Math.random()*c|0;while(c>2&&i==SON[n]);SON[n]=i;n+=i}const b=BF[n];if(!b)return;
 const s=ac.createBufferSource(),g=ac.createGain(),r=o.s??.05;s.buffer=b;s.playbackRate.value=(o.p||1)*(1+(Math.random()*2-1)*r);g.gain.value=(o.v??1)*(1+(Math.random()-.5)*.14);s.connect(g);
 if(o.x!=null&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp((o.x-640)/640,-1,1)*.6;g.connect(p).connect(efG)}else g.connect(efG);s.start(ac.currentTime+(o.d||0));return s}
const tx=()=>M?M.top.x:640;
const SES={vur(g=1){cal('vur',{k:3,v:.8*g,x:tx()})},kafa(g=.7){cal('kafa',{k:2,v:g,x:tx()})},sek(v){cal('sek',{k:2,v:.12+.6*v,p:.92+.14*v,x:tx()})},
 direk(g=1){cal('direk',{v:.85*g,x:tx(),s:.02})},uuu(){cal('uuu',{v:.8,s:.03})},ag(){cal('ag',{v:.85,x:tx()})},adim(x,v=.2){cal('adim',{k:4,v:v*.8,x,s:.09})},zip(x){cal('zip',{v:.42,x})},kon(x,v){cal('kon',{v:.2+.5*v,x})},
 savur(x){cal('savur',{v:.3,x,s:.08})},ifa(x){cal('sec',{v:.75,p:1.35,x,s:.15})},kay(x){cal('savur',{v:.2,p:.62,x,s:.12})},tos(x){cal('tos',{v:.62,x})},carp(x){cal('carp',{v:.9,x:x??tx()})},duduk(n=1){cal(n>1?'duduk3':'duduk1',{v:.6,s:.01})},
 say(son){cal(son?'saat':'davul',{v:son?.8:.75,s:0})},gol(){cal('gol',{v:1,s:.02});cal('duduk1',{v:.4,d:.75,s:.01})},hazir(){cal('hazir',{v:.7,s:.02})},guc(){cal('sinema',{v:.95,s:0})},
 patla(){cal('patla',{v:.9})},buz(){cal('buz',{v:.85,x:tx()})},simsek(){cal('simsek',{v:.95,x:tx()})},tik(){cal('tik',{v:.6})},sec(){cal('sec',{v:.7})},
 kazan(){cal('kazan',{v:.8,s:0});cal('alkis',{v:.7,d:.3})},kaybet(){cal('kaybet',{v:.7,s:0})},
 // özel şut yola çıktığında
 sut(k){const x=tx();({ates:()=>cal('ates',{v:.95,x}),buz:()=>{cal('buz',{v:.4,p:1.3,x});cal('ruzgar',{v:.6,x})},yildirim:()=>cal('simsek',{v:.9,x}),hayalet:()=>cal('hayalet',{v:.95,x}),agir:()=>cal('agir',{v:1,x}),muz:()=>cal('falso',{v:.9,x}),
  kasirga:()=>cal('ruzgar',{v:1,x}),lazer:()=>cal('sarj',{v:.75,x}),zehir:()=>cal('zehir',{v:.9,x}),cogul:()=>cal('uclu',{v:.85,x}),isin:()=>cal('kaybol',{v:.9,x}),pence:()=>0})[k]?.()}};
