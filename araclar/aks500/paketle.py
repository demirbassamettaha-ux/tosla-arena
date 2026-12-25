"""500 aksesuarı oyuna koyar: python3 paketle.py <ham klasörü> [tablo] (tablo: resim yazma)
cizim.cjs çıktısını kırpar, a/<n>.webp ve ön katmanı a/<n>f.webp yazar; oturma noktaları, eklemler, cam sınırları site/aks500.js içindeki AK5 satırına gider.
Satır: [n, yer, tema, model, id, sayılar...] — düzeni aks500.js okur. Mağaza satırları ekonomi.py ile eklenir."""
import sys, json, math, pathlib, subprocess, re
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage
H = pathlib.Path(sys.argv[1]); B = pathlib.Path(__file__).resolve().parent; S = B.parents[1] / 'site'
BIR = dict(h=112, s=128, t=112, y=116, g=128)  # bitmiş resimde bir parça biriminin pikseli
ONLU = {'tac', 'hale', 'bant', 'diadem'}
def kucult(a, w, h):  # saydamlıkla çarpılmış ortalama
    f = a.astype(np.float32) / 255; f[..., :3] *= f[..., 3:]
    k = [np.asarray(Image.fromarray(f[..., i]).resize((w, h), Image.LANCZOS if w * 1.2 < a.shape[1] else Image.BICUBIC)) for i in range(4)]
    k = np.clip(np.stack(k, -1), 0, 1); al = k[..., 3:]; k[..., :3] = np.where(al > .002, k[..., :3] / np.maximum(al, .002), 0); return Image.fromarray((np.clip(k, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
def cam(m, W, H_):  # cam maskesi -> sınır çokgenleri (en çok iki cam)
    et, n = ndimage.label(ndimage.binary_closing(m, iterations=3)); a = ndimage.sum(m, et, range(1, n + 1)); L = []
    for k in sorted(sorted(range(n), key=lambda k: -a[k])[:2]):
        if a[k] < .12 * max(a): continue
        ys, xs = np.nonzero(et == k + 1); cx, cy = xs.mean(), ys.mean(); q = et == k + 1; P = []
        if (xs.max() - xs.min()) > 1.9 * (ys.max() - ys.min()):
            u, v = [], []
            for i in range(17):
                x = round(xs.min() + (xs.max() - xs.min()) * (.5 - .5 * math.cos(math.pi * i / 16))); j = np.nonzero(q[:, x])[0]
                if len(j): u.append((x, j[0])); v.append((x, j[-1]))
            P = u + v[::-1]
        else:
            for i in range(26):
                t = i / 26 * math.tau; r = np.arange(0, W); X = np.clip((cx + np.cos(t) * r).astype(int), 0, W - 1); Y = np.clip((cy + np.sin(t) * r).astype(int), 0, H_ - 1); j = np.nonzero(q[Y, X])[0]; l = j.max() if len(j) else 0
                P.append((cx + math.cos(t) * l, cy + math.sin(t) * l))
        L.append((cx, P))
    L.sort(key=lambda q: q[0]); return [p for _, p in L]
def is_(p):
    n, y, mk = p['n'], p['y'], p['mk']
    j = json.loads((H / f'{n}.json').read_text()); a = np.asarray(Image.open(H / f'{n}.png').convert('RGBA')); m = np.asarray(Image.open(H / f'{n}m.png').convert('RGBA')); N = a.shape[0]
    k = BIR[y] / (j['s'] * N / 2.64)
    ys, xs = np.nonzero(a[..., 3] > 0); pay = 5; x0, x1, y0, y1 = max(0, xs.min() - pay), min(N, xs.max() + pay + 1), max(0, ys.min() - pay), min(N, ys.max() + pay + 1)
    W, Hh = max(8, round((x1 - x0) * k)), max(8, round((y1 - y0) * k)); kes = a[y0:y1, x0:x1]; fx, fy = W / (x1 - x0), Hh / (y1 - y0)
    F = lambda q: [round((q[0] * N - x0) * fx, 1), round((q[1] * N - y0) * fy, 1)]
    r = dict(n=n, w=W, h=Hh); im = kucult(kes, W, Hh)
    if y == 'g':  # sap sola doğru silinir
        g = np.asarray(im).copy(); q = np.clip(np.arange(W) / 40, 0, 1) ** 1.2
        if mk not in ('monokl',): g[..., 3] = (g[..., 3] * q[None, :]).astype(np.uint8)
        im = Image.fromarray(g, 'RGBA'); r['c'] = [[round(float(v), 1) for q_ in P for v in F((q_[0] / N, q_[1] / N))] for P in cam(m[..., 0] > 120, N, N)]
    c_ = S / f'a/{n}.webp'; yaz = 'tablo' not in sys.argv and not (c_.exists() and c_.stat().st_mtime > (H / f'{n}.png').stat().st_mtime)  # değişmeyen resim yeniden yazılmaz
    if yaz: im.save(S / f'a/{n}.webp', quality=88, method=5)
    on = y in 'sy' or mk in ONLU
    if on:
        ic = m[..., 3] > 120; onm = ic & (m[..., 1] > 120)
        if not onm.any(): onm = ic
        ind = ndimage.distance_transform_edt(~ic, return_distances=False, return_indices=True); o = onm[ind[0], ind[1]]
        f = kes.copy(); f[..., 3] = f[..., 3] * o[y0:y1, x0:x1]
        if yaz: kucult(f, W, Hh).save(S / f'a/{n}f.webp', quality=88, method=5)
        r['o'] = 1
    for t in ('sol', 'sag', 'kok', 'to', 'bu', 'nk', 'gs', 'gg', 'sx'):
        if t in j: r[t] = F(j[t])
    r['ek'] = [[*[round(v) for v in F(e[:2]) + F(e[2:4])], round(e[4] * N * fx), e[5], e[6]] for e in j['ek']]
    return r
if __name__ == '__main__':
    P = json.loads(subprocess.check_output(['node', '-e', "const{P}=require('./liste.cjs');console.log(JSON.stringify(P.map(({o,...p})=>({...p,kek:o.kek,bas:o.bas,dus:o.dus,tek:o.tek,ip:o.ip}))))"], cwd=B))
    P = [p for p in P if (H / f"{p['n']}.json").exists()]; subprocess.run(['node', 'noktalar.cjs', str(H)], cwd=B, check=True)
    with Pool(4) as h: R = h.map(is_, P, 6)
    T = []
    for p, r in zip(P, R):
        y = p['y']; q = [p['n'], y, p['t'], p['mk'], r['w'], r['h']]
        if y == 'h': q += [r['sol'] + r['sag'], r.get('o', 0), p.get('bas', 0) or 0, r['ek'], r.get('nk', 0)]
        if y == 's': q += [r['to'] + r['bu'], p.get('dus', 0) or 0, r['ek']]
        if y == 't': q += [r['kok'], p['kek']]
        if y == 'y': q += [r['sol'] + r['sag'], r['ek']]
        if y == 'g': q += [r['gs'] + r['gg'], r['sx'][0], r['c']]
        T.append(q)
    f = S / 'aks500.js'; t = f.read_text('utf8'); t = re.sub(r'const AK5=.*', lambda _: 'const AK5=' + json.dumps(T, separators=(',', ':')) + ';', t, count=1); f.write_text(t, 'utf8')
    b = sum((S / f'a/{q[0]}{e}.webp').stat().st_size for q in T for e in ('', 'f') if (S / f'a/{q[0]}{e}.webp').exists()); print(len(T), 'parça', round(b / 1e6, 1), 'MB')
