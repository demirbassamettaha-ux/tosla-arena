// Firebase projesi. Bunlar gizli anahtar değildir (her web sayfasında açık durur); koruma araclar/firestore.rules içindedir.
export const FB={apiKey:'AIzaSyCCqQ-mFEEBpZttqRhsspyFDPWrmJFWmA0',authDomain:'tosla-arena-6a890.firebaseapp.com',projectId:'tosla-arena-6a890',appId:'1:264752783099:web:5c91690afbff4b99ae9a5e'};
export const KOK=()=>`${FB.emu?'http://127.0.0.1:8088':'https://firestore.googleapis.com'}/v1/projects/${FB.projectId}/databases/(default)/documents`;
let ist;
export const kur=()=>ist||=(async()=>{
 const[a,b]=await Promise.all([import('./app.js?v=7fdaa1960e'),import('./auth.js?v=7fdaa1960e')]);
 const auth=b.initializeAuth(a.initializeApp(FB),{persistence:[b.indexedDBLocalPersistence,b.browserLocalPersistence]});if(FB.emu)b.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
 auth.languageCode='tr';await auth.authStateReady();const sag=()=>{const g=new b.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});return g};
 return{auth,cik:()=>b.signOut(auth),pencere:()=>b.signInWithPopup(auth,sag(),b.browserPopupRedirectResolver),belge:s=>b.GoogleAuthProvider.credentialFromResult(s)?.idToken,belgeyle:t=>b.signInWithCredential(auth,b.GoogleAuthProvider.credential(t))}
})().catch(e=>{ist=null;throw e});
/** Firestore isteği: belge yoksa null, çakışmada {cakis:1} döner. */
export async function iste(auth,yol,o={}){
 const h={'content-type':'application/json'};if(auth?.currentUser)h.authorization='Bearer '+await auth.currentUser.getIdToken();
 const r=await fetch(KOK()+(yol[0]==':'?yol:'/'+yol),{...o,headers:h,cache:'no-store'});if(r.status==404)return null;const j=await r.json().catch(()=>({}));
 if(r.ok)return j;if(r.status==409||j.error?.status=='FAILED_PRECONDITION')return{cakis:1};throw Object.assign(new Error(j.error?.status||'HTTP '+r.status),{kod:r.status})}
/** Belgeyi yalnız bilinen sürümün üstüne yazar (ut boşsa yalnız yoksa). @returns yeni sürüm ya da '' */
export async function belgeYaz(auth,yol,d,ut,kapan){const j=await iste(auth,':commit',{method:'POST',keepalive:!!kapan,body:JSON.stringify({writes:[{update:{name:`projects/${FB.projectId}/databases/(default)/documents/${yol}`,fields:{d:{stringValue:d}}},currentDocument:ut?{updateTime:ut}:{exists:false}}]})});return j&&!j.cakis?j.writeResults[0].updateTime:''}
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),coz64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
/* Telefon uygulamasında giriş tarayıcıda yapılır. Uygulama rastgele bir yer ve anahtar üretir; tarayıcı belgeyi o anahtarla şifreleyip o yere bırakır. */
const HF='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',anah=k=>crypto.subtle.importKey('raw',coz64(k),'AES-GCM',false,['encrypt','decrypt']);
export const gecisUret=()=>({i:[...crypto.getRandomValues(new Uint8Array(32))].map(v=>HF[v%32]).join(''),k:b64(crypto.getRandomValues(new Uint8Array(16)))});
export const gecisMi=g=>/^[A-Z2-9]{32}$/.test(g.i)&&/^[\w-]{22}$/.test(g.k);
export async function gecisKod(g){const a=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(g.i+g.k)));return String((a[0]*65536+a[1]*256+a[2])%10000).padStart(4,'0')}
export async function gecisYaz(auth,g,t){const n=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv:n},await anah(g.k),new TextEncoder().encode(t));
 return iste(auth,'gecis?documentId='+g.i,{method:'POST',body:JSON.stringify({fields:{v:{stringValue:b64(n)+'.'+b64(c)}}})})}
export async function gecisAl(g){const d=await iste(null,'gecis/'+g.i);if(!d)return null;iste(null,'gecis/'+g.i,{method:'DELETE'}).catch(()=>{});const[n,c]=d.fields.v.stringValue.split('.');return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:coz64(n)},await anah(g.k),coz64(c)))}
