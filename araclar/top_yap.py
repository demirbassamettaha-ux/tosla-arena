"""Top görünümlerini çizer: python3 araclar/top_yap.py [no ...]   (numpy, scipy, pillow)
site/tp/<no>.webp : N karelik desen (ışıksız; oyunda topla döner, ışık üstüne sabit biner). <no>h / <no>o : dönmeyen hale, topun arkası / önü."""
import sys, pathlib, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter
HED = pathlib.Path(__file__).resolve().parent.parent / 'site' / 'tp'
S, Q, R0 = 192, 2, 58 / 64            # kare, örnekleme, topun karedeki yarıçapı (gfx.js topYap ile aynı)
HS, HR = 224, .46                      # hale karesi ve içinde topun yarıçapı
SUT = {1: 1, 12: 4, 16: 4, 20: 5, 24: 6, 48: 8}
n = S * Q; g = (np.arange(n) + .5) / n * 2 - 1; X, Y = np.meshgrid(g / R0, g / R0); RR = np.hypot(X, Y)
k = np.maximum(1, RR); X, Y = X / k, Y / k; Z = np.sqrt(np.maximum(0, 1 - X * X - Y * Y)); P = np.stack([X, Y, Z], -1)
TAU = np.pi * 2; PX = 2 / n / R0
def hx(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)]) / 255
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * np.asarray(t)[..., None]
def ramp(v, *st):
    v = np.clip(v, 0, 1); K = [q[0] for q in st]; C = np.array([hx(q[1]) for q in st]); return np.stack([np.interp(v, K, C[:, i]) for i in range(3)], -1)
def don(p, ek, a):  # eksen çevresinde döndür
    i, j = [(1, 2), (2, 0), (0, 1)][ek]; q = p.copy(); c, s = np.cos(a), np.sin(a); q[..., i] = p[..., i] * c - p[..., j] * s; q[..., j] = p[..., i] * s + p[..., j] * c; return q
def gur(p, f, tohum, t=0, okt=4, hiz=1):  # döngüsü kapanan akışkan gürültü, yaklaşık -1..1
    r = np.random.default_rng(tohum); o = 0; top = 0; A = 1; q = p
    for _ in range(okt):
        for _ in range(5):
            d = r.normal(size=3); d /= np.linalg.norm(d); w = np.sin(q @ d * f + r.uniform(0, TAU) + TAU * t * r.integers(-hiz, hiz + 1)); o = o + A * w
            q = q + .16 / f * (w * A)[..., None] * r.normal(size=3) * 2
        top += A * 2.1; f *= 1.95; A *= .55
    return np.clip(o / top, -1, 1)
def nokta(N, tohum=0):
    i = np.arange(N) + .5; f = np.arccos(1 - 2 * i / N); a = np.pi * (1 + 5 ** .5) * i; p = np.stack([np.cos(a) * np.sin(f), np.sin(a) * np.sin(f), np.cos(f)], -1)
    p += np.random.default_rng(tohum).normal(size=p.shape) * .9 / N ** .5; return p / np.linalg.norm(p, axis=1)[:, None]
def hucre(p, V, w=None):  # en yakın hücre ve kenara uzaklık
    d = p @ V.T; d = d if w is None else d * w; i = np.argpartition(-d, 1, -1)[..., :2]; a = np.take_along_axis(d, i, -1); s = a[..., 0] >= a[..., 1]; no = np.where(s, i[..., 0], i[..., 1]); ik = np.where(s, i[..., 1], i[..., 0])
    ab = np.linalg.norm(V[no] - V[ik], axis=-1); return no, np.abs(a[..., 0] - a[..., 1]) / np.maximum(.2, ab)
f_ = (1 + 5 ** .5) / 2; IK = np.array([v for a in (-1, 1) for b in (-f_, f_) for v in ((0, a, b), (a, b, 0), (b, 0, a))]) / np.hypot(1, f_)
IY = np.array([IK[i] + IK[j] + IK[m] for i in range(12) for j in range(i) for m in range(j) if min(IK[i] @ IK[j], IK[i] @ IK[m], IK[j] @ IK[m]) > .4]); IY /= np.linalg.norm(IY, axis=1)[:, None]
FV = np.concatenate([IK, IY]); FW = np.r_[np.full(12, 1.0), np.full(20, 1.029)]
EG = don(don(P, 0, .5), 1, .25)
def dikis(d, w): return 1 - ss(w - PX * .6, w + PX * .6, d)
def deri(t):
    p = EG; i, d = hucre(p, FV, FW); r = np.random.default_rng(3).uniform(-1, 1, 32)[i]; b = np.where(i < 12, .3, .62) + r * .07
    c = ramp(b + gur(p, 5, 1) * .13 + gur(p, 30, 2, okt=2) * .05, (0, '#4a230f'), (.35, '#8a4a20'), (.65, '#c57a35'), (1, '#f0b566'))
    c = mix(c, hx('#f3c987'), ss(.35, .75, gur(p, 3.2, 8)) * .35); c = mix(c, hx('#ffd9a0'), dikis(np.abs(d - .052), .008) * .5)
    a = np.arctan2(p[..., 1], p[..., 0]) * 26 + p[..., 2] * 30; c = mix(c, hx('#fff0c8'), dikis(np.abs(d - .05), .013) * (np.sin(a) > .1)); return mix(c, hx('#2c1206'), dikis(d, .022))
def plaj(t):
    p = don(don(P, 0, .72), 1, .35); a = np.arctan2(p[..., 1], p[..., 0]) / TAU * 6 % 6; i = a.astype(int); C = np.array([hx(q) for q in ('#ff3b4e', '#ffffff', '#ffc927', '#ffffff', '#1fa4ff', '#ffffff')]); c = C[i]
    d = np.minimum(a % 1, 1 - a % 1) / 6 * TAU * np.hypot(p[..., 0], p[..., 1]); c = mix(c, c * .62, dikis(d, .012)); s = np.arccos(np.clip(np.abs(p[..., 2]), 0, 1)); c = mix(c, hx('#ff8a1f'), 1 - ss(.235, .25, s)); return mix(c, hx('#a8480a'), dikis(np.abs(s - .245), .016))
def basket(t):
    p = don(don(P, 2, .5), 0, .35); c = ramp(.55 + gur(p, 3, 5) * .22, (0, '#c94a0e'), (.5, '#f4781d'), (1, '#ffa040')); V = nokta(1500, 2)
    i, d = hucre(p, V); c = mix(c, hx('#b83f08'), dikis(d, .009) * .55); x, y, z = p[..., 0], p[..., 1], p[..., 2]
    L = np.minimum.reduce([np.abs(x), np.abs(y), np.abs(np.arccos(np.clip(x, -1, 1)) - .82), np.abs(np.arccos(np.clip(-x, -1, 1)) - .82)]); return mix(c, hx('#2a1016'), dikis(L, .032))
def tenis(t):
    u = np.linspace(0, TAU, 720); K = np.stack([.75 * np.cos(u) + .25 * np.cos(3 * u), .75 * np.sin(u) - .25 * np.sin(3 * u), .8660254 * np.sin(2 * u)], -1); p = don(don(P, 1, .5), 0, .5); d = np.arccos(np.clip((p @ K.T).max(-1), -1, 1))
    r = np.random.default_rng(1).normal(size=X.shape); tuy = gaussian_filter(r, (.8, 3)) * 2.4 + gaussian_filter(r.T, (3, .8)) * 2.4; c = ramp(.55 + tuy * .28 + gur(p, 4, 4) * .12, (0, '#8fbf12'), (.5, '#cdf02a'), (1, '#f2ff7a')); c = mix(c, hx('#7fa80e'), dikis(np.abs(d - .075), .014) * .8); return mix(c, hx('#fbfff0') * (1 + tuy[..., None] * .05), dikis(d, .06))
def voley(t):
    p = don(don(P, 0, .62), 1, .7); a = np.abs(p); m = a.argmax(-1); M = np.take_along_axis(a, m[..., None], -1)[..., 0]; u = np.take_along_axis(p, ((m + 1) % 3)[..., None], -1)[..., 0] / M; v = np.take_along_axis(p, ((m + 2) % 3)[..., None], -1)[..., 0] / M
    u = u + .16 * np.sin(v * 1.6); s = np.clip(((u + 1) * 1.5), 0, 2.999).astype(int); C = np.array([hx('#ffd22e'), hx('#2456e0'), hx('#ffffff')]); c = C[(s + m) % 3]
    d = np.minimum(np.abs(u + 1 / 3), np.abs(u - 1 / 3)) * M; e = np.sort(a, -1); d = np.minimum(d, (e[..., 2] - e[..., 1]) * .7); c = mix(c, c * .78, dikis(d, .05) * .6); return mix(c, hx('#121a4a'), dikis(d, .015))
def karpuz(t):
    r = np.minimum(RR, 1); a = np.arctan2(Y, X); w = gur(P, 6, 4) * .012; c = ramp((r + w) / .78, (0, '#ff5a63'), (.5, '#ff3a4c'), (1, '#ff6d78')); c = mix(c, hx('#ffb0b0'), ss(.2, .8, gur(P, 11, 6)) * .3)
    for h, N, q in ((.58, 11, 0), (.36, 6, .3)):
        for i in range(N):
            b = (i + q) / N * TAU; x, y = X * np.cos(b) + Y * np.sin(b), -X * np.sin(b) + Y * np.cos(b); d = np.hypot((x - h) / 1.7, y * (1 + (x - h) * 4)); c = mix(c, hx('#c41c32'), 1 - ss(.052, .066, d)); c = mix(c, hx('#2a1320'), 1 - ss(.038, .038 + PX, d)); c = mix(c, hx('#b48a95'), 1 - ss(.008, .016, np.hypot(x - h - .015, y + .012)))
    c = mix(c, hx('#f4ffd6'), ss(.765, .795, r + w)); c = mix(c, hx('#a8e05a'), ss(.815, .845, r)); k = ss(-.1, .1, np.sin(a * 14 + np.sin(a * 5) * 1.2)); return mix(c, mix(np.broadcast_to(hx('#2f9e3c'), c.shape), hx('#13612a'), k), ss(.855, .87, r))
def yildiz5(p, V, r):  # küre üstünde beş kollu yıldız: <0 içi
    o = np.full(X.shape, 9.)
    for v in V:
        e = np.cross(v, [0, 1, 0] if abs(v[1]) < .9 else [1, 0, 0]); e /= np.linalg.norm(e); h = np.cross(v, e); z = p @ v; x, y = p @ e, p @ h; a = np.arctan2(y, x) % (TAU / 5); a = np.abs(a - TAU / 10); q = np.hypot(x, y); d = q * np.cos(TAU / 10 - a) - r * .5 + np.abs(q * np.sin(TAU / 10 - a)) * .0
        x1, y1 = q * np.cos(a), q * np.sin(a); d = x1 * np.cos(-.95) * -1 + 0 * x1 if 0 else (x1 - r * .40) * .59 + (y1) * 0  # iç köşe yönü
        A = np.array([r * .42, 0]); B = np.array([r * np.cos(TAU / 10), r * np.sin(TAU / 10)]); N = np.array([B[1] - A[1], -(B[0] - A[0])]); N /= np.linalg.norm(N); d = (x1 - A[0]) * N[0] + (y1 - A[1]) * N[1]; o = np.where(z > .2, np.minimum(o, d), o)
    return o
def yildiz(t):
    p = EG; c = ramp(.6 + gur(p, 2.5, 4) * .2, (0, '#dfe4ff'), (1, '#ffffff')); i, d = hucre(p, IY); c = mix(c, hx('#aab2dc'), dikis(d, .012)); s = yildiz5(p, IK, .47); c = mix(c, hx('#ffc93a'), 1 - ss(.034, .034 + PX, s)); I = ramp(.5 + p[..., 1] * .5 + p[..., 0] * .2, (0, '#ff3fa0'), (.5, '#8a35ff'), (1, '#2b52ff')); return mix(c, I, 1 - ss(0, PX, s))
def disko(t):
    p = don(P, 0, .5); la = np.arcsin(np.clip(p[..., 1], -1, 1)); b = np.floor(la / np.pi * 15 + .5); N = np.maximum(3, np.round(30 * np.cos(b / 15 * np.pi))); lo = np.arctan2(p[..., 0], p[..., 2]) / TAU * N; j = np.floor(lo); no = (b * 57 + j * 13 + 5000).astype(int) % 997
    r = np.random.default_rng(4); f, h, q = r.uniform(0, 1, 997), r.uniform(0, 1, 997), r.integers(1, 3, 997); T = .5 + .5 * np.sin(TAU * (t * q[no] + f[no])); c = ramp(.15 + T * .5 + (h[no] - .5) * .35, (0, '#3b3f78'), (.4, '#8f9ad6'), (.75, '#dbe4ff'), (1, '#ffffff'))
    R_ = np.array([hx(z) for z in ('#ff4fd0', '#39d8ff', '#ffd640', '#8d5bff', '#4dffa6')])[no % 5]; c = mix(c, R_, .42 * (h[no] > .35)); c = mix(c, hx('#ffffff'), ss(.93, 1, T)); d = np.minimum(np.abs(la / np.pi * 15 + .5 - b - .5) * -1 + .5, (.5 - np.abs(lo - j - .5)) * np.cos(b / 15 * np.pi) * 1.0); return mix(c, hx('#1a1748'), dikis(d * np.pi / 15 * 1.0, .016))
def goz(t):
    a = TAU * t; ox, oy = .2 * np.sin(a), .13 * np.sin(2 * a); x, y = X - ox * np.sqrt(1 - .2), Y - oy; r = np.hypot(x, y); th = np.arctan2(y, x); c = ramp(np.minimum(RR, 1), (0, '#ffffff'), (.7, '#fff6ee'), (1, '#ffc9bd'))
    dm = np.abs(gur(P, 7, 12, okt=3)); c = mix(c, hx('#f0364a'), (1 - ss(.012, .05, dm)) * ss(.5, .95, RR) * .85); I = ramp(r / .5 + gur(np.stack([np.cos(th) * 3, np.sin(th) * 3, r * .6], -1), 5, 3, okt=3) * .22, (0, '#ffe94a'), (.4, '#a8f03a'), (.75, '#17b86a'), (1, '#07593f')); c = mix(c, I, 1 - ss(.49, .5, r)); c = mix(c, hx('#052b26'), dikis(np.abs(r - .49), .028))
    y_ = .2 + .05 * np.sin(2 * a + 1); d = np.hypot(x * (1 + 1.6 * np.abs(y / .42) ** 1.5) * 1.8, y * .55); c = mix(c, hx('#0b0a18'), 1 - ss(y_, y_ + .02, d)); return c
def lolipop(t):
    r = np.minimum(RR, 1); a = np.arctan2(Y, X); u = (a / TAU * 6 + r * 1.9) % 6; C = np.array([hx(q) for q in ('#ff3d8b', '#ffffff', '#ffb52e', '#ffffff', '#35c7ff', '#ffffff')]); c = C[u.astype(int)]; d = np.minimum(u % 1, 1 - u % 1) / 6 * TAU * r * .8; c = mix(c, c * hx('#d8a8cc'), dikis(d, .05) * .6); c = mix(c, c * .55, dikis(d, .01)); return c
def kabak(t):
    p = don(P, 0, -.35); a = np.arctan2(p[..., 0], p[..., 2]); rb = np.abs(np.sin(a * 5)); c = ramp(.2 + .75 * rb ** .6 + gur(p, 6, 3) * .08, (0, '#a8390a'), (.4, '#ee7a12'), (1, '#ffa62e')); a_ = .8 + .12 * np.sin(TAU * t) + .08 * np.sin(TAU * 3 * t + 1); I = ramp(np.clip(1.15 - np.hypot(X, Y - .2) * .8, 0, 1) * a_, (0, '#d13a00'), (.45, '#ff9a14'), (.8, '#ffe25a'), (1, '#fffbd0'))
    im = Image.new('L', (n, n)); D = ImageDraw.Draw(im); e = lambda L: [((x * R0 + 1) * n / 2, (y * R0 + 1) * n / 2) for x, y in L]
    for s in (-1, 1): D.polygon(e([(s * .16, -.12), (s * .62, -.02), (s * .5, -.5)]), 255)
    D.polygon(e([(-.09, .16), (.09, .16), (0, 0)]), 255); D.polygon(e([(-.68, .2), (-.42, .34), (-.36, .26), (-.26, .4), (0, .44), (.1, .34), (.2, .43), (.42, .34), (.68, .2), (.58, .48), (.34, .64), (.24, .54), (.14, .7), (-.14, .7), (-.24, .58), (-.36, .63), (-.58, .48)]), 255); m = np.asarray(im) / 255
    c = mix(c, hx('#6a1f04'), np.clip(gaussian_filter(m, 5) * 2.6, 0, 1)); c = mix(c, I, gaussian_filter(m, .7)); c = c + gaussian_filter(m, 22)[..., None] * hx('#ff9a20') * .3 * a_; s = np.hypot(X, (Y + .93) * 1.5); return mix(c, hx('#3f7d2a'), 1 - ss(.2, .22, s + .03 * np.sin(np.arctan2(Y + .93, X) * 9)))
def buz(t):
    p = EG; V = nokta(34, 5); i, d = hucre(p, V); r = np.random.default_rng(8).uniform(0, 1, 34)[i]; y = V[i] @ np.array([-.5, -.6, .4]); c = ramp(.45 + y * .35 + (r - .5) * .3 + gur(p, 3, 2) * .12, (0, '#0f55c4'), (.4, '#2f9cf2'), (.75, '#8fe2ff'), (1, '#ffffff')); q = (X + Y * .5 + r * .5) / 3 + .5; pr = np.exp(-(((q - t * 1.0) % 1 - .5) / .07) ** 2)
    c = mix(c, hx('#ffffff'), pr * .8); c = mix(c, hx('#e8fbff'), dikis(d, .02)); c = mix(c, hx('#ffffff'), dikis(np.abs(d - .045), .01) * .5); i2, d2 = hucre(don(P, 1, 1), nokta(70, 3)); return mix(c, hx('#d8f6ff'), dikis(d2, .009) * .35)
def lav(t):
    p = EG + gur(P, 5, 4, okt=2)[..., None] * .05; V = nokta(30, 6); i, d = hucre(p, V); r = np.random.default_rng(3).uniform(0, 1, 30)[i]; w = .06 + .03 * gur(P, 3, 2); n_ = gur(P, 4, 9, t, 3); s = .82 + .18 * np.sin(TAU * t); k_ = ramp(.35 + r * .3 + gur(p, 9, 7) * .3, (0, '#1d0f14'), (.5, '#40212280'[:7]), (1, '#6e3a30')); c = mix(k_, hx('#ff5a10'), np.exp(-(d / .1) ** 2) * (.55 + .3 * n_) * s)
    I = ramp(.62 + n_ * .5, (0, '#ff3a00'), (.45, '#ff9212'), (.8, '#ffe04a'), (1, '#fffbd8')); return mix(c, I, 1 - ss(w - .025, w + .012, d))
def altin(t):
    p = EG; i, d = hucre(p, FV, FW); kr = i < 12; N = FV[i]; y = N @ np.array([-.45, -.65, .5]); c = ramp(.48 + y * .34 + gur(p, 3, 5) * .07 - kr * .16, (0, '#8a4a06'), (.3, '#d98a12'), (.6, '#ffc935'), (.85, '#ffe98a'), (1, '#fffbe0')); c = mix(c, hx('#fff3b8'), dikis(np.abs(d - .045), .012) * .7); c = mix(c, hx('#6b3503'), dikis(d, .024))
    s = yildiz5(p, IK, .24); c = mix(c, hx('#fff0a8'), 1 - ss(0, PX, s)); c = mix(c, hx('#7a4205'), dikis(np.abs(s - .012), .012)); q = (X * .9 + Y * .5) / 3.4 + .5; pr = np.exp(-(((q - t) % 1 - .5) / .045) ** 2) + .6 * np.exp(-(((q - t + .09) % 1 - .5) / .018) ** 2); return mix(c, hx('#ffffff'), np.clip(pr, 0, 1) * .8)
def siber(t):
    p = EG; V = nokta(92, 0); V = np.concatenate([IK, IY, *[[(IK[i] + IK[j])] for i in range(12) for j in range(i) if IK[i] @ IK[j] > .4]]); V /= np.linalg.norm(V, axis=1)[:, None]; i, d = hucre(p, V); r = np.random.default_rng(12).uniform(0, 1, len(V))[i]; T = .5 + .5 * np.sin(TAU * (t + r)); c = ramp(.3 + r * .3 + gur(p, 3, 4) * .1, (0, '#0a0c22'), (1, '#27306b'))
    B = np.array([hx('#22e6ff'), hx('#ff3fd8'), hx('#22e6ff')])[(r * 3).astype(int)]; c = mix(c, B, ss(.75, 1, T) * .55 * (d > .05)); e = np.exp(-(d / .055) ** 2); da = .5 + .5 * np.sin(TAU * (p[..., 1] * 1.2 - t * 2)); c = mix(c, hx('#1aa8ff'), e * .55); c = mix(c, mix(np.broadcast_to(hx('#22d8ff'), c.shape), hx('#ffffff'), da ** 3), dikis(d, .016)); h = np.arccos(np.clip((p * V[i]).sum(-1), -1, 1)); c = mix(c, B, dikis(np.abs(h - .1), .012) * (r > .45)); return mix(c, hx('#ffffff'), (1 - ss(.03, .042, h)) * T * (r > .45))
def dunya(t):
    p = don(don(P, 0, .35), 1, TAU * t); q = don(don(P, 0, .35), 1, TAU * t + .0); h = gur(p, 2.3, 21, okt=5) + .1; la = np.abs(p[..., 1]); den = ramp(.5 + h * 1.6, (0, '#0d3fa8'), (.35, '#1673e6'), (.5, '#4cc4ff')); kr = ramp(.5 + gur(p, 4, 5) * .4 - la * .25, (0, '#1c7a35'), (.4, '#3fb544'), (.7, '#93cf4a'), (1, '#e8cd74')); kr = mix(kr, hx('#a8793a'), ss(.32, .6, h) * .7)
    c = mix(den, kr, ss(0, .02, h)); c = mix(c, hx('#eaffc8'), dikis(np.abs(h - .008), .012) * .5); c = mix(c, hx('#ffffff'), ss(.86, .89, la + h * .08)); b = gur(q * np.array([1, 1.7, 1]), 3.4, 33, okt=4); c = mix(c, c * .62, ss(.16, .3, np.roll(b, (-5, -5), (0, 1))) * .5); return mix(c, hx('#ffffff'), ss(.15, .3, b) * .93)
def gunes(t):
    a = gur(P, 3.2, 3, t, 5); b = gur(P, 7, 8, t, 3, 2); v = .56 + a * .42 + b * .2 - np.minimum(RR, 1) ** 3 * .22; c = ramp(v, (0, '#c21a00'), (.25, '#ff4a08'), (.5, '#ff9a12'), (.72, '#ffd83a'), (.9, '#fff6a8'), (1, '#ffffff')); return mix(c, hx('#fff2a0'), (1 - ss(0, .05, np.abs(a - .08))) * .35)
def delik(t):
    a = np.arctan2(Y, X); r = np.minimum(RR, 1); u = a + 5 * np.log(r + .12); q = np.stack([np.cos(u - TAU * t) * r * 1.2, np.sin(u - TAU * t) * r * 1.2, r], -1); v = gur(q, 4, 5, 0, 4) * .5 + .5; s = ss(.5, .98, r); c = ramp(v * s * 1.25, (0, '#04020e'), (.25, '#2a0c66'), (.5, '#7a22dc'), (.75, '#ff62d0'), (1, '#fff0c8')); c = mix(c, hx('#04020e'), 1 - ss(.44, .56, r)); c = mix(c, hx('#ffb15a'), np.exp(-((r - .565) / .035) ** 2)); return mix(c, hx('#ffffff'), np.exp(-((r - .55) / .014) ** 2))
def galaksi(t):
    x, y = X, Y * 1.35 + X * .25; r = np.hypot(x, y); a = np.arctan2(y, x); f = np.cos(2 * (a + 2.6 * np.log(r + .1)) + TAU * t * 1); q = np.stack([X, Y, Z], -1); nb = gur(q, 3, 6, t, 4); k_ = np.exp(-r * 1.9) * (.55 + .45 * f) + .1 * nb; c = ramp(.32 + nb * .3, (0, '#0a0730'), (.5, '#26137a'), (1, '#6a27c4')); c = mix(c, ramp(np.clip(k_ * 1.9, 0, 1), (0, '#3a1aa8'), (.35, '#c23cff'), (.65, '#ff9ae8'), (1, '#fffbe8')), ss(.06, .42, k_)); c = c + (np.exp(-(r / .17) ** 2) * 1.1)[..., None] * hx('#fff2c8')
    g_ = np.random.default_rng(5)
    for _ in range(46): u, w = g_.uniform(0, TAU), g_.uniform(.18, .95) ** .6; x0, y0 = np.cos(u) * w, np.sin(u) * w; h = g_.uniform(.007, .02) * (.7 + .5 * np.sin(TAU * (t * g_.integers(1, 3) + g_.uniform()))); d = np.hypot(X - x0, Y - y0); c = c + (np.exp(-(d / h) ** 2) + .5 * np.exp(-np.abs(X - x0) / (h * 3) - np.abs(Y - y0) / (h * .5)) + .5 * np.exp(-np.abs(Y - y0) / (h * 3) - np.abs(X - x0) / (h * .5)))[..., None] * np.array([1, .95, 1])
    return c
def ark(D, a, b, tohum, w, ser):  # iki nokta arası kırık şimşek
    r = np.random.default_rng(tohum); L = [np.array(a, float), np.array(b, float)]; s = ser
    for _ in range(5):
        Y_ = []
        for u, v in zip(L, L[1:]): d = v - u; Y_ += [u, (u + v) / 2 + np.array([-d[1], d[0]]) * r.normal() * s]
        L = Y_ + [L[-1]]; s *= .9
    D.line([tuple(q) for q in L], 255, w, 'curve'); return L
def simsek(t, k_=0):
    c = ramp(.45 + gur(P, 2.6, 4, t, 4) * .4 - np.minimum(RR, 1) * .12, (0, '#07092e'), (.5, '#17207e'), (1, '#4a3ae0')); im = Image.new('L', (n, n)); D = ImageDraw.Draw(im); m = n / 2; r = np.random.default_rng(7)
    for j in range(7): a = j / 7 * TAU + .5 * np.sin(TAU * t + j * 2.1); L = ark(D, (m, m), (m + np.cos(a) * m * .88, m + np.sin(a) * m * .88), 1000 + j * 50 + k_ // 2, 5, .17); q = L[len(L) // 2]; ark(D, q, (m + np.cos(a + .45) * m * .84, m + np.sin(a + .45) * m * .84), 3000 + j * 50 + k_ // 2, 3, .2)
    v = np.asarray(im) / 255; c = c + gaussian_filter(v, 11)[..., None] * hx('#5a7aff') * 2 + gaussian_filter(v, 4)[..., None] * hx('#7fe4ff') * .9; c = mix(c, hx('#ffffff'), gaussian_filter(v, .8)); return c + (np.exp(-(RR / .2) ** 2) * .9)[..., None] * hx('#c8f4ff')
# --- haleler: (renk, saydamlık)
hn = HS * Q; hg = (np.arange(hn) + .5) / hn * 2 - 1; HX, HY = np.meshgrid(hg / HR, hg / HR); HRR = np.hypot(HX, HY); HA = np.arctan2(HY, HX)
def h_gunes(t, k_):
    q = np.stack([np.cos(HA) * 1.3, np.sin(HA) * 1.3, 0 * HA], -1); a = gur(q + np.array([0, 0, 1]) * HRR[..., None] * .5, 8, 11, t, 3, 2) * .5 + .5; a = np.clip(a, 0, 1); L = 1.16 + a ** 1.6 * .8; v = np.clip((L - HRR) / (L - .9), 0, 1); c = ramp(v, (0, '#ff2a00'), (.35, '#ff6a08'), (.7, '#ffc02a'), (1, '#fff2a0')); return c, np.maximum(ss(0, .3, v) * .95, np.exp(-np.maximum(0, HRR - 1) * 3.4) * .45 * ss(2.1, 1.7, HRR))
def disk(t):
    x = HX * np.cos(.32) + HY * np.sin(.32); y = (-HX * np.sin(.32) + HY * np.cos(.32)) / .27; r = np.hypot(x, y); a = np.arctan2(y, x); u = a * 1 + 3.2 * np.log(r + .01) - TAU * t; v = gur(np.stack([np.cos(u) * 1.2, np.sin(u) * 1.2, r * 1.6], -1), 4, 9, 0, 4) * .5 + .5; e = ss(1.12, 1.3, r) * ss(2.12, 1.6, r); c = ramp(np.clip(1.25 - (r - 1.15) * .95 + (v - .5) * .7 - x * .12, 0, 1), (0, '#5a14c8'), (.35, '#c02ae0'), (.65, '#ff7a4a'), (.85, '#ffd070'), (1, '#fffbe8')); return c, e * np.clip(.35 + v * .95, 0, 1), y
def h_delik(t, k_): c, a, y = disk(t); g_ = np.exp(-np.maximum(0, HRR - 1) * 4) * .7 * ss(2.1, 1.7, HRR); return mix(np.broadcast_to(hx('#8a2be8'), c.shape), c, a), np.maximum(a * (y < .02), g_)
def o_delik(t, k_): c, a, y = disk(t); return c, a * ss(-.02, .06, y)
def h_galaksi(t, k_):
    c = np.zeros((hn, hn, 3)) + hx('#b04cff'); a = np.exp(-np.maximum(0, HRR - 1) * 4.2) * .55 * ss(2.1, 1.7, HRR); r = np.random.default_rng(3)
    for j in range(26): u = r.uniform(0, TAU) + TAU * t * (1 if j % 3 else -1); w = r.uniform(1.12, 1.85); h = r.uniform(.025, .055) * (.75 + .5 * np.sin(TAU * (2 * t + r.uniform()))); X0, Y0 = np.cos(u) * w, np.sin(u) * w * .96; k = np.exp(-np.abs(HX - X0) / (h * 1.5) - np.abs(HY - Y0) / (h * .4)) + np.exp(-np.abs(HY - Y0) / (h * 1.5) - np.abs(HX - X0) / (h * .4)) + np.exp(-(np.hypot(HX - X0, HY - Y0) / h) ** 2); k = np.clip(k, 0, 1); c = mix(c, hx(['#fff6d8', '#9fe6ff', '#ffc2f4'][j % 3]), k); a = np.maximum(a, k)
    return c, a
def h_simsek(t, k_):
    im = Image.new('L', (hn, hn)); D = ImageDraw.Draw(im); m = hn / 2; b = m * HR; r = np.random.default_rng(k_ // 2)
    for j in range(6): a = j / 6 * TAU + TAU * t / 6 + r.uniform(-.2, .2); d = r.uniform(.35, .75); w = r.uniform(1.25, 1.6); q = (m + np.cos(a + d / 2) * b * w, m + np.sin(a + d / 2) * b * w); ark(D, (m + np.cos(a) * b * .98, m + np.sin(a) * b * .98), q, k_ // 2 * 31 + j, 4, .16); ark(D, q, (m + np.cos(a + d) * b * .98, m + np.sin(a + d) * b * .98), k_ // 2 * 77 + j, 4, .16)
    v = np.asarray(im) / 255; g_ = np.clip(gaussian_filter(v, 9) * 3.2, 0, 1) * .75; c = mix(np.broadcast_to(hx('#4a7dff'), (hn, hn, 3)), hx('#bff2ff'), np.clip(gaussian_filter(v, 3.5) * 2, 0, 1)); s = gaussian_filter(v, .8); c = mix(c, hx('#ffffff'), s); return c, np.maximum.reduce([g_, s, np.exp(-np.maximum(0, HRR - 1) * 4.5) * .5]) * ss(2.15, 1.8, HRR)
def h_lav(t, k_): q = np.stack([np.cos(HA), np.sin(HA), 0 * HA], -1); a = gur(q, 4, 6, t, 3) * .5 + .5; return np.broadcast_to(hx('#ff5a10'), (hn, hn, 3)), np.exp(-np.maximum(0, HRR - 1) * (6.5 - a * 3.2)) * .8 * ss(2.1, 1.6, HRR)
T = [(deri, 1), (plaj, 1), (basket, 1), (tenis, 1), (voley, 1), (karpuz, 1), (yildiz, 1), (disko, 16), (goz, 24), (lolipop, 1), (kabak, 12), (buz, 20), (lav, 20, h_lav), (altin, 20), (siber, 20), (dunya, 48), (gunes, 24, h_gunes), (delik, 24, h_delik, o_delik), (galaksi, 24, h_galaksi), (simsek, 24, h_simsek)]
MA = 1 - ss(1 - PX, 1 + PX, RR); KON = ss(.925, .945, RR)
def yaz(ad, L, s):
    N = len(L); w = SUT[N]; im = Image.new('RGBA', (w * s, -(-N // w) * s))
    for i, a in enumerate(L): im.paste(Image.fromarray(a).resize((s, s), Image.BOX), (i % w * s, i // w * s))
    im.save(HED / (ad + '.webp'), quality=86, alpha_quality=90, method=5)
def u8(c, a): return (np.clip(np.concatenate([c, a[..., None]], -1), 0, 1) * 255 + .5).astype('u1')
def yap(j):
    no, tur = j; f, N, *H = T[no]
    if tur == 0: yaz(str(no), [u8(mix(np.clip((f(i / N, i) if f is simsek else f(i / N)), 0, 1), hx({16: '#8a1c00', 12: '#3a0a08'}.get(no, '#160d33')), KON), MA) for i in range(N)], S)
    else: yaz(str(no) + 'ho'[tur - 1], [u8(*[q for q in H[tur - 1](i / N, i)]) for i in range(N)], HS)
    return j
if __name__ == '__main__':
    HED.mkdir(exist_ok=True); s = [int(a) for a in sys.argv[1:]] or range(len(T)); L = [(no, q) for no in s for q in range(len(T[no]) - 1)]; L.sort(key=lambda j: -T[j[0]][1])
    with Pool() as p: print(len([*p.imap_unordered(yap, L)]), 'dosya')
