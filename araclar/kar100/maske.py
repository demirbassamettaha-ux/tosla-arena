import sys,json;sys.path.insert(0,'/home/user/tosla-arena/araclar')
from yer import *
from isaret import *
from PIL import ImageDraw
def yap(n):
    c=cevir(n);o=np.array(Image.open(f's/{100+n}.png').convert('RGBA'));A=o[...,3]>6;im=(o[...,:3]*(o[...,3:]/255.)+255*(1-o[...,3:]/255.)).astype(np.uint8)
    j=egri(c['J']) if c['ham'] else tel(im,c['J'],2)
    face=dolgu([(-10,-10),(266,-10),(266,j[-1][1])]+[tuple(q) for q in j[::-1]]+[(-10,j[0][1])])
    for q in c.get('yz',[]):face=np.maximum(face,dolgu(q))
    for q in c.get('kr',[]):face=np.minimum(face,255-dolgu(q))
    ker=lambda q:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(q,q))
    # kopuk parçalar: yüzün/kramponun ana gövdesinden ayrı kalan kırıntı öbür tarafa geçer
    for t in range(2):
        for yuzmu in(0,1):
            m,esik=(face if yuzmu else 255-face),2500
            z=(A&(m>127)).astype(np.uint8);N,lb,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(z,cv2.MORPH_OPEN,ker(5)))
            if N>1:
                buy=np.zeros_like(z);mx=st[1:,4].max()
                for q in range(1,N):
                    if st[q,4]>=max(esik,mx*.2) or st[q,4]==mx:buy|=(lb==q).astype(np.uint8)
                kir=cv2.dilate(((z>0)&(cv2.dilate(buy,ker(7))==0)).astype(np.uint8)*255,ker(17));kir=np.where(cv2.dilate(buy,ker(5))>0,0,kir).astype(np.uint8)
                face=np.minimum(face,255-kir) if yuzmu else np.maximum(face,kir)
    shoe=255-face
    h=egri(c['H']);h=h-[0,3];hat=dolgu([(-10,-10)]+egim(h[0],h[-1],h)+[(266,-10)])
    for q in c.get('sil',[]):hat=np.maximum(hat,dolgu(q))
    for q in c.get('kal',[]):hat=np.minimum(hat,255-dolgu(q))
    kal=(A&(hat<128)).astype(np.uint8);N,lb,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(kal,cv2.MORPH_OPEN,ker(5)));big=np.zeros_like(kal)
    for q in range(1,N):
        if st[q,4]>1500:big|=(lb==q).astype(np.uint8)
    t=((kal>0)&(cv2.dilate(big,ker(9))==0)).astype(np.uint8)*255;t=cv2.dilate(t,ker(17));t=np.where(cv2.dilate(big,ker(5))>0,0,t).astype(np.uint8);hat=np.maximum(hat,t)
    s=lambda m:cv2.resize(cv2.GaussianBlur(m,(0,0),.8),(256,318),interpolation=cv2.INTER_AREA)
    M=np.zeros((318,512,3),np.uint8);M[:,:256]=np.dstack([s(face),s(shoe),s(hat)]);M=np.where(M<14,0,np.where(M>241,255,M)).astype(np.uint8)
    Image.fromarray(M).save(f'mm/{100+n}.webp',lossless=True,method=4)
    # ölçüler
    cene=float(max(q[1] for q in j if 95<q[0]<200));al=o[...,3]>120;top=[np.where(al[:,x])[0] for x in range(180,340,8)];tp=float(np.median([t[0]/2 for t in top if len(t)]))
    # boyun rengi: çenenin hemen altındaki koyu ten yerine yüz ortalamasının koyusu
    yy=int(c['g'][0][1]*2+50);p=o[yy-14:yy+14,220:340].reshape(-1,4);p=p[p[:,3]>200][:,:3].astype(int);p=np.median(p,0) if len(p) else np.array([140,90,60])
    hx=lambda v:'#%02x%02x%02x'%tuple(int(max(0,min(255,q))) for q in v)
    return dict(cene=round(cene),tepe=round(tp),byn=[hx(p*.86),hx(p*.5)],**{k:c[k] for k in('g','lid','H','ek')})
if __name__=='__main__':
    os.makedirs('mm',exist_ok=True);p,m=int(sys.argv[1]),int(sys.argv[2]);json.dump({n:yap(n) for n in range(p,100,m)},open(f'olc{p}.json','w'))
