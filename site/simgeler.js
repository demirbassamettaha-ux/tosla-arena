'use strict';
/* ================= ROZET, MADALYA VE KART ÇİZİMLERİ =================
   Arayüzdeki lig rozetleri, başarım madalyaları, mod ve kural kartları. Durağan olanlar bir kez çizilip resme çevrilir. */
const SMU={},resimYap=(k,w,h,f)=>SMU[k]??=(()=>{const[a,c]=cvs(w,h);f(c,w,h);return a.toDataURL()})(),KY='#0a1328';
const hat=(c,w,r=KY)=>{c.lineWidth=w;c.strokeStyle=r;c.lineJoin='round';c.stroke()};
/* --- lig rozeti: kademe yükseldikçe kanat, taç ve ışık eklenir --- */
const LGR=[['#c3cdea','#7d8ab5','#49547e'],['#f2b07a','#b5652c','#6e3410'],['#f4f8ff','#a4b3d2','#5d6c91'],['#ffe98c','#f2a516','#94520a'],['#a6fff0','#2fb8a6','#0f5f5c'],['#b3e0ff','#3f8ff0','#173f9e'],['#ecc6ff','#a24df0','#4d1696'],['#ffd0a0','#ff4a4a','#8c0f2c']];
function ligCiz(c,i,s=1){const[a,b,d]=LGR[i];c.save();c.scale(s,s);
 if(i>5){c.save();c.globalCompositeOperation='lighter';gl_(c,b,0,0,98,.75);c.restore()}
 if(i>2)for(const y of[-1,1]){c.save();c.scale(y,1);for(let k=0;k<(i>4?3:2);k++){c.beginPath();const e=k*17;c.moveTo(38,-26+e);c.quadraticCurveTo(74,-52+e*.9,90-k*9,-40+e*1.05);c.quadraticCurveTo(80-k*6,-14+e,40,2+e*.8);c.closePath();hat(c,9);c.fillStyle=lgr(c,38,-40,90,10,a,b);c.fill()}c.restore()}
 const k=()=>{c.beginPath();c.moveTo(0,-62);c.quadraticCurveTo(26,-48,52,-50);c.lineTo(52,2);c.quadraticCurveTo(50,40,0,68);c.quadraticCurveTo(-50,40,-52,2);c.lineTo(-52,-50);c.quadraticCurveTo(-26,-48,0,-62);c.closePath()};
 k();hat(c,14);c.fillStyle=lgr(c,-40,-60,40,66,a,[.5,b],[1,d]);c.fill();c.save();k();c.clip();c.fillStyle='rgba(255,255,255,.32)';poly(c,-60,-70,8,-70,-34,80,-60,80);c.fill();c.restore();
 c.save();c.scale(.74,.74);k();hat(c,5,d);c.fillStyle=lgr(c,0,-60,0,66,d,[1,KY]);c.fill();c.restore();
 c.drawImage(ballTex(.5+i*.3),-29,-31,58,58);
 if(i>1){const n=i>6?3:i>3?2:1;for(let q=0;q<n;q++)yildiz(c,(q-(n-1)/2)*20,37,q==(n-1)/2||n==2?10:8,'#ffe27a',2)}
 if(i>5){c.beginPath();c.moveTo(-30,-58);c.lineTo(-36,-90);c.lineTo(-17,-76);c.lineTo(0,-98);c.lineTo(17,-76);c.lineTo(36,-90);c.lineTo(30,-58);c.closePath();hat(c,9);c.fillStyle=lgr(c,0,-98,0,-58,'#fff3a8','#ffab12');c.fill();for(const[x,y]of[[-36,-90],[0,-98],[36,-90]]){oval(c,x,y,6,6);hat(c,4);c.fillStyle='#ff5470';c.fill()}}
 c.restore()}
const ligResim=i=>resimYap('lig'+i,220,220,c=>{c.translate(110,116);ligCiz(c,i,1.02)});
/* --- başarım madalyası: kd 0 kilitli, 1 bronz, 2 gümüş, 3 altın --- */
const GL_={top:c=>c.drawImage(ballTex(.7),-34,-34,68,68),
 rov:c=>{c.beginPath();c.arc(0,0,33,2.4,6.9);hat(c,15);hat(c,8,'#7ff0ff');c.save();c.translate(27,20);c.rotate(2.1);poly(c,-15,-3,15,-3,0,18);hat(c,6);c.fillStyle='#7ff0ff';c.fill();c.restore();c.drawImage(ballTex(.7),-22,-22,44,44)},
 vole:c=>{for(let k=0;k<3;k++){c.beginPath();c.moveTo(-44,18+k*11-14);c.lineTo(-18+k*3,2+k*9-10);hat(c,11);hat(c,5.5,'#ffd23f')}c.drawImage(ballTex(.7),-16,-38,54,54)},
 tam:c=>{for(const[r,f]of[[36,'#fff'],[26,'#ff4a5e'],[16,'#fff'],[7,'#ff4a5e']]){oval(c,0,0,r,r);if(r>30)hat(c,7);c.fillStyle=f;c.fill()}},
 kafa:c=>{c.beginPath();c.arc(0,34,30,Math.PI,0);c.closePath();hat(c,8);c.fillStyle='#ffbf8a';c.fill();for(const x of[-10,10]){oval(c,x,22,4,6);c.fillStyle=KY;c.fill()}c.drawImage(ballTex(.7),-23,-42,46,46)},
 ozel:c=>{yildiz(c,0,2,38,'#ff8a1c',4);yildiz(c,0,3,22,'#ffe27a',0)},yildiz:c=>yildiz(c,0,3,38,'#ffd23f',4),
 tos:c=>{for(const y of[-1,1]){c.save();c.scale(y,1);c.beginPath();c.moveTo(10,14);c.quadraticCurveTo(46,10,38,-32);c.quadraticCurveTo(26,-8,6,-8);c.closePath();hat(c,8);c.fillStyle='#fff2d6';c.fill();c.restore()}oval(c,0,12,17,20);hat(c,7);c.fillStyle='#d8483a';c.fill()},
 online:c=>{oval(c,0,0,33,33);hat(c,8);c.fillStyle='#3d9bff';c.fill();for(const w of[33,14]){oval(c,0,0,w,33);hat(c,4,'#dff1ff')}for(const y of[-14,14]){c.beginPath();c.moveTo(-29,y);c.lineTo(29,y);hat(c,4,'#dff1ff')}},
 lig:c=>ligCiz(c,3,.56)};
const MDR=[['#6a5f96','#4a4074','#2b2350'],['#f2b07a','#b5652c','#6e3410'],['#f4f8ff','#a4b3d2','#5d6c91'],['#ffe98c','#f2a516','#94520a']];
const madalya=(ic,kd)=>{const g=ic.startsWith('g/')?ic.slice(2):'';return resimYap('mad'+ic+kd+(g&&!GI[g]?'x':''),160,176,c=>{c.translate(80,84);const[a,b,d]=MDR[kd];
 for(const y of[-1,1]){poly(c,y*8,30,y*46,24,y*52,86,y*32,72,y*14,88);hat(c,8);c.fillStyle=kd?'#d9364f':'#3a3066';c.fill()}
 c.beginPath();for(let k=0;k<24;k++){const r=k%2?62:68,q=k*TAU/24;c.lineTo(Math.cos(q)*r,Math.sin(q)*r)}c.closePath();hat(c,10);c.fillStyle=lgr(c,-50,-60,50,60,a,[.5,b],[1,d]);c.fill();oval(c,0,0,50,50);c.fillStyle=lgr(c,0,-50,0,50,d,KY);c.fill();
 if(!kd)c.globalAlpha=.45;if(g){const im=GI[g];if(im){const q=Math.min(74/im.width,74/im.height);c.drawImage(im,-im.width*q/2,-im.height*q/2,im.width*q,im.height*q)}}else GL_[ic]?.(c);c.globalAlpha=1;
 c.beginPath();c.arc(0,0,56,3.5,4.9);c.lineWidth=7;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.7)';c.stroke()})};
for(const n of['kupa','kale'])if(!GI[n]){const im=new Image;im.onload=()=>GI[n]=im;im.src=`g/${n}.webp`}
const ifResim=id=>resimYap('if'+id,120,120,c=>{c.translate(60,60);ifYuz(c,id,52,.6)});
/* --- canlı kart sahneleri: f(x,w,h) gövdesi; s ölçeği kart yüksekliğine göre --- */
const krkt=(x,i,X,Y,s,d,o={},t=mt)=>{golge(x,X,Y+3*s,82*s,.45);drawChar(x,i,X,Y,s,d,{...idle(t,i),...o},t)};
const zipla=(t,h)=>RM?0:Math.abs(Math.sin(t))*h,topK=(x,X,Y,r,t=mt*2)=>x.drawImage(ballTex(t),X-r,Y-r,r*2,r*2);
const MODC={
 lig:(x,w,h)=>{const s=h/330,i=EKO?EKO.prog.getLeague().index:0;x.save();x.translate(w*.5,h*.47);ligCiz(x,i,h/215*(1+(RM?0:.015*Math.sin(mt*2))));x.restore()},
 online:(x,w,h)=>{const s=h/330;krkt(x,3,w*.27,h-8*s,s*.86,1);krkt(x,12,w*.73,h-8*s,s*.86,-1,{},mt+1);topK(x,w*.5,h*.62-zipla(mt*3,h*.3),21*s)},
 macera:(x,w,h)=>{const s=h/330;x.drawImage(GI.sandik||ballTex(0),w*.52,h-150*s,150*s,140*s);krkt(x,8,w*.34,h-8*s,s*.92,1)},
 kupa:(x,w,h)=>{const im=GI.kupa,q=(1+(RM?0:.02*Math.sin(mt*2)))*h*.92;if(im){const W_=im.width/im.height*q;x.save();x.globalCompositeOperation='lighter';gl_(x,'#ffd23f',w/2,h*.45,h*.6,.5);x.restore();x.drawImage(im,w/2-W_/2,h*.5-q/2,W_,q)}},
 cilgin:(x,w,h)=>{const s=h/330;krkt(x,24,w*.38,h-6*s,s*1.12,1);krkt(x,18,w*.8,h-6*s,s*.48,-1,{},mt+2);topK(x,w*.76,h*.34+zipla(mt*2.4,h*.08),40*s)},
 serbest:(x,w,h)=>{const s=h/330,u=(mt*.8)%1,k=u<.25?Math.sin(u*4*Math.PI):0;krkt(x,7,w*.36,h-8*s,s*.92,1,{sa:-k*.9});topK(x,w*(.62+.2*Math.min(1,u*1.6)),h*(.8-.42*Math.sin(Math.min(1,u*1.2)*Math.PI*.8)),24*s,mt*6)},
 iki:(x,w,h)=>{const s=h/330;krkt(x,17,w*.29,h-8*s,s*.86,1);krkt(x,9,w*.71,h-8*s,s*.86,-1,{},mt+1.4)},
 ant:(x,w,h)=>{const s=h/330;for(const[X,q]of[[.68,1],[.86,.8]]){x.save();x.translate(w*X,h-14*s);x.scale(s*q,s*q);poly(x,-34,0,34,0,10,-86,-10,-86);hat(x,9);x.fillStyle='#ff7a1c';x.fill();x.save();poly(x,-34,0,34,0,10,-86,-10,-86);x.clip();x.fillStyle='#fff';x.fillRect(-40,-54,80,18);x.fillRect(-40,-20,80,12);x.restore();x.restore()}krkt(x,15,w*.33,h-8*s,s*.9,1);topK(x,w*.33+30*s,h*.13+zipla(mt*3,-h*.06),24*s)}};
const KURC={
 ay:(x,w,h,s)=>{oval(x,w*.76,h*.24,34*s,34*s);x.fillStyle='#fff6d0';x.fill();for(let k=0;k<14;k++){x.fillStyle=`rgba(255,255,255,${.35+.5*Math.abs(Math.sin(mt+k))})`;x.fillRect(w*((k*.618)%1),h*((k*.37)%.7),2.5*s,2.5*s)}const y=RM?.3:.5+.5*Math.sin(mt*1.3);krkt(x,11,w*.42,h-(16+y*46)*s,s*.74,1);topK(x,w*.74,h*(.62-y*.14),24*s,mt*.6)},
 dev:(x,w,h,s)=>{krkt(x,20,w*.45,h+34*s,s*1.32,1)},
 cuce:(x,w,h,s)=>{krkt(x,18,w*.33,h-10*s,s*.46,1);krkt(x,27,w*.7,h-10*s,s*.46,-1,{},mt+1);topK(x,w*.52,h*.4-zipla(mt*3,20*s),22*s)},
 devtop:(x,w,h,s)=>{krkt(x,9,w*.24,h-10*s,s*.68,1);topK(x,w*.66,h*.55-zipla(mt*2,16*s),76*s,mt)},
 lastik:(x,w,h,s)=>{for(let k=3;k>=0;k--){x.globalAlpha=k?.4-k*.1:1;const t=mt*1.6-k*.12;topK(x,w*(.5+.36*Math.sin(t)),h*.86-Math.abs(Math.sin(t*2.6))*h*.62,24*s,t*4)}x.globalAlpha=1},
 buz:(x,w,h,s)=>{x.fillStyle=lgr(x,0,h*.78,0,h,'#eafaff','#7cc8f4');x.fillRect(0,h*.78,w,h);const u=Math.sin(mt*1.2);krkt(x,14,w*(.5+.22*u),h-26*s,s*.76,u>0?1:-1,{ha:.12})},
 cift:(x,w,h,s)=>{const u=(mt*.7)%1,y=u<.5?Math.sin(u*2*Math.PI*.7)*.45:.3+Math.sin((u-.5)*2*Math.PI)*.45*(1-(u-.5));krkt(x,10,w*.5,h-(12+Math.max(0,y)*130)*s,s*.7,1);if(u>.5&&u<.75){x.beginPath();x.ellipse(w*.5,h-60*s,40*s*(1+(u-.5)*3),10*s,0,0,TAU);hat(x,4*s,'#e6d6ff')}},
 enerji:(x,w,h,s)=>{x.save();x.globalCompositeOperation='lighter';gl_(x,'#ffb01f',w*.5,h*.55,150*s,.7);x.restore();krkt(x,39,w*.5,h-10*s,s*.86,1);for(let k=0;k<5;k++){const q=(mt*1.2+k/5)%1;x.globalAlpha=1-q;poly(x,...[4,-16,-8,2,0,2,-5,16,9,-3,1,-3].map((v,j)=>j%2?h*(1-q*.95)+v*s*1.5:w*(.14+k*.18)+v*s*1.5));hat(x,5*s);x.fillStyle='#ffe14a';x.fill()}x.globalAlpha=1},
 turbo:(x,w,h,s)=>{x.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<9;k++)x.fillRect(w-((mt*900*s+k*97*s)%(w*1.4)),h*(.12+k*.09),70*s,4*s);krkt(x,7,w*.48,h-10*s,s*.86,1,{sa:Math.sin(mt*26)*.5,ha:-.1})},
 son:(x,w,h,s)=>{topK(x,w*.34,h*.52,46*s,mt);topK(x,w*.66,h*.52,46*s,mt+1);txt(x,'×2',w*.5,h*.82,70*s,'#ffd23f')}};
const kuralCiz=(c,id)=>tuval(c,(x,w,h)=>{const s=Math.min(h/230,w/230);if(id)KURC[id]?.(x,w,h,s);else{txt(x,'?',w/2,h*.55,h*.8,'#fff')}});
const modCiz=(c,k)=>tuval(c,(x,w,h)=>MODC[k](x,w,h));
