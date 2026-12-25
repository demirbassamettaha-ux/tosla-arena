'use strict';
/* ================= ROZET, MADALYA VE KART ÇİZİMLERİ =================
   Arayüzdeki lig rozetleri, başarım madalyaları, mod ve kural kartları. Durağan olanlar bir kez çizilip resme çevrilir. */
const SMU={},resimYap=(k,w,h,f)=>SMU[k]||(()=>{const[a,c]=cvs(w,h);f(c,w,h);const u=a.toDataURL();if(SETH)SMU[k]=u;return u})(),KY='#0a1328';
const hat=(c,w,r=KY)=>{c.lineWidth=w;c.strokeStyle=r;c.lineJoin='round';c.stroke()};
/* --- lig rozeti, 0..7 --- */
const ligCiz=(c,i,s=1)=>setCiz(c,'lig'+i,0,0,180*s),ligResim=i=>resimYap('lig'+i,220,220,c=>setCiz(c,'lig'+i,110,110,220));
/* --- başarım madalyası: kd 0 kilitli, 1 bronz, 2 gümüş, 3 altın; ic amblem ya da g/<resim> --- */
const EMB={online:'dunya',lig:'lig3'};
const madalya=(ic,kd)=>{const g=ic.startsWith('g/')?ic.slice(2):'';return resimYap('mad'+ic+kd+(g&&!GI[g]?'x':''),192,192,c=>{setCiz(c,'mad'+kd,96,96,192);if(!kd)c.globalAlpha=.4;const im=GI[g];if(im){const q=Math.min(78/im.width,78/im.height);c.drawImage(im,96-im.width*q/2,82-im.height*q/2,im.width*q,im.height*q)}else if(!g)setCiz(c,EMB[ic]||'em_'+ic,96,82,ic=='kafa'?104:92);c.globalAlpha=1})};
for(const n of['kupa','kale'])if(!GI[n]){const im=new Image;im.onload=()=>GI[n]=im;im.src=`g/${n}.webp`}
const ifResim=id=>resimYap('if'+id,120,120,c=>{c.translate(60,60);ifYuz(c,id,52,.6)});
/* --- canlı kart sahneleri: f(x,w,h) gövdesi; s ölçeği kart yüksekliğine göre --- */
const krkt=(x,i,X,Y,s,d,o={},t=mt)=>{golge(x,X,Y+3*s,82*s,.45);drawChar(x,i,X,Y,s,d,{...idle(t,i),...o},t)};
const zipla=(t,h)=>RM?0:Math.abs(Math.sin(t))*h,topK=(x,X,Y,r,t=mt*2)=>x.drawImage(ballTex(t),X-r,Y-r,r*2,r*2);
const MODC={
 lig:(x,w,h)=>{const s=h/330,i=EKO?EKO.prog.getLeague().index:0;x.save();x.translate(w*.5,h*.47);ligCiz(x,i,h/215*(1+(RM?0:.015*Math.sin(mt*2))));x.restore()},
 normal:(x,w,h)=>{const s=h/330,u=(mt*.7)%1,im=GI.kale;if(im){const q=250*s;x.drawImage(im,w-im.width/im.height*q*.86,h-q-4*s,im.width/im.height*q,q)}krkt(x,19,w*.3,h-8*s,s*.92,1);topK(x,w*(.45+.42*Math.min(1,u*1.5)),h*(.5-.34*Math.sin(Math.min(1,u*1.5)*Math.PI*.7)),24*s,mt*6)},
 online:(x,w,h)=>{const s=h/330;krkt(x,3,w*.27,h-8*s,s*.86,1);krkt(x,12,w*.73,h-8*s,s*.86,-1,{},mt+1);topK(x,w*.5,h*.62-zipla(mt*3,h*.3),21*s)},
 macera:(x,w,h)=>{const s=h/330;x.drawImage(GI.sandik||ballTex(0),w*.52,h-150*s,150*s,140*s);krkt(x,8,w*.34,h-8*s,s*.92,1)},
 kupa:(x,w,h)=>{const im=GI.kupa,q=(1+(RM?0:.02*Math.sin(mt*2)))*h*.92;if(im){const W_=im.width/im.height*q;x.save();x.globalCompositeOperation='lighter';gl_(x,'#ffd23f',w/2,h*.45,h*.6,.5);x.restore();x.drawImage(im,w/2-W_/2,h*.5-q/2,W_,q)}},
 cilgin:(x,w,h)=>{const s=h/330;krkt(x,24,w*.38,h-6*s,s*1.12,1);krkt(x,18,w*.8,h-6*s,s*.48,-1,{},mt+2);topK(x,w*.76,h*.34+zipla(mt*2.4,h*.08),40*s)},
 serbest:(x,w,h)=>{const s=h/330,u=(mt*.8)%1,k=u<.25?Math.sin(u*4*Math.PI):0;krkt(x,7,w*.36,h-8*s,s*.92,1,{sa:-k*.9});topK(x,w*(.62+.2*Math.min(1,u*1.6)),h*(.8-.42*Math.sin(Math.min(1,u*1.2)*Math.PI*.8)),24*s,mt*6)},
 iki:(x,w,h)=>{const s=h/330;krkt(x,17,w*.29,h-8*s,s*.86,1);krkt(x,9,w*.71,h-8*s,s*.86,-1,{},mt+1.4)},
 ant:(x,w,h)=>{const s=h/330;setCiz(x,'huni',w*.72,h-92*s,210*s);krkt(x,15,w*.33,h-8*s,s*.9,1);topK(x,w*.33+30*s,h*.13+zipla(mt*3,-h*.06),24*s)}};
const KURC={
 ay:(x,w,h,s)=>{oval(x,w*.76,h*.24,34*s,34*s);x.fillStyle='#fff6d0';x.fill();for(let k=0;k<14;k++){x.fillStyle=`rgba(255,255,255,${.35+.5*Math.abs(Math.sin(mt+k))})`;x.fillRect(w*((k*.618)%1),h*((k*.37)%.7),2.5*s,2.5*s)}const y=RM?.3:.5+.5*Math.sin(mt*1.3);krkt(x,11,w*.42,h-(16+y*46)*s,s*.74,1);topK(x,w*.74,h*(.62-y*.14),24*s,mt*.6)},
 dev:(x,w,h,s)=>{krkt(x,20,w*.45,h+34*s,s*1.32,1)},
 cuce:(x,w,h,s)=>{krkt(x,18,w*.33,h-10*s,s*.46,1);krkt(x,27,w*.7,h-10*s,s*.46,-1,{},mt+1);topK(x,w*.52,h*.4-zipla(mt*3,20*s),22*s)},
 devtop:(x,w,h,s)=>{krkt(x,9,w*.24,h-10*s,s*.68,1);topK(x,w*.66,h*.55-zipla(mt*2,16*s),76*s,mt)},
 lastik:(x,w,h,s)=>{for(let k=3;k>=0;k--){x.globalAlpha=k?.4-k*.1:1;const t=mt*1.6-k*.12;topK(x,w*(.5+.36*Math.sin(t)),h*.86-Math.abs(Math.sin(t*2.6))*h*.62,24*s,t*4)}x.globalAlpha=1},
 buz:(x,w,h,s)=>{x.fillStyle=lgr(x,0,h*.78,0,h,'#eafaff','#7cc8f4');x.fillRect(0,h*.78,w,h);const u=Math.sin(mt*1.2);krkt(x,14,w*(.5+.22*u),h-26*s,s*.76,u>0?1:-1,{ha:.12})},
 cift:(x,w,h,s)=>{const u=(mt*.7)%1,y=u<.5?Math.sin(u*2*Math.PI*.7)*.45:.3+Math.sin((u-.5)*2*Math.PI)*.45*(1-(u-.5));krkt(x,10,w*.5,h-(12+Math.max(0,y)*130)*s,s*.7,1);if(u>.5&&u<.75){x.beginPath();x.ellipse(w*.5,h-60*s,40*s*(1+(u-.5)*3),10*s,0,0,TAU);hat(x,4*s,'#e6d6ff')}},
 enerji:(x,w,h,s)=>{x.save();x.globalCompositeOperation='lighter';gl_(x,'#ffb01f',w*.5,h*.55,150*s,.7);x.restore();krkt(x,39,w*.5,h-10*s,s*.86,1);for(let k=0;k<5;k++){const q=(mt*1.2+k/5)%1;x.globalAlpha=1-q;setCiz(x,'hiz',w*(.14+k*.18),h*(1-q*.95),58*s)}x.globalAlpha=1},
 turbo:(x,w,h,s)=>{x.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<9;k++)x.fillRect(w-((mt*900*s+k*97*s)%(w*1.4)),h*(.12+k*.09),70*s,4*s);krkt(x,7,w*.48,h-10*s,s*.86,1,{sa:Math.sin(mt*26)*.5,ha:-.1})},
 son:(x,w,h,s)=>{topK(x,w*.34,h*.52,46*s,mt);topK(x,w*.66,h*.52,46*s,mt+1);txt(x,'×2',w*.5,h*.82,70*s,'#ffd23f')}};
const kuralCiz=(c,id)=>tuval(c,(x,w,h)=>{const s=Math.min(h/230,w/230);if(id)KURC[id]?.(x,w,h,s);else{setCiz(x,'soru',w/2,h*.5,h*.92)}});
const modCiz=(c,k)=>tuval(c,(x,w,h)=>MODC[k](x,w,h));
