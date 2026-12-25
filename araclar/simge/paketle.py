"""Simge resimlerini oyuna koyar: python3 araclar/simge/paketle.py <ham klasörü>
ham klasörü simge.cjs çıktısıdır (960 px PNG). site/i/<ad>.webp ve tuvalin kullandığı site/i/set.webp (256'lık kareler, sıra gfx.js SETA ile aynı) yazılır."""
import sys, pathlib
from PIL import Image
H = pathlib.Path(sys.argv[1]); S = pathlib.Path(__file__).resolve().parents[2] / 'site'
al = lambda a: Image.open(H / f'{a}.png').convert('RGBA')
def sprite(no, y0=0, y1=1):
    m = Image.open(S / f's/{no}.webp').convert('RGBA'); m = m.crop((0, int(m.height * y0), m.width, int(m.height * y1))); return m.crop(m.getbbox())
def koy(t, m, x, y, boy, ayna=False):  # x,y orta; boy yükseklik (960 birim)
    if ayna: m = m.transpose(0)
    m = m.resize((round(m.width * boy / m.height), boy), 1); t.alpha_composite(m, (int(x - m.width / 2), int(y - boy / 2)))
def taraftar():
    t = Image.new('RGBA', (960, 960)); koy(t, sprite(7), 235, 455, 610); koy(t, sprite(9), 735, 455, 610, True); koy(t, sprite(1), 480, 400, 760); t = sil(t, 700); t.alpha_composite(al('atki')); return t
def sil(t, y): t.paste((0, 0, 0, 0), (0, y, 960, 960)); return t
def kafa():
    t = Image.new('RGBA', (960, 960)); koy(t, sprite(17), 480, 610, 640); b = al('em_top'); koy(t, b.crop(b.getbbox()), 560, 165, 260); return t
def kucult(): t = al('pow_kucultme'); koy(t, sprite(4), 480, 590, 430); return t
OZEL = {'taraftar': taraftar, 'em_kafa': kafa, 'pow_kucultme': kucult}
res = lambda a: OZEL[a]() if a in OZEL else al(a)
TEK = {'duduk': 200, 'dunya': 256, 'huni': 256, 'gorev': 256, 'basarim': 256, 'macera': 256, 'yildiz_al': 128, 'yildiz_mor': 160, 'ayar': 128, 'ev': 128, 'ses': 112, 'muzik': 112, 'tekrar': 112, 'kol': 128, 'hiz': 128, 'tos': 128, 'sut': 160, 'zip': 160, 'den': 112, 'kilit': 112, 'soru': 112}
SETA = [f'pow_{a}' for a in 'ates_topu buz_sutu gorunmez_top dev_top minik_top buz_kale dev_kaleci klon_kaleci kucultme ters_kontrol bomba zaman_yavaslat'.split()] + [f'lig{i}' for i in range(8)] + [f'mad{i}' for i in range(4)] + 'em_top em_rov em_vole em_tam em_kafa em_ozel em_yildiz em_tos dunya yuz0 yuz1 yuz2 taraftar xp yildiz_mor huni hiz soru bomba'.split()
for a, w in TEK.items(): res({'sut': 'em_vole', 'tos': 'em_tos'}.get(a, a)).resize((w, w), 1).save(S / f'i/{a}.webp', quality=88, method=6)
O = Image.new('RGBA', (7 * 256, -(-len(SETA) // 7) * 256))
for k, a in enumerate(SETA):
    O.paste(res(a).resize((256, 256), 1), (k % 7 * 256, k // 7 * 256))
O.save(S / 'i/set.webp', quality=88, method=6)
print(len(SETA), sum(f.stat().st_size for f in (S / 'i').iterdir()) // 1024, 'KB')
