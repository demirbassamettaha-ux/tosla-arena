// Gözlük resimleri (a/166–175). Çizim: SEKIL=araclar/simge/gozluk.cjs PX=1380 DUNYA=… node araclar/simge/simge.cjs çıktı; sonra gozluk.py oyuna koyar.
// Malzeme 40–49 camdır: maskesi çıkarılır, oyundaki cam canlandırması (gozluk.js) o çizginin içinde kalır.
const Y={
 damla:"P('M-.86-.62C-.4-.86.55-.86.92-.62 1.12-.2.82.6.34.82-.2 1.02-.98.45-1-.18-1-.4-.98-.55-.86-.62z')",
 kalp:"P('M0 .98C-.5.6-1.12.2-1.1-.36-1.08-.86-.38-1.06 0-.5.38-1.06 1.08-.86 1.1-.36 1.12.2.5.6 0 .98z')",
 kutu:"c.beginPath();c.roundRect(-1,-.68,2,1.36,.16);c.fill()",
 kart:"P('M-1.02-.36C-.98-.44-.9-.46-.8-.46L.8-.46C.9-.46.98-.44 1.02-.36L.98.3C.96.4.9.44.8.44L.3.44C.2.44.14.14 0 .14-.14.14-.2.44-.3.44L-.8.44C-.9.44-.96.4-.98.3z')",
 yildiz:"c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.56:.98;c.lineTo(Math.cos(a)*r,Math.sin(a)*r+.05)}c.closePath();c.fill();c.lineWidth=.2;c.stroke()",
 kayak:"P('M-1.02-.1C-1.04-.44-.8-.54-.4-.56L.4-.56C.8-.54 1.04-.44 1.02-.1 1 .3.86.5.55.5.3.5.22.24 0 .24-.22.24-.3.5-.55.5-.86.5-1 .3-1.02-.1z')",
 dalgic:"P('M-1-.12C-1-.44-.84-.5-.5-.5L.5-.5C.84-.5 1-.44 1-.12 1 .26.82.46.52.46.34.46.26.36.2.2.14.02-.14.02-.2.2-.26.36-.34.46-.52.46-.82.46-1 .26-1-.12z')",
 alev:"P('M-.1 .92C-.68.92-.98.5-.94.02-.92-.34-.72-.5-.7-.86-.5-.78-.4-.66-.36-.52-.22-.7-.18-.94-.22-1.2.1-1.06.22-.84.24-.62.4-.76.5-.96.5-1.22.86-.96.86-.66.8-.46.98-.54 1.1-.66 1.2-.84 1.34-.4 1.1-.2 1 .06.96.56.5.92-.1.92z')",
 daire:"c.beginPath();c.arc(0,0,1,0,7);c.fill()",
 vizor:"P('M-1.04-.3C-1-.4-.92-.42-.8-.42L.8-.42C.92-.42 1-.4 1.04-.3L.94.24C.9.36.8.38.7.38L.36.38C.2.38.16.26 0 .26-.16.26-.2.38-.36.38L-.7.38C-.8.38-.9.36-.94.24z')",
 pence:"P('M-1.06.08C-.9-.5-.4-.8.1-.74.55-.7.85-.86 1.3-1.12 1.24-.7 1.14-.4 1.04-.14.96.44.5.8 0 .78-.5.76-.8.5-1.06.08z')",
 goz:"P('M-.86.1C-.7-.36-.3-.58.12-.55.5-.52.76-.42.96-.44.9.3.45.6 0 .6-.42.6-.66.42-.86.1z')"
};
const ek=`vec3 L(vec3 p,float s){vec3 q=p-vec3(s*.489,0.,0.);q.xz*=r2(s*.16);q.x*=s;return q;}
float G(vec3 p,int k,float s,float ic,float h,float e,float u){float d=s2(p.xy/s,k)*s+ic,H=h+u*(1.-exp(min(d,0.)*9.));vec2 w=vec2(d,abs(p.z)-H)+e;return (min(max(w.x,w.y),0.)+length(max(w,0.))-e)*(u>0.?.7:.92);}
float ck(vec3 p,int k,float s,float ic,float h,float e){float d=s2(p.xy/s,k)*s;vec2 w=vec2(abs(d+ic*.5)-ic*.5,abs(p.z)-h)+e;return (min(max(w.x,w.y),0.)+length(max(w,0.))-e)*.92;}
float kol(vec3 p,float x,float y,float b,float w){p-=vec3(x,y,-1.75);p.y+=.045*(p.z-1.7);return bx(p,vec3(w,b,1.75),min(w,b)*.8);}
vec3 bk(vec3 p,float k){p.z+=k*p.x*p.x;return p;}
float cz_(vec2 q,float a,float b){float u=q.x*.8+q.y*.6;return smoothstep(a,a+.012,u)*(1.-smoothstep(b,b+.012,u));}`;
const iki=s=>`for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec3 q=L(p,s);${s}}`;
// camın kendi eksenindeki yeri: q.xy
const cam=(m,kod,kendi='.06',isik='1.')=>`if(m==${m}){vec3 g=q;float s=g.x<0.?-1.:1.;g=L(g,s);vec2 u=vec2(g.x*s,g.y);${kod};w=vec3(0,${isik},${kendi});}`;
const ser='a+=vec3(1.)*(.2*cz_(u,-.04,.06)+.13*cz_(u,.09,.12));';
const V={x:.41,v:[.5,.06,0,1],d:.0135,ek};
const I={
 g166:{...V,C:[[1,.72,.2]],f:iki(`M(ck(q,@damla,.42,.045,.05,.03),30)M(G(q,@damla,.42,.03,.012,.01,.05),40)M(sp(q-vec3(.395,.2,.01),.032),30)`)+`M(cp(p,vec3(-.13,.13,.0),vec3(.13,.13,.0),.026),30)M(cp(p,vec3(-.16,.25,-.01),vec3(.16,.25,-.01),.026),30)M(kol(p,-.93,.2,.03,.022),30)`,
  mal:cam(40,`a=mix(vec3(.98,.62,.2),vec3(.08,.3,.24),smoothstep(-.34,.22,u.y));a=mix(a,vec3(.03,.13,.16),smoothstep(.12,.36,u.y));${ser}`)},
 g167:{...V,f:iki(`M(G(q,@kalp,.44,.0,.075,.055,.02),4)M(G(q-vec3(0,0,.05),@kalp,.44,.085,.05,.02,.045),40)`)+`M(cp(p,vec3(-.12,.1,-.0),vec3(.12,.1,-.0),.045),4)M(kol(p,-.93,.14,.06,.03),4)M(sp(p-vec3(-.965,.14,-.16),.028),1)`,
  mal:cam(40,`a=mix(vec3(1.,.62,.78),vec3(.86,.07,.36),smoothstep(-.3,.26,u.y));${ser}`)},
 g168:{...V,f:`vec3 b=bk(p,.07);{float d=G(b,@kart,.98,.0,.035,.02,.0);for(int j=0;j<2;j++){vec3 q=b-vec3(j==0?-.489:.489,-.0,0);d=max(d,-G(q,@kutu,.36,.0,.2,.01,.0));M(G(q,@kutu,.36,-.02,.012,.01,.03),j==0?40:41)}M(d,5)}M(kol(p,-.95,.12,.13,.016),5)M(kol(p-vec3(-.012,0,0),-.95,.12,.04,.012),42)`,
  mal:cam(40,`a=mix(vec3(1.,.34,.28),vec3(.8,.03,.08),smoothstep(-.24,.24,u.y));${ser}`)+cam(41,`a=mix(vec3(.3,.92,1.),vec3(.02,.4,.86),smoothstep(-.24,.24,u.y));${ser}`)+`if(m==42){a=mod(q.z*4.,1.)<.5?vec3(.95,.12,.16):vec3(.05,.55,.95);w=vec3(0,.4,0);}if(m==5){a=vec3(1.,.99,.96);w=vec3(0,.3,.22);}`},
 g169:{...V,C:[[1,.88,.2]],f:iki(`M(G(q,@yildiz,.455,.0,.075,.05,.02),33)M(G(q-vec3(0,0,.05),@yildiz,.455,.085,.05,.02,.045),40)`)+`M(cp(p,vec3(-.12,.06,-.0),vec3(.12,.06,-.0),.045),33)M(kol(p,-.93,.13,.05,.03),33)M(sp(p-vec3(-.965,.13,-.2),.03),25)`,
  mal:cam(40,`a=mix(vec3(.98,.4,.86),vec3(.32,.12,.86),smoothstep(-.28,.26,u.y));${ser}`)},
 g170:{...V,C:[[.96,.97,1.]],f:`vec3 b=bk(p,.16);M(G(b+vec3(0,0,.12),@kayak,1.03,-.03,.1,.06,.0),8)M(ck(b,@kayak,1.02,.085,.1,.045),33)M(G(b,@kayak,1.02,.06,.03,.01,.07),40)M(bx(b-vec3(-1.02,-.02,-.05),vec3(.06,.13,.09),.03),9)M(bx(b-vec3(1.02,-.02,-.05),vec3(.06,.13,.09),.03),9)M(kol(p,-1.02,.0,.16,.03),42)`,
  mal:`if(m==40){vec2 u=q.xy;float y=u.y+.06*sin(u.x*3.);a=mix(vec3(1.,.82,.25),vec3(1.,.36,.2),smoothstep(-.42,-.1,y));a=mix(a,vec3(.78,.16,.72),smoothstep(-.12,.16,y));a=mix(a,vec3(.18,.3,.98),smoothstep(.14,.42,y));float d=-.3+.17*(1.-abs(fract(u.x*1.35+.2)*2.-1.))+.1*(1.-abs(fract(u.x*2.9)*2.-1.));a=mix(a,vec3(.3,.08,.42),.75*smoothstep(.0,.015,d-u.y));a+=.2*cz_(u,-.34,-.2)+.14*cz_(u,-.16,-.12)+.16*cz_(u,.46,.54);w=vec3(0,1.,.08);}if(m==42){float y=q.y;a=abs(y)<.045?vec3(1.,.95,.9):abs(y)<.1?vec3(1.,.45,.05):vec3(.12,.16,.34);w=vec3(0,.3,0);}`},
 g171:{...V,f:`vec3 b=bk(p,.14);M(G(b+vec3(0,0,.1),@dalgic,1.05,-.05,.12,.08,.0),2)M(ck(b,@dalgic,1.0,.075,.1,.04),16)M(G(b,@dalgic,1.0,.05,.03,.01,.05),40)M(sp(b-vec3(-.94,-.03,.02),.06),3)M(sp(b-vec3(.94,-.03,.02),.05),3)M(kol(p,-1.02,.0,.11,.03),2)M(bx(p-vec3(-1.03,.0,-.42),vec3(.05,.14,.06),.03),16)`,
  mal:`if(m==40){vec2 u=q.xy;float y=u.y+.03*sin(u.x*7.);a=mix(vec3(.02,.24,.55),vec3(.08,.72,.86),smoothstep(-.42,.12,y));a=mix(a,vec3(.72,.97,1.),smoothstep(.17,.185,y)*.85);a+=.17*cz_(u,-.4,-.26)+.12*cz_(u,-.2,-.16)+.15*cz_(u,.4,.5);w=vec3(0,1.,.08);}if(m==2){a=vec3(.1,.15,.24);w=vec3(0,.6,0);}`},
 g172:{...V,f:iki(`M(G(q-vec3(0,-.04,0),@alev,.42,-.01,.07,.05,.03),43+7)M(cz(q-vec3(-.01,-.09,.07),.33,.05,.03),2)M(G(q-vec3(-.01,-.09,.09),@daire,.3,.0,.03,.01,.06),40)`)+`M(cp(p,vec3(-.12,-.02,-.0),vec3(.12,-.02,-.0),.05),50)M(kol(p,-.92,.05,.06,.03),2)M(kol(p-vec3(-.02,0,0),-.92,.05,.022,.02),50)`,
  mal:cam(40,`float r=length(u-vec2(-.01*s,-.09));a=mix(vec3(1.,.86,.25),vec3(.98,.32,.03),smoothstep(-.3,-.05,u.y+.05*sin(u.x*26.)));a=mix(a,vec3(.42,.03,.05),smoothstep(-.08,.16,u.y+.05*sin(u.x*19.+1.)));${ser}`,'.2')+`if(m==50){float t=clamp(q.y*1.05+.52-ns(q*7.)*.16,0.,1.);a=mix(mix(vec3(1.,.9,.3),vec3(1.,.5,.04),smoothstep(0.,.45,t)),vec3(.9,.12,.05),smoothstep(.45,.95,t));w=vec3(0,.8,.26);}`},
 g173:{...V,C:[[.62,.7,.86]],f:`vec3 b=bk(p,.17);M(G(b+vec3(0,0,.05),@vizor,1.03,-.02,.11,.05,.0),2)M(ck(b,@vizor,1.0,.05,.09,.03),30)M(G(b,@vizor,1.0,.035,.05,.01,.03),40)M(cz(b-vec3(-1.0,.0,-.02),.085,.1,.03),30)M(cz(b-vec3(-1.0,.0,.07),.045,.02,.01),42)M(kol(p,-1.0,.03,.09,.035),2)M(kol(p-vec3(-.03,0,0),-1.0,.03,.02,.02),42)`,
  mal:`if(m==40){vec2 u=q.xy;a=vec3(.03,.05,.1);vec2 g=u/.066,f=fract(g)-.5,i=floor(g);float yk=2.4+2.6*abs(sin(i.x*1.7+.6))-1.2*abs(sin(i.x*.63));float on=step(i.y+5.,yk+.5);float n=smoothstep(.4,.3,max(abs(f.x),abs(f.y)));vec3 r=mix(vec3(.1,1.,.75),vec3(1.,.2,.7),clamp((i.y+5.)/6.,0.,1.));a=mix(a,mix(vec3(.07,.1,.17),r,on),n);a+=.1*cz_(u,-.4,-.24);w=vec3(0,1.,on*n*.25);}if(m==42){a=vec3(.15,1.,.85);w=vec3(0,.6,.3);}if(m==2){a=vec3(.12,.13,.2);w=vec3(.2,.9,0);}`},
 g174:{...V,C:[[.72,.6,1.]],f:iki(`M(tz(q,.36,.062),30)M(cz(q,.33,.03,.01),2)M(G(q-vec3(0,0,.02),@daire,.33,.0,.03,.01,.07),40)for(int k=0;k<4;k++){float a=float(k)*1.5708+.785;M(sp(q-vec3(cos(a)*.36,sin(a)*.36,.05),.05),k%2==0?42:16)}`)+`M(cp(p,vec3(-.1,.04,.0),vec3(.1,.04,.0),.045),30)M(sp(p-vec3(0,.05,.03),.075),42)M(kol(p,-.9,.07,.045,.03),30)`,
  mal:cam(40,`float r=length(u),t=atan(u.y,u.x);float k=.5+.5*cos(2.*t+r*24.);a=mix(vec3(.05,.02,.2),vec3(.3,.08,.62),ns(vec3(u*9.,1.)));a=mix(a,vec3(.98,.4,.9),k*smoothstep(.31,.08,r)*.8);a=mix(a,vec3(1.,.95,.85),smoothstep(.1,.0,r));a+=vec3(.8)*smoothstep(.84,.95,ns(vec3(u*34.,3.)));${ser}`,'.16')+`if(m==42){a=vec3(.2,.85,1.);w=vec3(0,1.,.2);}`},
 g175:{...V,C:[[.1,.72,.34]],f:iki(`{float d=G(q,@pence,.42,.0,.07,.05,.04);vec2 g=q.xy*vec2(9.,11.);g.x+=floor(g.y)*.5;vec2 f=fract(g)-.5;d+=.012*smoothstep(.3,.55,length(f+vec2(0,.12)));M(d*.8,33)}M(G(q-vec3(-.0,-.0,.07),@goz,.39,-.025,.045,.02,.0),1)M(G(q-vec3(-.0,-.0,.07),@goz,.39,.025,.05,.01,.05),40)for(int k=0;k<3;k++){vec3 a=vec3(-.16+float(k)*.17,.3-.01*float(k),.0);M(cp2(q,a,a+vec3(.05,.17+.02*float(k),-.02),.055,.008),16)}`)+`M(cp(p,vec3(-.1,.0,.0),vec3(.1,.0,.0),.055),33)M(el(p-vec3(0,.03,.05),vec3(.06,.1,.05)),4)M(kol(p,-.92,.06,.06,.03),33)`,
  mal:cam(40,`vec2 e=u-vec2(.0,.0);float r=length(e*vec2(1.,1.)),t=atan(e.y,e.x);a=mix(vec3(1.,.93,.3),vec3(.95,.36,.03),smoothstep(.04,.2,r+.018*sin(t*26.)));a=mix(a,vec3(.35,.05,.02),smoothstep(.17,.32,r));a=mix(a,vec3(.03,.01,.03),1.-smoothstep(.8,1.,length(e/vec2(.045,.19))));${ser}`,'.16')}
};
module.exports={Y,I};
