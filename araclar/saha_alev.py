"""Saha arka planındaki meşaleler: alev resimden ayrılır, altı temizlenir, 16 kare film üretilir.
Çıktı: site/h/<n>a.webp (üstte film kareleri, altta alevsiz zemin yamaları) ve data.js içinde `const SALEV=...`.
Saha resmi (h/<n>.webp) değişmez; yamalar sahneKur içinde üstüne konur. Koordinatlar saha resminin pikselidir."""
import json,re,os,sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,map_coordinates,label,binary_dilation as gen,binary_fill_holes as fill
import kale_can as K
KOK=K.KOK
# x0,y0,x1,y1 (alevin alanı; y1 kâse kenarı)
M={7:[(110,238,208,337),(1464,226,1564,337),(512,422,590,488),(1088,418,1166,488),(282,586,354,664),(722,583,792,661),(886,583,956,661),(1322,586,1396,664)],
   8:[(72,540,146,633),(700,552,770,638),(922,552,994,638),(1546,540,1620,633),(622,588,656,635),(1034,588,1066,635)]}
def matte(n,k):
    r,g,b=[k[:,:,i] for i in range(3)]
    if n==7:m=np.clip((r-150)/70,0,1)*np.clip((r-b-60)/60,0,1);e=.35
    else:m=np.clip((r-222)/22,0,1)*np.clip((r-b-125)/45,0,1);e=.35
    # beyaza yakın iç: rengi az olduğu için ayrıca eklenir, içeride kalan delikler kapatılır
    ic=np.clip((r-225)/15,0,1)*np.clip((g-(200 if n==7 else 212))/15,0,1)*np.clip((r+g+b-(590 if n==7 else 630))/40,0,1);yk=gen(m>e,iterations=5);m=np.maximum(m,ic*yk)
    u=np.vstack([m>e,np.ones((1,m.shape[1]),bool)]);u[-1,:]=False;xs=np.where((m>e)[-6:].any(0))[0]
    if len(xs):u[-1,xs.min():xs.max()+1]=True
    m=np.maximum(m,fill(u)[:-1]*1.)
    lb,c=label(m>e)
    if c:
        sz=np.bincount(lb.ravel());sz[0]=0;an=sz.argmax();h=k.shape[0]
        iyi=[i for i in range(1,c+1) if i==an or (sz[i]>=6 and np.where(lb==i)[0].max()<h*.75 and n==7)]
        m=m*gen(np.isin(lb,iyi),iterations=2)
    return gf(m,.6)
def doldur(k,z):
    """işaretli yeri çevresinden yayarak doldurur"""
    a=k.copy();a[z]=k[~z].mean(0);d=k
    for s in(24,12,6,3):
        w=(~z).astype(float);q=np.stack([gf(k[:,:,i]*w,s) for i in range(3)],2)/np.maximum(gf(w,s),1e-4)[...,None];ok=gf(w,s)>.02;a[z&ok]=q[z&ok]
    for _ in range(120):
        b=np.stack([gf(a[:,:,i],1.2) for i in range(3)],2);a[z]=b[z]
    return a
def yap(n):
    im=np.asarray(Image.open(f'{KOK}/site/h/{n}.webp').convert('RGB')).astype(float);L=[];F=[];Z=[];P=22;N=16
    for j,(x0,y0,x1,y1) in enumerate(M[n]):
        X0,Y0,X1,Y1=x0-P,y0-P-8,x1+P,y1+6;k=np.stack([map_coordinates(im[:,:,c],np.mgrid[Y0:Y1,X0:X1],order=1,mode='nearest') for c in range(3)],2);h,w=k.shape[:2]
        m=np.zeros((h,w));m[y0-Y0:y1-Y0,x0-X0:x1-X0]=matte(n,k[y0-Y0:y1-Y0,x0-X0:x1-X0]);z=gen(m>.06,iterations=3);z[y1-Y0-1:]=False;t=doldur(k,z);yum=gf(z.astype(float),1.5)
        Z.append(np.dstack([t,np.clip(gen(z,iterations=3)*255.,0,255)]))
        ys,xs=np.where(m>.3);B=(xs.min(),ys.min(),xs.max(),y1-Y0);K.Y,K.X=np.mgrid[0:h,0:w].astype(float);cut=np.dstack([k*m[...,None],m*255]);kr=[]
        for i in range(N):
            dx,dy,pk=K.alan(dict(t='alev',f=j*.23%1,k=.95),K.T*i/N,B)
            q=np.stack([map_coordinates(cut[:,:,c],[K.Y-dy,K.X-dx],order=1,mode='constant') for c in range(4)],2);q[:,:,:3]=np.minimum(q[:,:,:3]*pk[...,None],q[:,:,3:]);kr.append(q)
        F.append(kr);L.append(dict(x=X0,y=Y0,w=w,h=h,f=round(j*.37%1,2),d=[1,.92,1.08,.97][j%4]))
    G=2040;x=y=3;sat=0;yer=[]
    def koy(w,h):
        nonlocal x,y,sat
        if x+w+3>G:x=3;y+=sat+4;sat=0
        p=(x,y);x+=w+4;sat=max(sat,h);return p
    for e in L:e['s']=[]
    sira=sorted(range(len(L)),key=lambda i:-L[i]['h']);A=[]
    for i in sira:
        for q in F[i]:p=koy(L[i]['w'],L[i]['h']);L[i]['s']+=list(p);A.append((p,q,1))
        p=koy(L[i]['w'],L[i]['h']);L[i]['z']=list(p);A.append((p,Z[i],0))
    o=np.zeros((y+sat+3,G,4))
    for(px,py),q,on in A:
        q=q.copy()
        if on:q[:,:,:3]/=np.maximum(q[:,:,3:],1e-3)/255
        o[py:py+q.shape[0],px:px+q.shape[1]]=q
    f=f'{KOK}/site/h/{n}a.webp';Image.fromarray(np.clip(o,0,255).round().astype('uint8'),'RGBA').save(f,quality=84,alpha_quality=90,method=6);print(n,o.shape,os.path.getsize(f)//1024,'KB');return L
V={str(n):yap(n) for n in M}
p=f'{KOK}/site/data.js';s=open(p,encoding='utf8').read();t='const SALEV='+json.dumps(V,separators=(',',':'),default=int)+';\n'
s=re.sub(r'const SALEV=.*\n',lambda m:t,s) if 'const SALEV=' in s else re.sub(r'(const KALECAN=.*\n)',lambda m:m[1]+'// araclar/saha_alev.py üretir: sahalardaki meşaleler (h/<n>a.webp), s kare yerleri, z alevsiz zemin yaması\n'+t,s)
open(p,'w',encoding='utf8').write(s)
