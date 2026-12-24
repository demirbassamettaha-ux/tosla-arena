'use strict';
/* ================= GOL TEKRARI =================
   Son saniyelerin görüntüsü yalnız bu cihazda tutulur; oynanış hiç etkilenmez. Tekrarın süresi ve geçilmesi macFiz'dedir (online'da iki tarafta aynı). */
const TKS=2.7,TKG=1.35;// tekrar süresi, golden sonra tekrara geçiş
const TK={L:[],ag:[],ic:false,o:null,
 TOP:['x','y','vx','vy','rot','r','v','et','gor','bo'],OY:['x','y','vx','vy','ol','don','buzV','buzN','buzT','sers','ters','arm','tosT','tosD','vurT','rvT','sonra','buy','yer','ifa'],
 sil(){this.L.length=this.ag.length=0;this.o=null},
 kopya(o,k){const r={};for(const q of k)r[q]=o[q];return r},
 yaz(m){const b=m.top,s=b.sp;this.L.push({t:m.t,b:this.kopya(b,this.TOP),s:s&&{...s,sah:s.sah&&s.sah.map(h=>({...h}))},p:m.p.map(p=>({...this.kopya(p,this.OY),P:{...p.P}}))});
  const e=m.t-4;while(this.L.length&&this.L[0].t<e)this.L.shift();while(this.ag.length&&this.ag[0].t<e)this.ag.shift()},
 // kaynak zamanını tekrar süresine yayan hız eğrisi: vuruşta ve çizgiyi geçerken ağırlaşır
 kur(m){const gl=m.golN||{},son=gl.t??m.t,vur=Math.max(gl.vt??son-.6,son-1.9),a=Math.max(this.L[0]?.t??son-1,vur-.75),z=son+.55,N=90,w=[];let T=0;for(let i=0;i<N;i++){const t=a+(z-a)*(i+.5)/N,yv=Math.exp(-(((t-vur)/.13)**2)),yg=Math.exp(-(((t-son)/.16)**2));const q=1+yv*3.2+yg*1.6;T+=q;w.push(T)}
  this.o={a,z,w:w.map(q=>q/T),N,vur,son,i:0,agi:this.ag.findIndex(q=>q.t>=a),iz:[]};m.fx.length=m.yz.length=0;m.flash=.55;m.sars=0},
 zaman(u){const o=this.o;if(u<=0)return o.a;if(u>=1)return o.z;let i=o.w.findIndex(q=>q>=u);const x0=i?o.w[i-1]:0,f=(u-x0)/(o.w[i]-x0);return o.a+(o.z-o.a)*(i+f)/o.N},
 an(t){const L=this.L;let i=L.findIndex(q=>q.t>=t);if(i<0)i=L.length-1;if(i<1)i=Math.min(1,L.length-1);const A=L[Math.max(0,i-1)],B=L[i];return[A,B,clamp((t-A.t)/Math.max(.001,B.t-A.t),0,1)]},
 // geçici olarak o anın görüntüsünü maça koyar
 giy(m,t,fn){const[A,B,f]=this.an(t),b=m.top,Y={b:this.kopya(b,this.TOP),sp:b.sp,iz:b.iz,p:m.p.map(p=>({...this.kopya(p,this.OY),P:p.P})),t:m.t};
  const ko=(h,a,c,ks)=>{for(const k of ks)h[k]=typeof a[k]=='number'&&typeof c[k]=='number'&&!['tosD','buzV','buzN'].includes(k)&&Math.abs(a[k]-c[k])<200?lerp(a[k],c[k],f):c[k]};
  ko(b,A.b,B.b,this.TOP);b.sp=B.s;b.iz=this.o.iz;m.p.forEach((p,i)=>{ko(p,A.p[i],B.p[i],this.OY);const P={...B.p[i].P};for(const k in P)if(typeof P[k]=='number'&&k!='tak'&&typeof A.p[i].P[k]=='number')P[k]=lerp(A.p[i].P[k],P[k],f);if(Math.abs((A.p[i].P.tak||0)-(P.tak||0))<3)P.tak=lerp(A.p[i].P.tak||0,P.tak||0,f);p.P=P});m.t=t;
  try{return fn()}finally{for(const k of this.TOP)b[k]=Y.b[k];b.sp=Y.sp;b.iz=Y.iz;m.p.forEach((p,i)=>{for(const k of this.OY)p[k]=Y.p[i][k];p.P=Y.p[i].P});m.t=Y.t}},
 adim(m,dt){if(!this.L.length)return;if(!this.o)this.kur(m);const o=this.o,t=this.zaman(m.ht/TKS);
  this.giy(m,t,()=>{const b=m.top,p0=o.t??t;o.iz.unshift([b.x,b.y]);if(o.iz.length>12)o.iz.pop();if(p0<o.vur&&t>=o.vur){halka(b.x,b.y,'#ffffff',130,.4);patla(b.x,b.y,'#ffe27a',14,300)}
   while(o.agi>=0&&o.agi<this.ag.length&&this.ag[o.agi].t<=t){agCarp(...this.ag[o.agi].a);o.agi++}kaleAdim(Math.min(.033,(t-p0)||.001))});o.t=t},
 ciz(c){const m=M,u=m.ht/TKS;if(!this.L.length)return macCiz(c);if(!this.o)this.kur(m);this.ic=true;
  try{this.giy(m,this.zaman(u),()=>macCiz(c))}finally{this.ic=false}
  // yayın çerçevesi
  const g=Math.min(1,u*7,(1-u)*9),h=66*g,gl=m.golN||{},R=m.p[gl.i||0],I='#0b0522';c.fillStyle=I;c.fillRect(-900,-900,3200,900+h);c.fillRect(-900,H-h,3200,900);
  c.globalAlpha=g;c.fillStyle='#ff3d5a';if((m.ht*2.2)%1<.62){c.beginPath();c.arc(66,34,9,0,TAU);c.fill()}txt(c,'TEKRAR',90,37,40,'#fff',{al:'left',st:0});
  txt(c,R.ch.ad.toLocaleUpperCase('tr')+(GOLT[gl.tip]?'  ·  '+GOLT[gl.tip]:gl.uz?'  ·  UZAKTAN':''),640,37,36,'#ffd23f',{st:0});if(gl.kmh)txt(c,gl.kmh+' km/sa',1214,37,34,'#cfc6ea',{al:'right',st:0});
  c.fillStyle='rgba(255,255,255,.16)';c.fillRect(66,H-36,820,6);c.fillStyle='#ffd23f';c.fillRect(66,H-36,820*u,6);
  const k=m.p[AG.on?AG.ben:0];txt(c,m.atl&&m.atl[AG.on?AG.ben:0]?'Rakip bekleniyor':'Geçmek için şuta bas',1214,H-31,28,'#cfc6ea',{al:'right',st:0});void k;c.globalAlpha=1},
 // tekrar kamerası: topu izler, vuruşta yaklaşır
 kamera(m){const o=this.o,t=m.t,b=m.top,y=Math.exp(-(((t-o.vur)/.42)**2)),z=RM?1.15:1.26+.34*y;const hx=lerp(b.x,m.p[(m.golN||{}).i||0].x,.35*y);o.kx=o.kx==null?hx:lerp(o.kx,hx,.16);o.ky=o.ky==null?b.y:lerp(o.ky,b.y,.12);return[z,clamp(o.kx,W/2/z,W-W/2/z),clamp(o.ky+30,H/2/z,H+28-H/2/z)]}};
const GOLT={rov:'RÖVEŞATA',vole:'VOLE',tam:'TAM İSABET',kafa:'KAFA GOLÜ',tos:'TOS GOLÜ',ozel:'ÖZEL ŞUT',asir:'AŞIRTMA',kendi:'KENDİ KALESİNE'};

/* ================= İFADELER =================
   Tuşla gönderilir, online'da rakip de görür. */
const EI=['i0','i1','i2','i3'];
const IFD=[['gul','HAHAHA!',.6],['bravo','BRAVO!',.4],['kizgin','YETER ARTIK!',-1],['uzgun','OLAMAZ!',-.6],['kolay','ÇOK KOLAY!',.5],['gel','GEL GEL GEL!',.3],['sans','ŞANSLISIN!',-.2],['ates','YANIYORUM!',.4],['kral','KRAL BENİM!',.5],['uyku','UYKUM GELDİ',-.3],['pardon','PARDON!',.1],['sasir','NE OLDU YA?',0]].map(([id,ad,m],no)=>({id,ad,m,no}));
const IFV=['gul','bravo','kizgin','uzgun'],ifBul=id=>IFD.find(q=>q.id==id);
const ifSuz=l=>{const L=Array.isArray(l)?l.filter(q=>typeof q=='string'&&ifBul(q)).slice(0,4):[];return L.length==4?L:IFV};
// elle çizilen yüz: r yarıçap
function ifYuz(c,id,r,t=0){c.save();c.scale(r/40,r/40);const S='#2a1405',goz=(x,y,a=5.5,b=8)=>{c.fillStyle=S;oval(c,x,y,a,b);c.fill();c.fillStyle='#fff';oval(c,x-1.6,y-2.8,1.9,2.4);c.fill()},yay_=(x0,y0,cx,cy,x1,y1,w=4.5)=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);c.lineWidth=w;c.lineCap='round';c.strokeStyle=S;c.stroke()};
 const kz=id=='kizgin'||id=='ates';oval(c,0,0,38,38);c.lineWidth=6;c.strokeStyle='#0b0522';c.stroke();c.fillStyle=lgr(c,0,-38,0,38,...(kz?['#ffa24a','#f04a28']:id=='uyku'?['#b9d8ff','#6a9af0']:['#ffe66a','#ffb01f']));c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(-8,-22,20,9,-.3,0,TAU);c.fill();
 const agiz=(y,w,h,dil=1)=>{c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(0,y-3,w,y);c.quadraticCurveTo(w*.9,y+h,0,y+h);c.quadraticCurveTo(-w*.9,y+h,-w,y);c.fillStyle='#5a0f16';c.fill();c.save();c.clip();c.fillStyle='#fff';c.fillRect(-w,y-4,w*2,8);if(dil){c.fillStyle='#ff6a7a';oval(c,0,y+h,w*.6,h*.42);c.fill()}c.restore();c.lineWidth=3.5;c.strokeStyle=S;c.stroke()};
 switch(id){
  case'gul':yay_(-24,-6,-15,-18,-6,-6);yay_(6,-6,15,-18,24,-6);agiz(4,22,22);c.fillStyle='#5ad0ff';for(const s of[-1,1]){oval(c,s*30,4+Math.sin(t*9)*2,5,8,s*.5);c.fill()}break;
  case'bravo':goz(-13,-8);goz(13,-8);yay_(-17,10,0,26,17,10);c.fillStyle='#ffd9a0';c.strokeStyle=S;c.lineWidth=3;for(const s of[-1,1]){c.save();c.translate(s*(8+Math.abs(Math.sin(t*10))*7),30);c.rotate(s*-.5);c.beginPath();c.roundRect(-6,-13,12,22,6);c.fill();c.stroke();c.restore()}break;
  case'kizgin':yay_(-25,-20,-14,-14,-6,-9,5);yay_(25,-20,14,-14,6,-9,5);goz(-13,-3,5,6);goz(13,-3,5,6);c.beginPath();c.roundRect(-16,11,32,13,5);c.fillStyle='#fff';c.fill();c.lineWidth=3.5;c.strokeStyle=S;c.stroke();for(const x of[-8,0,8]){c.beginPath();c.moveTo(x,11);c.lineTo(x,24);c.lineWidth=2.5;c.stroke()}break;
  case'uzgun':yay_(-24,-14,-14,-22,-6,-18,3.5);yay_(24,-14,14,-22,6,-18,3.5);goz(-13,-5);goz(13,-5);yay_(-13,22,0,8,13,22);c.fillStyle='#5ad0ff';oval(c,-17,8+(t*14)%16,4.5,7);c.fill();break;
  case'kolay':c.fillStyle='#15102e';c.beginPath();c.roundRect(-29,-15,26,16,6);c.roundRect(3,-15,26,16,6);c.fill();c.fillRect(-6,-13,12,4);c.fillStyle='rgba(255,255,255,.45)';poly(c,-24,-12,-15,-12,-21,-3,-27,-3);c.fill();poly(c,8,-12,17,-12,11,-3,5,-3);c.fill();yay_(-10,14,6,22,18,8);break;
  case'gel':goz(-13,-9);yay_(6,-7,14,-14,23,-7);yay_(-12,11,4,24,17,8);c.fillStyle='#ffd9a0';c.strokeStyle=S;c.lineWidth=3;c.save();c.translate(26,24);c.rotate(Math.sin(t*9)*.35);c.beginPath();c.roundRect(-9,-8,18,16,7);c.fill();c.stroke();c.beginPath();c.roundRect(-4,-20,8,15,4);c.fill();c.stroke();c.restore();break;
  case'sans':yay_(-23,-15,-14,-19,-6,-15,3.5);yay_(6,-20,15,-27,23,-20,3.5);goz(-13,-5,5,6);goz(13,-7);yay_(-12,16,2,12,15,17);break;
  case'ates':for(const[x,s,o]of[[-14,1,0],[14,1,1]]){c.save();c.translate(x,-5);c.scale(s,1+Math.sin(t*14+o)*.12);c.beginPath();c.moveTo(0,-15);c.quadraticCurveTo(11,-2,7,6);c.quadraticCurveTo(0,13,-7,6);c.quadraticCurveTo(-10,-2,0,-15);c.fillStyle='#fff0a0';c.fill();c.lineWidth=3;c.strokeStyle='#8a1a0a';c.stroke();c.restore()}agiz(13,16,14,0);break;
  case'kral':goz(-13,-2,5,7);goz(13,-2,5,7);yay_(-15,13,0,27,15,13);poly(c,-24,-24,-28,-46,-13,-35,0,-52,13,-35,28,-46,24,-24);c.fillStyle='#ffd23f';c.fill();c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#5a3405';c.stroke();c.fillStyle='#ff4a6a';oval(c,0,-32,4,4);c.fill();break;
  case'uyku':yay_(-22,-5,-14,2,-6,-5);yay_(6,-5,14,2,22,-5);oval(c,2,15,6+Math.sin(t*3)*2,7+Math.sin(t*3)*2);c.fillStyle='#2a1c5a';c.fill();txt(c,'z',28,-22+Math.sin(t*3)*3,24,'#fff',{sc:'#0b0522',st:4});txt(c,'z',38,-38+Math.sin(t*3+1)*3,18,'#fff',{sc:'#0b0522',st:4});break;
  case'pardon':yay_(-23,-17,-14,-22,-7,-13,3.5);yay_(23,-17,14,-22,7,-13,3.5);goz(-13,-3);goz(13,-3);c.beginPath();c.roundRect(-14,11,28,11,5);c.fillStyle='#fff';c.fill();c.lineWidth=3.5;c.strokeStyle=S;c.stroke();c.beginPath();c.moveTo(-14,16.5);c.lineTo(14,16.5);c.lineWidth=2;c.stroke();c.fillStyle='rgba(255,90,90,.45)';oval(c,-25,7,6,4);c.fill();oval(c,25,7,6,4);c.fill();break;
  default:goz(-13,-7,8,10);goz(13,-7,8,10);oval(c,0,17,7,9);c.fillStyle='#5a0f16';c.fill();c.lineWidth=3.5;c.strokeStyle=S;c.stroke()}
 c.restore()}
// konuşma balonu
function ifCiz(c,p,t){const q=p.ifa;if(!q||M.hal=='tekrar'&&!TK.ic)return;const f=IFD[q.n];if(!f)return;const g=2-q.t,e=Math.min(1,g*6),k=(e<1?.4+.75*e-.15*e*e:1)*Math.min(1,q.t*7),px=30;c.font=`700 ${px}px ${FN}`;const w=c.measureText(f.ad).width+78,x=clamp(p.x,w/2+14,W-w/2-14),y=p.y-262*p.ol-10,d=clamp(p.x-x,-w/2+30,w/2-30);
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(Math.sin(g*8)*.03*Math.max(0,1-g));const cz=()=>{c.beginPath();c.roundRect(-w/2,-30,w,58,24);c.moveTo(d-12,26);c.lineTo(d+2,46);c.lineTo(d+14,26)};
 cz();c.lineWidth=9;c.lineJoin='round';c.strokeStyle='#0b0522';c.stroke();cz();c.fillStyle='#fff';c.fill();c.save();c.translate(-w/2+30,-1);ifYuz(c,f.id,25,t);c.restore();txt(c,f.ad,22,2,px,'#1a0f45',{st:0});c.restore()}
