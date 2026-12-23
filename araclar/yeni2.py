import numpy as np,cv2,json
from PIL import Image
exec(open('yer.py').read().split("if __name__=='__main__':")[0])
# ---------- köpekbalığı
o=np.array(Image.open('a28.src.webp').convert('RGBA'));h,w=o.shape[:2];S=2
# içi boş kalan sırt yüzgecini doldur, kuyruktaki turkuaz kalıntıyı sil
z=np.zeros((h,w),np.uint8);cv2.fillPoly(z,[np.int32([(81,6),(92,4),(112,6),(134,14),(158,31),(130,48),(108,66),(96,74),(97,60),(96,36)])],255,cv2.LINE_AA);z=z.astype(np.float32)/255
yy,xx=np.mgrid[0:h,0:w];g=np.clip((yy*.8+(120-xx)*.25)/62,0,1)[...,None];mv=np.float32([112,172,212])*(1-g)+np.float32([62,112,160])*g
af=o[...,3:].astype(np.float32)/255;aa=af+(1-af)*z[...,None];cc=(o[...,:3]*af+mv*(1-af)*z[...,None])/np.maximum(aa,1e-3);o=np.clip(np.dstack([cc,aa*255]),0,255).astype(np.uint8)
z=np.zeros((h,w),np.uint8)
for q in([(0,62),(3,66),(11,92),(19,96),(23,128),(20,148),(13,174),(0,176)],[(18,175),(40,171),(52,175),(58,184),(58,200),(18,200)]):cv2.fillPoly(z,[np.int32(q)],1)
o[z>0]=0;Image.fromarray(o).save('site/a/28.webp',quality=92,method=6)
P=o.astype(np.float32);P[...,:3]*=P[...,3:]/255
# ters eşleme: çıktı -> kaynak. gövde/kuyruk kısalır, ağız uzar
xs=np.array([0,125,300]);xd=np.array([0,72,247.]);ys=np.array([0,95,198,224]);yd=np.array([0,95,238,266.])
def yum(a,b,n):# parçalı doğrusalı yumuşat
    q=np.interp(np.arange(-40,n+40,1/S),b,a);l=(b[1]-b[0]);q=np.where(np.arange(-40,n+40,1/S)<0,np.arange(-40,n+40,1/S),q);k=np.ones(28*S+1)/(28*S+1);return np.convolve(np.pad(q,14*S,'edge'),k,'valid')[40*S:-40*S]
mx=yum(xs,xd,250);my=yum(ys,yd,270);X,Y=np.meshgrid(mx.astype(np.float32),my.astype(np.float32))
W=cv2.remap(P,X,Y,cv2.INTER_CUBIC,borderValue=(0,0,0,0));W=np.clip(W,0,255)
ileri=lambda p:[(np.interp(x,mx,np.arange(len(mx))),np.interp(y,my,np.arange(len(my)))) for x,y in p]
# ağız içi: üst dudak çizgisi + alt dudak çizgisi (kaynak px)
ust=[(140,154),(150,136),(165,118),(184,105),(208,97),(232,94),(256,95),(271,99),(281,106)]
alt=[(264,180),(258,189),(243,197),(222,201),(204,199),(185,192),(165,181),(150,169)]
agiz=ileri(ust+[(284,118),(281,140),(274,162)]+alt)
poly=lambda q,sh:cv2.fillPoly(np.zeros(sh,np.uint8),[np.int32(np.float32(q)*16)],255,cv2.LINE_AA,4)
M=poly(agiz,W.shape[:2])
a=np.maximum(W[...,3:],1);rgb=W[...,:3]/a*255
hsv=cv2.cvtColor(np.clip(rgb,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV)
# diş: açık ve soluk pikseller; konturu da kalsın
dis=((hsv[...,2]>165)&(hsv[...,1]<75)&(W[...,3]>200)&(M>0)).astype(np.uint8)
dis=cv2.morphologyEx(dis,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(5,5)))
sil=poly(ileri([(229,130),(250,126),(251,142),(244,150),(247,172),(238,178),(228,160)]),W.shape[:2])# sağdaki bozuk ağız köşesi
dis[sil>0]=0
N,lb,st,ce=cv2.connectedComponentsWithStats(dis)
for q in range(1,N):# ağız kenarına değmeyen parça diş değildir
    if not (cv2.dilate((lb==q).astype(np.uint8),np.ones((11,11)))[M==0]).any():dis[lb==q]=0
kal=poly(ileri([(0,62),(3,66),(11,92),(19,96),(23,128),(20,148),(13,174),(0,176)]),W.shape[:2])
kal2=poly(ileri([(18,175),(40,171),(52,175),(58,184),(58,200),(18,200)]),W.shape[:2])
dk=cv2.dilate(dis,cv2.getStructuringElement(2,(7,7)))
ic=cv2.erode(M,cv2.getStructuringElement(2,(5,5)));kes=np.where(dk>0,0,ic);kes=cv2.GaussianBlur(kes,(0,0),.9)
F=W*(1-kes[...,None]/255.)
F[sil>0]*=0;F[(kal>0)|(kal2>0)]=0
# kuyruk altındaki eski kalıntı (turkuaz)
B=np.zeros_like(W);K=poly(agiz,W.shape[:2]).astype(np.float32)/255
yy,xx=np.mgrid[0:W.shape[0],0:W.shape[1]];g=np.clip((yy-190)/300,0,1)[...,None]
B[...,:3]=(np.float32([62,14,28])*(1-g)+np.float32([140,40,58])*g)*K[...,None];B[...,3]=K*255
kn=np.zeros(W.shape[:2],np.uint8);cv2.polylines(kn,[np.int32(np.float32(agiz[7:13])*16)],False,255,7,cv2.LINE_AA,4)
kk=kn[...,None]/255.;B=B*(1-kk)+np.float32([34,8,20,255])*kk
def yaz(Q,yol,boy):
    Q=cv2.resize(Q,boy,interpolation=cv2.INTER_AREA);al=Q[...,3:];r=np.where(al>0,Q[...,:3]/np.maximum(al,1)*255,0);Image.fromarray(np.clip(np.dstack([r,al]),0,255).astype(np.uint8)).save(yol,quality=92,method=6)
sz=(W.shape[1],W.shape[0])
yaz(F,'site/a/28f.webp',sz);yaz(B,'site/a/28b.webp',sz)
json.dump([round(float(v)) for p in agiz for v in p],open('agiz.json','w'));print('size',sz,'agiz',[round(float(v),0) for p in agiz for v in p])
# ---------- kardan adam
o=np.load('ak8.npy').astype(np.float32);h,w=o.shape[:2];S=3;H=h+6
big=cv2.resize(np.dstack([o[...,:3]*(o[...,3:]/255),o[...,3]]),(w*S,h*S),interpolation=cv2.INTER_CUBIC);big=np.clip(np.pad(big,((0,6*S),(0,0),(0,0))),0,255)
yy,xx=np.mgrid[0:H*S,0:w*S]/S
# yeni alt yarı: tombul, yuvarlak kar topu
cx,cy,rx,ry=134.5,190,122.5,108
d=((xx-cx)/rx)**2+((yy-cy)/ry)**2;d=np.sqrt(d);px=(1-d)*110# yaklaşık piksel uzaklığı
al=np.clip(px*S+.5,0,1)
t=np.sqrt(((xx-165)/150)**2+((yy-165)/145)**2)
def ren(t):
    k=[0,.45,.7,.88,1.05,1.3];C_=np.float32([[255,255,255],[246,250,254],[222,234,247],[180,205,234],[140,176,218],[112,150,200]]);return np.dstack([np.interp(t,k,C_[:,j]) for j in range(3)])
kar=ren(t)
yans=np.exp(-((px-9)/5)**2)*np.clip((150-xx)/110,0,1)*np.clip((yy-150)/60,0,1);kar=kar+(np.float32([168,232,250])-kar)*(yans*.75)[...,None]
kon=np.clip((3.7-px)*S*.5,0,1)[...,None];kar=kar*(1-kon)+np.float32([16,36,66])*kon
yeni=np.dstack([kar*al[...,None],al*255])
gec=np.clip((yy-212)/16,0,1)[...,None]
# ağız kömürleri (y<228) eski resimden kalsın
km=np.zeros((H*S,w*S),np.uint8)
for x,y,r in[(109,196,10),(130,212,10),(157,218,10),(183,217,10),(206,208,10),(221,191,9)]:cv2.circle(km,(x*S,y*S),r*S,255,-1)
km=cv2.GaussianBlur(km,(0,0),2*S)[...,None]/255.;gec=gec*(1-km)
# kenar: gövde yan çizgileri de yeniden, y>165'ten itibaren
yan=np.clip((yy-168)/22,0,1)*np.clip((30-px)/14,0,1);burun=((xx>225)&(yy<178)).astype(float);yan=yan*(1-burun);gec=np.maximum(gec,yan[...,None]*(1-km))
# yeni şeklin dışında kalan eski alt kısmı sil
R=big*(1-gec)+yeni*gec
yaz(R.astype(np.float32),'site/a/8.webp',(w,H))
json.dump({n:round(float(max(q[1] for q in c['J'])),1) for n,c in C.items()},open('cene.json','w'))
