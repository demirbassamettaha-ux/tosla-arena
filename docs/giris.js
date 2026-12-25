// Telefon uygulamasının giriş sayfası: tarayıcıda açılır, giriş belgesini şifreleyip uygulamaya bırakır (fb/ayar.js gecis*).
import{kur,gecisMi,gecisKod,gecisYaz}from'./fb/ayar.js?v=0b63bb26dc';
const $=i=>document.getElementById(i),[i,k]=location.hash.slice(1).split('.'),g={i:i||'',k:k||''},de=s=>$('y').textContent=s;history.replaceState(null,'',location.pathname);
if(!gecisMi(g))de('Bu sayfa oyunun içinden açılır. Oyunda Ayarlar bölümünden "Google ile bağla"ya bas.');
else try{const F=await kur();$('k').textContent=await gecisKod(g);de('Oyunda bu kod yazıyorsa devam et. Yazmıyorsa bu sayfayı kapat.');$('b').hidden=$('b').disabled=false;
 $('b').onclick=async()=>{$('b').disabled=true;try{const s=await F.pencere(),t=F.belge(s);if(!t)throw 0;const r=await gecisYaz(F.auth,g,t);await F.cik();if(!r||r.cakis)throw 0;$('b').hidden=true;$('k').textContent='';de('Tamam! Şimdi Tosla Arena uygulamasına dön, hesabın birkaç saniyede açılır.')}catch(e){$('b').disabled=false;de(e?.code=='auth/popup-blocked'?'Tarayıcı pencereyi engelledi. İzin verip yeniden dene.':'Giriş olmadı, yeniden dene.')}}}
catch{de('Bağlantı kurulamadı. İnternetini kontrol edip oyundan yeniden dene.')}
