// 500 parçanın listesi: 25 tema × (şapka, krampon, kuyruk, yaka, gözlük) × 4 model. n: resim numarası (176–675).
const{T}=require('./tema.cjs'),M=require('./model.cjs');
const YER=[['h','hat',M.H,3],['s','shoes',M.S,7],['t','tail',M.Q,3],['y','collar',M.YK,7],['g','glasses',M.Z,3]];
// az bulunurluk sırası: modelin gösterişi (sona doğru daha gösterişli)
const DEG={h:'kep bere fes bant asci sarik kovboy mantar silindir kulak pervane cadi soytari diadem ibik hale tac boynuz kabuto kanatli',
 s:'krampon cirtli tokali corapli puskullu yuksek tasli cizme platform kurklu sivri penceli dikenli zirhli yayli patenli tekerlekli canavar kanatli roketli',
 t:'kedi boncuk flama fiyonk tilki yay zincir balik ucurtma dikenli tuyler ahtapot akrep pelerin kelebek iz kume jet tavus kanat',
 y:'bandana atki papyon kravat boncuklu simit firfir canli diken kurk yaprak tork cifte dis zincir kolye madalyon omuz vampir zirh',
 g:'yuvarlak kare yarim altigen ucgen kedi dev panjur piksel cicek bulut monokl buharli incevizor haydut mercekli suslu maske boynuzlu kanatli'};
const P=[];let n=176;
T.forEach((t,i)=>{const b=[];YER.forEach(([y,slot,m,c],s)=>{const A=Object.keys(m),k=[0,1,2,3].map(j=>(i*c+s*4+j*(5+Math.floor(i/5)))%20);k.forEach(q=>{const a=A[q];b.push({n:n++,y,slot,t:i,tk:t.k,mk:a,ad:t.ad+' '+m[a].ad,id:`acc_${t.k}_${y}_${a}`,o:m[a],puan:DEG[y].split(' ').indexOf(a)})})});
 b.slice().sort((a,c)=>c.puan-a.puan||a.n-c.n).forEach((x,k)=>x.q=k<3?'super':k<7?'legendary':k<14?'rare':'common');P.push(...b)});
// Özgünleştirme: her eski model yalnız bir temada kalır (KAL), öbür 400 numara ozgun*.cjs içindeki parçayı alır. Kimlik (id), nadirlik ve fiyat değişmez; satın alanda yeni görünüş çıkar.
const KAL=new Set([176,476,298,179,196,496,357,539,616,379,338,657,236,399,517,239,597,419,456,259,580,461,641,321,282,622,381,300,220,221,420,483,240,662,440,601,502,560,422,523,584,185,306,284,204,504,404,645,624,387,226,567,244,407,444,305,427,347,526,264,588,488,649,370,208,470,571,308,549,229,409,328,289,670,448,251,350,269,430,629,192,375,434,292,612,512,412,653,632,395,315,494,473,253,335,352,672,572,274,595]);
const OZ={};for(const f of require('fs').readdirSync(__dirname).filter(f=>/^ozgun\d+\.cjs$/.test(f)))Object.assign(OZ,require('./'+f));
const SIR=['common','rare','legendary','super'],EKS=[];T.forEach((t,i)=>'hstyg'.split('').forEach(y=>{const b=P.filter(p=>p.t==i&&p.y==y&&!KAL.has(p.n)).sort((a,c)=>SIR.indexOf(a.q)-SIR.indexOf(c.q)||a.n-c.n),o=OZ[t.k]?.[y]||[];if(o.length!=b.length)EKS.push(`${t.k}.${y}: ${o.length}/${b.length}`);
 b.forEach((p,k)=>{const r=o[k];if(!r)return;p.oz=1;p.ad=r[0];p.o={ad:r[0],f:r[1],...(y=='t'?{kek:[.16,2.3,1.8,.34]}:{}),...r[2]}})}));
// Parçacık hareketi: aynı yerde aynı resim ikinci kez aynı hareketi yapmaz, sıradaki uygun harekete geçer (site/ozgun.js HR6)
const HRS={yuksel:'yuksel sarmal egik patla dalga titre don cokme',dus:'dus zikzak don dalga firla patla zipla sarmal egik',titre:'titre patla sarmal don cokme kemer egik dalga',don:'don dalga kemer zikzak sarmal yuksel patla',geri:'geri egik dalga sarmal zikzak kemer dus',firla:'firla patla egik kemer zipla sarmal',zipla:'zipla kemer firla dus zikzak',one:'one dalga egik patla kemer'},KUL=new Set;
for(const p of P)if(p.oz){const[g,h,k]=p.o.pa.split(' ');for(const x of[...HRS[h].split(' '),...HRS.titre.split(' '),...HRS.dus.split(' ')]){const q=p.y+g+x;if(!KUL.has(q)){KUL.add(q);p.o.pa=`${g} ${x} ${k}`;break}}}
module.exports={P,T,M,EKS,KAL};
if(require.main===module){console.log('özgün',P.filter(p=>p.oz).length,'eksik',EKS.join(' '));const A={};P.forEach(p=>{if(A[p.ad])console.log('aynı ad',p.ad);A[p.ad]=1});const D={};for(const p of P)if(p.oz)for(const q of[p.y+' '+p.o.pa.split(' ').slice(0,2).join(' '),...(p.y=='g'?['cam '+p.o.cm.split(' ')[0]+(/bakis/.test(p.o.cm)?p.o.cm.split(' ')[3]:'')]:[])]){if(D[q])console.log('aynı canlandırma',q,D[q],p.n);D[q]=p.n}process.exit()}
