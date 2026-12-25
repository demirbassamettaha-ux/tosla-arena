#version 300 es
precision highp float;uniform sampler2D A,G;uniform vec2 uR;uniform float uD;out vec4 o;
vec3 N(vec4 g){vec2 q=g.xy*2.-1.;return vec3(q,sqrt(max(0.,1.-dot(q,q))));}
void main(){vec2 u=gl_FragCoord.xy/uR,e=1./uR;vec4 a=texture(A,u),g=texture(G,u);float dis=uD*uR.y;
 if(a.a<.5){float b=0.;for(int k=0;k<40;k++){float q=float(k)*.15708;vec2 d=vec2(cos(q),sin(q));for(int j=1;j<=7;j++){float r=dis*float(j)/7.;if(texture(A,u+d*r*e).a>.5){b=max(b,1.);break;}}}
  o=vec4(vec3(.035,.05,.085)*b,b);return;}
 float i=0.;for(int k=0;k<16;k++){float q=float(k)*.3927;vec2 d=vec2(cos(q),sin(q));for(int j=1;j<=2;j++){float r=uR.y*.0042*float(j);vec4 z=texture(G,u+d*r*e);if(z.a<.01)continue;float fark=0.;if(abs(z.a-g.a)>.008&&z.z>=g.z-.002)fark=1.;if(z.z-g.z>.0095)fark=1.;fark=max(fark,.45*smoothstep(.55,.95,1.-dot(N(z),N(g))));i+=fark/32.;}}
 i=smoothstep(.12,.42,i);vec3 c=a.rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c=mix(c,c*vec3(.16,.12,.2),i*.92);o=vec4(clamp(c,0.,1.),1.);}
