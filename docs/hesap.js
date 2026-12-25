'use strict';
/* ================= GOOGLE HESABI =================
   Kayıt hesaba bağlanır; aynı hesapla girilen her cihaz aynı kaydı açar. Bulutta tek belge vardır (kayit/<kullanıcı>), her yazma okunan sürüme bağlıdır:
   iki cihaz birbirinin üstüne yazamaz. İki tarafta da yeni ilerleme varsa oyuncu seçer. fb/ayar.js boşsa bütün bölüm gizlidir. */
const HSP={d:null,F:null,ac:false,mes:false,bek:null,sor:null,not:'',ger:null};
try{const o=JSON.parse(localStorage.getItem('tosla-hesap')||'null');if(o&&o.uid)HSP.d=o}catch{}
try{const o=JSON.parse(localStorage.getItem('tosla-giris')||'null');if(o&&Date.now()-o.z<9e5)HSP.ger=o}catch{}
const hsYaz=()=>{try{HSP.d?localStorage.setItem('tosla-hesap',JSON.stringify(HSP.d)):localStorage.removeItem('tosla-hesap')}catch{}};
const hsOzet=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=a*33^c;b=b*31^c}return(a>>>0).toString(36)+(b>>>0).toString(36)};
const hsDiz=v=>Array.isArray(v)?'['+v.map(hsDiz).join()+']':v&&typeof v=='object'?'{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>k+':'+hsDiz(v[k])).join()+'}':JSON.stringify(v??null);// alan sırası fark sayılmaz
const hsPaket=()=>{const{savedAt,...e}=EKO.inv.saves.data;return{e:JSON.parse(JSON.stringify(e)),o:{k:OB.k,ad:OB.ad,ark:OB.ark,is:OB.is}}};
// ilerleme sayılan kısım: günün görevleri ve takılı eşyalar iki cihazda kendiliğinden değişebilir, çakışma sayılmaz
const hsOz=p=>{const{equipped,gifts,progress:g={},...e}=p.e,{day,tasks,deals,bonusClaimed,...i}=g;return hsOzet(hsDiz([e,i]))},hsTam=p=>hsOzet(hsDiz(p));
// Yeni sürüm kaydı açarken düzeltebilir (kaldırılan karakter, yeni alan). Kayıt eşitlendiğinden beri değişmediyse düzeltme oyuncunun ilerlemesi sayılmaz,
// yoksa öbür cihaz boş yere "hangi kayıt" diye sorar. hsAyni kayıt düzeltilmeden önce ölçülür, hsGoc magaza.js'te düzeltme bitince çağrılır.
const hsAyni=(()=>{try{const{savedAt,...e}=JSON.parse(localStorage.getItem('tosla-ekonomi'));return!!HSP.d?.h&&hsOz({e})==HSP.d.h}catch{return false}})();
const hsGoc=({savedAt,...e})=>{if(!hsAyni)return;const h=hsOz({e});if(h!=HSP.d.h){HSP.d.h=h;hsYaz()}};
const hsTaze=p=>!(p.e.progress?.stats?.matches)&&p.e.characters.length<2&&p.e.accessories.length<2&&!p.e.goals.length&&!(p.e.balls||[]).length&&!(p.e.pieces||[]).length;
const hsGecer=p=>p&&p.e&&typeof p.e=='object'&&p.e.version===EKO.inv.saves.data.version&&Array.isArray(p.e.characters)&&p.e.characters.length&&p.e.equipped&&Number.isFinite(p.e.coins);
async function hsKur(){if(HSP.F)return HSP.F;const m=await import('./fb/ayar.js?v=155927b176');return HSP.F={...m,...await m.kur()}}
async function hsOku(){const{iste,auth}=HSP.F,j=await iste(auth,'kayit/'+auth.currentUser.uid);if(!j)return null;let p=null;try{p=JSON.parse(j.fields.d.stringValue)}catch{}return{p,ut:j.updateTime}}
async function hsYolla(ut,kapan){if(HSP.kpl)return true;// yeni kayıt açılırken eldeki eski kayıt yazılmaz
 const{belgeYaz,auth}=HSP.F,p=hsPaket(),v=await belgeYaz(auth,'kayit/'+auth.currentUser.uid,JSON.stringify(p),ut,kapan);
 if(!v)return false;HSP.d={...HSP.d,ut:v,h:hsOz(p),t:hsTam(p)};hsYaz();return true}
const hsMusait=()=>['menu','ayar','hesap','gorev','profil','duyuru'].includes(ekran)&&!AG.on&&!OD.lb&&!OD.ara&&$('odul').hidden;
function hsUygula(b){// buluttaki kaydı bu cihaza koyar ve oyunu yeniden açar
 if(!hsMusait()){HSP.bek=b;return}const S=EKO.inv.saves,o=b.p.o||{};
 try{localStorage.setItem(S.key+'.yedek',JSON.stringify(S.data));localStorage.setItem(S.key,JSON.stringify({...b.p.e,savedAt:Date.now()}));if(kodMu(o.k,6)){OB={...OB,k:o.k,ad:temiz(o.ad)||OB.ad,ark:Array.isArray(o.ark)?o.ark.filter(q=>q&&kodMu(q.k,6)).slice(0,60):[],is:Array.isArray(o.is)?o.is.filter(k=>kodMu(k,6)):[]};obYaz()}sessionStorage.setItem('hsYeni','1')}catch{HSP.not='Kayıt bu cihaza yazılamadı';return hsCiz()}
 HSP.kpl=true;S.prefs.setString=()=>{};HSP.d={...HSP.d,ut:b.ut,h:hsOz(b.p),t:hsTam(b.p)};hsYaz();location.reload()}
async function hsEsle(oku=true){
 if(HSP.kpl||!HSP.d||HSP.mes||HSP.sor||HSP.bek||!EKO||!navigator.onLine)return;HSP.mes=true;
 try{await hsKur();const u=HSP.F.auth.currentUser;if(!u||u.uid!=HSP.d.uid){HSP.not='Oturum kapanmış, yeniden giriş yap';HSP.d.cik=1;return}
  if(!oku&&HSP.d.ut&&(hsTam(hsPaket())==HSP.d.t||await hsYolla(HSP.d.ut))){HSP.not='';return}
  let bit=false;for(let i=0;i<3&&!bit;i++){const b=await hsOku();if(!b){bit=await hsYolla('');continue}
   if(b.ut!=HSP.d.ut){if(!hsGecer(b.p)){HSP.not='Hesaptaki kayıt okunamadı, bu cihazdaki kayıt duruyor';return}
    const p=hsPaket(),y=hsOz(p);if(y!=hsOz(b.p)){if(HSP.d.h?y==HSP.d.h:hsTaze(p))return hsUygula(b);HSP.sor=b;if(hsMusait())git('hesap');return}}
   if(hsTam(hsPaket())==hsTam(b.p)){HSP.d={...HSP.d,ut:b.ut,h:hsOz(b.p),t:hsTam(b.p)};hsYaz();bit=true}else bit=await hsYolla(b.ut)}
  if(bit)HSP.tmm=1;HSP.not=bit?'':'Kayıt hesaba yazılamadı, yeniden denenecek'}
 catch(e){HSP.not=e.kod==403||e.kod==401?'Hesap kaydına ulaşılamadı':'Bağlantı kurulamadı, yeniden denenecek'}
 finally{HSP.mes=false;hsCiz()}}
async function hsBagla(u){HSP.ger=null;try{localStorage.removeItem('tosla-giris')}catch{}const ay=HSP.d&&HSP.d.uid==u.uid;HSP.d={...(ay?HSP.d:{}),uid:u.uid,ad:u.displayName||'',ep:u.email||''};delete HSP.d.cik;hsYaz();HSP.not='';hsCiz();await hsEsle()}
const HATALI={'auth/popup-closed-by-user':'Giriş yarıda kaldı','auth/cancelled-popup-request':'Giriş yarıda kaldı','auth/popup-blocked':'Tarayıcı giriş penceresini engelledi, izin verip yeniden dene','auth/network-request-failed':'İnternet bağlantısı yok','auth/unauthorized-domain':'Oyunun adresi Firebase izin listesinde değil'};
async function hsGir(){if(!HSP.F||HSP.gir)return;
 if(UYG){const g=HSP.F.gecisUret();HSP.ger={...g,z:Date.now(),kod:await HSP.F.gecisKod(g)};try{localStorage.setItem('tosla-giris',JSON.stringify(HSP.ger))}catch{}hsCiz();hsBekle();
  location.href=location.origin.replace('https:','http:')+location.pathname.replace(/[^/]*$/,'')+'giris.html#'+g.i+'.'+g.k;return}// http adresi kabuğun dışına, telefonun tarayıcısına düşer; site kendisi https'e geçirir
 HSP.gir=1;hsCiz();try{await hsBagla((await HSP.F.pencere()).user)}catch(e){HSP.not=HATALI[e.code]||'Giriş yapılamadı, yeniden dene'}finally{HSP.gir=0;hsCiz()}}
let hsBz=0;function hsBekle(){clearTimeout(hsBz);const g=HSP.ger;if(!g)return;if(Date.now()-g.z>9e5){HSP.ger=null;HSP.not='Giriş süresi doldu, yeniden dene';try{localStorage.removeItem('tosla-giris')}catch{}return hsCiz()}
 hsBz=setTimeout(async()=>{try{await hsKur();const t=document.hidden?null:await HSP.F.gecisAl(g);if(t&&HSP.ger==g){await hsBagla((await HSP.F.belgeyle(t)).user);haber('Google hesabın bağlandı');return}}catch(e){if(e.code){HSP.ger=null;try{localStorage.removeItem('tosla-giris')}catch{}HSP.not=HATALI[e.code]||'Giriş yapılamadı, yeniden dene';return hsCiz()}}hsBekle()},2200)}
async function hsCik(){await hsEsle(false);try{await HSP.F.cik()}catch{}HSP.d=null;HSP.sor=HSP.bek=null;hsYaz();HSP.not='';hsCiz();haber('Hesaptan çıktın, kayıt bu cihazda duruyor')}
async function hsSec(bulut){const b=HSP.sor;if(!b||HSP.mes)return;HSP.sor=null;if(bulut)return hsUygula(b);HSP.mes=true;let t=false;try{t=await hsYolla(b.ut)}catch{}HSP.mes=false;if(!t){HSP.sor=null;HSP.not='';return hsEsle()}HSP.not='';hsCiz();haber('Bu cihazdaki kayıt hesaba yazıldı')}
const G_='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285f4" d="M45 24.5c0-1.6-.1-2.8-.4-4H24v7.4h12c-.2 2-1.5 4.900-4.400 6.900l6.800 5.200C42.500 36.300 45 31 45 24.500z"/><path fill="#34a853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-6.900-5.400c-1.800 1.300-4.300 2.200-7.600 2.200-5.800 0-10.700-3.800-12.500-9.100l-7 5.500C8.100 41 15.400 46 24 46z"/><path fill="#fbbc05" d="M11.500 28.400a13.600 13.600 0 0 1 0-8.800l-7-5.500a22 22 0 0 0 0 19.800z"/><path fill="#ea4335" d="M24 10.500c4.100 0 6.900 1.800 8.500 3.300l6.200-6C34.900 4.200 29.900 2 24 2 15.400 2 8.100 7 4.500 14.100l7 5.500C13.300 14.300 18.200 10.500 24 10.500z"/></svg>';
function hsKart(p,b,s){const n=v=>Math.round(v||0).toLocaleString('tr-TR'),e=p.e;return`<div class="hsk"><b>${b}</b><ul><li><span>Altın</span>${n(e.coins)}</li><li><span>Elmas</span>${n(e.diamonds)}</li><li><span>Karakter</span>${n(e.characters.length)}</li><li><span>Aksesuar</span>${n((e.accessories||[]).length)}</li><li><span>Maç</span>${n(e.progress?.stats?.matches)}</li></ul><button class="bt al" data-hs="${s}">Bunu kullan</button></div>`}
function hsCiz(){const d=HSP.d,b=$('aHs');b.hidden=!HSP.ac;if(HSP.ac)b.innerHTML=G_+(d&&!d.cik?'Hesabım':'Google ile bağla');if(ekran!='hesap')return;let h='';
 if(HSP.sor)h=`<p>İki yerde de ilerlemen var. Hangisiyle devam edeceksin? Diğeri silinir.</p><div class="hsi">${hsKart(hsPaket(),'Bu cihaz','cihaz')}${hsKart(HSP.sor.p,'Google hesabın','bulut')}</div>`;
 else if(HSP.ger)h=`<p>Tarayıcıda Google ile giriş yap, sonra buraya dön. Tarayıcıda da bu kod yazmalı:</p><strong class="hsn">${HSP.ger.kod}</strong><button class="bt" data-hs="vazgec">Vazgeç</button>`;
 else if(d&&!d.cik)h=`<div class="hsu">${G_}<div><b></b><small></small></div></div><p>Kaydın bu hesaba bağlı. Başka telefonda ya da bilgisayarda aynı hesapla girince kaldığın yerden devam edersin.</p><button class="bt" data-hs="cik">Hesaptan çık</button>`;
 else h=`<p>Altının, karakterlerin, eşyaların, lig puanın ve arkadaşların Google hesabına kaydedilir. Telefonda ve bilgisayarda aynı hesapla oynarsın.</p><button class="hsg" data-hs="gir" ${HSP.F&&!HSP.gir?'':'disabled'}>${G_}${HSP.gir?'Giriş bekleniyor…':'Google ile giriş yap'}</button>`;
 $('hsG').innerHTML=h;if(d&&!d.cik&&!HSP.sor&&!HSP.ger){$('hsG').querySelector('.hsu b').textContent=d.ad||'Google hesabın';$('hsG').querySelector('.hsu small').textContent=d.ep||''}$('hsN').textContent=HSP.not}
SCR.hesap=()=>{hsCiz();hsKur().then(hsCiz).catch(()=>{HSP.not='Bağlantı kurulamadı, internetini kontrol et';hsCiz()})};
$('hsG').onclick=e=>{const k=e.target.closest('[data-hs]')?.dataset.hs;if(k=='gir')hsGir();if(k=='cik')hsCik();if(k=='cihaz')hsSec(false);if(k=='bulut')hsSec(true);if(k=='vazgec'){HSP.ger=null;try{localStorage.removeItem('tosla-giris')}catch{}hsCiz()}};
$('aHs').onclick=()=>git('hesap');
import('./fb/ayar.js?v=155927b176').then(m=>{if(!m.FB.apiKey||window.claude)return;HSP.ac=true;const bas_=()=>{if(!EKO)return setTimeout(bas_,300);hsCiz();
 try{if(sessionStorage.getItem('hsYeni')){sessionStorage.removeItem('hsYeni');haber('Hesabındaki kayıt açıldı')}}catch{}
 let z=0;EKO.inv.onChange(()=>{if(!HSP.d)return;clearTimeout(z);const f=()=>{if(ekran=='mac')z=setTimeout(f,5000);else hsEsle(false)};z=setTimeout(f,5000)});
 setTimeout(()=>hsEsle(),1200);if(HSP.ger)hsBekle();setInterval(()=>{if(HSP.sor&&!HSP.sor.gos&&ekran=='menu'&&hsMusait()){HSP.sor.gos=1;git('hesap')}if(HSP.bek&&hsMusait()){const b=HSP.bek;HSP.bek=null;hsUygula(b)}},1500);setInterval(()=>{if(!document.hidden&&ekran!='mac')hsEsle()},9e4);
 document.addEventListener('visibilitychange',()=>{if(!HSP.d)return;if(document.hidden){if(HSP.F&&!HSP.mes&&!HSP.sor&&!HSP.bek&&HSP.d.ut&&HSP.F.auth.currentUser?.uid==HSP.d.uid&&hsTam(hsPaket())!=HSP.d.t)hsYolla(HSP.d.ut,1).catch(()=>{})}else if(ekran!='mac')hsEsle()})};bas_()}).catch(()=>{});
