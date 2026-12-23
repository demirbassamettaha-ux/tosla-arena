// Gözlükler, ip kuyruk, karadelik ve bayrak: boyama tarzında, 2,5 kat çözünürlükte. node boya.cjs <çıktı klasörü>
const {chromium}=require('playwright'),fs=require('fs'),out=process.argv[2];
const F=()=>{const TAU=Math.PI*2,R={};
const yeni=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d');c.lineJoin=c.lineCap='round';return[k,c]};
const G=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([a,b])=>g.addColorStop(a,b));return g},RG=(c,x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach(([a,b])=>g.addColorStop(a,b));return g};
const INK='#170d1e',ov=(x,y,a,b,r=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,r,0,TAU);return p};
const kes=(c,p,f)=>{c.save();c.clip(p);f();c.restore()},bulanik=(c,b,f)=>{c.save();c.filter=`blur(${b}px)`;f();c.restore()};
// fırça dokusu
const doku=(c,p,n,renk,al,w,h)=>kes(c,p,()=>{for(let i=0;i<n;i++){c.strokeStyle=renk[i%renk.length];c.globalAlpha=al*Math.random();c.lineWidth=1+Math.random()*2.5;const x=Math.random()*w,y=Math.random()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+6+Math.random()*16,y+Math.random()*5-2);c.stroke()}});
// kayış: sol uca doğru saçın içinde kaybolur
const kayis=(c,x,y,w,renk,kal=22)=>{const p=new Path2D();p.moveTo(x,y-kal/2);p.quadraticCurveTo(w*.12,y-kal*.9,0,y-kal*1.25);p.lineTo(0,y+kal*.05);p.quadraticCurveTo(w*.12,y+kal*.3,x,y+kal/2);p.closePath();c.fillStyle=G(c,0,y-kal,0,y+kal*.6,...renk);c.fill(p);kes(c,p,()=>{c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y-kal*.28);c.quadraticCurveTo(w*.12,y-kal*.65,0,y-kal);c.stroke()});c.lineWidth=5;c.strokeStyle=INK;c.stroke(p)};
const sil=(c,h,n=46)=>{c.save();c.globalCompositeOperation='destination-out';c.fillStyle=G(c,0,0,n,0,[0,'#000'],[1,'rgba(0,0,0,0)']);c.fillRect(0,0,n,h);c.restore()};
const parla=(c,x,y,r)=>{c.save();c.globalAlpha=.9;c.fillStyle='#fff';c.beginPath();c.ellipse(x-r*.36,y-r*.42,r*.3,r*.13,-.6,0,TAU);c.fill();c.globalAlpha=.5;c.beginPath();c.ellipse(x-r*.02,y-r*.62,r*.1,r*.07,-.3,0,TAU);c.fill();c.globalAlpha=.35;c.lineWidth=r*.09;c.strokeStyle='#fff';c.beginPath();c.arc(x,y,r*.76,.35,1.25);c.stroke();c.restore()};
// mercek merkezleri: her iki göz (150,75) ve (262,75)
const X1=170,X2=282,Y=78;
{const[k,c]=yeni(345,156);kayis(c,X1-46,Y-4,X1,[[0,'#8a5a34'],[.5,'#6a3e20'],[1,'#3a1e12']],28);
 const kop=new Path2D();kop.moveTo(X1+36,Y-15);kop.quadraticCurveTo((X1+X2)/2+4,Y-24,X2-30,Y-13);kop.lineTo(X2-30,Y+5);kop.quadraticCurveTo((X1+X2)/2+4,Y-6,X1+36,Y+7);kop.closePath();c.fillStyle=G(c,0,Y-22,0,Y+8,[0,'#a8713c'],[1,'#4e2a16']);c.fill(kop);c.lineWidth=5;c.strokeStyle=INK;c.stroke(kop);
 for(const[x,a,b]of[[X2,45,49],[X1,55,53]]){const d=ov(x,Y,a,b);c.fillStyle=RG(c,x-14,Y-18,a*1.6,[0,'#a5713f'],[.6,'#6f4220'],[1,'#381b10']);c.fill(d);c.lineWidth=5;c.strokeStyle=INK;c.stroke(d);doku(c,d,60,['#3a1c10','#c08a54'],.35,345,156);
  const m=ov(x,Y,a-9,b-9);c.fillStyle=G(c,x-a,Y-b,x+a,Y+b,[0,'#fff2b8'],[.3,'#e0a63c'],[.55,'#8a5312'],[.75,'#f0c25a'],[1,'#7a4410']);c.fill(m);c.lineWidth=3;c.stroke(m);
  const l=ov(x,Y,a-18,b-18);c.fillStyle=G(c,0,Y-34,0,Y+34,[0,'#4a2a0c'],[.35,'#c9711a'],[.75,'#ffb338'],[1,'#ffe08a']);c.fill(l);kes(c,l,()=>{c.fillStyle='rgba(255,255,255,.26)';c.beginPath();c.moveTo(x-30,Y+34);c.lineTo(x+4,Y-40);c.lineTo(x+18,Y-40);c.lineTo(x-14,Y+34);c.fill()});c.lineWidth=3.5;c.stroke(l);parla(c,x,Y,a-18);
  for(const q of[.8,2.35,3.95,5.5]){const vx=x+Math.cos(q)*(a-13.5),vy=Y+Math.sin(q)*(b-13.5);c.fillStyle='#5a340e';c.beginPath();c.arc(vx,vy,3,0,TAU);c.fill();c.fillStyle='#ffe9a0';c.beginPath();c.arc(vx-.8,vy-.8,1.3,0,TAU);c.fill()}}
 sil(c,156);R[82]=k}
{const[k,c]=yeni(345,150);kayis(c,X1-56,Y-8,X1,[[0,'#5b59a0'],[.5,'#34306e'],[1,'#17143a']],24);
 const g=new Path2D();g.moveTo(X1-62,Y-34);g.quadraticCurveTo((X1+X2)/2,Y-46,X2+44,Y-30);g.quadraticCurveTo(X2+54,Y-4,X2+34,Y+30);g.quadraticCurveTo(X2+4,Y+40,X2-26,Y+22);g.quadraticCurveTo((X1+X2)/2+8,Y+8,X1+44,Y+25);g.quadraticCurveTo(X1+4,Y+46,X1-44,Y+32);g.quadraticCurveTo(X1-68,Y+4,X1-62,Y-34);g.closePath();
 c.fillStyle=G(c,0,Y-44,0,Y+44,[0,'#d9ddff'],[.25,'#7a78c8'],[.6,'#38346f'],[1,'#15123a']);c.fill(g);c.lineWidth=5.5;c.strokeStyle=INK;c.stroke(g);
 c.save();c.translate((X1+X2)/2,Y-1);c.scale(.89,.78);c.translate(-(X1+X2)/2,-Y+1);c.fillStyle=G(c,X1-60,Y-30,X2+50,Y+34,[0,'#0a1c50'],[.22,'#0fb9e8'],[.5,'#6a4bff'],[.78,'#f23fd2'],[1,'#5a0f5e']);c.fill(g);c.lineWidth=4;c.strokeStyle='#0d0730';c.stroke(g);
 kes(c,g,()=>{c.globalCompositeOperation='lighter';bulanik(c,9,()=>{c.fillStyle='rgba(120,240,255,.75)';c.beginPath();c.ellipse(X1-10,Y-20,46,13,-.05,0,TAU);c.fill();c.fillStyle='rgba(255,150,245,.6)';c.beginPath();c.ellipse(X2+6,Y+18,30,10,-.2,0,TAU);c.fill()});c.globalCompositeOperation='source-over';c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.moveTo(X1-48,Y-27);c.quadraticCurveTo((X1+X2)/2,Y-38,X2+34,Y-24);c.quadraticCurveTo((X1+X2)/2,Y-29,X1-46,Y-18);c.fill();c.globalAlpha=.2;c.fillStyle='#fff';for(const q of[X1+30,X1+52]){c.beginPath();c.moveTo(q,Y-50);c.lineTo(q+13,Y-50);c.lineTo(q-18,Y+50);c.lineTo(q-31,Y+50);c.fill()}});c.restore();
 for(let i=0;i<3;i++){c.fillStyle=['#5ff4ff','#8f8bff','#ff7ae8'][i];c.beginPath();c.arc(X1-86+i*11,Y-9-(2-i)*1.6,3,0,TAU);c.fill()}
 sil(c,150);R[83]=k}
{const[k,c]=yeni(345,156);kayis(c,X1-46,Y-6,X1,[[0,'#f2d27a'],[.4,'#a56a1c'],[1,'#4a2508']],20);const a=57;
 const d=ov(X1,Y,a,a);c.fillStyle=G(c,X1-a,Y-a,X1+a,Y+a,[0,'#fff6c8'],[.28,'#edb93e'],[.5,'#94590f'],[.72,'#ffd76a'],[1,'#6e3a08']);c.fill(d);c.lineWidth=5.5;c.strokeStyle=INK;c.stroke(d);
 for(let i=0;i<20;i++){const q=i/20*TAU;c.save();c.translate(X1+Math.cos(q)*(a-6),Y+Math.sin(q)*(a-6));c.rotate(q);c.fillStyle='rgba(60,26,4,.6)';c.fillRect(-4,-1.6,8,3.2);c.restore()}
 const h=ov(X1,Y,a-13,a-13);c.fillStyle=G(c,X1-40,Y-40,X1+40,Y+40,[0,'#6a3a0a'],[1,'#ffe08a']);c.fill(h);c.lineWidth=3;c.stroke(h);const l=ov(X1,Y,a-19,a-19);c.fillStyle=RG(c,X1-5,Y-6,a-14,[0,'#ffd0b0'],[.22,'#ff5a3c'],[.6,'#c4141f'],[1,'#3a0410']);c.fill(l);c.lineWidth=3.5;c.stroke(l);
 // yan düğme ve göz altı pençesi
 const t=ov(X1+a-2,Y-34,10,10);c.fillStyle=RG(c,X1+a-6,Y-38,14,[0,'#fff2b8'],[1,'#a0600e']);c.fill(t);c.lineWidth=4;c.stroke(t);parla(c,X1,Y,a-19);sil(c,156);R[84]=k}
{const[k,c]=yeni(345,156);kayis(c,X1-44,Y-10,X1,[[0,'#ffe9a0'],[.45,'#c8851c'],[1,'#5a2c06']],12);
 c.lineWidth=17;c.strokeStyle=INK;c.beginPath();c.moveTo(X1+36,Y-14);c.quadraticCurveTo((X1+X2)/2+4,Y-32,X2-32,Y-14);c.stroke();c.lineWidth=8;c.strokeStyle=G(c,0,Y-32,0,Y-8,[0,'#fff0b0'],[1,'#b8700f']);c.stroke();
 for(const[x,a]of[[X2,45],[X1,53]]){const d=ov(x,Y,a,a);c.fillStyle=G(c,x-a,Y-a,x+a,Y+a,[0,'#fffbe0'],[.3,'#ffcf4a'],[.6,'#d9780f'],[1,'#7a3206']);c.fill(d);c.lineWidth=5;c.strokeStyle=INK;c.stroke(d);const l=ov(x,Y,a-9,a-9);c.fillStyle=RG(c,x+8,Y+9,a,[0,'#2a1440'],[.6,'#0e0620'],[.88,'#05020c'],[1,'#ff9a1c']);c.fill(l);c.lineWidth=2.5;c.stroke(l);
  kes(c,l,()=>{c.globalCompositeOperation='lighter';bulanik(c,5,()=>{c.lineWidth=7;c.strokeStyle='rgba(255,160,40,.9)';c.beginPath();c.arc(x,Y,a-14,2.2,4.6);c.stroke()});c.lineWidth=2.5;c.strokeStyle='#fff2c0';c.beginPath();c.arc(x,Y,a-14,2.5,4.2);c.stroke();c.globalCompositeOperation='source-over'});c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(x+a*.28,Y-a*.34,a*.13,a*.07,.6,0,TAU);c.fill()}
 sil(c,156);R[85]=k}
// 76 ip kuyruk: burgulu halat, düğüm, püskül
{const[k,c]=yeni(250,330);const P=[];for(let i=0;i<=60;i++){const q=i/60,a=(1-q)**3,b=3*(1-q)**2*q,d=3*(1-q)*q*q,e=q**3;P.push([238*a+120*b+18*d+72*e,286*a+318*b+226*d+92*e])}
 const yol=(w,s)=>{c.lineWidth=w;c.strokeStyle=s;c.beginPath();P.forEach(p=>c.lineTo(...p));c.stroke()};
 // püskül
 const[tx,ty]=P[60];for(let i=0;i<15;i++){const q=(i-7)/7;for(const[w,s]of[[13,INK],[7,i%3?'#d8ab66':'#f4d79a']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx+q*26,ty-34,tx+q*44+8,ty-66-(1-q*q)*18);c.stroke()}}
 yol(40,INK);yol(30,G(c,0,60,0,320,[0,'#c9974f'],[1,'#9a6a30']));
 for(let i=0;i<59;i+=2.6){const j=i|0,[x,y]=P[j],[u,v]=P[j+1],a=Math.atan2(v-y,u-x);c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-8,14);c.bezierCurveTo(-2,8,-4,-8,8,-14);c.lineTo(16,-14);c.bezierCurveTo(4,-8,6,8,0,14);c.closePath();c.fillStyle=G(c,0,-14,0,14,[0,'#ffe9b8'],[.45,'#dcae68'],[1,'#8a5a26']);c.fill();c.lineWidth=2.2;c.strokeStyle='rgba(70,36,12,.8)';c.stroke();c.restore()}
 for(const[i,r]of[[57,21]]){const[x,y]=P[i],d=ov(x,y,r+3,r-2,.3);c.fillStyle=RG(c,x-7,y-8,r*1.5,[0,'#ffedc0'],[.5,'#d6a45c'],[1,'#7c4c1e']);c.fill(d);c.lineWidth=5;c.strokeStyle=INK;c.stroke(d);c.lineWidth=2.5;c.strokeStyle='rgba(80,42,14,.75)';for(const s of[-8,0,8]){c.beginPath();c.moveTo(x-16,y+s-3);c.quadraticCurveTo(x,y+s+7,x+17,y+s-2);c.stroke()}}
 R[76]=k}
// 77 karadelik girdabı
{const[k,c]=yeni(330,330),m=165;c.translate(m,m);bulanik(c,12,()=>{c.fillStyle=RG(c,0,0,150,[0,'rgba(190,90,255,.95)'],[.55,'rgba(110,40,210,.75)'],[1,'rgba(60,10,140,0)']);c.beginPath();c.arc(0,0,146,0,TAU);c.fill()});
 for(let n=0;n<5;n++)for(const[w,s,b]of[[30,'#241060',0],[22,'#6b2be0',0],[13,'#c65cff',0],[5,'#ffd9ff',0]]){c.save();c.rotate(n*TAU/5);for(let j=0;j<44;j++){const q=j/43,q2=(j+1)/43,f=q=>[Math.cos(q*3.5)*(34+q*106),Math.sin(q*3.5)*(34+q*106)*.92];c.globalAlpha=(1-q)**.6;c.lineWidth=w*(1-q*.82);c.strokeStyle=s;c.beginPath();c.moveTo(...f(q));c.lineTo(...f(q2));c.stroke()}c.restore()}
 c.globalAlpha=1;for(let i=0;i<46;i++){const a=Math.random()*TAU,r=56+Math.random()*88;c.fillStyle=['#fff','#ffd9ff','#9adfff'][i%3];c.globalAlpha=.4+Math.random()*.6;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,1+Math.random()*2.4,0,TAU);c.fill()}
 c.globalAlpha=1;bulanik(c,4,()=>{c.lineWidth=14;c.strokeStyle='#ff9a3c';c.beginPath();c.arc(0,0,41,0,TAU);c.stroke()});c.lineWidth=7;c.strokeStyle=G(c,-40,-40,40,40,[0,'#fff8d0'],[.5,'#ffb43c'],[1,'#ff5ad0']);c.beginPath();c.arc(0,0,41,0,TAU);c.stroke();c.fillStyle=RG(c,0,0,38,[0,'#000'],[.8,'#0a0218'],[1,'#2a0a4a']);c.beginPath();c.arc(0,0,38,0,TAU);c.fill();R[77]=k}
// bayrak: 78'in arka katmanı (yeni3.py bantla birleştirir)
{const[k,c]=yeni(334,390);c.lineWidth=17;c.strokeStyle=INK;c.beginPath();c.moveTo(196,372);c.lineTo(150,16);c.stroke();c.lineWidth=9;c.strokeStyle=G(c,140,0,164,0,[0,'#fff0c0'],[.5,'#c08a40'],[1,'#6a4014']);c.stroke();
 const T=u=>[152-u*146,26+Math.sin(u*5.4)*13+u*10],B=u=>[166-u*146,140+Math.sin(u*5.4+.5)*14+u*12],g=new Path2D();for(let i=0;i<=30;i++)g.lineTo(...T(i/30));for(let i=30;i>=0;i--)g.lineTo(...B(i/30));g.closePath();c.fillStyle='#d9283a';c.fill(g);
 kes(c,g,()=>{for(const q of[.22,.62]){const w=.2;c.beginPath();c.moveTo(...T(q));for(let i=0;i<=8;i++)c.lineTo(...T(q+w*i/8));for(let i=8;i>=0;i--)c.lineTo(...B(q+w*i/8));c.fillStyle='#ffc62e';c.fill()}
  for(let i=0;i<60;i++){const u=i/60,s=Math.cos(u*5.4+.4);c.beginPath();c.moveTo(...T(u));c.lineTo(...T(u+.02));c.lineTo(...B(u+.02));c.lineTo(...B(u));c.fillStyle=s>0?`rgba(50,6,30,${s*.42})`:`rgba(255,240,200,${-s*.34})`;c.fill()}c.fillStyle=G(c,0,20,0,160,[0,'rgba(255,255,255,.22)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(40,4,30,.35)']);c.fillRect(0,0,334,200)});
 c.lineWidth=5.5;c.strokeStyle=INK;c.stroke(g);const t=ov(149,13,11,11);c.fillStyle=RG(c,145,9,14,[0,'#fff6c8'],[1,'#c07a14']);c.fill(t);c.lineWidth=5;c.stroke(t);R.bayrak=k}
const o={};for(const n in R)o[n]=[R[n].toDataURL('image/png'),R[n].width,R[n].height];return o};
(async()=>{const b=await chromium.launch(),p=await b.newPage(),r=await p.evaluate(F);await b.close();for(const n in r){fs.writeFileSync(`${out}/${n}.png`,Buffer.from(r[n][0].split(',')[1],'base64'));console.log(n,r[n][1],r[n][2])}})();
