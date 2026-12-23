const fs=require('fs');const[CH,KALE]=new Function(fs.readFileSync('site/data.js','utf8')+';return[CH,KALE]')();
const RAR={7:'common',8:'rare',9:'legendary',10:'super'},B={common:[1,1,1],rare:[1.05,1.05,1.05],legendary:[1.12,1.1,1.1],super:[1.2,1.2,1.15]};
const slug=s=>s.toLocaleLowerCase('tr').replace(/[çğıöşü]/g,c=>({'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u'})[c]).replace(/[^a-z0-9]+/g,'_');
const bonus=([a,b,c])=>({coinMultiplier:a,fanMultiplier:b,xpMultiplier:c});
const characters=CH.map(c=>({id:'char_'+slug(c.ad),name:c.ad,rarity:RAR[c.yil],spriteId:c.no,themeColor:c.renk,signatureShot:c.guc,season:c.no>39?'kis':'',shopDiamonds:c.no>39?250:0,baseStats:{speed:c.hiz,jump:c.zip,shotPower:c.sut,size:c.den},bonus:bonus(B[RAR[c.yil]])}));
const FY={common:300,rare:800,legendary:2000,super:4000};
const BOYA={toprak_saha:70,ruzgar_taban:71,volkan_krampon:72,kuyruklu_yildiz:73,tilki_kuyrugu:74,anka_tuyu:75,ip_kuyruk:76,karadelik:77,taraftar_bayragi:78,kaptan_bandi:79,ejder_boynuzu:80,firtina_taci:81,toz_gozlugu:82,neon_vizor:83,sahin_mercegi:84,tutulma:85};// yeni3.py ve boya.cjs resimleri
const ac=(slot,L)=>L.map(([id,name,r,s,b])=>({id:'acc_'+id,name,slot,rarity:r,season:'',imageId:BOYA[id],shopCoins:FY[r],assetKey:'a/'+BOYA[id]+'.webp',baseStats:{speed:s[0],jump:s[1],shotPower:s[2],size:s[3]},bonus:bonus(b)}));
const accessories=[
 ...ac('glasses',[['toz_gozlugu','Toz Gözlüğü','common',[0,0,.3,0],[1,1,1]],['neon_vizor','Neon Vizör','rare',[.2,0,.5,0],[1.03,1,1]],['sahin_merceği'.replace('ğ','g'),'Şahin Merceği','legendary',[.2,.2,.9,0],[1.05,1,1.05]],['tutulma','Tutulma','super',[.4,.4,1.3,0],[1.08,1.05,1.05]]]),
 ...ac('hat',[['taraftar_bayragi','Taraftar Bayrağı','common',[0,.3,0,0],[1,1,1]],['kaptan_bandi','Kaptan Bandı','rare',[0,.5,.2,0],[1,1.04,1]],['ejder_boynuzu','Ejder Boynuzu','legendary',[0,.8,.3,.3],[1,1.08,1.03]],['firtina_taci','Fırtına Tacı','super',[.4,1.2,.3,.3],[1.05,1.12,1.05]]]),
 ...ac('shoes',[['toprak_saha','Toprak Saha Kramponu','common',[.3,0,0,0],[1,1,1]],['ruzgar_taban','Rüzgâr Taban','rare',[.6,.2,0,0],[1,1,1.03]],['volkan_krampon','Volkan Krampon','legendary',[.7,.1,.6,0],[1.05,1,1.05]],['kuyruklu_yildiz','Kuyruklu Yıldız','super',[1.2,.4,.6,0],[1.08,1.05,1.08]]]),
 ...ac('tail',[['ip_kuyruk','İp Kuyruk','common',[0,0,0,.3],[1,1,1]],['tilki_kuyrugu','Tilki Kuyruğu','rare',[.3,0,0,.4],[1.02,1.02,1]],['anka_tuyu','Anka Tüyü','legendary',[.2,.5,0,.6],[1.04,1.06,1]],['karadelik','Karadelik Girdabı','super',[.3,.4,.4,1],[1.1,1.05,1.05]]])];
// Gemini kartlarından gelen 70 eşya: stat, slot ve nadirlikten üretilir
{const Y={h:'hat',s:'shoes',t:'tail',y:'collar'},Q={c:'common',r:'rare',l:'legendary',s:'super'},T={common:.35,rare:.8,legendary:1.5,super:2.4},K=['speed','jump','shotPower','size'],ANA={hat:1,shoes:0,tail:0,collar:3},r1=x=>Math.round(x*10)/10;
for(const[n,y,q,id,name]of JSON.parse(fs.readFileSync('araclar/esya.json','utf8'))){const slot=Y[y],rarity=Q[q],b=T[rarity],s={speed:0,jump:0,shotPower:0,size:0},a=ANA[slot],k=(a+1+n%3)%4;s[K[a]]=r1(b*.62);s[K[k]]=r1(b*.38);const m=[0,.03,.06,.1][Object.keys(T).indexOf(rarity)],w=n%3;
 accessories.push({id:'acc_'+id,name,slot,rarity,season:n<10?'kis':'',imageId:n,shopCoins:FY[rarity],assetKey:'a/'+n+'.webp',baseStats:s,bonus:bonus([1+(w==0?m:m/2),1+(w==1?m:m/2),1+(w==2?m:m/2)].map(x=>Math.round(x*100)/100))})}}
// [id, ad, tür, nadirlik, açıklama, süre1, süreArtışı, bekleme1, beklemeAzalışı, şiddet1, şiddetArtışı]
const powers=[
 ['ates_topu','Ateş Topu','attack','common','Sıradaki şut alev alır, çok sert gider',4,.25,16,1,1.4,.08],
 ['buz_sutu','Buz Şutu','attack','rare','Şut rakibe değerse onu dondurur',1.5,.2,20,1.2,1,0],
 ['gorunmez_top','Görünmez Top','attack','rare','Top bir süre görünmez olur',2.5,.3,18,1,1,0],
 ['dev_top','Dev Top','attack','common','Top büyür, durdurmak zorlaşır',5,.4,17,1,1.8,.08],
 ['minik_top','Minik Top','attack','common','Top küçülür, hızlanır',5,.4,17,1,.55,-.02],
 ['buz_kale','Buz Kale','defense','legendary','Kaleni buzdan bir duvar kapatır',2.5,.3,26,1.5,1,0],
 ['dev_kaleci','Dev Kaleci','defense','rare','Karakterin büyür, kaleyi doldurur',5,.4,22,1.2,1.5,.05],
 ['klon_kaleci','Klon Kaleci','defense','super','Kalende ikinci bir koruyucu belirir',5,.5,28,1.5,1,0],
 ['kucultme','Rakibi Küçültme','sabotage','rare','Rakip küçülür, şutu zayıflar',4,.35,21,1.2,.6,-.03],
 ['ters_kontrol','Ters Kontroller','sabotage','legendary','Rakibin sağı solu karışır',2.5,.25,24,1.3,1,0],
 ['bomba','Bomba','sabotage','common','Rakibin önüne düşer, onu sersemletir',1,.12,19,1,1,.06],
 ['zaman_yavaslat','Zamanı Yavaşlatma','sabotage','super','Senin dışında her şey yavaşlar',2.5,.25,28,1.5,.5,-.03]];
const sh=[0,10,25,50,100],co=[0,250,600,1400,3000],r2=x=>Math.round(x*100)/100;
const P=powers.map(([id,name,category,rarity,description,d,dd,c,cc,m,mm])=>({id:'pow_'+id,name,category,rarity,description,levels:[1,2,3,4,5].map((l,i)=>({level:l,duration:r2(d+dd*i),cooldown:r2(c-cc*i),magnitude:r2(m+mm*i),shardsRequired:sh[i],coinCost:co[i]}))}));
const D=(type,rarity,dropRate,minLevel,maxLevel,minAmount,maxAmount)=>({type,rarity,dropRate,minLevel,maxLevel,minAmount,maxAmount});
const pk=(id,name,category,currency,price,cooldownSeconds,rolls,drops,guaranteedRarity='')=>({id:'pack_'+id,name,category,currency,price,cooldownSeconds,rolls,guaranteedRarity,drops});
const S=(symbol,type,rarity,dropRate,minLevel,maxLevel,minAmount,maxAmount)=>({symbol,...D(type,rarity,dropRate,minLevel,maxLevel,minAmount,maxAmount)});
const packs=[
 pk('gunluk','Günlük Paket','character','free',0,14400,2,[D('coins','',50,0,0,40,120),D('character','common',22,1,1,1,1),D('accessory','common',15,1,1,1,1),D('power','common',10,1,1,1,2),D('diamonds','',3,0,0,1,3)]),
 pk('siradan','Sıradan Karakter Paketi','character','coins',500,0,3,[D('character','common',45,1,2,1,1),D('character','rare',8,1,1,1,1),D('accessory','common',27,1,1,1,1),D('coins','',20,0,0,60,180)]),
 pk('nadir','Nadir Karakter Paketi','character','coins',1500,0,4,[D('character','common',28,1,3,1,1),D('character','rare',30,1,2,1,1),D('character','legendary',4,1,1,1,1),D('accessory','rare',22,1,2,1,1),D('coins','',16,0,0,150,400)]),
 pk('efsanevi','Efsanevi Karakter Paketi','character','diamonds',80,0,4,[D('character','rare',38,2,4,1,1),D('character','legendary',26,1,3,1,1),D('character','super',4,1,1,1,1),D('accessory','legendary',18,1,3,1,1),D('coins','',14,0,0,400,900)]),
 pk('super','Süper Karakter Paketi','character','diamonds',200,0,5,[D('character','rare',25,3,5,1,1),D('character','legendary',35,2,4,1,1),D('character','super',16,1,3,1,1),D('accessory','super',14,1,3,1,1),D('coins','',10,0,0,1000,2000)],'super'),
 pk('ozel_karakter','Özel Karakter Paketi','special','diamonds',150,0,10,[D('character','rare',52,1,4,1,1),D('character','legendary',36,1,3,1,1),D('character','super',12,1,2,1,1)],'super'),
 pk('ozel_aksesuar','Özel Aksesuar Paketi','special','diamonds',80,0,5,[D('accessory','rare',40,1,4,1,1),D('accessory','legendary',42,1,3,1,1),D('accessory','super',18,1,2,1,1)]),
 pk('mega_karakter','Mega Karakter Paketi','special','diamonds',500,0,10,[D('character','legendary',55,3,6,1,1),D('character','super',45,2,5,1,1)],'super'),
 pk('mega_aksesuar','Mega Aksesuar Paketi','special','diamonds',350,0,10,[D('accessory','legendary',50,3,6,1,1),D('accessory','super',50,2,5,1,1)]),
 pk('guc','Güç Paketi','power','coins',400,0,3,[D('power','common',62,1,1,2,4),D('power','rare',28,1,1,1,3),D('power','legendary',8,1,1,1,2),D('power','super',2,1,1,1,1)]),
 pk('guc_buyuk','Büyük Güç Paketi','power','diamonds',60,0,5,[D('power','common',30,1,2,3,6),D('power','rare',38,1,2,2,5),D('power','legendary',22,1,1,2,4),D('power','super',10,1,1,1,3)])];
// Kale görünümleri: data.js içindeki KALE'den; altınla alınır
const KFY={c:['common',500],r:['rare',1500],l:['legendary',3500],s:['super',7000]},goals=Object.entries(KALE).map(([id,g])=>({id,name:g.ad,rarity:KFY[g.r][0],imageId:g.q,shopCoins:KFY[g.r][1]}));
const data={schemaVersion:1,
 config:{maxLevel:7,maxPowerLevel:5,powerSlots:3,levelDropDecay:.5},
 starter:{coins:1000,diamonds:100,characterId:'char_alev',accessoryIds:['acc_toprak_saha'],powerIds:['pow_ates_topu','pow_dev_top','pow_bomba'],powerStock:5},
 rarities:[['common','Sıradan','#8fa9dc',8,60,1],['rare','Nadir','#3a9bf0',6,150,1.6],['legendary','Efsanevi','#f7a01c',5,400,2.6],['super','Süper','#d64af0',4,900,4]].map(([id,name,color,duplicateShards,maxedCoins,upgradeCostMultiplier],order)=>({id,name,color,order,duplicateShards,maxedCoins,upgradeCostMultiplier})),
 levels:[[1,0,0,1],[2,10,200,1.06],[3,20,500,1.12],[4,40,1100,1.19],[5,80,2400,1.26],[6,150,5000,1.34],[7,300,10000,1.43]].map(([level,shardsRequired,coinCost,statMultiplier])=>({level,shardsRequired,coinCost,statMultiplier})),
 characters,accessories,goals,powers:P,packs,
 boosters:[['cift_altin','2x Altın','coinMultiplier',2,300],['cift_taraftar','2x Taraftar','fanMultiplier',2,250],['ekstra_sure','Ekstra Süre','extraTime',15,200],['dolu_enerji','Dolu Başla','startEnergy',100,350]].map(([id,name,effect,value,coinPrice])=>({id:'boost_'+id,name,effect,value,coinPrice})),
 currencyExchange:[['avuc','Bir Avuç Altın',10,1000],['kese','Altın Kesesi',45,5000],['sandik','Altın Sandığı',160,20000]].map(([id,name,diamonds,coins])=>({id:'exch_'+id,name,diamonds,coins})),
 scratchCards:[
  {id:'scratch_altin',name:'Altın Kazı Kazan',currency:'coins',price:250,outcomes:[S('','none','',45,0,0,0,0),S('altin','coins','',25,0,0,150,250),S('kese','coins','',10,0,0,500,800),S('sandik','coins','',2,0,0,2000,2000),S('elmas','diamonds','',8,0,0,5,10),S('aksesuar','accessory','rare',7,1,3,1,1),S('karakter','character','rare',3,2,4,1,1)]},
{id:'scratch_elmas',name:'Elmas Kazı Kazan',currency:'diamonds',price:10,outcomes:[S('','none','',30,0,0,0,0),S('kese','coins','',28,0,0,800,1500),S('elmas','diamonds','',14,0,0,12,20),S('sandik','coins','',5,0,0,5000,10000),S('aksesuar','accessory','legendary',11,1,4,1,1),S('karakter','character','legendary',9,2,5,1,1),S('yildiz','character','super',3,1,3,1,1)]}],
 matchRewards:{winCoins:120,loseCoins:45,coinsPerGoal:15,maxPaidGoals:6,winFans:40,loseFans:8,winXp:60,loseXp:25,cupCoins:600,cupDiamonds:60,xpPerLevel:100,levelUpDiamonds:20,levelUpCoins:200},
 difficulties:[['Kolay',1,2,1,1,.7],['Orta',1.3,4,2,2,.85],['Zor',1.7,7,4,3,1],['Efsane',2.2,12,6,3,1]].map(([name,rewardMultiplier,winDiamonds,botLevel,botPowers,botStatMultiplier],index)=>({index,name,rewardMultiplier,winDiamonds,botLevel,botPowers,botStatMultiplier}))};
let o='{\n'+Object.entries(data).map(([k,v])=>Array.isArray(v)?`  "${k}": [\n${v.map(x=>'    '+JSON.stringify(x)).join(',\n')}\n  ]`:`  "${k}": ${JSON.stringify(v)}`).join(',\n')+'\n}\n';
fs.writeFileSync('site/ekonomi/itemsData.json',o);
