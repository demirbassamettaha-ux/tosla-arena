# Son elle düzeltmeler (s0 → s)
import numpy as np,cv2,shutil
from PIL import Image
ac=lambda n:np.array(Image.open(f's0/{100+n}.png').convert('RGBA'))
def yaz(n,a):Image.fromarray(a).save(f's/{100+n}.png')
def pol(P):
    z=np.zeros((636,512),np.uint8);cv2.fillPoly(z,[np.int32(P)],255,cv2.LINE_AA);return cv2.GaussianBlur(z,(0,0),1)/255.
def sil(a,P):a[...,3]=(a[...,3]*(1-pol(P))).astype(np.uint8);return a
a=sil(ac(8),[(396,600),(396,590),(430,590),(430,612),(396,610)]);yaz(8,a)
a=sil(ac(55),[(132,600),(170,603),(206,606),(206,634),(132,634)]);yaz(55,a)
z=lambda q:[((x-1000)/1.473,300+y/1.473) for x,y in q];a=sil(ac(12),z([(1080,350),(1108,351),(1146,363),(1176,340),(1192,372),(1190,425),(1186,462),(1080,462)]));a=sil(a,z([(1080,100),(1236,100),(1232,124),(1190,134),(1110,160),(1090,172)]));yaz(12,a)
a=ac(75);z=lambda q:[(x/1.833+30,y/1.833+400) for x,y in q];P=pol(z([(168,240),(205,235),(262,215),(330,320),(352,330),(356,395),(300,392),(200,366),(170,340)]));f=a[...,:3].astype(np.float32);L=f.mean(2);sat=f.max(2)-f.min(2);w=P*((sat<70)|(L<60))*(L>50)
kv=np.stack([np.clip(L*.62+22,0,255),np.clip(L*.40+12,0,255),np.clip(L*.26+8,0,255)],2);a[...,:3]=(f*(1-w[...,None])+kv*w[...,None]).astype(np.uint8);al=a[...,3];kp=cv2.morphologyEx(al,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));dol=(P>.5)&(al<200)&(kp>200)
ip=cv2.inpaint(a[...,:3],dol.astype(np.uint8)*255,5,cv2.INPAINT_TELEA);a[dol,:3]=ip[dol];a[...,3]=np.where(P>.5,np.maximum(al,kp),al);yaz(75,a)
