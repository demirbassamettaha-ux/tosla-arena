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
module.exports={P,T,M};
if(require.main===module){const s={};for(const p of P)s[p.y+p.mk]=(s[p.y+p.mk]||0)+1;console.log(P.length,new Set(P.map(p=>p.id)).size,Object.keys(s).length,JSON.stringify(s));const d={};for(const p of P)d[p.q]=(d[p.q]||0)+1;console.log(d,P.filter(p=>p.puan<0).map(p=>p.y+p.mk))}
