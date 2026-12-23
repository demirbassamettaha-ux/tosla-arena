'use strict';
/* ================= BAĞLANTI: oyunun kendi adresinde online =================
   Artifact'in `room` özelliğiyle aynı arayüzü verir (presence, peers, onPeers, join, onConnection), online.js farkı bilmez.
   Buluşma: herkese açık ücretsiz MQTT aracıları, hepsine birden bağlanılır; biri düşse diğerleri sürdürür.
   Maç: lobideki iki oyuncu WebRTC ile doğrudan bağlanır; kurulamazsa aynı veri aracılardan akar.
   Aracılardaki her şey herkesçe okunabilir ve yazılabilir: buraya özel bilgi konmaz, gelen her değer online.js'de süzülür. */
const BG={sunucu:window.BAG_SUNUCU||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'],kok:'tosla-arena-k7m2/1/',
 ice:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],me:'p'+[...crypto.getRandomValues(new Uint8Array(8))].map(v=>v.toString(36).padStart(2,'0')).join('').slice(0,14),H:[],s:0,oda:new Map(),durum:new Set(),sayac:{dog:0,ara:0}};
const bgYaz=new TextEncoder,bgOku=new TextDecoder,bgIyi=()=>BG.H.some(h=>h.acik);
/* --- küçük MQTT 3.1.1 istemcisi (yalnız QoS 0) --- */
function bgPaket(tip,...par){const g=par.map(p=>typeof p=='string'?(b=>[b.length>>8,b.length&255,...b])(bgYaz.encode(p)):p),n=g.reduce((a,b)=>a+b.length,0),u=[];let k=n;do{let b=k%128;k=k>>7;if(k)b|=128;u.push(b)}while(k);
 const o=new Uint8Array(1+u.length+n);o[0]=tip;o.set(u,1);let i=1+u.length;for(const b of g){o.set(b,i);i+=b.length}return o}
class BgHat{
 constructor(url){this.url=url;this.acik=false;this.konu=new Set;this.bek=1000;this.ac()}
 ac(){let w;try{w=new WebSocket(this.url,'mqtt')}catch{return this.tekrar()}this.w=w;w.binaryType='arraybuffer';let tam=new Uint8Array(0);this.son=performance.now();
  const sz=setTimeout(()=>{if(!this.acik)w.close()},12000);
  w.onopen=()=>w.send(bgPaket(0x10,'MQTT',[4,6,0,30],BG.me+Math.random().toString(36).slice(2,7),BG.kok+'o/ana/'+BG.me,'{"w":1}'));// vasiyet: hat koparsa aracı haber verir
  w.onmessage=e=>{if(this.w!=w)return;this.son=performance.now();const y=new Uint8Array(e.data);if(tam.length){const b=new Uint8Array(tam.length+y.length);b.set(tam);b.set(y,tam.length);tam=b}else tam=y;
   for(;;){if(tam.length<2)break;let n=0,c=1,i=1,b;do{b=tam[i++];n+=(b&127)*c;c*=128}while(b&128&&i<5&&i<tam.length);if(b&128){if(i>=5)w.close();break}if(n>65536){w.close();break}if(tam.length<i+n)break;this.al(tam[0],tam.subarray(i,i+n));tam=tam.slice(i+n)}};
  w.onclose=w.onerror=()=>{if(this.w!=w)return;this.w=null;clearTimeout(sz);clearInterval(this.nb);const a=this.acik;this.acik=false;if(a)bgDurum();try{w.close()}catch{}this.tekrar()}}
 tekrar(){setTimeout(()=>this.ac(),this.bek*(.8+Math.random()*.4));this.bek=Math.min(this.bek*2,30000)}
 al(tip,b){if(tip>>4==2){if(b[1]!==0)return this.w.close();this.acik=true;this.bek=1000;this.nb=setInterval(()=>{if(performance.now()-this.son>50000)return this.w?.close();this.gon(bgPaket(0xC0))},20000);if(this.konu.size)this.abone([...this.konu]);bgDurum();for(const o of BG.oda.values())o.yay(true)}
  else if(tip>>4==3){const n=b[0]<<8|b[1],t=bgOku.decode(b.subarray(2,2+n));let i=2+n;if(tip&6)i+=2;if(b.length-i>9000)return;let m;try{m=JSON.parse(bgOku.decode(b.subarray(i)))}catch{return}if(m&&typeof m=='object')bgGelen(t,m,this)}}
 gon(p){if(this.w&&this.w.readyState==1&&this.w.bufferedAmount<200000)this.w.send(p)}
 abone(K){for(const k of K)this.konu.add(k);if(this.acik)this.gon(bgPaket(0x82,[0,1],...K.flatMap(k=>[k,[0]])))}
 birak(k){this.konu.delete(k);if(this.acik)this.gon(bgPaket(0xA2,[0,2],k))}
 yaz(k,s){if(this.acik)this.gon(bgPaket(0x30,k,bgYaz.encode(s)))}}
let bgSon=false;const bgDurum=()=>{const v=bgIyi();if(v!=bgSon){bgSon=v;for(const f of BG.durum)f(v)}};
const bgHerkes=(k,s)=>{for(const h of BG.H)h.yaz(k,s)};
function bgGelen(t,m,h){if(!t.startsWith(BG.kok))return;const p=t.slice(BG.kok.length).split('/'),kim=p[2];if(!/^[a-z0-9]{8,20}$/.test(kim||'')||kim==BG.me)return;
 if(p[0]=='s'&&p[1]==BG.me){BG.oda.get(m.r)?.isaret(kim,m);return}
 if(p[0]!='o')return;if(m.cik||m.w){for(const o of BG.oda.values())if(p[1]=='ana'||o.name==p[1])o.gitti(kim,!!m.cik,m.s);return}BG.oda.get(p[1])?.al(kim,m,h)}
/* --- oda --- */
class BgOda{
 constructor(ad){this.name=ad;this.ben={};this.P=new Map;this.O=new Map;this.D=new Set;this.L=null;this.ucu=0;this.arU=0;this.dz='';this.ana=ad=='ana';BG.oda.set(ad,this);for(const h of BG.H)h.abone([`${BG.kok}o/${ad}/+`]);this.nb=setInterval(()=>this.nabiz(),1000);this.yay(true)}
 // m: maç paketi, sık değişir. Doğrudan hat varsa yalnız oradan gider.
 async presence(p){const y={...this.ben,...p};for(const k in y)if(y[k]===null)delete y[k];if(JSON.stringify(y).length>4096)throw{code:'invalid_argument'};this.ben=JSON.parse(JSON.stringify(y));this.L=null;if(!this.bk){this.bk=setTimeout(()=>{this.bk=0;this.yay()},Math.max(0,30-(performance.now()-this.ucu)))}}
 dogru(){return this.P.size>0&&[...this.P.values()].every(p=>p.dc?.readyState=='open'&&p.pc.connectionState!='disconnected'&&performance.now()-p.dg<1500)}
 yay(z){if(this.bitti)return;const t=performance.now(),{m,...d}=this.ben,ds=JSON.stringify(d),deg=ds!=this.dz;this.ucu=t;const s=JSON.stringify({s:++BG.s,d:this.ben});
  for(const p of this.P.values())if(p.dc?.readyState=='open'&&p.dc.bufferedAmount<60000){p.dc.send(s);BG.sayac.dog++}
  if(z||deg||!this.ana&&!this.dogru()&&t-this.arU>=45){this.dz=ds;this.arU=t;BG.sayac.ara++;bgHerkes(`${BG.kok}o/${this.name}/${BG.me}`,s)}
  else if(!this.ana&&m&&!this.dogru()&&!this.bk)this.bk=setTimeout(()=>{this.bk=0;this.yay()},46-(t-this.arU))}
 nabiz(){const t=performance.now();if(t-this.arU>(this.ana?5000:2500))this.yay(true);else if(!this.ana&&t-this.ucu>400)this.yay();for(const[k,p]of this.P){if(t-p.t>90000||p.w&&t-p.w>9000)this.gitti(k,true);else if(!this.ana)this.rtc(k,p)}}
 peers(){return this.L||=[{peer:BG.me,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:this.ben},...[...this.P].map(([k,p])=>({peer:k,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:p.d}))]}
 onPeers(f){this.D.add(f);setTimeout(()=>this.D.has(f)&&f({peers:this.peers()}));return()=>this.D.delete(f)}
 ver(){this.L=null;for(const f of this.D)f({peers:this.peers()})}
 al(k,m,h){if(!Number.isFinite(m.s)||!m.d||typeof m.d!='object'||Array.isArray(m.d))return;if(m.s<=(this.O.get(k)||0))return;let p=this.P.get(k);const t=performance.now();
  if(!p){if(this.P.size>=(this.ana?300:6))return;this.P.set(k,p={s:0,d:{},t,dg:0});clearTimeout(this.ce);this.ce=setTimeout(()=>this.yay(true),60+Math.random()*240);if(!this.ana)this.rtc(k,p)}
  p.t=t;p.w=0;if(!h)p.dg=t;if(m.s<=p.s)return;p.s=m.s;p.d=m.d;this.ver()}
 gitti(k,kes,s){const p=this.P.get(k);if(s&&p&&s<p.s)return;if(s){if(this.O.size>500)this.O.clear();this.O.set(k,Math.max(s,this.O.get(k)||0))}if(!p)return;if(!kes){p.w=p.w||performance.now();return}try{p.pc?.close()}catch{}this.P.delete(k);this.ver()}
 async leave(){if(this.bitti)return;this.bitti=true;clearInterval(this.nb);clearTimeout(this.bk);clearTimeout(this.ce);bgHerkes(`${BG.kok}o/${this.name}/${BG.me}`,`{"cik":1,"s":${++BG.s}}`);for(const p of this.P.values())try{p.pc?.close()}catch{}if(BG.oda.get(this.name)==this)BG.oda.delete(this.name);for(const h of BG.H)h.birak(`${BG.kok}o/${this.name}/+`)}
 /* doğrudan hat: küçük kimlikli taraf teklif eder; adresler toplanınca tek mesajda gider */
 rtc(k,p){if(window.BAG_DOGRUDAN===false||typeof RTCPeerConnection=='undefined'||BG.me>k||this.P.size>2)return;const t=performance.now();if(p.dc?.readyState=='open'&&p.pc.connectionState!='failed')return;if(p.pt&&t-p.pt<12000||(p.den|0)>=4)return;p.pt=t;p.den=(p.den|0)+1;
  this.kur(k,p,p.gen=Math.random().toString(36).slice(2,9));this.dcBagla(k,p,p.pc,p.pc.createDataChannel('mac',{ordered:false,maxRetransmits:0}));this.sdp(k,p,p.pc,p.gen).catch(()=>{})}
 kur(k,p,g){try{p.pc?.close()}catch{}p.dc=null;const pc=p.pc=new RTCPeerConnection({iceServers:BG.ice});pc.ondatachannel=e=>this.dcBagla(k,p,pc,e.channel);return pc}
 dcBagla(k,p,pc,dc){dc.onopen=()=>{if(p.pc!=pc)return;p.dc=dc;p.dg=performance.now();this.yay()};dc.onmessage=e=>{if(p.pc!=pc||typeof e.data!='string'||e.data.length>9000)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m&&this.P.get(k)==p)this.al(k,m,null)};dc.onclose=()=>{if(p.dc==dc){p.dc=null;p.den=0}}}
 async sdp(k,p,pc,g){await pc.setLocalDescription();if(pc.iceGatheringState!='complete')await new Promise(r=>{const z=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(z);r()}})});if(p.pc==pc)bgHerkes(`${BG.kok}s/${k}/${BG.me}`,JSON.stringify({r:this.name,g,t:pc.localDescription.type,sdp:pc.localDescription.sdp}))}
 async isaret(k,m){const p=this.P.get(k);if(!p||this.ana||window.BAG_DOGRUDAN===false||typeof m.sdp!='string'||typeof m.g!='string')return;
  try{if(m.t=='offer'&&k<BG.me&&p.gen!=m.g){p.gen=m.g;const pc=this.kur(k,p);await pc.setRemoteDescription({type:'offer',sdp:m.sdp});await this.sdp(k,p,pc,m.g)}
   else if(m.t=='answer'&&BG.me<k&&p.gen==m.g&&p.pc?.signalingState=='have-local-offer'){p.cv=m.g;await p.pc.setRemoteDescription({type:'answer',sdp:m.sdp})}}catch{}}}
/* --- açılış --- */
function baglanAc(){return new Promise(ok=>{BG.H=BG.sunucu.map(u=>new BgHat(u));for(const h of BG.H)h.abone([`${BG.kok}s/${BG.me}/+`]);const o=new BgOda('ana'),
 R={presence:p=>o.presence(p),peers:()=>o.peers(),onPeers:f=>o.onPeers(f),connected:bgIyi,onConnection:f=>{BG.durum.add(f);return()=>BG.durum.delete(f)},join:async ad=>{ad=String(ad).slice(0,48);BG.oda.get(ad)?.leave();return new BgOda(ad)}};
 addEventListener('pagehide',()=>bgHerkes(`${BG.kok}o/ana/${BG.me}`,`{"cik":1,"s":${++BG.s}}`));
 if(bgIyi())ok(R);else{const f=v=>{if(v){BG.durum.delete(f);ok(R)}};BG.durum.add(f)}})}
