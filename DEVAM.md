# Tosla Arena – devam notu (yeni sohbetteki Claude için)

Kullanıcı Türkçe yazar. Kendi eğlencesi için web tabanlı 2D kafa futbolu oyunu; lig, online, macera, çılgın maç, kupa, serbest, aynı PC'de 2 kişi, antrenman. İleride Unity'ye taşınacak.

## Canlı oyun
- Kendi adresi: https://demirbassamettaha-ux.github.io/tosla-arena/ (GitHub Pages, `main` dalı `/docs`). Kaynak `site/`, çıktı `docs/` (elle düzenleme).
- Güncelleme: `site/` içinde değiştir, `python3 araclar/site_yap.py docs`, commit ve push. Birkaç dakikada yayına girer; oyun açılınca `surum.txt` ile kendini son sürüme çeker.
- Eski ev bir Claude artifact'i ("Tosla Arena", `site/` ile aynı dosyalar). Kayıtlar tarayıcıda ve adrese bağlıdır (`tosla-arena`, `tosla-ekonomi`, `tosla-online`), iki adres arasında taşınmaz.

## Telefon uygulaması (`android/`)
- `docs/tosla-arena.apk`, indirme adresi: https://demirbassamettaha-ux.github.io/tosla-arena/tosla-arena.apk. İçinde oyun yok: tam ekran, yan duran bir kabuk her açılışta canlı adresi açar. Oyun güncellenince APK'ya dokunmak gerekmez.
- Kabuk değişirse `AndroidManifest.xml` içinde `versionCode` artır, `android/yap.sh` ile AYNI imzayla derle, `docs/` içine koy. İmza dosyası depoda yok, kullanıcıda ("tosla-imza"); yoksa ondan iste. Başka imzayla çıkan APK üstüne kurulmaz, silip kurmak kaydı siler.
- Oyundaki karşılığı `dokun.js` sonu: `geriTus()` (Android geri tuşu), `surumBak()` (açık kalan oyun ana ekranda yeni sürüme geçer, bilgisayarda da), `UYG` (kimlikte `ToslaApp`), `Uyg.kopya` köprüsü. Kayıt cihaza bağlıdır, bilgisayarla ortak değildir.

## Kurallar
- Özgün oyun: kendi adı, sahaları, müziği. Kafa Topu 2'nin görseli, adı, metni kopyalanmaz. Kahraman (31) ve Buz Prensesi (34) bilinen karakterlere çok benzediği için bilerek dışarıda.
- Karakterlerin eli yok. Yazı tipleri: başlık `Tosla` (Lilita One; Ğ ğ Ş ş İ harfleri eklenip `tosla.woff2` olarak yeniden adlandırıldı, `site/f/OFL.txt`), metin `Nunito` 800.

## Dosyalar (`site/`, derleme adımı yok)
Düz betikler tek bir genel ad alanını paylaşır, sıra önemlidir (index.html sonu). Aynı adı iki dosyada tanımlama: bütün dosyaları birleştirip `node --check` ile dene. Ana döngü (`don`) bütün dosyalar yüklenince başlar.
- `index.html` ekranlar + `i-…` SVG simgeleri · `stil.css` bütün görünüm (1rem = 16px @1280×720; kalın koyu çerçeve `--k`, parlak düğmeler; altın=ana eylem, mavi=sen, mercan=rakip, yeşil=kazanç)
- `data.js` karakterler, sahalar, zorluk (`ZOR`), çılgın kurallar (`KRL`), tuş adları · `oyun.js` maç motoru · `oyuncu.js` hareket ve vuruşlar · `bot.js` yapay zekâ · `tekrar.js` gol tekrarı ve ifadeler (`IFD`) · `hud.js` maç göstergeleri
- `canlan.js`, `gfx.js`, `ruzgar.js`, `sahne.js`, `grafik.js` çizim · `ses.js` ses · `simgeler.js` lig armaları, madalyalar, ifade yüzleri, mod ve kural kartları
- `ui.js` girdi, ekran geçişi (`git(ekran)` → `SCR[ekran]()`), menü, seçim, ayarlar, ana döngü · `modlar.js` modlar, lig, macera, çılgın maç, antrenman, kupa, maçı kurma (`mac()`) ve bitirme · `ilerleme.js` görevler, profil, maç sonu, ödül penceresi · `ara.js` rakip arama ekranı (bota karşı sahte, online hızlı maçta gerçek) · `dokun.js` ekran tuşları, oyun kolu, menüde yön tuşları · `ag.js` + `baglan.js` + `online.js` online
- `magaza.js` (modül) mağaza, dolap, paket, kazı kazan ve `EKO` köprüsü (`EKO.prog` ilerleme, `EKO.inv` envanter, `EKO.store`)
- `ekonomi/*` DOM'dan bağımsız saf mantık + `itemsData.json` (Unity JsonUtility uyumlu: null ve sözlük yok, iç içe dizi yok, satır şeması aynı). Dosya artık elle düzenlenir, `uret.cjs` çalıştırılırsa lig, görev, başarım, macera, antrenman ve ifade tabloları silinir.
- `s/` 139 karakter · `a/` aksesuarlar · `m/<no>.webp` bölge maskeleri · `h/` sahalar · `g/` afiş, para, paket · `ses/`, `f/`

## Modlar ve ilerleme
- `mod` motorun türü (bot, iki, kupa, on), `alt` bota karşı maçın çeşidi (lig, serbest, macera, cilgin, ant). Yeni mod: `MODL` satırı, `modGit`, gerekiyorsa `SCR` ekranı.
- `ekonomi/Progression.js`: lig puanı, günlük giriş, 3 günlük görev, 20 başarım, 30 macera bölümü, 6 antrenman, günün fırsatları (−%30). Her maç sonunda `EKO.macSonu(o)` → `prog.record(o)`. Sayılar `itemsData.json` içinde.
- Lig puanı yalnız lig maçında ve online hızlı maçta değişir; yarıda bırakmak yenilgi sayılır. Bot gücü lig puanına göre sürekli artar (`zrKar`).
- Online'da oynanışı etkileyen her yeni alan `AG_M`'ye, yalnız görüntü olan `AG_CANLI`'ya eklenir; oynanışta rastgelelik `krnd` ile. Lobi kuralı `L.kr`, ifadeler `ek.ifs` ile gider.
- Ayarlar `A` içinde: `sv`/`mv` ses ve müzik düzeyi, `sar` sarsıntı, `tkr` gol tekrarı, `gr` grafik. Antrenman ve iki kişilik maç istatistiğe yazılmaz.
- Dokunmatik ve oyun kolu `girdi()` içinde klavyeyle birleşir, online'da ayrıca iş gerekmez. `A.dok`: boş = otomatik, true/false = elle.

## Aksesuar oturtma
- Maske: sol yarı R=yüz, G=krampon, B=şapka altında silinen; sağ yarı R=yaka altında silinen.
- Sıra: kuyruk → arka katmanlar → boyun → krampon → yaka önü → yüz → gözlük → şapka önü.
- Maske sağ yarı G = krampon değişince de kalan kürk/yaka (5, 8, 40, 41). Sağ yarıyı `araclar/yaka_maske.py` üretir; taban olarak DEĞİŞTİRİLMEMİŞ maskeleri ver (git'te 2871be6 `site/m`), yoksa üst üste işler.
- Yaka: `yakaYer()` yaka deliğini boynun ortasına oturtur (`YB`), eni boyna göre, boyu krampon görünecek kadar basılır. Eşya başına `en`, `alt`, `f`, `d` verilebilir.
- `TEPE` baş tepesi, `KEMER` taç bandı/kulaklık kemerinin iç üstü (başa değsin diye dikey basılır), `SPK`+`TAC` kendi şapkası olan karakterde taç takılınca şapka gizlenir, `BYN`+`boyunCiz()` yakanın içinden görünen boyun.
- Göz noktaları `data.js` `goz`; gözlük ve başlık başka yere oturacaksa `gfx.js` `GZA`. Gözlük sapı başın dışına taşmasın diye kırpılır.
- `gfx.js` içinde `RES` (b: oturma uçları, f: ölçek, d: kaydırma, goz/tam/bas/agiz), `KAFA` (şapka eğrisi), `yerles_()`.
- Küçük ayar için `RES` değerlerini doğrudan `gfx.js`'te değiştir.

## Sahalar ve kaleler (`sahne.js`)
- Kullanıcının verdiği 8 resim (`araclar/saha_kaynak/`). Sahalar YALNIZ görünüştür: yerçekimi, sekme, sürtünme hepsinde aynı (kullanıcının isteği; sahaya özel fizik ekleme). Yanardağ ve uzay kaldırıldı.
- Her maçta rastgele saha gelir (`sahneSec`, torba yöntemi: sekizi de gelmeden tekrar yok), saha seçici yoktur. Sıradaki saha önceden yüklenir.
- `site/h/<n>.webp` kalesiz saha, `<n>k.webp` resimden kesilmiş direkler, `<n>t.webp` tribün maskesi. Üretim: `python -I araclar/saha.py araclar/saha_kaynak site/h` (opencv, numpy, pillow). Yazdığı `veri.json` değerleri `data.js` içindeki `SAHA`'ya işlenir (m kale ortası, bar üst direk, n file köşeleri).
- Grafik seviyesi `SEV` 0-3 (`site/grafik.js`, kayıt `A.gr`; seçilmediyse otomatik Yüksek başlar, yavaşsa Orta'ya iner). Yüksek ve Destansı `PG` ışık motorundan geçer: maç `PG.basla` ile üç tuvale çizilir (b saha, a oyuncu/top/kale önü, f parıltı/kar), `PG.bitir` WebGL2 geçişlerini yapıp ana tuvale basar; skor ve yazılar sonra çizilir. Yeni bir çizim eklerken doğru katmana koy: a katmanındaki her şey gölge ve yansıma üretir. Sahaya özel ışık ayarları `ORT` tablosundadır. `PQ` çözünürlük çarpanı yavaşlıkta iner (`sureOlc`, ui.js).
- Maç kamerası (`oyun.js` `kamIzle`): PC ve telefonda aynı; yakınlık 1.022, kendi oyuncunla topu 65 piksele kadar izler. Yalnız görüntüdür, eşitlemeye girmez.
- Işık motorunun sineması (`grafik.js` sonu): `sinema` kamera kaymasını (`par`), odağı ve top bulanıklığını verir. Saha dokusu (B) gölgelendiricide yalnız `bs()` ile okunur (derinlik kayması ve yan pay orada). `adim` ayak izi bırakır (`toz` çağırır), `fisek` gol fişeği, `simsek` sokak şimşeği. Hepsi yalnız görüntüdür.
- Telefon hızı (`TEL`: dokunmatik cihaz, `grafik.js`/`ui.js`): `KADE` listesi ışık hesabının çözünürlüğünü (`PQ`) ve ayrıntısını (`AZ`) kare süresine göre değiştirir, bulunan kademe `A.kd` içinde saklanır, maç 3. kademeden başlar. Işık küçük tuvalde hesaplanır, çizgilerin netliği `SON` geçişinde asıl çizimden geri verilir (`bir_`, `ham`). `arenaH`, `goalH`, `skorH` arka planı, duran kaleyi ve tabelayı önbellekten çizer; `kanSec` küçük karaktere küçük tuval verir. 120 Hz ekranda iki yenilemede bir çizilir. Ayarlar > FPS göster (`A.fps`). `grafik.js` gölgelendiricisine dokununca hem telefon (`TEL` tanımlı) hem bilgisayar derlemesini dene.
- Donma: her dondurma `dondur(p,sn)` ile yapılır (`p.don`'a doğrudan yazma). Donan oyuncu şut tuşuna art arda basar, `buzVur` çatlatır, `buzN` vuruşta `buzKir` ile çıkar; botun hızı `ZOR[..].ak`'tan gelir. Çizim `buzCiz`.
- Online: `site/ag.js` maç motoru (`AG`), `site/online.js` arkadaş, davet, lobi, hızlı maç (`OD`, `OB`). Bağlantı artifact'in `room` özelliği (bildirim: `room:{}, user:{}`); yalnız presence kullanılır, `emit` ve `db` yoktur. Kayıt `tosla-online` anahtarında.
  - İki cihaz maçı birlikte yürütür, ağdan tuşlar geçer; yanlış tahminde `oynat` geri sarar. Bu yüzden: oynanışı etkileyen rastgelelik `krnd` ile yazılır (`rnd` yalnız süs), oynanış `macFiz` içinde, görüntü `macGor` içindedir, RM/SEV gibi cihaz ayarı oynanışa karışmaz. Maç içi yeni ses ve efektler `AG.goster` süzgecinden geçer (SES, fx, yaz hazır). Yeni bir M alanı oynanışı etkiliyorsa `AG_M` listesine ekle, yalnız görüntüyse `AG_CANLI`'ya.
  - Yeni özellik yazarken `M.mod=='on'` hâlini de düşün; yerel oyuncu `M.p[AG.ben]`.
- Masaüstü: `site/masa.js`, artifact'in `desktop` özelliği (bildirim: `room:{}, user:{}, desktop:{}`; birini eklerken hepsini yaz). Ayrı exe yok; Claude masaüstü uygulamasından kurulur, oyunu artifact'ten yükler. Simge `g/simge.png`. `MASA_P` değişirse pencere yeniden kurulur.
- Windows kurulumu: `araclar/kurulum/tosla.nsi` (`makensis tosla.nsi`) → `Tosla-Arena-Kur.exe`. Oyunu içermez, oyunun adresini tarayıcının uygulama penceresinde açan simgeli kısayolu kurar; oyun güncellenince yeniden derlenmez, yalnız link değişirse.
- Kendi adresinde `window.claude` yoktur; online `site/baglan.js` ile yürür (3 açık MQTT aracısı buluşturur, maçta WebRTC, olmazsa aracılar taşır). `room` ile aynı arayüz; online.js ortaktır. Aracılardaki veri herkese açıktır, özel bilgi koyma. İki tarafın `SURUM`u farklıysa maç başlamaz.
- Menü arkası canlı sahadır (`arkaPlan`, ui.js): saha resminin çözünürlüğünde, iki karede bir çizilir; kullanıcı net istiyor, küçültme. Saha `MN`, 2 ya da 3 maçta bir son oynanan sahaya geçer (`sahneSec`).
- Rüzgâr: yerler `araclar/ruzgar_veri.py` içinde (B flama, F bayrak, D kumaş, L ışık ipi, W çelenk, T ağaç, P palmiye). `saha.py` parçaları `h/<n>r.webp` atlasına keser, B F P arkasını doldurur, `site/ruzgar.js` (RZ) yazar. `ruzgarBuk` büker, `esinti` rüzgârın gücü, `HV` sahaya göre çarpan. Rüzgâr yalnız görüntüdür, topu etkilemez. Cihazda animasyonları azalt ayarı (RM) açıkken de çalışır.
- File: 4 yüzlü yaylı ağ (`kaleKur`, `agCoz`). `agCarp` golde top fileye değince, `kaleVur` direğe çarpınca çağrılır. Konum bütün hızlar hesaplandıktan sonra ilerletilir; aynı döngüde ilerletmek ağı patlatır.

## Boy ve tempo (`oyun.js` başı)
- `BOY` genel karakter boyu, `olcu()` "Boyut" özelliğine göre farkı verir (puan başına %3,5). Çarpışma, şut, bot ve efektler `p.ol` ile ölçeklenir; yeni sabit yükseklik yazarken `*p.ol` kullan.
- `TEMPO` bütün maç fiziğini birlikte hızlandırır (yörüngeler aynı kalır). Güç süreleri, sersemleme, donma ve bot tepkisi gerçek saniyedir. Oyun hızı için yalnız `TEMPO`'yu değiştir; kullanıcı Kafa Topu 2 temposu istiyor; 1.4 ve 1.25 hızlı geldi, 1.16 seçildi.

## Canlandırma (`canlan.js`)
- `EKL` karakterlerin, `AEK` aksesuarların oynak parçaları: [kök, uç, genişlik, oynaklık, dalga]. `KEK` kuyruklar. Uç, parçanın gerçek ucunda olmalı; yoksa ucu kesilir.
- Poz alanları (P): ha/hx/hy kafa, hs kafa ezilmesi, yx/yy kafa dönüşü, gx/gy bakış, br/kz kaş, ce çene, te krampon burnu, tak takla, lag/l2/ly savrulma. Maçta `poz()` (oyun.js), menüde `idle()` doldurur.
- P yalnız görüntüdür, oynanış P'ye bakmamalı (online'da gönderilmez).
- Katmanlar `yerAl`/`sirala`/`bosalt` ile tek tuvalde toplanıp bir kerede birleşir; `drawChar` içinde 2B çizim `sirala` ile sıraya konmalı.

## Simgeler (`site/i/`)
- Düz çizim simge yok: hepsi hacimli, ışıklı, kalın konturlu resim. Üretici `araclar/simge/`: `sekil.cjs` şekiller, `ortak.glsl` ışık ve malzeme, `son.glsl` kontur. Önce `simge.cjs` 960 px ham resimleri çizer, sonra `paketle.py` oyuna koyar (komutlar dosyaların başında).
- Tek resimler `i/<ad>.webp`: menü kutuları, düğmeler (`index.html` `<symbol>` içindeki `<image>`), yıldız rozetleri (`stil.css` `.yl` `.sev`).
- Tuvalde kullanılanlar `i/set.webp`: güçler, lig armaları, madalyalar, ifade yüzleri, taraftar, XP, bomba. `gfx.js` `SETA` sırası `paketle.py` ile aynı olmalı; çizim `setCiz(c,ad,x,y,boy)`. Resim inmeden (`SETH`) sonuç saklanmaz.
- Ok, artı, tik, çarpı ve duraklat işaretleri bilerek beyaz kaldı.

## Karakter çizimi (`gfx.js`)
- `drawChar` bütün katmanları ara tuvalde (`kt`) birleştirir: temas gölgeleri (`dusGolge`, `golgeIm`), ortak sahne ışığı, arkadan ışık ve TEK dış çizgi en sonda eklenir. Yeni aksesuar bu yüzden kendiliğinden karaktere uyar; resmine ayrı kontur ya da parıltı koyma.
- `ISIK={ust,alt}` sahaya göre değişir. `HAFIF=1` yavaş cihazda kendiliğinden açılır (`sureOlc`).
- `RES` içinde yer kodları: h şapka, s krampon, y yaka, t kuyruk, g gözlük (gözlere bağlanır). `IS` hareketli ışık efektleri.
- Kartlar sırayla yenilenir (`kartCiz`), kilitli kart bir kez çizilir; skor portreleri `portre` ile önbellekte.
- Düz `<script>` dosyaları aynı ad alanını paylaşır: yeni üst düzey ad eklerken çakışmayı kontrol et.

## `araclar/`
- `boya.cjs`: a/76, 77, 82–85 ve `bayrak.png` çizer. `yeni3.py <eski a/> <yeni a/>`: kenar temizliği ve a/70–75, 78–81. İkisi yeni2.py'den SONRA.
- `yer.py`: maske ve ön katman üretir. `yeni2.py`: köpekbalığı ve kardan adam resimleri; yer.py'den SONRA çalışır. `uret.cjs`: itemsData.json'ın ilk hâlini üretmişti, artık çalıştırma. `e1–e4.test.mjs`: ekonomi testleri (`node --test`).
- İkisi de çalışma klasöründe `site/` ile yan yana durmayı bekler. yer.py `a/8` ve `a/28f`yi ezer; ardından yeni2.py şart.
- `t.py`: Playwright yardımcı (yolu ortama göre düzelt), `t19.py` aksesuar kontrol sayfası, `t24.py` arama akışı testi. Ekonomi: `node --test` (test dosyaları `site/` ile yan yana durmalı).

## 80 yeni aksesuar ve 30 kale görünümü
- Aksesuarlar `a/86`–`a/165` (ön katman `<n>f`), kimlikleri `_y` ile biter. Üretim: `python araclar/aks80.py araclar/aks_kaynak .` (kesim, `RES` satırları, `araclar/esya.json`; adlar `ad80.py`), `can80.py` (canlandırma ve ışık), sonra `node araclar/uret.cjs`. Mağaza rafında yeniler başta (`aksRaf`).
- Kaleler: `data.js` içindeki `KALE` (kimlik → q resim, ad, r nadirlik, f file rengi, i ışıklar, n file köşeleri). Resimler `k/<q>a.webp` (oyuncunun arkası) ve `k/<q>o.webp` (önü); ikisi de dünya konumunda x -12…288, y 270…690. Üretim: `python araclar/kal30.py araclar/kale_kaynak . "range(30)"`, `python araclar/kale_yaz.py .` (kal30_*.json'un durduğu klasörden), `node araclar/uret.cjs`.
- Kale yalnız altınla alınır (`KFY` fiyatları uret.cjs'te), paketten çıkmaz, güce etkisi yoktur. Kayıt: `goals`, `equipped.goalId` ('' = sahanın kendi kalesi). Kıyafetle birlikte `eq.k` olarak taşınır; her oyuncunun kalesi savunduğu tarafta görünür (`kaleNo`), online'da `ekSuz` süzer.
- Topun durduğu yer (`agX`) her zaman saha kalesinden (`KG[s].PA`) gelir. Görünümün köşelerini (`P`) oynanışta KULLANMA: cihazda resim inmemişse maç iki tarafta ayrışır.

## Kale canlandırması (`sahne.js`, `araclar/kale_can.py`)
30 kalenin hepsi oynar; yalnız görüntüdür, eşitlemeyi etkilemez. `kaleCanli(c,S,on,t,sar)` maçta (telefondaki durgun file önbelleğinin üstüne de), `kaleTam` mağaza ve kartlarda çizer.
- `KALECAN` (data.js, araç üretir): `p` parçalar (`k/<q>p.webp`). `t:0` kare kare film (alev 16, bayrak 20, yaprak 13 kare ileri geri), `1` askıda sallanan, `2` süzülen (hale), `3` dönen top. Parça `a`/`o` resminden silinmiştir; bu yüzden `a`, `o`, `p` hep birlikte üretilir ve yüklenmeden kale çizilmez.
- `KISI`: ışıyan yerlerin (`k/<q>i.webp`: sol yarı arka, sağ yarı ön katman) dalga türü. `KSUS`: kaleye özel süsler (siren, kıvılcım, kar, damla, yarasa...); yerler 600x840 kale resminin pikselidir.
- Parça sınırı değişirse `kale_can.py` içindeki `P` tablosu düzeltilir, araç özgün resimlerle yeniden çalıştırılır. Resim değişince `kaleHazir` içindeki `?2` artırılır.
- `RM` (Ayarlar > Hareketi azalt; işletim sistemi ayarına bakılmaz) durgun kare; `HAFIF` kare karışımı kapalı, süsler yarı yarıya.

## Saha meşaleleri (`sahne.js` alevCiz, `araclar/saha_alev.py`)
7 (kale) ve 8 (çöl) numaralı sahalardaki 14 meşale 16 karelik filmdir: `SALEV` (data.js) + `h/<n>a.webp`. Saha resmi değişmez; `sahneKur` alevli yerlerin üstüne alevsiz yamaları koyar, `alevCiz` bayraklardan önce çizer, `alev` yalnız ışık ve kıvılcım ekler. Meşale yerleri araçtaki `M` tablosundadır.

## Karakter ve güç paketleri (`magaza.js`)
- `FOLYO` paket başına renkler ve çevre süsü (k kıvılcım, s şimşek, y yıldız). `folyoYap()` gövdeyi bir kez çizip `FLK`'da saklar, `folyoCiz()` karakteri ve ışıkları üstüne koyar. Güç paketlerinde karakter yerine `GUCLER` ikonları çizilir. Özel paketler hazır resimle gelir.

## Paket yırtma ve parça (`paket.js`, `magaza.js`, `ekonomi/`)
- `paketSun(id, oduller, geri)` açılış ekranını kurar; `paBasla()` yırtma motorudur: `#acA` ağzın içi (kartların arkasında), `#acP` paketin önü (kartların önünde). `PA.f` yırtık oranı, `PA.hd` parmağın hedefi, `PA.J` yırtık çizgisi, `paSerit()` kopan şeridi dilim dilim kıvırır. `paOto()` kendi kendine yırtar (Hızlı aç, Enter, oyun kolu).
- Akış: `kartDagit()` kartları ağızdan yerine uçurur, `kartCevir()` sırayla çevirir. Yırtılma sesi dosya değil, `paTampon()` üretir; hızı parmağın hızına bağlıdır.
- Parça: karakter ve aksesuar kartı `inventory.addCard` ile parça verir; `unlockShards` (10/15/20/30) dolunca 1. seviyede açılır, artan yükseltmeye kalır. Kart başına `cardShards + seviye - 1`. Başlanmış eşya `config.pieceFocus` oranında öne geçer. Kayıt: `pieces: [{id,n}]`. Mağazadan doğrudan alınan eşya hemen açılır.

## 10 yeni gözlük (`a/166`–`a/175`)
- Şekiller `araclar/simge/gozluk.cjs` (menü simgeleriyle aynı üretici), adlar `gozluk.json`. Komutlar dosyaların başında; `gozluk.py` resmi, `RES` satırını ve cam sınırlarını (`GZP`) yazar.
- Cam canlandırması `site/gozluk.js`: `GZC[n]` camın içine, `GZD[n]` çerçevenin üstüne çizer. Duran küçük resimlerde çalışmaz.
- `itemsData.json` artık doğrudan düzenleniyor; `araclar/uret.cjs` ESKİ kaldı, çalıştırma (çark, güç fiyatı, parça sistemi ve bu gözlükleri siler).

## Şans çarkı, güç satışı, normal maç
- Çark: `itemsData.json` `wheels` (dilim sırası = çizim sırası, oran toplamı 100). `ekonomi/WheelManager.js` sonucu ve ödülü çevirme anında işler; `cark.js` yalnız çizer ve o dilimde durdurur (`ckDon`). Ekran `#cark`, bağlantısı `magaza.js` `carkCevir`. Oranlar ekranda yazar. Menü simgesi `i/cark.webp`, `cark2.webp` çarkın kendi çiziminden alındı.
- Güç satışı: `powers[].shopCoins`, her alış `config.powerBuyStock` hak (`store.buyPower`). Mağazada "Süper güçler", dolapta güç ayrıntısı.
- Normal maç: `alt='normal'`, lig maçı kurallarıyla ama puansız. Online'da `OD.dz=1`: ayrı kuyruk, `ranked` gitmez, yarıda bırakma yenilgi sayılmaz.

## Çizici (`cizici.js`)
- Telefonda ve bilgisayarda `#oyun` 2B tuval değil, WebGL2 yüzeyidir. `X`, `EKZ.X` olur: tuval komutlarını taklit eden, üçgenleri biriktirip toplu yollayan `Tv`. WebGL2 yoksa `EKZ` boştur, eski yol çalışır (`?eski` ile denenir). Yalnız telefona özel kısıtlar `TEL` ile ayrılır (kademe, seyrek kart yenileme, iki karede bir arka plan, skor tablosu önbelleği).
- `Tv` yalnız oyunda kullanılan komutları bilir: source-over, lighter, source-atop; gölge/filtre/desen yok. Yeni bir 2B komutu kullanırsan buraya da ekle, yoksa oyun hata verir. Ara tuval gerekiyorsa `cvs` değil `cvsG` (boyu `boyG`).
- Küçük resimler, yazılar ve parıltılar ortak dokuda durur; çok sık değişen yazı ya da resim her seferinde yüklenir, kaçın.
- Ekrana ve ışık katmanlarına giden çizimler sıraya girer, `EKZ.bitir()` boşaltır. Doğrudan `gl` kullanmadan önce `EKZ.yolla()` (kendi hedefin varsa) ya da `EKZ.bitir()` çağır.
- Rüzgâr köşe gölgelendiricisindedir (`ruzgarAg`/`ruzgarBas`); formül `ruzgarBuk` ile aynı, birini değiştirirsen öbürünü de değiştir.
- Kademe (`KADE1` Düşük/Orta, `KADE2` Yüksek/Destansı) yüzey genişliğini de değiştirir (1600–960); ana ekranda yalnız iner.
- Deneme: gölgelendirici değişince hem telefon hem bilgisayar görünümünü aç.

## Top görünümleri
- 20 top: `itemsData.json` `balls`, `TOPG` (data.js), resimler `site/tp/`, üretici `araclar/top_yap.py`. Desen topla döner; ışık (`topIsik`) ve hale (`h` arka, `o` ön) dönmez. Çizim `gfx.js` `topCiz`.
- Maçta tek oyuncunun topu varsa o kullanılır; ikisinin de varsa her santrada sıra değişir (`topNo`, `b.sk`). Online'da `eq.b` ile gider, iki tarafta aynıdır. Güce etkisi yoktur.
- Yeni top: `top_yap.py` `T` listesine işlev, `TOPG` ve `balls` satırı.

## Google hesabı
- `site/hesap.js` (eşitleme, ekran), `site/fb/` (Firebase app+auth paketi, `ayar.js` proje bilgisi), `site/giris.html|js` (telefon uygulamasının tarayıcıdaki giriş sayfası), `araclar/firestore.rules` (kurallar, konsola yapıştırılır). `ayar.js` içindeki `apiKey` boşsa bölüm gizlidir.
- Bulutta `kayit/<uid>` tek belge; her yazma `:commit` ile okunan sürüme bağlıdır. İki cihazda ayrı ilerleme varsa oyuncuya sorulur. Kayıt değişince sayfa yenilenir; o sırada `HSP.kpl` eski kaydın yazılmasını engeller.
- Yeni sürüm kaydı açarken düzeltirse (kaldırılan karakter, yeni alan) `hsGoc` bunu ilerleme saymaz; yoksa öbür cihaz boş yere "hangi kayıt" diye sorar.
- WebView'da Google girişi yasak: uygulama `http://` adresini açar, kabuk bunu tarayıcıya verir. Belge `gecis/<rastgele>` üstünden şifreli döner. APK değişmez.
- Deneme: firebase-tools@13 `emulators:start` (auth 9099, firestore 8088), `FB.emu=1`.

## 100 yeni karakter (`kar100.js`, `araclar/kar100/`)
- `CH` 139 satır; yeniler no 100-199 (110 boş) ve **hep sona eklenir** (online karakteri `CH` sırasıyla gönderir). `CH.cins`: `i` insan, `h` hayvan, `r` robot, `c` canavar (`CINS` + satırın son alanı).
- `kar100.js`: göz, çene, oynak parça ve aksesuar noktaları. Ekonomi satırları `itemsData.json` içinde `char_…`.
- Resimler gerektikçe yüklenir: `sprite(i)` yüklenmediyse `img` boştur; çizen yer buna hazır olmalı. `SPL` bellekte tutulacak sayı. Maçtan önce `macHazir`.
- `araclar/kar100/`: resimlerden kesme ve bağlama araçları. `araclar/yer.py` doğrudan çalıştırılmaz (`site/m` klasörünü siler).
- `canlan.js` `HRK[cins]`: boşta dururken yapılan kısa hareketler. `oyun.js` `SUSN` + `sus()`: karakter auraları. `ALEVLI`: saçı alev gibi kıpırdayanlar.
- no 110 oyundan kaldırıldı, numarası yeniden kullanılmaz. `itemsData.json` `retired`: kaldırılan karakterin nadirliği; eski kayıtta varsa `InventoryManager._sanitize` onu siler, yükseltmeye harcanan altını geri verir. `duyuru` ekranı (`ilerleme.js`) kayıttaki `gifts` listesinde `yuz-karakter` yoksa bir kez açılır; Google hesabı bağlıysa önce eşleşme biter (`HSP.tmm`). `gifts` hesap özetine (`hsOz`) girmez.
- Hediyeler: `ilerleme.js` `HDL`. Yeni hediye için listeye yeni `k` ile satır ekle (`hediye-elmas-2` gibi), `ad` ve `n` yaz, tek oyuncuya ise `kim` listesi (büyük harfli adların `hsOzet` özeti); o an kaydı olan herkes oyunu açınca bir kez alır, sonradan açılan kayıtlar almaz.

## Arayüz
- Görünüm "gece stadı": zemin karartılmış stat (`g/gece.webp`), yüzeyler koyu yarı saydam camgöbeği panel + ince açık çerçeve, içlerinde siyaha yakın haplar. Siyah kalın dış çizgi (`--k` #0a0f16), dolgun parlak düğme, dış çizgili yazı (`--ko`). Yeşil `.oy` + düdük (`#i-dud`, `DUD`) = oyna, altın = ödül ve satın alma, mavi sen, kırmızı rakip. **Eğik levha ve neon kullanılmaz** (oyun sahibi "aşırı dijital" buldu). Yerleşim fikri başka bir kafa topu oyunundan; onun resmi, adı, logosu kullanılmaz, her şey kendi çizimimiz.
- Bu görünümün kuralları `stil.css` sonunda, "GECE STADI" başlığı altında. `stil.css` artık elle düzenlenir.
- Ana ekran: `.ust` üst haplar, `.yan` sol kutular, `#kah` kaidedeki karakterin adı, `.sagk` sağ kartlar (mod afişi `#mdk`, lig `#lgk`, fırsat `#frs`), `.alt` OYNA + bölümler. Yükleme ekranı `#yuk` (`ui.js` sonu): kayıt, karakter, saha ve yazı hazır olunca kalkar, en geç 9 sn. Sahnesi `index.html` başındaki küçük betikle kurulur: solda son oynanan karakter (`tosla-yk`), sağda rastgele rakip, ipuçları. Yalnız CSS transform/opacity oynar, çünkü o sırada ana iş parçacığı doludur. Logo `g/logo.webp`, taraftar siluetleri `g/seyir1-2.webp`.
- Maç sonu `#son`: `.snP` tek panel, `#sonY` portreler + ödüller, `#sonI` istatistik ve görevler (`#sT` düğmesi değiştirir). Profil `.pfK`.
- Düğme ve kart renkleri `--u` üst, `--a` alt, `--d` dudak. `--vr` seçili karakterin rengi (`vurguKur`). Uzun karakter adları kesilmez, `ui.js` sığana kadar küçültür.
- Tuvalde aynı dil `hud.js` yardımcılarıyla çizilir: `levha` (dolgun levha), `yz` (dış çizgili yazı), `sigdir`, `harfler` (üç katlı büyük yazı), `isin` (ışınlar), renkler `TKM` (0 sen, 1 rakip), `LCV`, `ALT_`, `HI`. Yeni gösterge ve ekran bunlarla yapılır.
- Ekran geçişi `gecis()` (`#gcs`, daralan daire), sıralı giriş `.yeni`. Menüde kürsü `kursu()`. Geniş telefonda tabela büyür, altındakiler `SKZ` kadar iner.
- Rakip arama (`ara.js`): `AR.hal` ara → dur → bul. Zemin `hizZemin` (iki yarım, hız çizgileri), ad hapı `kunye_`. Bota karşı `aramaBasla()`, online hızlı maçta `aramaOnline()`; ikisi de aynı ekran. Online'da lobi arka planda kurulur, rakip `onRakipAl()` ile karta gelir, maç iki tarafta da kart gösterilince başlar (`araBitti`, `macYukle`).
- Telefonda menü çiziminde ışık, işaret ve toz sayısı azdır (`TEL`), hız için.

## 500 temalı aksesuar (`aks500.js`, `araclar/aks500/`)
- No 176-675: 25 tema (`TEMA5`) x 20 parça (yer başına 4). Kimlik `acc_<tema>_<yer>_<model>`; `RES[id].tm` tema sırası, mağazadaki tema şeridi bununla süzer.
- Üretim `araclar/aks500/`: `tema.cjs` (renk, süs, yüzey), `model.cjs` (yer başına 20 model), `liste.cjs` (hangi parça, ad, nadirlik), `cizim.cjs` (resim), `noktalar.cjs` (tutunma noktaları), `paketle.py` (webp + `AK5` tablosu), `ekonomi.cjs` (`itemsData.json` satırları). Yalnız bir parçayı değiştirmek için `node cizim.cjs <ham> <no>`, sonra `paketle.py <ham>`. Ham resimler depoda değildir.
- `AK5` satırları elle değiştirilmez. Oturma ayarı `aks500.js` sonundaki kayıt döngüsündedir (`d` kaydırma, `f` boy, `w` kuyruk boyu).
- Canlanma: `AN5[n]` yüzey (canlan.js `yuz`), `PER5` pervane, `IS[id]` parçacık (`PA5`), `GC5` gözlük camı.
- Özgünleştirme: 500 parçanın hiçbiri başkasının kopyası değildir. 20'şer modelin her biri yalnız bir temada durur (`liste.cjs` `KAL`, 100 parça); kalan 400 parça `ozgun1.cjs`-`ozgun6.cjs` içinde tek tek modellenmiştir (`ek3.cjs` kısa modelleme dili). Kimlik, fiyat ve nadirlik değişmedi: kimlikteki model adı eski modelden kalmadır, görünüşü anlatmaz.
- Özgün parçada satır: `[ad, model, {ek eklem, don dönen daire, kirp göz, pa 'resim hareket adet', cm 'cam türü renk renk'}]`. `node liste.cjs` aynı adı ve aynı canlandırmayı yakalar; boş çıktı doğru demektir. Oyundaki karşılığı `site/ozgun.js`: `C6` parçacık resimleri, `HR6` hareketler, `CM6` cam türleri; `canlan.js` `OYN5` dönen daire ve göz kırpma.
- Aksesuar resimleri istendikçe yüklenir, bellekte son kullanılan `AIL` tanesi kalır (`aimTemiz`).

## Ekran tuşlarını yerleştirme (`duzen.js`)
- Ayarlar ya da mola > "Ekran tuşlarını yerleştir". Yer ekranın oranı olarak saklanır: `A.dkd={b:{tuş:[x,y,boy]},op}`. Dokunulmayan tuş `dokun.js` `DT`/`DTU` yerinde kalır; yeri `dkYer(tuş)` verir. Hazır düzenler: Standart, Solak, Büyük.
- Kayıt bu cihazda durur, hesaba gitmez (her telefonun ekranı ayrı).
