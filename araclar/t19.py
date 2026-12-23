from t import *
import sys,json
# argüman: çıktı adı, çiftler "karakterIndeksi:aks1+aks2" ...
JS='''([L,kol,s])=>{document.getElementById('zz')?.remove();const D=document.createElement('canvas');D.id='zz';D.width=1720;D.height=1300;D.style.cssText='position:fixed;inset:0;z-index:99;width:1720px;height:1300px';document.body.append(D);const c=D.getContext('2d');c.fillStyle='#4a7a5a';c.fillRect(0,0,1720,1300);const N=Object.keys(RES);const by={};N.forEach(k=>by[RES[k].n]=k);L.forEach(([i,ns],j)=>{const eq={};ns.forEach(n=>eq[RES[by[n]].yer]=by[n]);const w=1720/kol;drawChar(c,i,w*.5+(j%kol)*w,(j/kol|0)*(430*s/1.2)+430*s/1.2-14,s,1,{eq},1)})}'''
async def f(p):
    await p.evaluate("()=>{for(const k in RES)hazir_(RES[k]);CH.forEach((_,i)=>{sprite(i);maske(i)})}");await p.wait_for_timeout(3500)
    for ad,kol,s,L in json.load(open('t19.json')):
        await p.evaluate(JS,[L,kol,s]);await p.screenshot(path=f'z_{ad}.jpg',type='jpeg',quality=86)
asyncio.run(go(f,1720,1300))
