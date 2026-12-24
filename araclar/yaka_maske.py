"""m/<no>.webp sağ yarısı: R = yaka takılınca silinen kendi yakası, G = krampon değişince de kalan kürk/yaka.
Kullanım (site'nin üstünden): python3 araclar/yaka_maske.py [taban klasör]  — taban: değiştirilmemiş maskeler (tekrar çalıştırınca aynı sonuç)"""
import sys
import numpy as np
from scipy.ndimage import label
from PIL import Image,ImageDraw,ImageFilter
T=sys.argv[1] if len(sys.argv)>1 else 'site/m'
# silinen: karakterin kendi yakası (256x318 sahne pikseli)
SIL={
 3:[[(74,214),(110,222),(120,240),(118,250),(76,240)]],
 5:[[(58,200),(100,204),(122,236),(120,246),(58,246)]],
 8:[[(56,196),(92,204),(128,240),(118,266),(60,254)]],
 15:[[(44,196),(98,200),(114,222),(108,272),(44,266)]],
 21:[[(66,204),(90,208),(150,244),(144,254),(66,246)]],
 26:[[(66,204),(92,208),(134,250),(128,262),(74,246)]],
 27:[[(58,192),(98,196),(104,238),(58,240)]],
 30:[[(100,238),(150,244),(150,266),(100,266)]],
 32:[[(58,218),(110,228),(110,262),(58,262)],[(124,240),(174,246),(168,278),(128,270)]],
 35:[[(68,204),(98,208),(114,246),(90,250),(68,236)]],
 37:[[(74,200),(98,204),(150,246),(120,252),(74,236)]],
 4:[],29:[],
 40:[[(52,190),(100,194),(132,232),(130,242),(116,250),(54,240)]],
 41:[[(52,196),(90,196),(168,230),(168,246),(104,250),(56,244)]],
}
# yüz bölgesine taşsa da silinen (pelerin ve fular ucu)
ZOR={41:[[(52,205),(83,205),(83,228),(52,228)]],4:[[(30,178),(68,184),(82,204),(84,236),(30,236)],[(186,176),(230,176),(230,232),(168,250)]],29:[[(30,186),(66,190),(80,206),(82,240),(30,240)]]}
# krampona ait ama maskede eksik kalan uçlar
KRP={1:[[(38,190),(66,196),(62,250),(38,250)]],39:[[(34,232),(66,232),(68,266),(34,266)]],41:[[(168,218),(218,218),(218,266),(168,266)]]}
# kalan: krampon değişince de boyunda duran
KAL={5:[[(58,200),(100,204),(112,236),(100,242),(58,242)]],8:[[(56,196),(92,204),(128,240),(118,266),(60,254)]],
 40:[[(52,190),(100,194),(124,230),(100,242),(54,238)]],41:[[(52,196),(90,196),(168,230),(168,246),(104,250),(56,240)]]}
def poly(L):
    z=Image.new('L',(1024,1272));d=ImageDraw.Draw(z)
    for p in L:d.polygon([(x*4,y*4) for x,y in p],fill=255)
    return np.array(z.filter(ImageFilter.GaussianBlur(3)).resize((256,318),Image.LANCZOS))
def ana(a):# kramponun ana parçası: kopuk kırıntılar atılır
    l,k=label(a>14);return l==np.argmax(np.bincount(l[l>0]))
for n in range(42):
    if n in(31,34):continue
    m=np.array(Image.open(f'{T}/{n}.webp').convert('RGB'));F=m[:,:256,0].astype(int)
    r=np.array(Image.fromarray(m[:,256:,0]).filter(ImageFilter.MaxFilter(7)))# eski silme kenarda soluk iz bırakıyordu
    g=np.zeros_like(r)
    if n in SIL:r=np.maximum(r,np.minimum(poly(SIL[n]),255-F)).astype(np.uint8)# yüz ve sakal silinmez
    if n in KAL:g=poly(KAL[n])
    if n in ZOR:r=np.maximum(r,poly(ZOR[n]))
    if n in KRP:z=poly(KRP[n]);m[:,:256,1]=np.maximum(m[:,:256,1],z);m[:,:256,0]=np.minimum(m[:,:256,0],255-z)
    m[:,:256,1]=np.where(ana(m[:,:256,1]),m[:,:256,1],0)
    m[:,256:,0]=r;m[:,256:,1]=g;m[:,256:,2]=0
    if n==7:# at kuyruğu şapkanın arkasından düz kesik değil yuvarlak çıksın
        t=np.arange(0,6.3,.1);e=poly([[(60+34*np.cos(v),100+46*np.sin(v)) for v in t]]);m[:,:256,2]=np.minimum(m[:,:256,2],255-e)
    m=np.where(m<14,0,np.where(m>241,255,m)).astype(np.uint8)# kayıplı sıkıştırma kenarda soluk noktalar bırakıyordu
    Image.fromarray(m).save(f'site/m/{n}.webp',lossless=True,method=6)
