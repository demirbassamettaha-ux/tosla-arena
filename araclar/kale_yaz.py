# kal30.py'nin yazdığı kal30_*.json köşelerini ad, nadirlik, file rengi ve ışıklarla birleştirip site/data.js içindeki KALE'ye yazar: python kale_yaz.py <repo>
import sys,json,glob
REPO=sys.argv[1];J={}
for d in glob.glob('kal30_[012]*.json'):J.update({int(k):v for k,v in json.load(open(d)).items()})
# no: (kimlik, ad, nadirlik c/r/l/s, file rengi, ışıklar [x,y,yarıçap,renk,kıvılcım 0/1])
T={0:('siber_kalkan','Siber Kalkan','l','#dcecff',[[127,407,62,'#39d8ff',0]]),
1:('vahsi_bati','Vahşi Batı','r','#f1e2c4',[]),
2:('altin_pagoda','Altın Pagoda','l','#ffe3b0',[[23,468,46,'#ff8a2a',0],[220,464,46,'#ff8a2a',0]]),
3:('buz_kristali','Buz Kristali Kalesi','r','#e6f8ff',[[123,382,54,'#8fe6ff',0]]),
4:('lav_iblisi','Lav İblisi','s','#ffd2a0',[[145,355,60,'#ff8a1c',1],[36,460,40,'#ff5a14',0]]),
5:('orman_tapinagi','Orman Tapınağı','l','#eef3d8',[[25,345,54,'#ff9a26',1],[211,338,54,'#ff9a26',1]]),
6:('neon_tac','Neon Taç','l','#ffd6fb',[[123,373,58,'#ffd83a',0]]),
7:('sampiyon_defnesi','Şampiyon Defnesi','r','#ffffff',[]),
8:('mor_kurukafa','Mor Alevli Kurukafa','s','#dcd0f6',[[26,340,56,'#a640ff',1],[198,340,56,'#a640ff',1]]),
9:('kraliyet_sarayi','Kraliyet Sarayı','s','#fff3d6',[[117,388,40,'#ffd23f',0]]),
10:('siber_mavi','Siber Mavi','r','#cfe6ff',[]),
11:('viking_baltasi','Viking Baltası','l','#eddcc0',[]),
12:('buzul','Buzul','r','#eaf8ff',[]),
13:('volkan','Volkan','l','#ffcfa2',[[43,390,44,'#ff7a1c',1],[203,380,40,'#ff7a1c',1]]),
14:('melek_kanadi','Melek Kanadı','s','#ffffff',[[121,342,58,'#ffdf6a',0]]),
15:('kiraz_torii','Kiraz Çiçeği Torii','r','#ffe6e0',[[21,480,44,'#ff7a2a',0],[234,472,42,'#ff7a2a',0]]),
16:('lanetli_kafataslari','Lanetli Kafatasları','l','#dccffb',[[28,350,50,'#8a3cff',1],[196,335,48,'#8a3cff',1]]),
17:('bayram_senligi','Bayram Şenliği','r','#ffffff',[]),
18:('santiye','Şantiye','c','#ffeec0',[[36,360,46,'#ff3a2a',0],[195,357,46,'#ff3a2a',0]]),
19:('mavi_sorf','Mavi Sörf Plajı','c','#fff2d0',[]),
20:('klasik_beyaz','Klasik Beyaz','c','#ffffff',[]),
21:('seker_kamisi','Şeker Kamışı','c','#ffffff',[]),
22:('altin_taht','Altın Taht','l','#ffeebc',[[110,382,46,'#ffd23f',0]]),
23:('neon_mavi','Neon Mavi','r','#bfeeff',[[90,415,48,'#2ad8ff',0]]),
24:('korsan_bayragi','Korsan Bayrağı','r','#efe0c4',[]),
25:('antik_mesale','Antik Meşale','l','#eef0e4',[[38,353,56,'#ff9a26',1],[210,350,54,'#ff9a26',1]]),
26:('balkabagi_gecesi','Balkabağı Gecesi','r','#ffdcb4',[[26,398,54,'#ff9a1c',0],[200,374,54,'#ff9a1c',0]]),
27:('futbol_ruhu','Futbol Ruhu','c','#ffffff',[]),
28:('mor_kristal','Mor Kristal','l','#f0d0ff',[[115,340,62,'#c84aff',0]]),
29:('tropik_plaj','Tropik Plaj','c','#fff2d0',[])}
s=open(f'{REPO}/site/data.js').read();A='// kale30: araclar/kale_yaz.py üretir. q resim (k/<q>a, k/<q>o), n file köşeleri (sol kale, dünya konumu), f file rengi, i ışıklar\n';B='// kale30 son\n'
if A in s:s=s[:s.index(A)]+s[s.index(B)+len(B):]
R=',\n'.join(json.dumps('goal_'+T[q][0])+':'+json.dumps(dict(q=q,ad=T[q][1],r=T[q][2],f=T[q][3],i=T[q][4],n=J[q]),ensure_ascii=False,separators=(',',':')) for q in range(30))
k='let EKO=null;';assert s.count(k)==1
s=s.replace(k,A+'const KALE={'+R+'};\n'+B+k);open(f'{REPO}/site/data.js','w').write(s)
