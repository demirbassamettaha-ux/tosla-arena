#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
uniform vec2 uR;uniform vec4 uV;uniform vec2 uK;uniform vec3 C0,C1,C2;uniform sampler2DArray S;uniform sampler2D D;
layout(location=0) out vec4 oR;layout(location=1) out vec4 oG;
#define PI 3.14159265
vec2 Q;
#define M(d,m) {float d_=(d);if(d_<Q.x)Q=vec2(d_,float(m));}
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sp(vec3 p,float r){return length(p)-r;}
float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float cp(vec3 p,vec3 a,vec3 b,float r){vec3 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r;}
float cp2(vec3 p,vec3 a,vec3 b,float r,float s){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return (length(u-v*h)-mix(r,s,h))*.9;}
float cz(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xy),abs(p.z))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float cy(vec3 p,float r,float h,float e){return cz(p.xzy,r,h,e);}
float tz(vec3 p,float r,float e){return length(vec2(length(p.xy)-r,p.z))-e;}
float kon(vec3 p,float a,float b,float h,float e){float t=clamp(p.y/h*.5+.5,0.,1.),r=mix(a,b,t);vec2 d=vec2((length(p.xz)-r)*.93,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
// iki boyutlu şekilden hacim: k katman, h yarı kalınlık, e kenar yuvarlağı, u ortada kabarma
float s2(vec2 p,int k){vec2 q=clamp(p,-1.45,1.45);return texture(S,vec3(q.x/3.+.5,.5-q.y/3.,float(k))).r+length(p-q);}
float ex(vec3 p,int k,float h,float e,float u){float d=s2(p.xy,k),H=h+u*(1.-exp(min(d,0.)*5.));vec2 w=vec2(d,abs(p.z)-H)+e;return (min(max(w.x,w.y),0.)+length(max(w,0.))-e)*(u>0.?.7:.95);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a;float r=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,k>>2),g=i+o;float h=fract(sin(dot(g,vec3(127.1,311.7,74.7)))*43758.5);vec3 w=mix(1.-f,f,o);r+=h*w.x*w.y*w.z;}return r;}
// futbol topu: kesik yirmiyüzlü; x siyah beşgen mi, y dikişe uzaklık
vec2 topD(vec3 d){d.yz*=r2(-.35);d.xz*=r2(.55);const float g=1.618034;float b1=0.,b2=0.;float s=0.;
 for(int k=0;k<12;k++){vec3 v=k<4?vec3(0,(k&1)*2-1,g*float((k>>1)*2-1)):k<8?vec3((k&1)*2-1,g*float(((k>>1)&1)*2-1),0):vec3(g*float((k&1)*2-1),0,((k>>1)&1)*2-1);float q=dot(d,normalize(v))/2.3274;if(q>b1){b2=b1;b1=q;s=1.;}else if(q>b2)b2=q;}
 for(int k=0;k<20;k++){vec3 v;if(k<8)v=vec3((k&1)*2-1,((k>>1)&1)*2-1,(k>>2)*2-1);else{int j=k-8;float a=float((j&1)*2-1),c=float(((j>>1)&1)*2-1);int m=j>>2;v=m==0?vec3(0,a/g*g*g,c/g*1.)/1.:m==1?vec3(a*g,c/g,0):vec3(a/g,0,c*g);if(m==0)v=vec3(0,a*g,c/g);}
  float q=dot(d,normalize(v))/2.2673;if(q>b1){b2=b1;b1=q;s=0.;}else if(q>b2)b2=q;}return vec2(s,(b1-b2)*2.3);}
//HARITA
vec2 map(vec3 p){Q=vec2(9.,0.);p.yz*=r2(-uV.y);p.xz*=r2(uV.x);p.xy*=r2(-uV.z);p=p/uV.w;sekil(p);return vec2(Q.x*uV.w,Q.y);}
vec3 yer(vec3 p){p.yz*=r2(-uV.y);p.xz*=r2(uV.x);p.xy*=r2(-uV.z);return p/uV.w;}
vec3 nrm(vec3 p){vec2 e=vec2(.007,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
// a renk, w: x metal, y parlaklık, z kendi ışığı
void mal(int m,vec3 q,vec3 n,out vec3 a,out vec3 w){a=vec3(1);w=vec3(0,.6,0);
 if(m==1){a=vec3(1.,.7,.08);w=vec3(1,1,0);}else if(m==2){a=vec3(.2,.24,.3);w=vec3(.35,.8,0);}else if(m==3){a=vec3(.86,.91,1.);w=vec3(1,1,0);}
 else if(m==4){a=vec3(.93,.13,.17);w.y=.9;}else if(m==5){a=vec3(.97,.96,.93);w.y=.5;}else if(m==6){a=vec3(.12,.5,1.);w.y=.95;}else if(m==7){a=vec3(.3,.8,.16);w.y=.8;}
 else if(m==8){a=vec3(.07,.07,.12);w.y=1.;}else if(m==9){a=vec3(1.,.45,.05);w.y=.8;}else if(m==10){a=vec3(1.,.77,.56);w.y=.35;}
 else if(m==11){a=mix(vec3(.62,.34,.14),vec3(.44,.22,.08),smoothstep(.35,.7,ns(q*vec3(3.,14.,3.))));w.y=.4;}
 else if(m==12){a=mix(vec3(1.,.88,.6),vec3(.87,.66,.36),smoothstep(.3,.8,ns(q*3.)*.6+ns(q*9.)*.4));w.y=.1;}
 else if(m==13){a=vec3(.58,.25,.98);w.y=.95;}else if(m==14){a=vec3(.1,.82,.88);w.y=.95;}else if(m==15){a=vec3(.85,.47,.22);w=vec3(1,1,0);}else if(m==16){a=vec3(1.,.83,.12);w.y=.95;}
 else if(m==20){a=mix(vec3(.45,.82,1.),vec3(.9,.98,1.),smoothstep(-.8,.9,q.y+ns(q*5.)*.6));w=vec3(.3,1,.16);}
 else if(m==21){float t=clamp(q.y*.55+.5-ns(q*4.)*.12,0.,1.);a=mix(mix(vec3(1.,.93,.35),vec3(1.,.55,.05),smoothstep(0.,.45,t)),vec3(.92,.16,.05),smoothstep(.45,1.,t));w=vec3(0,.7,.34);}
 else if(m==22){a=vec3(.36,.19,.09);w.y=.6;}else if(m==25){a=vec3(1.,.35,.62);w.y=.95;}else if(m==26){a=vec3(.55,.62,.72);w.y=.4;}
 else if(m==30){a=C0;w=vec3(1,1,0);}else if(m==31){a=C1;w=vec3(.15,.95,0);}else if(m==32){a=C2;w=vec3(0,.7,0);}else if(m==33){a=C0;w=vec3(0,.95,0);}
 #ifdef MAL
 MAL
 #endif
}
float ort(vec3 r){float y=r.y-r.x*.3;float c=mix(.12,.6,smoothstep(-.95,-.3,y));c=mix(c,.4,smoothstep(-.34,-.16,y)*(1.-smoothstep(-.12,.1,y)));c=mix(c,.98,smoothstep(.16,.5,y));return mix(c,.72,smoothstep(.72,1.,y));}
vec3 met(vec3 a,float l){vec3 k=pow(a,vec3(1.7))*vec3(.5,.36,.42)+vec3(.02,.01,.05),u=mix(a,vec3(1.,.99,.93),.72);return l<.5?mix(k,a,smoothstep(0.,1.,l*2.)):mix(a,u,(l-.5)*2.);}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uR)/uR.y*1.32;vec3 ro=vec3(0,0,8.),rd=normalize(vec3(uv-uK*0.,0.)-ro);ro+=vec3(0);float t=5.2;vec2 h;bool v=false;float en=9.;
 for(int i=0;i<150;i++){h=map(ro+rd*t);if(h.x<.0012){v=true;break;}t+=h.x*.8;if(t>11.)break;}
 if(!v){oR=vec4(0);oG=vec4(0,0,0,0);return;}
 vec3 p=ro+rd*t,n=nrm(p),q=yer(p),a,w;int m=int(h.y+.5);mal(m,q,n,a,w);vec3 L=normalize(vec3(-.5,.75,.62));
 float df=dot(n,L),ao=0.,k=1.;for(int i=1;i<6;i++){float e=float(i)*.05;ao+=max(0.,e-map(p+n*e).x)*k;k*=.72;}ao=clamp(1.-ao*3.4,0.,1.);
 float sh=1.,s=.05;for(int i=0;i<26;i++){float e=map(p+n*.012+L*s).x;sh=min(sh,9.*e/s);s+=clamp(e,.03,.12);if(sh<.02||s>1.8)break;}sh=clamp(sh,0.,1.);
 float r=smoothstep(-.35,.2,df)*.5+smoothstep(.25,.8,df)*.5;r*=mix(.42,1.,sh);
 vec3 c=mix(pow(a,vec3(1.25))*vec3(.5,.4,.6),a*vec3(1.16,1.12,1.06)+.035,r);vec3 rf=reflect(rd,n);
 vec3 me=met(a,ort(rf)*mix(.62,1.06,r)+.04)+vec3(1.,.95,.85)*smoothstep(.9,.97,dot(rf,L))*.55;c=mix(c,me,w.x);
 c+=vec3(1.,.98,.94)*w.y*(1.-w.x*.6)*(smoothstep(.86,.95,dot(rf,L))*.5+smoothstep(.45,1.,dot(rf,L))*.13)*sh;
 float fr=pow(1.-max(0.,dot(n,-rd)),2.6);c+=mix(a,vec3(.6,.8,1.),.55)*fr*(.35+.4*max(0.,-n.y+n.x*.6))*.75;
 c*=mix(vec3(.5,.4,.6),vec3(1),ao);c+=a*w.z;
 oR=vec4(clamp(c,0.,1.),1.);oG=vec4(n.xy*.5+.5,t/11.,(h.y+1.)/64.);}
