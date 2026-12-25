# c/<n>.png -> s/<100+n>.png 512x636, krampon [61.5..211.5], taban 314.5
import sys,cv2,numpy as np
from PIL import Image
# elle krampon kutusu (4x piksel): n:(topuk x, burun x, taban y)
EL={}
D=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
SIL={87:[D(212,283,256,318),[(190,243),(200,252),(207,268),(211,285),(210,296),(206,303),(230,310),(230,243)]],
61:[[(100,60),(105,87),(130,84.5),(150,86.5),(170,93),(187,104),(199,118),(207,136),(212,160),(212.5,182),(208,200),(256,200),(256,60)],[(182,246),(196,262),(205,273),(210,285),(211,318),(256,318),(256,200),(213,200),(207,215),(207,228),(200,240)]],
69:[[(50,255),(66,262),(64,285),(50,300)],[(76,210),(86,210),(84,226),(76,226)]],
91:[[(20,130),(36,126),(58,112),(72,102),(84,92),(98,85),(104,80),(134,63),(60,60)]]}
ELU={40:(87,211.5),35:(80,211.5),31:(76,211.5),87:(86,193),66:(72,211.5),96:(66,211.5)}
def kutula(a,n):
    h=a[...,3]>120;ys=np.where(h.sum(1)>12)[0];b=ys[-1];t=ys[0];q=h[b-int((b-t)*.13):b+1];xs=np.where(q.sum(0)>3)[0]
    x0,x1=xs[0],xs[-1]
    if n in EL:
        e=EL[n];x0=e[0] or x0;x1=e[1] or x1;b=e[2] or b
    if n in ELU:
        u,v=ELU[n];q=(x1-x0)/150;x0,x1=x0+(u-61.5)*q,x0+(v-61.5)*q
    return x0,x1,b,t
def yap(n,yaz=True):
    a=np.array(Image.open(f'c/{n}.png')).astype(np.float32);x0,x1,b,t=kutula(a,n);k=300/(x1-x0)
    ys=np.where((a[...,3]>120).any(1))[0];xs=np.where((a[...,3]>120).any(0))[0]
    # tuvale sığsın
    kk=k
    if (b-t)*k>622:k=622/(b-t)
    cx=(x0+x1)/2;ox=273-cx*k
    a[...,:3]*=a[...,3:]/255
    M=np.float32([[k,0,ox],[0,k,629-b*k]]);sol=xs[0]*k+ox;sag=xs[-1]*k+ox;kay=0
    if sol<3:kay=3-sol
    if sag+kay>509:kay=min(kay,max(0,509-sag)) if sol<3 else 509-sag
    M[0,2]+=kay
    # küçültmede keskin kal: önce 4x üstünde yumuşat
    s=max(0,(1/k-1)*.42);a=cv2.GaussianBlur(a,(0,0),s) if s>.2 else a
    o=cv2.warpAffine(a,M,(512,636),flags=cv2.INTER_CUBIC,borderValue=0);A=np.clip(o[...,3:],0,255);c=np.where(A>1,o[...,:3]*255/np.maximum(A,1),0)
    A[A<6]=0;r=np.dstack([np.clip(c,0,255),A]).round().astype(np.uint8);
    if n in(61,91):
        f=r.astype(np.int32);mor=((f[...,2]-f[...,1]>38)&(f[...,0]-f[...,1]>14)&(f[...,2]>70)).astype(np.uint8);mor=cv2.dilate(cv2.morphologyEx(mor,cv2.MORPH_OPEN,np.ones((2,2),np.uint8)),np.ones((3,3),np.uint8))
        if n==91:mor[300:]=0
        r[...,3]=(r[...,3]*(1-cv2.GaussianBlur(mor*255,(0,0),.8)/255.)).astype(np.uint8)
    for q in SIL.get(n,[]):
        w=np.zeros((636,512),np.uint8);cv2.fillPoly(w,[np.int32([(x*2,y*2) for x,y in q])],255);r[...,3]=(r[...,3]*(1-cv2.GaussianBlur(w,(0,0),1)/255.)).astype(np.uint8)
    Image.fromarray(r).save(f'r/{100+n}.png')
    return dict(n=n,k=round(float(k),3),boy=round((b-t)*k/2),sol=round(sol/2),sag=round(sag/2),kay=round(float(kay)))
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):print(yap(n))
