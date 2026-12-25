// <n>.json içindeki tutunma noktalarını modelden yeniden hesaplar (resmi yeniden çizmeden): node noktalar.cjs <ham>
const fs=require('fs'),{P,M}=require('./liste.cjs'),out=process.argv[2],POZ={h:[.5,.24,0],s:[-.42,.36,-.04],t:[-.16,.1,0],y:[.42,.55,0],g:[.5,.06,0]};
const izdus=(q,v,s,x,y)=>{const d=(a,b,r)=>[a*Math.cos(r)-b*Math.sin(r),a*Math.sin(r)+b*Math.cos(r)];let[X,Y,Z]=q.map(k=>k*s);[X,Y]=d(X,Y,v[2]);[X,Z]=d(X,Z,-v[0]);[Y,Z]=d(Y,Z,v[1]);X+=x;Y+=y;const k=8/(8-Z);return[+((X*k/1.32+1)/2).toFixed(4),+((1-Y*k/1.32)/2).toFixed(4)]};
module.exports={izdus,POZ,nokta(q,s,x,y){const o=q.o,v=o.v||POZ[q.y],I=k=>izdus(k,v,s,x,y),c=Math.cos(v[0]),n=Math.sin(v[0]),R=q.y=='y'?.82:1;
 const j={n:q.n,y:q.y,s,x,yy:y,sol:I([-c*R,0,-n*R]),sag:I([c*R,0,n*R]),kok:I(o.kok||M.KOK),ek:(o.ek||[]).map(e=>[...I(e.slice(0,3)),...I(e.slice(3,6)),e[6]*s/2.64,e[7],e[8]||0])};
 if(q.y=='s')Object.assign(j,{to:I([-1.12,-.36,0]),bu:I([1.12,-.36,0])});if(q.y=='g')Object.assign(j,{gs:I([-.489,0,0]),gg:I([.489,0,0]),sx:I([-1,.1,-.6])});if(o.nk)j.nk=I(o.nk);return j}};
if(require.main===module)for(const q of P){const f=`${out}/${q.n}.json`;if(!fs.existsSync(f))continue;const j=JSON.parse(fs.readFileSync(f));if(j.x===undefined){
  // ilk sürüm x,y yazmadı: kök noktasından geri çözülür
  const v=q.o.v||POZ[q.y],k0=q.o.kok||M.KOK,d=(a,b,r)=>[a*Math.cos(r)-b*Math.sin(r),a*Math.sin(r)+b*Math.cos(r)];let[X,Y,Z]=k0.map(k=>k*j.s);[X,Y]=d(X,Y,v[2]);[X,Z]=d(X,Z,-v[0]);[Y,Z]=d(Y,Z,v[1]);const k=8/(8-Z);j.x=(j.kok[0]*2-1)*1.32/k-X;j.yy=(1-j.kok[1]*2)*1.32/k-Y}
 fs.writeFileSync(f,JSON.stringify(module.exports.nokta(q,j.s,j.x,j.yy)))}
