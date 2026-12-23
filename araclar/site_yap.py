"""Oyunu kendi adresine (GitHub Pages) koyulacak hâle getirir: python3 araclar/site_yap.py <hedef klasör>
Dosyaları kopyalar, sürüm damgası ekler: tarayıcı eski dosyayı kullanmaz, iki oyuncunun sürümü farklıysa maç başlamaz."""
import hashlib, pathlib, re, shutil, sys
KAY = pathlib.Path(__file__).resolve().parent.parent / 'site'
HED = pathlib.Path(sys.argv[1]).resolve()
if HED == KAY or KAY in HED.parents: sys.exit('hedef site klasörünün dışında olmalı')
HED.mkdir(parents=True, exist_ok=True)
for y in HED.iterdir():  # yalnız önceki çıktıyı sil; .git, README ve benzeri kalır
    if (KAY / y.name).exists(): shutil.rmtree(y) if y.is_dir() else y.unlink()
shutil.copytree(KAY, HED, dirs_exist_ok=True)
o = hashlib.sha256()
for d in sorted(p for p in KAY.rglob('*') if p.is_file()): o.update(d.relative_to(KAY).as_posix().encode() + d.read_bytes())
SURUM = o.hexdigest()[:10]
for d in [p for p in HED.rglob('*.js') if '.git' not in p.parts]:  # modüllerin birbirini çağırdığı satırlar
    s = d.read_text('utf8'); y = re.sub(r"((?:from|import)\s*\(?\s*['\"])(\.{1,2}/[^'\"?]+\.js)(['\"])", rf'\1\2?v={SURUM}\3', s)
    if y != s: d.write_text(y, 'utf8')
h = HED / 'index.html'; s = h.read_text('utf8')
s = re.sub(r'(src|href)="([\w-]+\.(?:js|css))"', rf'\1="\2?v={SURUM}"', s)
BAS = f'''<script>window.SURUM='{SURUM}';fetch('surum.txt?'+Date.now(),{{cache:'no-store'}}).then(r=>r.ok?r.text():'').then(v=>{{v=v.trim();if(/^[0-9a-f]{{10}}$/.test(v)&&v!=SURUM&&!location.search.includes(v))location.replace('?s='+v)}}).catch(()=>{{}})</script>
<link rel="icon" href="g/simge.png">'''
s, n = re.subn(r'(<title>)', lambda m: BAS + '\n' + m[1], s, count=1); assert n == 1
h.write_text(s, 'utf8'); (HED / 'surum.txt').write_text(SURUM + '\n'); (HED / '.nojekyll').write_text('')
print('sürüm', SURUM, sum(1 for p in HED.rglob('*') if p.is_file() and '.git' not in p.parts), 'dosya')
