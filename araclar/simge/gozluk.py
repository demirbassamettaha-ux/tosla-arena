"""Gözlük resimlerini oyuna koyar: python3 araclar/simge/gozluk.py <ham klasörü>
ham klasörü simge.cjs + gozluk.cjs çıktısıdır (1380 px). a/<n>.webp yazılır, cam sınırları site/gozluk.js içindeki GZP satırına, oturma noktaları gfx.js RES'e basılır."""
import sys, re, json, math, pathlib
from PIL import Image
H = pathlib.Path(sys.argv[1]); S = pathlib.Path(__file__).resolve().parents[2] / 'site'
AD = json.loads((pathlib.Path(__file__).parent / 'gozluk.json').read_text('utf8'))
P, R = {}, []
for n, y, q, id_, ad in AD:
    m = Image.open(H / f'g{n}.png').convert('RGBA'); K = m.width // 345; k = m.resize((345, 345), Image.BOX if K < 2 else Image.LANCZOS)
    b = k.getbbox(); ust, alt = max(0, b[1] - 3), min(345, b[3] + 3)
    px = k.load()
    for x in range(40):  # sap sola doğru silinir
        for j in range(345):
            r = px[x, j]; px[x, j] = (*r[:3], round(r[3] * (x / 40) ** 1.2))
    k.crop((0, ust, 345, alt)).save(S / f'a/{n}.webp', quality=92, method=6)
    M = Image.open(H / f'g{n}_m.png').convert('RGBA'); W = M.width; g = Image.composite(M.convert('L'), Image.new('L', M.size), M.getchannel('A')).load(); s = 345 / W
    dolu = lambda x, y_: 0 <= x < W and 0 <= y_ < W and g[x, y_] > 120
    tek = n in (170, 171, 173); L = []
    for a, c in ([(0, W)] if tek else [(0, round(W * 228 / 345)), (round(W * 228 / 345), W)]):
        N = [(x, j) for x in range(a, c, 4) for j in range(0, W, 4) if dolu(x, j)]
        x0, x1 = min(p[0] for p in N), max(p[0] for p in N); poly = []
        if tek:
            U, A = [], []
            for i in range(19):
                x = round(x0 + (x1 - x0) * (.5 - .5 * math.cos(math.pi * i / 18)) * .996 + 2); q_ = [j for j in range(W) if dolu(x, j)]
                if q_: U.append((x, q_[0])); A.append((x, q_[-1]))
            poly = U + A[::-1]
        else:
            cx, cy = sum(p[0] for p in N) / len(N), sum(p[1] for p in N) / len(N)
            for i in range(30):
                u = i / 30 * math.tau - math.pi / 2; l = 0
                for t in range(0, W // 3, 2):
                    if not dolu(round(cx + math.cos(u) * t), round(cy + math.sin(u) * t)):
                        if t > 40: break  # yandaki cama geçme
                    else: l = t
                poly.append((cx + math.cos(u) * l, cy + math.sin(u) * l))
        L.append([v for x, j in poly for v in (round(x * s, 1), round(j * s - ust, 1))])
    P[n] = L; cy = round(172.5 - ust, 1)
    R.append(f" acc_{id_}:R_({n},'g',{{b:[173.9,{cy},283.5,{cy}],f:1,d:[0,0]}}),"); print(n, alt - ust, cy, [len(l) // 2 for l in L])
f = S / 'gozluk.js'; t = f.read_text('utf8'); t = re.sub(r'const GZP=.*', lambda _: 'const GZP=' + json.dumps(P, separators=(',', ':')) + ';', t, count=1); f.write_text(t, 'utf8')
f = S / 'gfx.js'; t = f.read_text('utf8'); t = re.sub(r"\n acc_\w+:R_\((?:16[6-9]|17[0-5]),'g'.*", '', t); i = t.index(" acc_toz_gozlugu:R_(82"); f.write_text(t[:i] + '\n'.join(R) + '\n' + t[i:], 'utf8')
