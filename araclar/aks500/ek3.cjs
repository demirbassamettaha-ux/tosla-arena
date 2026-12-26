// Özgün parçalar için kısa çizim dili (ozgun*.cjs kullanır). Renkler: 1 altın 2 koyu çelik 3 gümüş 4 kırmızı 5 beyaz 6 mavi 7 yeşil 8 siyah 9 turuncu 10 ten 11 ahşap 12 hamur 13 mor 14 camgöbeği 15 bakır 16 sarı 17 koyu yeşil 18 leylak 19 krem 20 buz 21 alev 22 kahve 23 parlak mavi 24 parlak yeşil 25 pembe 26 taş 27 parlak lav 28 cam 29 bordo; 30-39 temadan.
const EK3=`
#define V vec3
#define CF(q) for(float f=-1.;f<2.;f+=2.)for(vec3 q=vec3(p.x*f,p.yz);q.z<90.;q.z=99.)
#define RA(q,n) for(float i_=0.,i=0.;i_<1.;i_++)for(vec3 q=pk(p,n,i);q.z<90.;q.z=99.)
#define RQ(v,q,n) for(float i_=0.,i=0.;i_<1.;i_++)for(vec3 q=pk(v,n,i);q.z<90.;q.z=99.)
#define FR(k,n) for(float k=0.;k<n;k++)
#define Mz(d,m) {float e_=(d);if(int(m)==30)e_+=YZ_(p);M(e_,m)}
vec3 rx(vec3 p,float a){p.yz*=r2(a);return p;}vec3 ry(vec3 p,float a){p.xz*=r2(a);return p;}vec3 rz(vec3 p,float a){p.xy*=r2(a);return p;}
void W(vec3 p,vec3 a,vec3 b,float r,float s,int m){Mz(cp2(p,a,b,r,s),m)}
void K(vec3 p,vec3 c,float r,int m){Mz(sp(p-c,r),m)}
void E(vec3 p,vec3 c,vec3 r,int m){Mz(el(p-c,r)*.92,m)}
void B(vec3 p,vec3 c,vec3 b,float r,int m){Mz(bx(p-c,b,r),m)}
void T(vec3 p,vec3 a,vec3 b,vec3 c,vec3 d,float r,float s,int m){vec3 u=a;float R=r,D=9.;for(int k=0;k<9;k++){float t=float(k+1)/9.;vec3 v=bz(a,b,c,d,t);float S_=mix(r,s,t);D=min(D,cp2(p,u,v,R,S_));u=v;R=S_;}Mz(D,m)}
void F(vec3 p,int k,float s,float h,float u,int m){Mz(G(p,k,s,.0,h,h*.8,u),m)}
void O(vec3 p,int k,float s,float w,float h,int m){Mz(ck(p,k,s,w,h,min(w,h)*.6),m)}
void hl(vec3 p,vec3 c,float r,float e,int m){Mz(ty(p-c,r,e),m)}
void hz(vec3 p,vec3 c,float r,float e,int m){Mz(tz(p-c,r,e),m)}
void kt(vec3 p,vec3 c,float r,float h,int m){Mz(cz(p-c,r,h,min(r,h)*.35),m)}
void kd(vec3 p,vec3 c,float r,float h,int m){Mz(cy(p-c,r,h,min(r,h)*.35),m)}
void kn(vec3 p,vec3 c,float a,float b,float h,int m){Mz(kon(p-c,a,b,h,.03),m)}
void dm(vec3 p,float h,int m){Mz(kub(p,1.06,h),m)}
void bn(vec3 p,float y,float h,int m){Mz(bnd(p-vec3(0,y,0),1.07,h,.06),m)}
void gz(vec3 p,vec3 c,float r){vec3 q=p-c;M(sp(q,r),5)M(max(sp(q,r*1.05),length(q.xy-vec2(r*.12,0))-r*.52),8)M(sp(q-vec3(-r*.1,r*.25,r*.98),r*.16),5)}
void gk(vec3 p,vec3 c,float r){vec3 q=p-c;M(sp(q,r),8)M(sp(q-vec3(-r*.3,r*.4,r*.75),r*.3),5)}
void gul(vec3 p,vec3 c,float w){vec3 q=p-c;M(max(length(vec2(length(q.xy)-w,q.z))-w*.16,q.y+w*.25),8)}
void cc(vec3 p,vec3 c,float r,float n,int m,int o){vec3 q=p-c;float z=6.2832/n,a=atan(q.x,q.y);a=mod(a+z*.5,z)-z*.5;vec3 u=vec3(length(q.xy)*sin(a),length(q.xy)*cos(a)-r*.62,q.z);M(el(u,vec3(r*.36*7./(n+1.),r*.44,r*.16))*.9,m)M(el(q-vec3(0,0,r*.08),vec3(r*.27,r*.27,r*.2)),o)}
void pb(vec3 p,int S,vec3 o,vec3 r,int m){float a=s2(p.xy/1.15,S)*1.15,b=s2(vec2(p.x,zG(p))/1.15,@taban)*1.15;float d=sM(a,b,.34)*.72,k=el(p-o,r);float D=max(d,-k);if(-k>d)M(D,39)else Mz(D,m)}
void kr(vec3 p,int m){pb(p,@yanA,vec3(-.52,.62,0),vec3(.42,.42,.24),m);}
void bo(vec3 p,int m){pb(p,@yanO,vec3(-.5,1.04,0),vec3(.44,.48,.25),m);}
void cb(vec3 p,int m){pb(p,@yanB,vec3(-.5,1.36,0),vec3(.46,.5,.25),m);}
void dud(vec3 p,vec3 c,float r,float l,int m){vec3 q=p-c;M(max(length(vec2(length(q.xz)-r,max(abs(q.y)-l,0.)))-.05,-9.),m)}
void zi(vec3 p,int m){vec3 q=p;q.y+=.28*smoothstep(-.1,1.,p.z);M(ty(q,.88,.055)*.85,m)}
void hb(vec3 p,float n,float r,int m,int o){vec3 q=p;q.y+=.36*smoothstep(-.1,1.,p.z);float i;vec3 u=pk(q,n,i);M(sp(u-vec3(0,0,.92),r)*.85,mod(i+n,2.)<.5?m:o)}
`;
const MAL3=`if(m==17){a=vec3(.08,.36,.14);w.y=.6;}if(m==18){a=vec3(.76,.6,1.);w.y=.7;}if(m==19){a=vec3(1.,.9,.7);w.y=.5;}if(m==23){a=vec3(.2,.85,1.);w=vec3(0,1,.35);}if(m==24){a=vec3(.45,1.,.2);w=vec3(0,1,.35);}if(m==27){a=mix(vec3(1.,.72,.12),vec3(1.,.3,.03),ns(q*3.));w=vec3(0,.8,.35);}if(m==28){a=vec3(.62,.86,1.);w=vec3(.35,1,.1);}if(m==29){a=vec3(.5,.05,.12);w.y=.7;}`;
// gözlük: k cam şekli, s boy, m çerçeve rengi, by köprü yüksekliği, q camın yanındaki ekler (dışa doğru +x), g genel ekler
const kol=(m=30)=>`M(kol(p,-.93,.12,.055,.03),${m})M(sp(p-vec3(-.965,.12,-.18),.032),32)`;
const gl=(k,s,m=30,by=.06,q='',g='',sap=1)=>`for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec3 q=L(p,s);Mz(G(q,@${k},${s},.0,.075,.055,.02),${m})M(G(q-vec3(0,0,.05),@${k},${s},.085,.05,.02,.045),40)${q}}kpr(p,${by.toFixed(3)},${m==30?32:m});${sap?kol(m):''}${g}`;
module.exports={EK3,MAL3,gl,kol};
