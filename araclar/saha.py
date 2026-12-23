"""Saha resimlerini oyuna hazırlar.  python -I araclar/saha.py <saha_kaynak/> <site/h/>
Çıktı: <n>.webp kalesiz saha (üste gökyüzü eklenmiş), <n>k.webp kale direkleri (2x, şeffaf), <n>t.webp tribün katmanı, veri.json"""
import sys,json,cv2,numpy as np
from PIL import Image
sys.path.insert(0,__file__.rsplit('/',1)[0])
from ruzgar_veri import SOL,SAG,ORTA
SRC,OUT=sys.argv[1],sys.argv[2];PAD=10;UST=170
P=lambda s:[tuple(float(v) for v in q.split(',')) for q in s.split()]
# dış: direk dış hattı (ağız açık) · ic: yan filenin boşluğu · y: zemin başlangıcı
K={
1:(P('8,685 10,672 18,660 27,612 37,543 41,518 55,506 78,495 97,488 118,487 123,492 180,496 214,499 223,507 225,520 226,657 222,661 211,661 208,656 208,516 120,510 117,515 117,692 112,699 102,699 96,693 8,687'),P('95,509 78,516 60,524 51,532 47,548 43,590 37,622 29,655 25,670 40,673 95,677'),640),
2:(P('0,668 1,655 8,610 17,550 21,524 27,512 50,505 80,497 192,496 201,500 204,508 204,643 199,648 190,648 185,642 185,512 94,514 94,680 89,686 80,686 73,681 50,677 2,671'),P('71,515 50,521 36,527 32,534 27,570 20,615 14,655 40,662 71,668'),600),
3:(P('3,722 5,712 18,655 32,590 37,572 46,563 70,553 95,543 200,539 207,545 209,555 209,688 204,693 195,693 190,688 190,555 108,560 108,726 103,732 93,732 88,728 5,727'),P('87,563 70,569 52,576 47,583 38,625 28,670 19,709 87,717'),645),
4:(P('0,690 1,680 8,625 16,562 19,541 33,526 56,515 77,508 95,508 105,511 140,508 187,508 197,513 201,522 201,664 196,669 188,669 183,663 183,527 100,530 100,696 95,703 85,703 78,699 40,697 2,693'),P('76,531 55,538 38,545 34,556 28,600 20,645 14,677 40,680 76,684'),635),
5:(P('0,727 0,706 8,665 17,605 25,575 32,560 60,546 95,531 110,530 195,538 205,544 209,552 209,706 204,713 194,713 188,706 188,558 108,552 108,736 103,742 92,742 86,737 0,731'),P('85,557 60,567 42,575 38,584 32,625 24,675 17,718 85,724'),685),
6:(P('0,718 0,702 7,660 16,610 25,560 29,541 42,529 70,519 95,510 202,515 209,522 211,530 211,687 206,694 196,694 190,688 190,533 109,533 109,729 104,735 92,735 87,729 2,722'),P('86,531 60,541 44,547 40,555 34,595 26,645 17,700 20,707 86,714'),660),
7:(P('-5,718 -5,697 0,685 8,640 18,590 16,580 17,572 22,565 33,561 60,548 82,534 82,528 87,521 97,519 112,521 122,524 195,527 200,523 212,525 217,533 216,546 211,550 211,670 214,673 215,685 211,690 194,690 190,684 190,671 193,670 193,547 112,546 112,699 115,705 113,720 107,725 87,724 82,718'),P('85,551 60,563 37,576 36,583 33,590 22,645 13,685 10,699 82,701 85,697'),645),
8:(P('-5,724 -5,704 1,685 9,645 19,597 16,590 17,578 25,567 37,565 65,548 64,540 67,533 77,526 102,525 110,531 185,532 195,529 210,531 216,540 214,556 210,560 210,678 215,682 215,695 210,703 195,704 184,700 184,685 189,680 189,556 105,557 105,709 109,714 109,733 104,741 76,741 70,737 69,733 -5,726'),P('75,559 60,570 49,580 47,588 38,598 28,645 18,690 15,703 22,710 66,714 69,709 75,706'),665)}
# file köşeleri: ön direk üst/alt, arka direk üst/alt, yan arka üst/alt, uzak arka üst/alt
N={1:'106,505 106,692 217,510 217,655 48,522 16,678 131,520 131,648',2:'83,508 83,680 194,506 194,642 28,518 7,665 147,515 118,636',3:'98,553 98,726 199,549 199,688 42,568 12,718 152,557 122,681',4:'89,525 89,697 192,522 192,663 26,535 8,687 144,529 122,655',5:'97,545 97,737 199,551 199,707 32,568 10,725 152,562 122,697',6:'98,527 98,729 201,527 201,688 34,543 9,715 158,536 119,677',7:'99,540 99,712 202,540 202,682 26,575 2,708 148,573 126,677',8:'90,550 90,727 200,548 200,692 30,580 3,716 143,572 126,682'}
BAR={1:502,2:504,3:549,4:518,5:544,6:521,7:535,8:543}
# tribün katları: üst eğri orta/kenar, alt eğri orta/kenar, atlanacak aralıklar (merkeze uzaklık)
TR={1:[(388,292,446,388,[(405,508)]),(492,472,570,575,[(0,98),(170,230)])],2:[(362,297,411,372,[(490,580),(238,320)]),(464,440,532,532,[(0,100)])],
3:[(394,298,438,378,[(446,536),(188,268)]),(507,480,566,566,[(0,112)])],4:[(372,280,418,342,[(457,566),(208,302)]),(497,462,552,552,[(0,132)])],
5:[(428,398,478,470,[(170,277),(320,427),(560,696)])],6:[(390,332,438,408,[(478,584)])],7:[(458,440,543,512,[(0,122),(262,336),(472,572)])],
8:[(397,332,428,375,[(425,518),(188,264),(54,146)]),(507,492,558,562,[(0,205),(395,515),(610,840)])]}
def yumusak(m,s):return cv2.GaussianBlur(m,(0,0),s)
def ruzgar(n,im):
    """Rüzgârlı parçaları keser: B F P kesilip arkası doldurulur, D L W T yalnız üst katman olur. Döner: (arka plan, veri listesi)"""
    H,W=im.shape[:2];hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);L=[];kom_=[];sil_=np.zeros((H,W),np.uint8)
    for yer,D_ in((0,SOL),(1,SAG),(2,ORTA)):
        for o in D_.get(n,[]):
            q=P(o[1]);tk=P(o[2])[0] if o[0]=='P' else None
            if o[0]=='W':q=[q[0],(q[1][0],q[0][1]),q[1],(q[0][0],q[1][1])]
            if yer==1:q=[(W-1-x,y) for x,y in q];tk=tk and (W-1-tk[0],tk[1])
            m=np.zeros((H*4,W*4),np.uint8) if o[0]!='P' else None;tur=o[0];pay=0
            if tur=='L':
                hw=o[2];cv2.polylines(m,[np.array([[x*4,y*4] for x,y in q],np.int32)],False,255,int(hw*2*4));m=yumusak(cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA),1.6)
            elif tur in 'WT':
                cv2.fillPoly(m,[np.array([[x*4,y*4] for x,y in q],np.int32)],255);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA);m=yumusak(cv2.erode(m,np.ones((5,5),np.uint8)) if tur=='W' else cv2.dilate(m,np.ones((5,5),np.uint8)),2)
            elif tur=='P':
                b=np.zeros((H,W),np.uint8);cv2.fillPoly(b,[np.array(q,np.int32)],255);h_,s_,v_=[hsv[...,i] for i in range(3)]
                ye=((h_>=21)&(h_<=52)&(s_>95)&(b>0)).astype(np.uint8);ye=cv2.morphologyEx(ye,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
                nn,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate(ye,np.ones((5,5),np.uint8)))
                for i in range(1,nn):
                    if st[i,4]<500:ye[lb==i]=0
                ko=((v_<125)&(cv2.dilate(ye,np.ones((9,9),np.uint8))>0)&(b>0)).astype(np.uint8);m=cv2.morphologyEx(((ye|ko)*255).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));m=yumusak(m,.8)
            else:
                cv2.fillPoly(m,[np.array([[x*4,y*4] for x,y in q],np.int32)],255);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)
            if tur=='B':kom_.append((q,m))
            if tur in 'BFPTW':sil_|=cv2.dilate((m>20).astype(np.uint8),np.ones((7,7),np.uint8))
            ys,xs=np.where(m>4);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
            d=dict(t=tur,x=int(x0),y=int(y0),w=int(x1-x0),h=int(y1-y0),_k=np.dstack([cv2.cvtColor(im[y0:y1,x0:x1],cv2.COLOR_BGR2RGB),m[y0:y1,x0:x1]]))
            if tur=='F':d['s']=-1 if yer==1 else 1
            if tk:d['c']=[round(tk[0]-x0),round(tk[1]-y0)]
            if tur in 'BFD':  # kıvrım ışığı koyu kumaşta zayıflar
                pk=im[y0:y1,x0:x1][m[y0:y1,x0:x1]>128];d['i']=round(float(np.clip(pk.max(1).mean()/190,.12,1)),2) if len(pk) else .5
            if tur=='D':d['u']=[int(np.argmax(m[y0:y1,x]>40)) for x in range(x0,x1,8)]
            L.append(d)
    g=cv2.inpaint(im,sil_,5,cv2.INPAINT_TELEA) if sil_.any() else im
    # flama arkası: iki yandaki tribün, tribünün eğimiyle kaydırılıp birleştirilir (geniş salınımda bulanık yer görünmez)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);kay=g.astype(np.float32)
    for q,m in kom_:
        X=[x for x,_ in q];a,b=min(X)-7,max(X)+7;w_=b-a;sol=min(q,key=lambda v:v[0]+v[1]);sag=min(q,key=lambda v:v[1]-v[0]);eg=(sag[1]-sol[1])/(sag[0]-sol[0])
        u=np.clip((xx-(a+b)/2)/14+.5,0,1)[...,None];c1=cv2.remap(g,xx-w_,yy-eg*w_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);c2=cv2.remap(g,xx+w_,yy+eg*w_,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        M=yumusak(cv2.dilate((m>20).astype(np.uint8)*255,np.ones((7,7),np.uint8)),1.5)[...,None]/255.;kay=kay*(1-M)+(c1*(1-u)+c2*u)*M
    if kom_:g=kay.clip(0,255).astype(np.uint8)
    # doldurulan yere hafif doku
    r=np.random.default_rng(n);gr=yumusak(r.normal(0,1,(H,W)).astype(np.float32),1.2)*3;al=yumusak(sil_.astype(np.float32),2)[...,None];g=np.clip(g+gr[...,None]*al,0,255).astype(np.uint8)
    # atlas
    AW=1024;X=Y=SH=0
    for d in sorted(L,key=lambda d:-d['h']):
        if X+d['w']+2>AW:X=0;Y+=SH+2;SH=0
        d['a']=[X,Y];X+=d['w']+2;SH=max(SH,d['h'])
    at=np.zeros((Y+SH,AW,4),np.uint8)
    for d in L:a,b=d['a'];at[b:b+d['h'],a:a+d['w']]=d.pop('_k')
    Image.fromarray(at).save(f'{OUT}/{n}r.webp',quality=90,method=6,alpha_quality=95);return g,L
def yap(n):
    dis,ic,zy=K[n]
    im=cv2.cvtColor(np.array(Image.open(f'{SRC}/{n}.webp').convert('RGB')),cv2.COLOR_RGB2BGR);H,W=im.shape[:2]
    # --- direkler: kenardan 2 px içeri kesilir, çevresine temiz dış çizgi eklenir (file artığı kalmaz)
    S=2;x0,y0,x1,y1=-PAD,480,236,752;p=cv2.copyMakeBorder(im,0,0,PAD,0,cv2.BORDER_REPLICATE)
    kes=cv2.resize(p[y0:y1,0:x1-x0],None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4);kes=np.clip(kes*1.45-yumusak(kes.astype(np.float32),1.6)*.45,0,255)
    A=np.zeros(((y1-y0)*S*4,(x1-x0)*S*4),np.uint8);q=lambda L:np.array([[(x-x0)*S*4,(y-y0)*S*4] for x,y in L],np.int32);el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    cv2.fillPoly(A,[q(dis)],255);cv2.fillPoly(A,[q(ic)],0);ku=lambda m:cv2.resize(yumusak(m,3),(kes.shape[1],kes.shape[0]),interpolation=cv2.INTER_AREA)
    i_=cv2.erode(A,el(20));d_=cv2.dilate(i_,el(18));i_=ku(i_).astype(np.float32)[...,None]/255;d_=ku(d_)
    kes=kes*i_+np.array([58,28,20] if n<7 else [14,24,44],np.float32)*(1-i_)
    Image.fromarray(np.dstack([cv2.cvtColor(kes.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2RGB),d_])).save(f'{OUT}/{n}k.webp',quality=92,method=6,alpha_quality=95)
    # --- kaleyi sil (sol; sağ yarı aynalanıp aynı yol)
    ink=np.array(P(N[n]),np.float32)
    def sil(g,poly):
        m=np.zeros(g.shape[:2],np.uint8);h=cv2.convexHull(np.array(poly,np.float32)).astype(np.int32);cv2.fillPoly(m,[h],255)
        m=cv2.dilate(m,np.ones((13,13),np.uint8));m[:zy,:240]=np.maximum(m[:zy,:240],0)
        X=330;k=g[:,:X].copy();mk=m[:,:X].copy();h_=cv2.cvtColor(k,cv2.COLOR_BGR2HSV)
        # zemin: beyaz çizgi ve duvar kaynak sayılmaz, renk komşudan yayılır, doku yandan alınır
        ce=cv2.cvtColor(k,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32);cz=cv2.dilate(((ce-yumusak(ce,14))>13).astype(np.uint8)*255,np.ones((5,5),np.uint8))
        z=np.maximum(mk,cz);z[np.arange(g.shape[0])[:,None]<zy+6+np.maximum(0,115-np.arange(X))*(.5 if n in(3,8) else .12)]=255;alt=zy+130;kk=cv2.resize(k[zy-20:alt],None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);zz=(cv2.resize(z[zy-20:alt],(kk.shape[1],kk.shape[0]),interpolation=cv2.INTER_AREA)>8).astype(np.uint8)*255
        zem=cv2.resize(cv2.GaussianBlur(cv2.inpaint(kk,zz,5,cv2.INPAINT_TELEA),(0,0),1.6),(X,alt-zy+20),interpolation=cv2.INTER_CUBIC).astype(np.float32)
        ys=np.arange(X);ys=232+np.abs((ys+90)%180-90)
        kom=g[zy-20:alt][:,ys].astype(np.float32);dok=kom-yumusak(kom,5);siz=(np.abs(dok).max(2)>11).astype(np.uint8);dok=dok*(1-yumusak(cv2.dilate(siz,np.ones((9,9),np.uint8)).astype(np.float32),3))[...,None]
        r=k.astype(np.float32);G_=r.copy();G_[zy-20:alt]=zem+dok
        # üst: yandaki duvar ve tribün
        T_=(g[:,226+np.abs((np.arange(X)+56)%112-56)] if n==6 else np.roll(g,-232,1)[:,:X]).astype(np.float32)
        yy=np.arange(g.shape[0])[:,None];us=np.clip((zy+2-yy)/6.,0,1)[...,None];al=yumusak(mk,3).astype(np.float32)[...,None]/255
        r=r*(1-al)+(T_*us+G_*(1-us))*al;o_=g.copy();o_[:,:X]=r.clip(0,255).astype(np.uint8);r=o_
        return r,m
    im,m1=sil(im,dis);f=cv2.flip(im,1);f,m2=sil(f,dis);im=cv2.flip(f,1);m2=cv2.flip(m2,1)
    # --- tribün: iki kat, bayrak ve kapı aralıkları dışarıda (yalnız maske saklanır)
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);t=np.zeros((H,W),np.uint8);xx=np.arange(W);u=((xx-W/2)/(W/2))**2;d=np.abs(xx-W/2);yy=np.arange(H)[:,None]
    for (c0,e0,c1,e1,hr) in TR[n]:
        g_=np.ones(W,bool)
        for lo,hi in hr:g_&=~((d>=lo)&(d<=hi))
        t[(yy>=c0+(e0-c0)*u)&(yy<=c1+(e1-c1)*u)&g_]=255
    ta=cv2.resize(yumusak(t,3),(W//2,H//2),interpolation=cv2.INTER_AREA);Image.fromarray(np.dstack([ta*0+255]*3+[ta])).save(f'{OUT}/{n}t.webp',quality=60,method=6,alpha_quality=60)
    # --- süs ışıkları
    isik=[]
    if n in(1,4,5):
        br=((hsv[...,2]>225)&(hsv[...,1]>35)).astype(np.uint8);br[:150]=0;br[zy-30:850]=0;c,l2,s2,ce=cv2.connectedComponentsWithStats(br)
        for i in range(1,c):
            if 14<s2[i,4]<130 and max(s2[i,2],s2[i,3])<18:
                b,gg,rr=[int(a) for a in im[int(ce[i][1]),int(ce[i][0])]];isik.append([round(ce[i][0]),round(ce[i][1]),'#%02x%02x%02x'%(rr,gg,b)])
        isik=isik[::max(1,len(isik)//70)]
    im,rz=ruzgar(n,im)
    # --- üste gökyüzü
    ust=yumusak(im[:3].mean(0,keepdims=True).astype(np.float32),60)[0];ek=np.zeros((UST,W,3),np.float32)
    for y in range(UST):
        d=UST-y;a=max(0,1-d/16)**1.5;ek[y]=im[min(d,40)]*a+ust*(1-a)*(1-.28*d/UST)
    if n not in(2,8):
        r=np.random.default_rng(n)
        for _ in range(46 if n in(1,4,5) else 16):
            cv2.circle(ek,(int(r.integers(W)),int(r.integers(14,UST-10))),int(r.integers(1,4)) if n in(1,4,5) else 1,(255,235,215) if n in(1,4,5) else (200,180,170),-1,cv2.LINE_AA)
    son=np.vstack([ek.clip(0,255).astype(np.uint8),im]);Image.fromarray(cv2.cvtColor(son,cv2.COLOR_BGR2RGB)).save(f'{OUT}/{n}.webp',quality=88,method=6)
    NP=P(N[n]);mx=(NP[1][0]+NP[3][0])/2;my=(NP[1][1]+NP[3][1])/2
    return n,dict(m=[mx,my],bar=BAR[n],n=[round(v) for q_ in NP for v in q_],isik=isik,rz=rz)
from multiprocessing import Pool
with Pool(4) as o:veri=dict(o.map(yap,K))
open(f'{OUT}/../ruzgar.js','w').write('// araclar/saha.py üretir: rüzgârda oynayan parçalar (t tür, x y w h yer, a atlas, u üst kenar, c palmiye göbeği, s direk yönü)\nconst RZ='+json.dumps({k:v.pop('rz') for k,v in veri.items()},separators=(',',':'))+';\n')
json.dump(veri,open(f'{sys.argv[3] if len(sys.argv)>3 else 'veri.json'}','w'),separators=(',',':'))
