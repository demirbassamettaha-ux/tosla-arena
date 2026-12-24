'use strict';
/* ================= MASAÜSTÜ UYGULAMASI =================
   Oyun, Claude masaüstü uygulamasından ayrı bir uygulama olarak kurulabilir (artifact'in `desktop` özelliği).
   Kurulu pencere oyunu her açılışta aynı artifact'ten yükler. İzin istemez; dosya ya da komut kullanmaz. */
const MASA={d:null,hal:'yok',ned:''};
const MASA_P={width:1280,height:760,minWidth:860,minHeight:520,backgroundColor:'#150a38'}; // hep aynı kalmalı: değişirse pencere yeniden kurulur
function masaCiz(){
  const kur=MASA.hal=='available',ac=MASA.hal=='installed'&&!!MASA.d?.install?.open,b=$('masaB'),y=kur?'Masaüstüne kur':'Uygulamayı aç';
  b.hidden=!(kur||ac);b.querySelector('span').textContent=y;
  const n=$('masaN');n.hidden=MASA.hal!='yok';if(MASA.ned)n.textContent=MASA.ned;
}
async function masaBas(){
  const I=MASA.d.install,ac=MASA.hal=='installed';let r;
  try{r=await I[ac?'open':'request']()}catch{r='failed'}
  if(r=='installed'){MASA.hal=r;haber('Kuruluyor, birazdan masaüstünde')}
  else if(r=='failed'||r=='unavailable')haber(ac?'Uygulama açılamadı':'Kurulamadı, tekrar dene');
  masaCiz();
}
async function masaSimge(d){
  const b=await(await fetch('g/simge.png')).blob(),u=await new Promise((k,h)=>{const f=new FileReader;f.onload=()=>k(f.result);f.onerror=h;f.readAsDataURL(b)});
  await d.app.dock.setIcon(u);
}
(async()=>{
  if(!window.claude?.use){MASA.hal='site';return masaCiz()} // kendi adresinde kurulum exe ile yapılır
  $('masaB').onclick=masaBas;
  try{const d=window.claude?.use?await claude.use('desktop'):null;if(!d){MASA.ned='Masaüstüne kurma bu hesapta ya da bu görünümde kapalı.';return masaCiz()}MASA.d=d;
    if(d.window){MASA.hal='icinde';masaCiz();masaSimge(d).catch(()=>{});d.window.setOptions(MASA_P).catch(()=>{});return}
    const h=await d.install?.state();if(h=='available'||h=='installed')MASA.hal=h;else MASA.ned='Masaüstüne kurmak için Claude masaüstü uygulamasını güncelle ve oyunu onun içinde aç.';
  }catch{}
  masaCiz();
})();
git('menu');// bütün ekranlar yüklendi
