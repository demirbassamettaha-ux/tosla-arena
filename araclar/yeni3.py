"""Aksesuar boyama. Kullanım: python yeni3.py <eski a/ klasörü> <çıktı a/ klasörü>
1) Bütün aksesuarların kenarındaki açık renk kesim izini temizler, kenarı karakterlerdeki gibi koyu çizgiye çeker.
2) Eskiden kodla düz çizilen aksesuarları oyunun kendi boyamalarından türetir: 70-73 krampon, 74-75 kuyruk, 78-81 şapka."""
import sys,os,glob,numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
A,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
ac=lambda n:np.asarray(Image.open(f'{A}/{n}.webp').convert('RGBA')).astype(np.float32)/255
def yaz(n,im):Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).save(f'{O}/{n}.webp',quality=92,method=4,alpha_quality=100)
lum=lambda c:c[...,0]*.3+c[...,1]*.55+c[...,2]*.15
INK=np.array([.085,.05,.12],np.float32)
def temiz(im,tam=None,g=3.2):
    """tam: katmanlı resimde bütün parçanın alfası; içteki kesim kenarına dokunulmaz"""
    t=im[...,3] if tam is None else tam;ic=nd.distance_transform_edt(np.pad(t>.45,1))[1:-1,1:-1]
    k=np.clip(1-(ic-.6)/g,0,1)*(t>0);L=lum(im);parlak=np.clip((L-.16)/.3,0,1);o=im.copy();q=(k*parlak)[...,None]
    koyu=INK*.75+im[...,:3]*np.array([.2,.16,.24]);o[...,:3]=im[...,:3]*(1-q)+koyu*q
    if tam is None:o[...,3]=np.where(ic<.5,im[...,3]*.55,im[...,3])
    return o
ISIK={41,52,25,42,62} # kıvılcımı, alevi olanlar: ince temizlik
P={}
for f in glob.glob(f'{A}/*.webp'):
    n=os.path.basename(f)[:-5]
    if n[-1] in'fb' or int(n)>69:continue
    im=ac(n);F=os.path.exists(f'{A}/{n}f.webp') and ac(n+'f');g=1.2 if int(n) in ISIK else 3.2
    if n=='12':# sincap kuyruğundaki pembe artık
        h=cv2.cvtColor(im[...,:3],cv2.COLOR_RGB2HSV);im[...,3]*=~((h[...,0]>325)|(h[...,0]>200)&(h[...,1]>.12))
    if n=='36':
        h=cv2.cvtColor(im[...,:3],cv2.COLOR_RGB2HSV);m=(h[...,0]>250)&(h[...,0]<320)&(h[...,1]>.25);im[...,3]*=~m
        if F is not False:F[...,3]*=~m
        for k in(im,F):
            if k is not False:e=cv2.GaussianBlur((cv2.GaussianBlur((k[...,3]>.5).astype(np.float32),(0,0),2.2)>.5).astype(np.float32),(0,0),.8);k[...,3]=e
    if n=='32':
        H,W=im.shape[:2];c=int(W*.605);yy,xx=np.mgrid[0:H,0:W];ay=np.zeros_like(im);w=min(c,W-c);ay[:,c-w:c]=im[:,c:c+w][:,::-1];bos=(xx<W*.36)&(yy>H*.505);im=np.where(bos[...,None],ay,im);b_,n_=nd.label(im[...,3]>.2);q_=nd.sum(im[...,3]>.2,b_,range(1,n_+1));im[...,3]*=(b_==1+int(np.argmax(q_)))
    tam=np.maximum(im[...,3],F[...,3]) if F is not False and F.shape==im.shape else None
    P[n]=temiz(im,tam,g);yaz(n,P[n])
    if F is not False:P[n+'f']=temiz(F,tam,g);yaz(n+'f',P[n+'f'])
    if os.path.exists(f'{A}/{n}b.webp'):yaz(n+'b',ac(n+'b'))
# --- boyama yardımcıları
def harita(L,*d):
    """parlaklığı renk merdivenine çevirir: (eşik,'#renk')..."""
    x=[a for a,_ in d];c=np.array([[int(r[i:i+2],16)/255 for i in(1,3,5)] for _,r in d]);return np.stack([np.interp(L,x,c[:,k]) for k in range(3)],-1)
def hsv(im):return cv2.cvtColor(np.clip(im[...,:3],0,1).astype(np.float32),cv2.COLOR_RGB2HSV)
def rgb(h,im):return np.dstack([cv2.cvtColor(h.astype(np.float32),cv2.COLOR_HSV2RGB),im[...,3]])
def kar(a,b,m):return a*(1-m[...,None])+b*m[...,None]
def yum(m,s=1.2):return cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
def cift(n,f,yeni):
    t=np.maximum(P[n][...,3],P[n+'f'][...,3])
    for e in('','f'):yaz(str(yeni)+e,temiz(f(P[n+e]),t,1.4 if n=='41' else 3.6))
# 70 toprak saha: tozlu deri, krem şerit
def toprak(im):
    h=hsv(im);y=yum((h[...,0]>70)&(h[...,0]<170)&(h[...,1]>.35)&(h[...,2]>.35));L=lum(im)
    g=harita(np.clip(L*1.75,0,1),(0,'#1c0f12'),(.18,'#4a2416'),(.42,'#9a4f28'),(.7,'#cf8148'),(1,'#f3c48c'));s=harita(L,(0,'#2a1a14'),(.4,'#b99a72'),(.75,'#fff0cf'),(1,'#fffaf0'))
    o=kar(g,s,y);H,W=L.shape;r=np.random.default_rng(4);n=cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),5);n=(n-n.min())/(n.max()-n.min());yy=np.linspace(0,1,H)[:,None];t=np.clip((n-.42)*5,0,1)*np.clip((yy-.5)*2.4,0,1)*(L>.1)*.55
    return np.dstack([kar(o,np.broadcast_to(np.array([.83,.63,.42]),o.shape),t),im[...,3]])
cift('47',toprak,70)
# 71 rüzgâr taban: beyaz, gök mavisi, kanatlı
cift('57',lambda im:np.dstack([harita(lum(im),(0,'#101a38'),(.2,'#27508c'),(.42,'#66b0e2'),(.62,'#bfe8fb'),(.8,'#f3fcff'),(1,'#ffffff')),im[...,3]]),71)
# 72 volkan: kor kırmızısı, lav çatlağı
def volkan(im):
    h=hsv(im);y=yum((h[...,0]>30)&(h[...,0]<70)&(h[...,1]>.3)&(h[...,2]>.45)|(lum(im)>.8),.8);L=lum(im)
    return np.dstack([kar(harita(np.clip(L*1.5,0,1),(0,'#16060a'),(.2,'#4a0d14'),(.45,'#a61d1a'),(.75,'#e8502a'),(1,'#ffb070')),harita(L,(0,'#5a1408'),(.45,'#ff6a12'),(.75,'#ffc23a'),(1,'#fff6c4')),y),im[...,3]])
cift('41',volkan,72)
# 73 kuyruklu yıldız: gece moru, altın parıltı, serpme yıldız
def kuyruklu(im):
    h=hsv(im);k=h.copy();c=(h[...,0]>150)&(h[...,0]<215)&(h[...,2]>.62);k[...,0]=np.where(c,h[...,0]*0+44,np.where(h[...,0]>215,h[...,0]-12,h[...,0]));k[...,1]=np.where(c,h[...,1]*.85,np.clip(h[...,1]*1.15,0,1));L=lum(im);o=rgb(k,im)
    t=kar(o[...,:3],harita(np.clip(L*1.3,0,1),(0,'#0b0630'),(.16,'#2c1a86'),(.42,'#6a3ce8'),(1,'#e6d4ff')),yum(~c,.8));o=np.dstack([t,im[...,3]]);r=np.random.default_rng(9);H,W=L.shape
    for _ in range(34):
        x,y=r.integers(20,W-20),r.integers(40,H-20)
        if im[y,x,3]>.9 and .06<L[y,x]<.5 and not c[y,x]:
            q=r.choice([0,1,1]);cv2.circle(o,(int(x),int(y)),int(q),(1,.88,.62,1),-1,cv2.LINE_AA)
    return o
cift('61',kuyruklu,73)
# 74 tilki kuyruğu: turuncu gövde, krem uç
im=P['2'];H,W=im.shape[:2];yy,xx=np.mgrid[0:H,0:W];L=lum(im);r=np.random.default_rng(3);dal=cv2.GaussianBlur(r.random((H,W)).astype(np.float32),(0,0),7);dal=(dal-dal.mean())/dal.std()
uc=np.clip((W*.34-xx*.8-yy*.45+W*.12+dal*9)/16,0,1);uc=yum(uc,1.5)
o=kar(harita(L,(0,'#1d0a0c'),(.35,'#7e2a10'),(.6,'#d2601a'),(.8,'#f58a2e'),(1,'#ffc06a')),harita(L,(0,'#2a1a1c'),(.4,'#b08a72'),(.75,'#fff0dc'),(1,'#ffffff')),uc);yaz(74,np.dstack([o,im[...,3]]))
# 75 anka tüyü: yeşil yelpaze kor rengine
im=P['32'];h=hsv(im);y=yum((h[...,0]>62)&(h[...,0]<200),1);L=lum(im);k=harita(L,(0,'#25060e'),(.25,'#8a1020'),(.5,'#e23a1c'),(.75,'#ff9a2a'),(1,'#fff0a0'));o=kar(im[...,:3],k,y);m=yum(h[...,0]>200,1)*(h[...,1]>.3);o=kar(o,harita(L,(0,'#08203a'),(.3,'#0f8ac0'),(.7,'#7af4ff'),(1,'#ffffff')),m);yaz(75,np.dstack([o,im[...,3]]))
# --- 18'den alın bandı: kumaş kısmı yeni renge, levha ayrı
def bant(im,mer,lev):
    h=hsv(im);H,W=im.shape[:2];yy,xx=np.mgrid[0:H,0:W];l=(h[...,1]<.3)&(xx>W*.42)&(lum(im)>.12);l=yum(nd.binary_opening(l,iterations=2),1);L=lum(im);L=np.clip((L-.05)*1.45,0,1)
    return np.dstack([kar(harita(L,*mer),harita(lum(im),*lev),l),im[...,3]])
GUM=[(0,'#14101f'),(.35,'#7c8296'),(.7,'#dfe4f0'),(1,'#ffffff')];ALT=[(0,'#2a1206'),(.35,'#b8741a'),(.65,'#ffcf4a'),(1,'#fff6c8')]
KB=[(0,'#070f30'),(.25,'#1740a8'),(.55,'#2f7bf2'),(1,'#a8dcff')];KZ=[(0,'#22060c'),(.25,'#8a1220'),(.55,'#e23240'),(1,'#ff9c90')];DR=[(0,'#120609'),(.3,'#3c1016'),(.6,'#7a1f22'),(1,'#d8674a')]
cift('18',lambda im:bant(im,KB,ALT),79)
def ust(im,n):return np.vstack([np.zeros((n,*im.shape[1:]),np.float32),im])
def koy(a,b,x,y):
    """b resmini a'nın üstüne koyar"""
    H,W=b.shape[:2];x0,y0=max(0,x),max(0,y);x1,y1=min(a.shape[1],x+W),min(a.shape[0],y+H);b=b[y0-y:y1-y,x0-x:x1-x];d=a[y0:y1,x0:x1];al=b[...,3:];o=al+d[...,3:]*(1-al);d[...,:3]=(b[...,:3]*al+d[...,:3]*d[...,3:]*(1-al))/np.maximum(o,1e-4);d[...,3:]=o
# 80 ejder boynuzu: miğferin boynuzları kor rengine, deri alın bandına bağlı
v=P['50'];H,W=v.shape[:2];yy,xx=np.mgrid[0:H,0:W];h=hsv(v);sol=(xx<W*.33)&(yy<H*.60);sag=(xx>W*.70)&(yy<H*.60)
def boynuz(m):
    k=v.copy();e=yum(nd.binary_opening(m&(v[...,3]>.3)&~((h[...,0]>12)&(h[...,0]<34)&(h[...,1]>.42)&(lum(v)<.42)&(yy>H*.3)),iterations=2),.7);k[...,3]*=e;b,n=nd.label(k[...,3]>.4)
    if n:s=nd.sum(k[...,3]>.4,b,range(1,n+1));k[...,3]*=yum(b==1+int(np.argmax(s)),.6)
    L=lum(k);t=np.clip((yy/H-.05)/.5,0,1);a=harita(L,(0,'#1a0508'),(.3,'#6e1410'),(.6,'#d6411c'),(.85,'#ff9a3c'),(1,'#ffe6a0'));u=harita(L,(0,'#1a0a08'),(.4,'#c07a2a'),(.75,'#ffe08a'),(1,'#fffbe0'))
    o=np.dstack([kar(u,a,np.clip(t*2.2,0,1)),k[...,3]]);ys,x_=np.where(o[...,3]>.2);return temiz(o[ys.min():ys.max()+1,x_.min():x_.max()+1])
b,f=P['18'],P['18f'];pay=150;arka,on=ust(bant(b,DR,ALT),pay),ust(bant(f,DR,ALT),pay)
s1,s2=boynuz(sol),boynuz(sag);print('boynuz',s1.shape,s2.shape);bs=np.zeros_like(arka);olc=lambda k,q:cv2.resize(k,None,fx=q,fy=q,interpolation=cv2.INTER_AREA if q<1 else cv2.INTER_CUBIC)
s1,s2=olc(s1,1.12),olc(s2,1.0);koy(bs,s1,62,pay+88-s1.shape[0]);koy(bs,s2,arka.shape[1]-s2.shape[1]-6,pay+62-s2.shape[0]);koy(bs,arka,0,0);yaz(80,bs);yaz('80f',on);print('80 b',[81,113.4+pay,294,89.9+pay],bs.shape)
# 78 taraftar bayrağı: kırmızı bant, arkasında dalgalanan bayrak (bayrak.png'yi boya.cjs çizer)
bay=f'{os.path.dirname(os.path.abspath(__file__))}/bayrak.png'
if os.path.exists(bay):
    k=np.asarray(Image.open(bay).convert('RGBA')).astype(np.float32)/255;pay=210;arka,on=ust(bant(b,KZ,ALT),pay),ust(bant(f,KZ,ALT),pay);sol_=40;arka=np.hstack([np.zeros((arka.shape[0],sol_,4),np.float32),arka]);on=np.hstack([np.zeros((on.shape[0],sol_,4),np.float32),on]);bs=np.zeros_like(arka);koy(bs,k,0,0);koy(bs,arka,0,0);yaz(78,bs);yaz('78f',on);print('78 b',[81+sol_,113.4+pay,294+sol_,89.9+pay],bs.shape)
# 81 fırtına tacı: buz mavisi metal, kehribar taş
def tac(im):
    h=hsv(im);y=yum(((h[...,0]>320)|(h[...,0]<14))&(h[...,1]>.55),.8);L=lum(im);return np.dstack([kar(harita(L,(0,'#071033'),(.25,'#1c4bb8'),(.5,'#4fa8ff'),(.75,'#c4ecff'),(1,'#ffffff')),harita(np.clip(L*1.6,0,1),(0,'#3a1402'),(.3,'#e07a0c'),(.65,'#ffd63c'),(1,'#fffde0')),y),im[...,3]])
cift('60',tac,81)
