# Sprite, maske, karakter satırları ve ekonomi satırlarını oyuna yazar (tekrar çalıştırılabilir)
import sys,json,glob,re,os,cv2,numpy as np
from PIL import Image
from ad100 import *
from isaret import SPK,METAL,NABIZ
R=sys.argv[1];S=R+'/site/'
def yama(a,cx,cy,r):
    H,W=a.shape[:2];k=6;q=int((r+2)*2);x0,y0=int(cx*2)-q,int(cy*2)-q;z=np.zeros((q*2*k,q*2*k,4),np.float32);c=(q*k,q*k)
    for rr,col in((r,(24,26,44)),(r*.9,(236,240,248)),(r*.76,(38,84,190))):cv2.circle(z,c,int(rr*2*k),(*col,255),-1,cv2.LINE_AA)
    p=[(c[0]+np.sin(j*np.pi/5)*r*2*k*(.62 if j%2==0 else .27),c[1]-np.cos(j*np.pi/5)*r*2*k*(.62 if j%2==0 else .27)) for j in range(10)];cv2.fillPoly(z,[np.int32(p)],(255,214,70,255),cv2.LINE_AA)
    z=cv2.resize(z,(q*2,q*2),interpolation=cv2.INTER_AREA);al=z[...,3:]/255;b=a[y0:y0+2*q,x0:x0+2*q].astype(np.float32);b[...,:3]=b[...,:3]*(1-al)+z[...,:3]*al;a[y0:y0+2*q,x0:x0+2*q]=b.round().astype(np.uint8)
O={}
for f in glob.glob('olc?.json'):O.update(json.load(open(f)))
if '--resim' in sys.argv:
    from concurrent.futures import ThreadPoolExecutor
    def yz(n):
        a=np.array(Image.open(f's/{100+n}.png'))
        if n==96:yama(a,99.4,264.4,13)
        if n==61:yama(a,115,269.8,12)
        Image.fromarray(a).save(f'{S}s/{100+n}.webp',quality=88,alpha_quality=92,method=6);Image.open(f'mm/{100+n}.webp').save(f'{S}m/{100+n}.webp',lossless=True,method=6)
    list(ThreadPoolExecutor(4).map(yz,range(100)))
tr=str.maketrans('çğıöşüâîÇĞİÖŞÜ','cgiosuaicgiosu')
slug=lambda a:'char_'+re.sub(r'[^a-z0-9]+','_',a.translate(tr).lower()).strip('_')
# --- data.js satırları
rows=[]
for n,q in enumerate(L):
    o=O[str(n)];ad,yil,renk,guc,gad,_,sus,cins=q;g=','.join('[%d,%d,%d,%d]'%(round((x-45)*2),round((y-80)*2),round(a*2),round(b*2)) for x,y,a,b in o['lid'])
    rows.append(f"[{100+n},{json.dumps(ad,ensure_ascii=False)},{yil},'{renk}','{guc}',{json.dumps(gad,ensure_ascii=False)},{json.dumps(ozellik(n))},{'['+g+']' if g else 0},'{sus}','{cins}']".replace('"',"'").replace(', ',','))
d=open(S+'data.js').read();a='// --- 100 yeni karakter (araclar/kar100) ---\n';i=d.index('const C_=[');j=d.index(']];\nconst CH=',i)
govde=d[i:j];govde=govde[:govde.index(a)].rstrip().rstrip(',').rstrip()[:-1] if a in govde else govde
d=d[:i]+govde+'],\n'+a+',\n'.join(rows)[:-1]+d[j:];open(S+'data.js','w').write(d)
# --- kar100.js
no=lambda s:[100+x for x in s];js=lambda x:json.dumps(x,separators=(',',':'))
nesne=lambda f:'{'+','.join(f'{100+n}:{js(f(O[str(n)],n))}' for n in range(100) if f(O[str(n)],n) is not None)+'}'
open(S+'kar100.js','w').write("""'use strict';
/* 100 yeni karakterin iskelet ölçüleri: araclar/kar100/yaz.py yazar, elle değiştirme */
Object.assign(CENE,%s);
Object.assign(KAFA,%s);
Object.assign(TEPE,%s);
const UST1=%s;
Object.assign(GZA,%s);
Object.assign(BYN,%s);
Object.assign(EKL,%s);
for(const n of %s)SPK.add(n);for(const n of %s)CMETAL.add(n);for(const n of %s)CNABIZ.add(n);
"""%(nesne(lambda o,n:o['cene']),nesne(lambda o,n:[q for p in o['H'] for q in p]),nesne(lambda o,n:o['tepe']),nesne(lambda o,n:round(314.5-o['tepe'])),nesne(lambda o,n:[o['g'][0],o['g'][-1]]),nesne(lambda o,n:o['byn']),nesne(lambda o,n:o['ek'] or None),js(no(SPK)),js(no(METAL)),js(no(NABIZ))))
# --- ekonomi
p=S+'ekonomi/itemsData.json';t=open(p).read();D=json.loads(t);var={c['id'] for c in D['characters'] if c['spriteId']<100}
RR={7:('common',1,1,1),8:('rare',1.05,1.05,1.05),9:('legendary',1.12,1.1,1.1),10:('super',1.2,1.2,1.15)}
ek=[]
for n,q in enumerate(L):
    h,s_,z,b=ozellik(n);r=RR[q[1]];i_=slug(q[0]);i_=i_ if i_ not in var else i_+'_2';assert i_ not in var,i_;var.add(i_)
    ek.append(dict(id=i_,name=q[0],rarity=r[0],spriteId=100+n,themeColor=q[2],signatureShot=q[3],season='',shopDiamonds=0,baseStats=dict(speed=h,jump=z,shotPower=s_,size=b),bonus=dict(coinMultiplier=r[1],fanMultiplier=r[2],xpMultiplier=r[3])))
eski=[c for c in D['characters'] if c['spriteId']<100];sat=lambda c:'    '+json.dumps(c,ensure_ascii=False,separators=(',',':'))
i=t.index('"characters": [');j=t.index('\n  ]',i);t=t[:i]+'"characters": [\n'+',\n'.join(map(sat,eski+ek))+t[j:];assert len(json.loads(t)['characters'])==140;open(p,'w').write(t)
print('tamam',len(rows))
