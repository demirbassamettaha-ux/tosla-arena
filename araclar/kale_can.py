"""Kale canlandırması: hareketli parçaları (alev, bayrak, fener, yaprak, kanat...) kale resminden ayırır.
Kullanım: python3 araclar/kale_can.py <özgün k klasörü> [no ...]   — özgün: git'te 7b5ff83 `site/k` (işlenmemiş a/o resimleri)
Çıktı: site/k/<q>a|o.webp (parçasız), <q>p.webp (parça karesi atlası), <q>i.webp (ışıyan yerler, yarım boy: sol a, sağ o)
ve data.js içinde `const KALECAN=...` satırı. Koordinatlar 600x840 resim pikselidir."""
import sys,json,os,re
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates,gaussian_filter as gf,binary_dilation as gen,binary_erosion as asi,binary_closing as kap,label
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));H,W=840,600;Y,X=np.mgrid[0:H,0:W].astype(float);T=2*np.pi;
yes=lambda r,g,b:(g>r+12)&(g>b+25)
kir=lambda r,g,b:(r>95)&(r>g*2.1)&(r>b*1.8)
# tür: alev / bayrak / yaprak (kare kare) · don (dönen, sallanan katı parça)
P={
1:[dict(t='bayrak',p=[(98,278),(140,280),(212,250),(224,300),(208,345),(180,378),(140,380),(110,352),(98,318)],r=kir,a=3.5,y0=290),
   dict(t='bayrak',p=[(300,240),(414,255),(420,392),(398,396),(340,355),(306,325)],r=kir,a=3.5,y0=275,f=.4)],
2:[dict(t='don',p=[(30,308),(100,308),(104,333),(140,372),(140,412),(112,455),(97,470),(94,482),(80,510),(46,510),(43,482),(28,470),(0,432),(0,352),(28,335)],m=(62,284),g=3.2,d=3.1,dol=1),
   dict(t='don',p=[(438,300),(497,300),(502,324),(538,358),(538,397),(507,437),(492,447),(484,494),(460,494),(456,449),(438,442),(401,402),(401,348),(438,322)],m=(470,278),g=3.2,d=2.7,f=.5,dol=1),
   dict(t='bayrak',p=[(155,304),(200,302),(200,345),(182,382),(164,378),(156,342)],a=4,y0=304),
   dict(t='bayrak',p=[(368,302),(400,300),(401,345),(396,372),(376,348)],a=3,y0=302,f=.5)],
5:[dict(t='alev',p=[(0,40),(86,40),(112,108),(132,150),(132,204),(0,204)],hrc=yes),
   dict(t='alev',p=[(378,185),(398,105),(445,55),(492,105),(516,190),(508,204),(383,204)],f=.45),
   dict(t='yaprak',p=[(78,45),(215,45),(215,204),(100,204),(110,120)],r=yes,m=(140,208),R=150,g=4),
   dict(t='yaprak',p=[(228,98),(388,98),(388,204),(228,204)],r=yes,m=(306,210),R=110,g=5,f=.4)],
8:[dict(t='alev',p=[(8,16),(152,16),(152,150),(148,226),(140,236),(8,240)]),
   dict(t='alev',p=[(364,16),(484,30),(484,213),(399,213),(388,184),(383,140),(368,100)],f=.45)],
9:[dict(t='bayrak',p=[(64,330),(156,326),(157,532),(112,616),(66,536)],a=7,y0=345,dol=1),
   dict(t='bayrak',p=[(406,326),(499,322),(500,524),(452,598),(406,524)],a=7,y0=340,f=.35,dol=1),
   dict(t='bayrak',p=[(150,275),(190,302),(330,312),(422,268),(405,352),(332,410),(270,420),(208,406),(166,352)],r=kir,a=4,y0=305,f=.6)],
11:[dict(t='bayrak',p=[(220,302),(372,302),(374,428),(306,482),(218,432)],a=11,y0=302)],
14:[dict(t='don',p=[(-4,92),(40,115),(100,165),(149,208),(146,262),(132,288),(92,287),(56,264),(10,202)],m=(122,284),g=6,d=1.9),
    dict(t='don',p=[(480,56),(494,90),(489,150),(464,207),(432,252),(402,238),(388,182),(391,163),(428,136)],m=(430,250),g=-6,d=1.9),
    dict(t='yuz',p=[(156,82),(366,82),(366,186),(156,188)],g=7,d=3.4),
    dict(t='bayrak',p=[(62,350),(194,350),(194,568),(130,640),(62,574)],a=8,y0=372,dol=1),
    dict(t='bayrak',p=[(384,318),(494,314),(496,538),(450,600),(385,536)],a=8,y0=338,f=.4,dol=1)],
15:[dict(t='don',p=[(24,310),(92,310),(97,334),(128,368),(130,452),(102,497),(74,525),(24,523),(18,502),(0,472),(0,378),(26,335)],m=(56,284),g=3.4,d=3.2,dol=1),
    dict(t='don',p=[(463,303),(522,303),(527,324),(552,358),(552,442),(524,503),(468,503),(460,482),(434,447),(434,358),(460,325)],m=(491,278),g=3.4,d=2.8,f=.5,dol=1)],
16:[dict(t='alev',p=[(6,40),(152,40),(157,230),(130,206),(100,200),(80,202),(45,220),(22,260),(6,250)]),
    dict(t='alev',p=[(362,0),(480,0),(504,180),(494,206),(470,183),(430,179),(390,186),(370,205),(360,190)],f=.45),
    dict(t='alev',p=[(220,178),(312,178),(312,222),(220,226)],f=.7,k=.7)],
18:[dict(t='don',p=[(108,362),(130,370),(214,530),(208,566),(12,582),(6,566),(94,376)],m=(110,376),g=2.2,d=2.6,dol=1)],
19:[dict(t='yaprak',p=[(0,10),(220,10),(220,345),(0,345)],r=yes,m=(92,142),R=150,g=5),
    dict(t='yaprak',p=[(328,76),(516,76),(516,290),(328,290)],r=yes,m=(412,162),R=120,g=5.5,f=.4)],
22:[dict(t='bayrak',p=[(-2,326),(150,322),(150,568),(62,644),(-2,580)],a=9,y0=345,dol=1),
    dict(t='bayrak',p=[(352,292),(500,290),(500,508),(428,576),(352,508)],a=9,y0=312,f=.4,dol=1)],
24:[dict(t='bayrak',p=[(116,262),(404,256),(404,368),(250,390),(126,402),(116,320)],a=10,y0=262,dol=1,yat=1)],
25:[dict(t='alev',p=[(10,50),(192,50),(192,200),(178,209),(20,209),(8,200)]),
    dict(t='alev',p=[(352,50),(522,50),(522,200),(510,209),(366,209)],f=.45)],
29:[dict(t='yaprak',p=[(0,105),(165,105),(165,360),(0,360)],r=yes,m=(66,206),R=125,g=5.5),
    dict(t='yaprak',p=[(312,70),(502,70),(502,305),(312,305)],r=yes,m=(406,182),R=120,g=5.5,f=.4)],
}
TOP={7:(260,180,90),17:(278,237,94),27:(264,213,87)}
# ışıyan renkler
camg=lambda r,g,b:np.clip((np.minimum(g,b)-r-55)/70,0,1)*np.clip((b-150)/60,0,1)
lav=lambda r,g,b:np.clip((r-185)/45,0,1)*np.clip((r-b-95)/60,0,1)*np.clip((g-70)/50,0,1)
mor=lambda r,g,b:np.clip((np.maximum(b,r)-g-75)/60,0,1)*np.clip((b-150)/50,0,1)
sari=lambda r,g,b:np.clip((g-150)/40,0,1)*np.clip((r-215)/25,0,1)*np.clip((g-b-60)/50,0,1)
buz=lambda r,g,b:np.clip((b-205)/35,0,1)*np.clip((b-r-12)/50,0,1)
I={0:camg,3:buz,4:lav,6:lambda r,g,b:np.maximum(np.maximum(camg(r,g,b),mor(r,g,b)),sari(r,g,b)),10:camg,12:buz,13:lav,16:mor,23:camg,26:sari,28:mor}
def maske(q):
    m=Image.new('L',(W*2,H*2));ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in q['p']],fill=255);return np.asarray(m.resize((W,H),Image.LANCZOS)).astype(float)/255
def alan(q,f,B):
    """t anındaki kayma: dx,dy (piksel), parlaklık"""
    x0,y0,x1,y1=B;f=f+(0 if q['t']=='yaprak' else T*q.get('f',0))
    if q['t']=='alev':
        h=np.clip((y1-Y)/(y1-y0),0,1);w=(x1-x0)*.5;u=(X-(x0+x1)/2)/w;k=q.get('k',1)
        dx=w*k*h**1.15*(.17*np.sin(f-5.2*h*1.2+u)+.11*np.sin(2*f-9.5*h-u*1.6+1)+.05*np.sin(3*f-15*h+2*u))
        dy=(y1-y0)*k*h**1.1*(.075*np.sin(2*f+3.1*u-3*h)+.055*np.sin(3*f-4.2*u+2)+.05*np.sin(f+u*2+.6))
        return dx,dy,1+.10*np.sin(2*f-7*h)+.06*np.sin(3*f+2*u)
    if q['t']=='bayrak':
        v=np.clip((Y-q['y0'])/(y1-q['y0']),0,1);u=(X-x0)/(x1-x0);A=q['a']
        if q.get('yat'):  # enine asılı bayrak: dalga yana doğru akar
            return A*.55*v*np.sin(f-5.5*u),A*.75*v**1.1*np.sin(f-6.2*u+.9)+A*.25*v*np.sin(2*f-9*u),1+v**.6*.3*np.sin(f-6.2*u-.5)
        dx=A*v**1.25*np.sin(f-3.1*v)+.32*A*v*np.sin(2*f-5.5*v+1);dy=.28*A*v*np.sin(f-3*v+2.4*u+.7)
        return dx,dy,1+v**.6*.17*np.sin(f-4.4*v+3.8*u+.8)
    if q['t']=='yaprak':
        cx,cy=q['m'];r=np.hypot(X-cx,Y-cy);a=np.arctan2(Y-cy,X-cx);s=np.cos(f);g=np.radians(q['g'])*np.clip(r/q['R'],0,1.2)**1.15*(.4+.6*np.clip((cy-Y)/q['R']*1.6+.55,0,1))*(s*(1+.3*np.cos(a*2+.6))+.4*(2*s*s-1)*np.sin(a*3+1))
        return -(Y-cy)*g,(X-cx)*g,np.ones_like(X)
def yap(q,D):
    F={t:np.asarray(Image.open(f'{D}/{q}{t}.webp').convert('RGBA')).astype(float) for t in 'ao'}
    for t in F:F[t][:,:,:3]*=F[t][:,:,3:]/255
    can={};L=[];kup=[]
    if q in TOP:
        cx,cy,R=TOP[q];ust=F['o']+F['a']*(1-F['o'][:,:,3:]/255);m=np.clip(R-np.hypot(X-cx,Y-cy)+.5,0,1);k=ust*m[...,None]
        g=k[:,:,:3];d_=(g[:,:,1]>g[:,:,0]+4);g[d_]=g[d_].max(1,keepdims=True)  # çimden vuran yeşil dönmesin
        x0,y0,n=int(cx-R-2),int(cy-R-2),int(2*R+4);kup.append(([k[y0:y0+n,x0:x0+n]],1));L.append(dict(t=3,x=x0,y=y0,w=n,h=n,m=[cx,cy],r=R,d=7,o=1 if F['o'][int(cy),int(cx),3]>200 else 0))
    for q_ in P.get(q,[]):
        ust=lambda a,b:a+b*(1-a[:,:,3:]/255)
        tum=ust(F['o'],F['a']);al=np.maximum(tum[:,:,3:],1)/255;r,g,b=[tum[:,:,i]/al[:,:,0] for i in range(3)];dolu=tum[:,:,3]>40
        m=maske(q_)
        if 'r' in q_:
            z=q_['r'](r,g,b)&dolu&(m>.5);z=kap(z,iterations=3);lb,n=label(z);sz=np.bincount(lb.ravel());sz[0]=0;z=np.isin(lb,np.where(sz>250)[0]);z=gen(z,iterations=1)
            cev=gen(z,iterations=6)&((r+g+b<150)|(tum[:,:,3]<235));z=gen(z|cev,iterations=1)&(m>.5)|z;m=np.minimum(gf(z.astype(float),.8),1)
        if 'hrc' in q_:
            z=gen(q_['hrc'](r,g,b)&dolu,iterations=5);m=m*(1-gf(z.astype(float),.8))
        ys,xs=np.where((m>.3)&(tum[:,:,3]>12))
        B=(xs.min(),ys.min(),xs.max(),ys.max())
        cut=tum*m[...,None]
        # en çok ne kadar oynar: oynayan yerde alttaki resim tümden silinir, oynamayan yerde pay bırakılır
        if q_['t'] in('don','yuz'):
            en=np.full((H,W),9.) if q_['t']=='yuz' else np.hypot(X-q_['m'][0],Y-q_['m'][1])*np.radians(abs(q_['g']))
        else:en=np.max([np.hypot(*alan(q_,T*i/12,B)[:2]) for i in range(12)],0)
        sil=np.where(en>(1.6 if q_['t']=='yaprak' else .9),gf(gen(m>.12,iterations=2).astype(float),.6),gf(asi(m>.9,iterations=4).astype(float),.8))
        kat='o' if (F['o'][:,:,3]*m).sum()>=(F['a'][:,:,3]*m).sum() else 'a'
        for t in 'ao':
            a=F[t]
            if q_.get('dol'):
                # arkadaki direk: silinen sütun, hemen altındaki pikselle yukarı doğru doldurulur
                s=sil>.02;d=a.copy()
                for x in range(max(0,B[0]-6),min(W,B[2]+7)):
                    c=np.where(s[:,x])[0]
                    if len(c) and c.max()+3<H:
                        k=a[c.max()+2,x]
                        ust_=a[max(0,c.min()-2),x]
                        if k[3]>200:d[c,x]=k*.94
                F[t]=a*(1-sil[...,None])+d*sil[...,None]*(1 if q_.get('dol') else 0)
                ic=(sil>.02)&(d[:,:,3]==a[:,:,3])&(np.abs(d-a).sum(2)==0)
                F[t][ic]=(a*(1-sil[...,None]))[ic]
            else:F[t]=a*(1-sil[...,None])
            # kesimden artan kıymıklar: parçanın çevresinde tek başına kalan küçük lekeler ve ince çizgiler silinir
            yak=gen(m>.12,iterations=16)&(en>.9);dl=F[t][:,:,3]>14;lb,n=label(dl);sz=np.bincount(lb.ravel());sz[0]=0;yk=np.where((sz>0)&(sz<700))[0];ince=dl&~gen(asi(dl,iterations=2),iterations=3)
            z=yak&(np.isin(lb,yk)|ince|(~dl));F[t]*=1-gf(z.astype(float),.5)[...,None]*(z|~dl)[...,None]
        if q_['t'] in('don','yuz'):
            x0,y0,x1,y1=max(0,B[0]-3),max(0,B[1]-3),min(W,B[2]+4),min(H,B[3]+4);kup.append(([cut[y0:y1,x0:x1]],1));e=dict(t=1 if q_['t']=='don' else 2,x=x0,y=y0,w=x1-x0,h=y1-y0,g=q_['g'],d=q_['d'],f=q_.get('f',0))
            if 'm' in q_:e['m']=list(q_['m'])
        else:
            N={'alev':16,'bayrak':20,'yaprak':13}[q_['t']];pay=int(en[m>.2].max()+5);x0,y0,x1,y1=B[0]-pay,B[1]-pay,B[2]+pay,B[3]+pay
            yy,xx=np.mgrid[y0:y1,x0:x1].astype(float);K=[]
            pd=60;gk=np.pad(cut,((pd,pd),(pd,pd),(0,0)));pr=[None]*N
            for i in range(N):
                dx,dy,pk=alan(q_,np.pi*i/(N-1) if q_['t']=='yaprak' else T*i/N,B)
                D_=[np.pad(z,pd,mode='edge')[y0+pd:y1+pd,x0+pd:x1+pd] for z in(dx,dy,pk)]
                k=np.stack([map_coordinates(gk[:,:,c],[yy-D_[1]+pd,xx-D_[0]+pd],order=1,mode='constant') for c in range(4)],2);k[:,:,:3]*=D_[2][...,None];k[:,:,:3]=np.minimum(k[:,:,:3],k[:,:,3:]);K.append(k)
            kup.append((K,N));e=dict(t=0,x=x0,y=y0,w=x1-x0,h=y1-y0,n=N,d={'alev':1.05,'bayrak':2.3,'yaprak':3}[q_['t']])
            if q_['t']=='alev':e['a']=1
            if q_['t']=='yaprak':e['g']=1;e['f']=q_.get('f',0)
        e['o']=1 if kat=='o' else 0;L.append(e)
    def yaz(ad,a,kal):
        al=np.maximum(a[:,:,3:],1e-3)/255;b=a.copy();b[:,:,:3]=a[:,:,:3]/al;Image.fromarray(np.clip(b,0,255).round().astype('uint8'),'RGBA').save(f'{KOK}/site/k/{q}{ad}.webp',quality=kal,alpha_quality=90,method=6)
    if L:
        # atlas: her parça bir ızgara, ızgaralar alt alta
        kucuk=[];gen_=0;boy=0
        for (K,N),e in zip(kup,L):
            o=1 if N==1 else .8 if e.get('a') or e.get('g') else .72;w,h=max(2,round(e['w']*o)),max(2,round(e['h']*o));kr=[]
            for k in K:kr.append(np.stack([np.asarray(Image.fromarray(k[:,:,c].astype('float32')).resize((w,h),Image.LANCZOS)) for c in range(4)],2))
            c=min(N,max(1,int(1400//(w+6))));e['a_']=(w,h,c,N);kucuk.append(kr)
        for e in L:
            w,h,c,N=e.pop('a_');e['s']=[3,boy+3,w,h];e['c']=c;gen_=max(gen_,c*(w+6));boy+=(h+6)*-(-N//c)
        A=np.zeros((boy,gen_,4))
        for kr,e in zip(kucuk,L):
            for i,k in enumerate(kr):
                x=e['s'][0]+i%e['c']*(e['s'][2]+6);y=e['s'][1]+i//e['c']*(e['s'][3]+6);A[y:y+k.shape[0],x:x+k.shape[1]]=np.clip(k,0,255)
        yaz('p',A,82);can['p']=L
        for t in 'ao':yaz(t,F[t],88)
    if q in I:
        A=np.zeros((420,600,4))
        for j,t in enumerate('ao'):
            a=F[t];al=np.maximum(a[:,:,3:],1)/255;r,g,b=[a[:,:,i]/al[:,:,0] for i in range(3)];m=gf(I[q](r,g,b)*(a[:,:,3]/255),1.1)
            k=a.copy();k[:,:,3]=255*al[:,:,0];k*=m[...,None];A[:,j*300:j*300+300]=k.reshape(420,2,300,2,4).mean((1,3))
        yaz('i',A,80);can['i']=1
    return can
if __name__=='__main__':
    D=sys.argv[1];sec=[int(x) for x in sys.argv[2:]] or sorted(set(P)|set(I)|set(TOP))
    p=f'{KOK}/site/data.js';s=open(p,encoding='utf8').read();m=re.search(r'const KALECAN=(\{.*\});\n',s);V=json.loads(m[1]) if m else {}
    for q in sec:
        V[str(q)]=yap(q,D);print(q,{t:os.path.getsize(f'{KOK}/site/k/{q}{t}.webp')//1024 for t in 'aopi' if os.path.exists(f'{KOK}/site/k/{q}{t}.webp')},flush=True)
    if len(sys.argv)>2 and os.environ.get('PARCA'):json.dump({str(q):V[str(q)] for q in sec},open(os.environ['PARCA'],'w'),default=int);sys.exit()
    t='const KALECAN='+json.dumps(V,separators=(',',':'),default=int)+';\n'
    if m:s=s.replace(m[0],t)
    else:s=s.replace('// kale30 son\n','// kale30 son\n// araclar/kale_can.py üretir: hareketli kale parçaları (k/<q>p) ve ışıyan yerler (k/<q>i)\n'+t)
    open(p,'w',encoding='utf8').write(s)
