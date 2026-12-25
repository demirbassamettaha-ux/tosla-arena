/* Ekonomi sınıfları (ekonomi/) ile oyun ekranları arasındaki köprü. Bütün DOM işi burada; mantık sınıfları DOM bilmez. */
import { ItemDatabase, ACCESSORY_SLOTS } from './ekonomi/ItemDatabase.js?v=7c16f6b1c0';
import { SaveManager } from './ekonomi/SaveManager.js?v=7c16f6b1c0';
import { InventoryManager } from './ekonomi/InventoryManager.js?v=7c16f6b1c0';
import { StoreManager } from './ekonomi/StoreManager.js?v=7c16f6b1c0';
import { StatsCalculator } from './ekonomi/StatsCalculator.js?v=7c16f6b1c0';
import { MatchRewards } from './ekonomi/MatchRewards.js?v=7c16f6b1c0';
import { ScratchCardManager } from './ekonomi/ScratchCardManager.js?v=7c16f6b1c0';
import { WheelManager } from './ekonomi/WheelManager.js?v=7c16f6b1c0';
import { Progression } from './ekonomi/Progression.js?v=7c16f6b1c0';

const db = await ItemDatabase.load('ekonomi/itemsData.json');
const inv = new InventoryManager(db, new SaveManager());
if (inv.init().status === 'new') { inv.saves.data.gifts.push(...HDL.map(h => h.k)); inv.saves.save(); } // toplu hediye yalnız eski kayıtlara
const store = new StoreManager(db, inv), calc = new StatsCalculator(db, inv), rewards = new MatchRewards(db, inv, calc), scratch = new ScratchCardManager(db, inv, store), wheel = new WheelManager(db, inv, store), prog = new Progression({ db, inventory: inv, store });
store.isDeal = (table, id) => prog.isDeal(table, id); prog.init(); hsGoc(inv.saves.data);

const IX = new Map(db.data.characters.map(d => [d.id, CH.findIndex(c => c.no === d.spriteId)])), ID = CH.map(c => db.data.characters.find(d => d.spriteId === c.no).id);
const SLOT = { glasses: ['Gözlük', 'g'], hat: ['Şapka', 'h'], shoes: ['Krampon', 's'], tail: ['Kuyruk', 't'], collar: ['Yaka', 'y'] };
const say = n => Math.round(n).toLocaleString('tr-TR'), renk = r => db.getRarity(r).color, nad = r => db.getRarity(r).name;
const urls = {}, SIMG = { altin: 'g/para.webp', elmas: 'g/gem.webp', kese: 'g/yigin.webp', sandik: 'g/sandik.webp' }, sim = n => `<img alt="" src="${SIMG[n] || (urls[n] || (SETH ? urls[n] = simge(n).toDataURL() : simge(n).toDataURL()))}">`, ikon = id => `<img alt="" src="${urls[id] ||= gucIkon(id).toDataURL()}">`;
const HATA = { NOT_ENOUGH_COINS: 'Altın yetmiyor', NOT_ENOUGH_DIAMONDS: 'Elmas yetmiyor', NOT_ENOUGH_SHARDS: 'Parça yetmiyor', ON_COOLDOWN: 'Paket henüz hazır değil' };
const statTr = s => ({ hiz: s.speed, zip: s.jump, sut: s.shotPower, den: s.size });
const eqOf = e => ({ g: e.glassesId, h: e.hatId, s: e.shoesId, t: e.tailId, y: e.collarId, k: e.goalId || undefined, b: e.ballId || undefined });
const aksGor = (id, sinif = '') => RES[id] ? `<img alt="" loading="lazy" decoding="async" class="${sinif}" src="a/${RES[id].n}.webp">` : `<canvas data-t="accessory" data-id="${id}"></canvas>`;
const bonusYaz = b => [['coinMultiplier', 'altın'], ['fanMultiplier', 'taraftar'], ['xpMultiplier', 'XP']].filter(([k]) => b[k] > 1.0001).map(([k, t]) => `+%${Math.round((b[k] - 1) * 100)} ${t}`).join(', ');
const fiyat = (cur, n) => cur === 'free' ? 'Ücretsiz' : `<span class="pr">${sim(cur === 'coins' ? 'altin' : 'elmas')}${say(n)}</span>`;
const gucVer = (id, level, stok) => { const d = db.getPower(id); return { id, ad: d.name, tur: d.category, lv: d.levels.find(l => l.level === level), stok }; };
let bt = 0;
function bildir(s, iyi) { const b = $('bild'); b.textContent = s; b.classList.toggle('iyi', !!iyi); b.classList.add('on'); clearTimeout(bt); bt = setTimeout(() => b.classList.remove('on'), 1900); }
const sonuc = r => { if (r.ok) return true; bildir(HATA[r.reason] || 'Bu şu an yapılamıyor'); return false; };

/* ---------- Cüzdan ---------- */
/** c, d verilirse kasadaki yerine onları yazar: çark durmadan ödül belli olmasın. */
function cuzdan(c = inv.getBalance('coins'), d = inv.getBalance('diamonds')) {
  const h = `<button data-mg="takviye" title="Elmas bozdurup altın al">${sim('altin')}${say(c)}${ik('arti')}</button><span>${sim('elmas')}${say(d)}</span>`;
  for (const e of document.querySelectorAll('[data-cuz]')) e.innerHTML = h;
}
// Ödül simgesi ve adı: [resim, yazı]
const TKV = { boost_cift_altin: ['Çift altın', () => simge('kese')], boost_cift_taraftar: ['Çift taraftar', () => simge('taraftar')], boost_ekstra_sure: ['Ek süre', () => gucIkon('pow_zaman_yavaslat')], boost_dolu_enerji: ['Dolu enerji', () => gucIkon('pow_ates_topu')] };
const odulIk = r => r.type === 'coins' ? [(r.amount > 499 ? SIMG.kese : SIMG.altin), 'altın'] : r.type === 'diamonds' ? [SIMG.elmas, 'elmas'] : r.type === 'booster' ? [urls[r.id] || (SETH ? urls[r.id] = TKV[r.id][1]().toDataURL() : TKV[r.id][1]().toDataURL()), TKV[r.id][0]] : r.type === 'pack' ? ['g/p_kar2.webp', db.getPack(r.id).name] : r.type === 'fans' ? [urls.taraftar ||= simge('taraftar').toDataURL(), 'taraftar'] : [xpResim(), 'XP'];
const xpResim = () => resimYap('xp', 128, 128, c => setCiz(c, 'xp', 64, 64, 128));
const urunGor = (table, id) => table === 'goals' ? kaleTuval(id) : table === 'balls' ? topTuval(id) : table === 'emotes' ? `<img alt="" src="${ifResim(id)}">` : table === 'characters' ? `<canvas data-t="character" data-id="${id}"></canvas>` : aksGor(id);
const urunAd = (table, id) => table === 'emotes' ? IFD.find(q => q.id === id).ad : (table === 'goals' ? db.getGoal(id) : table === 'balls' ? db.getBall(id) : table === 'characters' ? db.getCharacter(id) : db.getAccessory(id)).name;
// indirim varsa eski fiyat üstü çizili durur
const rafFiyat = (table, id) => { const p = store.getShelfPrice(table, id); return `<span class="pr">${sim(p.currency === 'coins' ? 'altin' : 'elmas')}${p.price < p.fullPrice ? `<s>${say(p.fullPrice)}</s>` : ''}${say(p.price)}</span>`; };
const rafYeter = (table, id) => { const p = store.getShelfPrice(table, id); return inv.canAfford(p.currency, p.price) ? '' : 'az'; };

/* ---------- Mağaza ---------- */
const MASKOT = { pack_gunluk: ['Şampiyon', '#3fae6a'], pack_siradan: ['Korsan', '#7f9ad8'], pack_nadir: ['Ninja', '#2f8ff0'], pack_efsanevi: ['Aslan', '#f09a1c'], pack_super: ['Yıldırım', '#c03cf0'], pack_ozel_karakter: ['', '#e0a01c', 'p_kar2'], pack_ozel_aksesuar: ['', '#9a4ae0', 'p_aks2'], pack_mega_karakter: ['', '#b8641c', 'p_kar1'], pack_mega_aksesuar: ['', '#5a3ad0', 'p_aks1'], pack_guc: ['', '#e0503a'], pack_guc_buyuk: ['', '#7a3ce0'] };
const SEK = [['vitrin', 'Vitrin', 'g/sandik'], ['paket', 'Paketler', 'g/p_kar2'], ['aks', 'Aksesuarlar', 'a/60'], ['kale', 'Kaleler', 'g/kale'], ['top', 'Toplar', 'tp/6'], ['ifade', 'İfadeler', ''], ['kis', 'Kış özel', 'a/0'], ['guc', 'Süper güçler', '', 'pow_ates_topu'], ['kazi', 'Şans', 'g/bpara'], ['takviye', 'Takviye', 'g/elmas3']];
const sekIkon = (r, g) => `<img alt="" src="${r ? r + '.webp' : g ? ikon(g).match(/src="([^"]+)/)[1] : ifResim('gul')}">`;
let sekme = 'vitrin', oran = '', paketGeri = 'magaza';
/* Karakter ve güç paketleri: parlak folyo. Gövde bir kez çizilip saklanır; karakter ya da güç ikonları, ışık ve kıvılcımlar her karede üstüne gelir.
   renkler: [açık, orta, koyu, kontur, ışık, kıvılcım], sonda çevredeki süs: k kıvılcım, s şimşek, y yıldız */
const FOLYO = {
  pack_gunluk: ['#9dffb4', '#2cba62', '#136248', '#0b3b30', '#3dff8c', '#a4ffae', 'k'],
  pack_siradan: ['#d3e4ff', '#7f9fdc', '#43609f', '#1a2750', '#9cc4ff', '#a9dcff', 'k'],
  pack_nadir: ['#7fe4ff', '#1b93f4', '#0f45b0', '#0a2468', '#22b4ff', '#8df3ff', 's'],
  pack_efsanevi: ['#fff2a4', '#f8b42a', '#b8690e', '#5a2f08', '#ffc83c', '#fff3b8', 'y'],
  pack_super: ['#ffc4ff', '#c044f0', '#6a1cb0', '#320a5e', '#ee5cff', '#ffc8ff', 'sy'],
  pack_guc: ['#ffc09a', '#ee5236', '#981c1c', '#480a12', '#ff6a3c', '#ffd08a', 'k'],
  pack_guc_buyuk: ['#c6c0ff', '#6a48f0', '#3418a0', '#180a58', '#7c6cff', '#c4d4ff', 'sy']
};
const GUCLER = { pack_guc: ['pow_bomba', 'pow_dev_top', 'pow_ates_topu'], pack_guc_buyuk: ['pow_zaman_yavaslat', 'pow_klon_kaleci', 'pow_buz_kale'] };
const FLK = {};
const folyoYol = (x, b = 0) => {
  const u = 83 - b, k = 135 - b, n = 17; x.beginPath();
  for (let i = 0; i <= n * 2; i++) x[i ? 'lineTo' : 'moveTo'](-u + i * u / n, -k + (i % 2 ? 5 : 0));
  x.lineTo(u, -110); x.quadraticCurveTo(u - 1, -98, u - 4, -88); x.lineTo(u - 4, 88); x.quadraticCurveTo(u - 1, 98, u, 110);
  for (let i = n * 2; i >= 0; i--) x.lineTo(-u + i * u / n, k - (i % 2 ? 5 : 0));
  x.lineTo(-u, 110); x.quadraticCurveTo(-u + 1, 98, -u + 4, 88); x.lineTo(-u + 4, -88); x.quadraticCurveTo(-u + 1, -98, -u, -110); x.closePath();
};
function folyoYap(id) {
  const [acik, orta, koyu, kon, isik] = FOLYO[id], Z = TEL ? 2 : 3, k = document.createElement('canvas'), x = k.getContext('2d'); k.width = 240 * Z; k.height = 330 * Z;
  x.setTransform(Z, 0, 0, Z, k.width / 2, k.height / 2); x.lineJoin = 'round';
  if (FOLYO[id][6] !== 'k') { const g = x.createRadialGradient(0, 0, 60, 0, 0, 160); g.addColorStop(0, hexA(isik, .5)); g.addColorStop(.34, hexA(isik, .24)); g.addColorStop(.56, hexA(isik, 0)); x.fillStyle = g; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .1; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - .11) * 200, Math.sin(a - .11) * 200); x.lineTo(Math.cos(a + .11) * 200, Math.sin(a + .11) * 200); x.fill(); } }
  for (const [r, q] of [[26, .4], [10, .7]]) { x.save(); x.shadowColor = hexA(isik, q); x.shadowBlur = r * Z; x.fillStyle = koyu; folyoYol(x); x.fill(); x.restore(); }
  folyoYol(x); let g = x.createRadialGradient(0, -4, 10, 0, 0, 158); g.addColorStop(0, acik); g.addColorStop(.3, orta); g.addColorStop(.6, orta); g.addColorStop(1, koyu); x.fillStyle = g; x.fill();
  x.save(); folyoYol(x); x.clip();
  // güneş ışınları
  g = x.createRadialGradient(0, 0, 14, 0, 0, 170); g.addColorStop(0, hexA(acik, 0)); g.addColorStop(.35, hexA(acik, .42)); g.addColorStop(1, hexA(acik, .34)); x.fillStyle = g;
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + .1, q = .1 + (i % 3) * .03; x.beginPath(); x.moveTo(0, 4); x.lineTo(Math.cos(a - q) * 210, Math.sin(a - q) * 210); x.lineTo(Math.cos(a + q) * 210, Math.sin(a + q) * 210); x.fill(); }
  x.fillStyle = lgr(x, 0, -136, 0, 136, [0, hexA(koyu, .7)], [.2, hexA(koyu, .28)], [.34, hexA(koyu, 0)], [.68, hexA(koyu, 0)], [.84, hexA(koyu, .34)], [1, hexA(koyu, .75)]); x.fillRect(-84, -136, 168, 272);
  // yan kıvrımlar: önce gölge, sonra parlak boru
  for (const d of [-1, 1]) {
    x.fillStyle = lgr(x, d * 80, 0, d * 50, 0, [0, hexA(kon, .62)], [.1, hexA(kon, .3)], [.2, hexA(kon, .1)], [.28, hexA(acik, .85)], [.34, hexA(acik, .3)], [.44, hexA(kon, .24)], [1, hexA(kon, 0)]); x.fillRect(d > 0 ? 50 : -80, -104, 30, 208);
  }
  const bul = (r, f) => { x.save(); x.filter = `blur(${r * Z}px)`; f(); x.restore(); };
  // şişkin gövde: altta gölge, köşelerde gerilme parlaması, üstte ışık yayı
  bul(3, () => { x.fillStyle = hexA(kon, .55); x.beginPath(); x.moveTo(-78, 112); x.quadraticCurveTo(0, 74, 78, 112); x.fill(); x.fillStyle = hexA(kon, .3); x.beginPath(); x.moveTo(-78, -112); x.quadraticCurveTo(0, -90, 78, -112); x.fill(); });
  bul(1.6, () => {
    x.fillStyle = hexA(acik, .8);
    for (const [a, b, q] of [[-1, -1, 1], [1, -1, .85], [-1, 1, .6], [1, 1, .6]]) { x.globalAlpha = q; poly(x, a * 78, b * 107, a * 40, b * 99, a * 64, b * 93, a * 70, b * 64); x.fill(); }
    x.globalAlpha = .8; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(-66, -99); x.quadraticCurveTo(0, -89, 66, -99); x.stroke();
    x.globalAlpha = .34; x.lineWidth = 2; x.beginPath(); x.moveTo(-62, 95); x.quadraticCurveTo(0, 79, 62, 95); x.stroke();
    x.strokeStyle = acik; x.globalAlpha = .2; x.lineWidth = 4; for (const [a, b, c, d] of [[-60, -50, -46, -84], [60, -36, 50, -76], [-58, 60, -40, 88], [54, 52, 42, 86]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + 5, (b + d) / 2, c, d); x.stroke(); }
  });
  // kaynaklı uçlar: yatay oluklar
  for (const d of [-1, 1]) {
    x.fillStyle = lgr(x, 0, d * 136, 0, d * 109, [0, hexA(kon, .1)], [.3, hexA(acik, .3)], [.7, hexA(kon, .2)], [1, hexA(kon, .55)]); x.fillRect(-84, d > 0 ? 109 : -136, 168, 27);
    for (let i = 0; i < 5; i++) { const y = d * (112 + i * 3.9); x.fillStyle = hexA(kon, .34); x.fillRect(-84, y - .8, 168, 1.6); x.fillStyle = hexA(acik, .36); x.fillRect(-84, y + .8, 168, 1); }
  }
  x.restore();
  folyoYol(x, 2.4); x.lineWidth = 1; x.strokeStyle = hexA(acik, .6); x.stroke(); folyoYol(x); x.lineWidth = 2.8; x.strokeStyle = kon; x.stroke();
  return k;
}
// uçları sivri kıvılcım; n>1 olursa kırık şimşek
function sivri(x, a, b, c, d, e, n, z) {
  const vx = c - a, vy = d - b, u = Math.hypot(vx, vy), nx = -vy / u, ny = vx / u;
  if (n === 1) { const mx = (a + c) / 2, my = (b + d) / 2, o = .13; poly(x, a, b, mx + nx * e + vx * o, my + ny * e + vy * o, mx + nx * e * .2 + vx * .02, my + ny * e * .2 + vy * .02, c, d, mx - nx * e - vx * o, my - ny * e - vy * o, mx - nx * e * .2 - vx * .02, my - ny * e * .2 - vy * .02); return; }
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const uc = !i || i === n, q = uc ? i / n : i / n + .05 * Math.sin(i * 5 + z), o = uc ? 0 : (i % 2 ? 1 : -1) * u * (.07 + .045 * Math.sin(i * 7 + z)), w = uc ? 0 : e * (.45 + .75 * Math.sin(Math.PI * q)), px = a + vx * q + nx * o, py = b + vy * q + ny * o;
    L.push(px + nx * w + vx / u * w * .6, py + ny * w + vy / u * w * .6); R.unshift([px - nx * w - vx / u * w * .6, py - ny * w - vy / u * w * .6]);
  }
  poly(x, ...L, ...R.flat());
}
const SIMSEK = [[-119, -86, -68, -46, 2.6, 5], [-119, 92, -62, 26, 3.4, 5], [118, -94, 60, -34, 3.8, 5], [48, 24, 114, 60, 2.6, 5], [-46, -152, -34, -76, 2, 5], [46, 84, 56, 152, 2.4, 5], [-92, 62, -58, 60, 1.6, 3], [90, -62, 112, -50, 1.6, 3]];
const KIVIL = [[-114, -56, -85, -34, 3.4], [112, -76, 90, -54, 2.6], [116, -48, 86, -26, 3.6], [-96, -72, -90, -64, 1.6], [-116, 78, -86, 54, 3.4], [88, 54, 116, 76, 3.4], [-108, 28, -94, 24, 1.6], [92, 36, 104, 30, 1.6], [-92, -28, -86, -24, 1.4], [92, 8, 98, 12, 1.6], [-100, 48, -92, 42, 1.3], [96, -2, 104, -6, 1.2]];
const YILDIZ = [[108, -60, 13], [-104, 52, 14], [-98, -66, 9], [104, 72, 10], [-108, -34, 6], [76, 98, 9], [92, -40, 5], [-88, 14, 4], [106, 24, 4], [98, -92, 4], [-78, -108, 7], [88, 40, 4], [40, -146, 3.4], [-34, -144, 3], [-96, 90, 5]];
const yildiz4 = (x, a, b, r) => { x.beginPath(); for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2 - Math.PI / 2, e = q + Math.PI / 2; if (!i) x.moveTo(a + Math.cos(q) * r, b + Math.sin(q) * r); x.quadraticCurveTo(a + Math.cos(q + Math.PI / 4) * r * .1, b + Math.sin(q + Math.PI / 4) * r * .1, a + Math.cos(e) * r * (i % 2 ? 1 : .8), b + Math.sin(e) * r); } x.fill(); };
function folyoSus(x, id, t, on) {
  const [, , , , isik, kv, tur] = FOLYO[id]; x.save(); x.globalCompositeOperation = 'lighter';
  if (tur.includes('k') && !on) KIVIL.forEach(([a, b, c, d, e], i) => { const q = .5 + .5 * Math.sin(t * 2.6 + i * 2.1), m = 1 + .1 * q; gl_(x, isik, (a + c) / 2, (b + d) / 2, 9 + e * 3, .3 + .4 * q); x.globalAlpha = .45 + .55 * q; x.fillStyle = kv; sivri(x, a * m, b * m, c, d, e, 1, i); x.fill(); });
  if (tur.includes('s')) SIMSEK.forEach(([a, b, c, d, e, n], i) => { if ((i > 3 && i < 6) !== !!on && tur !== 'sy' || on && tur === 'sy') return; const f = Math.sin(t * 3.1 + i * 1.9) + .5 * Math.sin(t * 11 + i * 5), q = clamp(.62 + f * .34, .16, 1), z = i + (t * 3 + i * .4 | 0); x.globalAlpha = q * .3; x.fillStyle = isik; sivri(x, a, b, c, d, e * 2.7, n, z); x.fill(); x.globalAlpha = q; x.fillStyle = kv; sivri(x, a, b, c, d, e, n, z); x.fill(); x.fillStyle = '#fff'; sivri(x, a, b, c, d, e * .42, n, z); x.fill(); });
  if (tur.includes('y') && !on) YILDIZ.forEach(([a, b, r], i) => { const q = .5 + .5 * Math.sin(t * 2.2 + i * 1.7); gl_(x, isik, a, b, r * 1.7, .35 + .45 * q); x.globalAlpha = .5 + .5 * q; x.fillStyle = kv; yildiz4(x, a, b, r * (.72 + .34 * q)); });
  x.restore();
}
function folyoCiz(x, id, ad, t) {
  const k = FLK[id] ||= folyoYap(id), [, , , , isik, kv, tur] = FOLYO[id];
  x.globalCompositeOperation = 'lighter'; gl_(x, isik, 0, 0, 158, .34 + .07 * Math.sin(t * 1.9)); x.globalCompositeOperation = 'source-over'; folyoSus(x, id, t);
  x.imageSmoothingQuality = 'high'; x.drawImage(k, -120, -165, 240, 330); if (tur === 's') folyoSus(x, id, t, 1);
  if (ad) { gl_(x, '#000000', 4, 66, 52, .3); drawChar(x, CH.findIndex(k => k.ad === ad), 0, 70, .585, 1, idle(t, id.length), t); }
  else [[-35, 28, 72], [36, 31, 72], [0, -42, 100]].forEach(([a, b, z], i) => { const y = b + Math.sin(t * 2 + i * 2) * 3; gl_(x, '#000000', a, y + 8, z * .62, .42); x.drawImage(gucIkon(GUCLER[id][i]), a - z / 2, y - z / 2, z, z); });
  // üstünden geçen ışık
  const q = ((t * .4 + id.length * .13) % 2.8) * 230 - 170; if (q < 160) { x.save(); folyoYol(x, 1.5); x.clip(); x.globalCompositeOperation = 'lighter'; x.fillStyle = lgr(x, q - 26, 0, q + 26, 0, [0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.34)'], [1, 'rgba(255,255,255,0)']); poly(x, q + 6, -140, q + 46, -140, q - 6, 140, q - 46, 140); x.fill(); x.restore(); }
  if (tur.includes('y')) { x.globalCompositeOperation = 'lighter'; for (const [a, b, r, o] of [[-62, -94, 15, 0], [66, 92, 12, 2]]) { const u = .5 + .5 * Math.sin(t * 1.8 + o); gl_(x, kv, a, b, r * 1.3, .5 * u + .2); x.globalAlpha = .4 + .6 * u; x.fillStyle = '#fff'; yildiz4(x, a, b, r * (.7 + .4 * u)); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  txt(x, 'TOSLA', 0, 84, 31, '#fff', { st: 7 });
}
// Paket tuvali: folyo ya da hazır resim (özel paketler)
function paketCiz(id, c) {
  const w = c.clientWidth, h = c.clientHeight, e = Math.min(2, devicePixelRatio || 1); if (!w) return;
  if (c.width !== (w * e | 0) || c.height !== (h * e | 0)) { c.width = w * e; c.height = h * e; }
  const x = c.getContext('2d'), s = Math.min(c.width / 200, c.height / 262), [ad, r, resim] = MASKOT[id], t = mt;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
  if (FOLYO[id]) { const z = Math.min(c.width / 244, c.height / 310); x.translate(c.width / 2, c.height / 2); x.scale(z, z); x.rotate(Math.sin(t * 1.3 + id.length) * .012); return folyoCiz(x, id, ad, t); }
  x.translate(c.width / 2, c.height / 2 + 14 * s); x.scale(s, s); x.rotate(Math.sin(t * 1.3 + id.length) * .02);
  if (resim) { const im = GI[resim]; if (im) { const q = Math.min(176 / im.width, 236 / im.height); x.globalCompositeOperation = 'lighter'; gl_(x, r, 0, -8, 150, .55); x.globalCompositeOperation = 'source-over'; x.drawImage(im, -im.width * q / 2, -im.height * q / 2 - 8, im.width * q, im.height * q); } return; }
}
const oranAd = d => d.type === 'coins' ? 'Altın' : d.type === 'diamonds' ? 'Elmas' : `${nad(d.rarity)} ${{ character: 'karakter', accessory: 'aksesuar', power: 'güç' }[d.type]}`;
const sure = s => { const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return h ? `${h} sa ${m} dk` : `${m} dk ${String(s % 60).padStart(2, '0')} sn`; };
const paketYazi = p => p.category === 'special' ? (p.id.endsWith('karakter') ? `${p.rolls} karakter parçası kartı. En az biri Süper${p.id.includes('mega') ? ', hepsi Efsanevi veya Süper' : ''}.` : `${p.rolls} aksesuar parçası kartı. ${p.id.includes('mega') ? 'Hepsi Efsanevi veya Süper, bol parçalı.' : 'Nadir, Efsanevi ve Süper ekipman.'}`) : p.category === 'power' ? `${p.rolls} güç kartı. Kullanım hakkı ve parça verir.` : p.id === 'pack_gunluk' ? `4 saatte bir açılır. ${p.rolls} ödül.` : p.guaranteedRarity ? `${p.rolls} ödül. En az biri Süper karakter parçası.` : `${p.rolls} ödül: karakter ve aksesuar parçası ya da altın.`;
const satDug = (cur, n, a, y = '') => `<button class="bt ${cur === 'diamonds' ? 'mv' : cur === 'free' ? 'ys' : 'al'} ${cur !== 'free' && !inv.canAfford(cur, n) ? 'az' : ''}" ${a}>${y || fiyat(cur, n)}</button>`;
const urunKart = (c, ust, ad, p, b, ek = '') => `<div class="urn" style="--c:${c}">${ek}${ust}<b>${ad}</b>${p}${b}</div>`;
const paketGor = id => MASKOT[id][2] ? `<img class="pk" src="g/${MASKOT[id][2]}.webp" alt="">` : `<canvas ${FOLYO[id] ? 'class="fp"' : ''} data-p="${id}"></canvas>`;
const paketDug = p => { const st = store.getPackState(p.id); return st.remainingSeconds > 0 ? `<button class="bt" disabled data-say="${p.id}">${sure(st.remainingSeconds)}</button>` : satDug(p.currency, p.price, `data-ac="${p.id}"`); };
function paketKart(p) {
  const ac = oran === p.id;
  return urunKart(MASKOT[p.id][1], ac ? '' : paketGor(p.id), p.name, ac ? `<ul>${store.getDropRates(p.id).map(d => `<li><span>${oranAd(d)}</span><span>%${d.dropRate}</span></li>`).join('')}</ul>` : `<p>${paketYazi(p)}</p>`, paketDug(p), `<button class="orn" data-o="${p.id}" title="Çıkma oranları" aria-label="${p.name} çıkma oranları">${ik(ac ? 'kapat' : 'bilgi')}</button>`);
}
const paketTuval = R => [...R.querySelectorAll('canvas[data-p]')].map(c => [c, k => paketCiz(k.dataset.p, k)]);
function magazaCiz() {
  if (!FLK.hazir) { FLK.hazir = 1; Object.keys(FOLYO).forEach((k, i) => setTimeout(() => { FLK[k] ||= folyoYap(k); }, 250 + i * 140)); } // folyolar takılma olmasın diye sırayla hazırlanır
  cuzdan(); $('mgS').innerHTML = SEK.map(([k, a, r, g]) => `<button class="${k === sekme ? 'on' : ''}" data-s="${k}" ${k === 'vitrin' && store.getPackState('pack_gunluk').canOpen ? 'data-n="1"' : ''}>${sekIkon(r, g)}${a}</button>`).join('');
  const kok = $('mgR'); kartlar = []; window.KAR = sekme === 'kis'; $('magaza').classList.toggle('kis', sekme === 'kis');
  ({ vitrin: vitrinRaf, paket: paketRaf, aks: aksMagaza, kale: kaleMagaza, top: kaleMagaza, ifade: ifadeRaf, kis: kisMagaza, guc: gucRaf, kazi: kaziRaf, takviye: takviyeRaf })[sekme](kok);
}
function vitrinRaf(kok) {
  const g = db.getPack('pack_gunluk'), one = db.data.packs.filter(p => p.category === 'special'), o = one[prog.today() % one.length], D = prog.getDeals();
  kok.innerHTML = `<div class="vtr"><div class="vbg" style="--u:${MASKOT[o.id][1]};--a:#3a1c78"><i class="et">Bugünün paketi</i>${paketGor(o.id)}<b>${o.name}</b><p>${paketYazi(o)}</p>${paketDug(o)}</div><div class="vbg" style="--u:#46dba6;--a:#0f6f5a"><i class="et">Ücretsiz</i>${paketGor(g.id)}<b>${g.name}</b><p>${paketYazi(g)}</p>${paketDug(g)}</div></div>
  <h3>Günün fırsatları<small>Yenilenmesine ${sa_(prog.secondsToMidnight())}</small></h3><div class="frg">${D.map(d => { const t = susBul(d.table, d.id) || db.getAccessory(d.id); return `<div class="urn fr1" style="--c:${renk(t.rarity)}"><i class="et">−%30</i><span class="kr_">${urunGor(d.table, d.id)}</span><b>${esc(t.name)}</b><p>${nad(t.rarity)} ${SUS[d.table] ? SUS[d.table].ad : SLOT[t.slot][0].toLocaleLowerCase('tr')}${d.owned ? '' : `<br><s>${say(d.fullPrice)}</s>`}</p>${d.owned ? '<button class="bt" disabled>Senin</button>' : `<button class="bt al ${rafYeter(d.table, d.id)}" data-fr="${d.table}:${d.id}">${fiyat('coins', d.price)}</button>`}</div>`; }).join('')}</div>`;
  kartlar = [...paketTuval(kok), ...[...kok.querySelectorAll('.fr1 canvas')].map(canli)];
}
function paketRaf(kok) {
  const G = [['special', 'Özel paketler', `Açmak için gereken parça: ${db.data.rarities.map(r => `${r.name} ${r.unlockShards}`).join(', ')}`], ['character', 'Karakter paketleri', 'Parçaları tamamla, aç. Başladıkların daha sık çıkar'], ['power', 'Güç paketleri', 'Maçta kullandığın süper güçler']];
  kok.innerHTML = G.map(([c, a, y]) => `<h3>${a}<small>${y}</small></h3><div class="raf">${db.data.packs.filter(p => p.category === c).map(paketKart).join('')}</div>`).join(''); kartlar = paketTuval(kok);
}
function ifadeRaf(kok) {
  kok.innerHTML = `<h3>İfadeler<small>Maçta tek tuşla göster, Dolap'tan yuvaya koy</small></h3><div class="raf">${db.data.emotes.map(d => { const o = inv.getOwned('emotes', d.id), t = inv.getEquipped().emoteIds.includes(d.id); return urunKart(renk(d.rarity), `<img alt="" src="${ifResim(d.id)}">`, IFD.find(q => q.id === d.id).ad, '', o ? `<button class="bt" disabled>${t ? 'Yuvada' : 'Senin'}</button>` : `<button class="bt al ${rafYeter('emotes', d.id)}" data-if="${d.id}">${rafFiyat('emotes', d.id)}</button>`); }).join('')}</div>`;
}
function gucRaf(kok) {
  kok.innerHTML = `<h3>Süper güçler<small>Her alış ${db.config.powerBuyStock} kullanım hakkı verir, sende yoksa gücü de açar</small></h3><div class="raf">${db.data.powers.slice().sort((a, b) => a.shopCoins - b.shopCoins).map(d => { const o = inv.getOwned('powers', d.id); return urunKart(renk(d.rarity), ikon(d.id), d.name, `<p>${d.description}. ${nad(d.rarity)}.</p>`, `<button class="bt al ${rafYeter('powers', d.id)}" data-gc="${d.id}">${rafFiyat('powers', d.id)}</button>`, `<i class="et ind">${o ? `${o.stock} hak` : 'Kilitli'}</i>`); }).join('')}</div>`;
}
function gucAl(id) { const yeni = !inv.getOwned('powers', id); if (!sonuc(store.buyPower(id))) return false; const b = inv.getEquipped().powerIds.indexOf(''); if (yeni && b >= 0) inv.equipPower(b, id); SES.hazir(); bildir(`${db.getPower(id).name}: +${db.config.powerBuyStock} hak${yeni && b < 0 ? '. Dolaptan yuvaya koy' : ''}`, 1); return true; }
function kaziRaf(kok) {
  kok.innerHTML = `<h3>Kazı kazan<small>Aynı simgeden 3 tane bulursan ödül senin</small></h3><div class="vtr es">${db.data.scratchCards.map((s, i) => `<div class="vbg" style="--u:${i ? '#4aa0ff' : '#ffb52e'};--a:${i ? '#2a2f9a' : '#a8400c'}"><img src="g/${i ? 'elmas3' : 'sandik'}.webp" alt=""><b>${s.name}</b><p>${BUYUK[s.id]}. Kazanma şansı %${100 - s.outcomes[0].dropRate}.</p>${satDug(s.currency, s.price, `data-kz="${s.id}"`)}</div>`).join('')}</div><h3>Şans çarkı<small>Boş dilim yok, her çevirişte bir ödül</small></h3><div class="vtr es">${db.data.wheels.map((w, i) => `<div class="vbg" style="--u:${i ? '#4aa0ff' : '#ffb52e'};--a:${i ? '#2a2f9a' : '#a8400c'}"><img src="i/cark${i ? 2 : ''}.webp" alt=""><b>${w.name}</b><p>${CARKY[w.id]}.</p><button class="bt ${i ? 'mv' : 'al'}" data-cr="${w.id}">Çarka git</button></div>`).join('')}</div>`;
}
function takviyeRaf(kok) {
  const N = { boost_cift_altin: 'Sonraki maçta kazandığın altın iki katına çıkar.', boost_cift_taraftar: 'Sonraki maçta iki kat taraftar kazanırsın.', boost_ekstra_sure: 'Maça 15 saniye eklenir.', boost_dolu_enerji: 'Maça özel şut enerjin dolu başlarsın.' };
  kok.innerHTML = `<h3>Takviyeler<small>Serbest maç ve kupada, karakter seçerken aç</small></h3><div class="raf">${db.data.boosters.map(b => { const v = inv.getOwned('boosters', b.id)?.count || 0; return urunKart('#8a6cf0', `<img alt="" src="${odulIk({ type: 'booster', id: b.id })[0]}">`, b.name, `<p>${N[b.id]}</p>`, satDug('coins', b.coinPrice, `data-tk="${b.id}"`), v ? `<i class="et ind">×${v}</i>` : ''); }).join('')}</div><h3>Elmas bozdur<small>Elmasını altına çevir</small></h3><div class="raf">${db.data.currencyExchange.map((x, i) => urunKart('#3f8bf0', sim(['altin', 'kese', 'sandik'][i]), x.name, `<p>${say(x.coins)} altın</p>`, satDug('diamonds', x.diamonds, `data-dv="${x.id}"`))).join('')}</div>`;
}
/* ---------- Aksesuar rafı ---------- */
let aSlot = 'hepsi', aSay = 0, aSec = '', aTema = -1, aKay = 0;
const AT = [['hepsi', 'Hepsi'], ['hat', 'Şapka'], ['shoes', 'Krampon'], ['tail', 'Kuyruk'], ['collar', 'Yaka'], ['glasses', 'Gözlük']];
const IK_ = { al: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h3l3 11h10l3-8H7"/><circle cx="9.500" cy="19.500" r="1.400" fill="#fff"/><circle cx="17" cy="19.500" r="1.400" fill="#fff"/></svg>' };
const statYaz = (d, k = 1, arti = '+') => { const s = d.baseStats; return [['hız', s.speed], ['şut', s.shotPower], ['zıplama', s.jump], ['boyut', s.size]].filter(q => q[1] > 0).map(([a, v]) => `${arti}${(v * k).toFixed(1).replace('.', ',')} ${a}`).join(', '); };
const giyili = id => { const e = inv.getEquipped(); return ACCESSORY_SLOTS.some(s => e[s + 'Id'] === id); };
function aksKart(d) {
  const o = inv.getOwned('accessories', d.id), y = db.getRarity(d.rarity).order + 2;
  return `<button class="ak ${d.id === aSec ? 'secili' : ''} ${o && giyili(d.id) ? 'kusan' : ''}" style="--c:${renk(d.rarity)}" data-ak="${d.id}" title="${esc(d.name)}"><s>${SLOT[d.slot][0]}</s><span class="ik">${o ? 'Sv.' + o.level : IK_.al}</span><span class="kr_">${aksGor(d.id)}</span><em>${esc(d.name)}</em><span class="yz" aria-label="${y} yıldız">${'★'.repeat(y)}<i>${'★'.repeat(5 - y)}</i></span>${o ? `<span class="ft">${giyili(d.id) ? 'Takılı' : 'Tak'}</span>` : `<span class="ft">${rafFiyat('accessories', d.id)}</span>`}${!o && prog.isDeal('accessories', d.id) ? '<i class="et ind">−%30</i>' : ''}</button>`;
}
function aksDugme(d) {
  const o = inv.getOwned('accessories', d.id), m = o && inv.getUpgradeCost('accessories', d.id);
  return !o ? `<button class="bt al ${rafYeter('accessories', d.id)}" data-sat="${d.id}">${rafFiyat('accessories', d.id)}</button>` : `<button class="bt ${giyili(d.id) ? '' : 'al'}" data-tak="${d.id}">${giyili(d.id) ? 'Çıkar' : 'Tak'}</button>` + (m ? `<button class="bt ys ${o.shards < m.shards || !inv.canAfford('coins', m.coins) ? 'az' : ''}" data-yuk="${d.id}">Sv. ${m.level} ${fiyat('coins', m.coins)}</button><p>${o.shards}/${m.shards} parça. Parçalar paketlerden çıkar.</p>` : '<p>En üst seviye</p>');
}
const deneEq = d => ({ ...eqOf(inv.getEquipped()), ...(d ? { [SLOT[d.slot][1]]: d.id } : {}) });
const canliAks = kok => [...kok.querySelectorAll('.ak canvas')].map(canli);
// son gelenler rafın başında
const aksRaf = () => { const L = db.data.accessories.filter(a => (aSlot === 'hepsi' || a.slot === aSlot) && (aTema < 0 || RES[a.id]?.tm === aTema)), y = a => a.imageId > 175 ? 3 : a.imageId > 165 ? 2 : a.imageId > 85 ? 1 : 0; return L.map(a => [a, y(a)]).sort((a, b) => b[1] - a[1]).map(q => q[0]); };
function aksMagaza(kok) {
  const T = aksRaf(), ns = Math.ceil(T.length / 10); aSay = clamp(aSay, 0, ns - 1); const L = T.slice(aSay * 10, aSay * 10 + 10);
  if (!T.some(a => a.id === aSec)) aSec = L[0].id; const d = db.getAccessory(aSec), k = db.getLevel(inv.getOwned('accessories', aSec)?.level || 1).statMultiplier;
  kok.innerHTML = `<div class="dkn"><div class="pnl den"><div class="sah"><canvas></canvas></div><b>${esc(d.name)}</b><p>${nad(d.rarity)}. ${statYaz(d, k)}${bonusYaz(d.bonus) ? '. ' + bonusYaz(d.bonus) : ''}</p>${aksDugme(d)}</div><div class="sag"><div class="alt2 skm">${AT.map(([s, a]) => `<button class="${s === aSlot ? 'on' : ''}" data-as="${s}">${a}</button>`).join('')}<span>${ns > 1 ? `<button class="ib" data-sy="-1" aria-label="Önceki sayfa">${ik('geri')}</button>${aSay + 1}/${ns}<button class="ib" data-sy="1" aria-label="Sonraki sayfa">${ik('ileri')}</button>` : ''}</span></div><div class="tmS">${[['', 'Tümü', 0, '#5b86c9', '#a9c8ff'], ...TEMA5].map((q, i) => `<button class="${i - 1 === aTema ? 'on' : ''}" data-tm="${i - 1}" style="--c:${q[3]};--a:${q[4]}"><i></i>${q[1]}</button>`).join('')}</div><div class="akg">${L.map(aksKart).join('')}</div></div></div>`;
  const ts = kok.querySelector('.tmS'); ts.scrollLeft = aKay; ts.onscroll = () => aKay = ts.scrollLeft; ts.onwheel = e => { if (!e.deltaX) { ts.scrollLeft += e.deltaY; e.preventDefault(); } };
  kartlar = [[kok.querySelector('.den canvas'), EKO.secili(), 1, 1, { eq: deneEq(d) }], ...canliAks(kok)];
}
/* ---------- Kale rafı ---------- */
let kSay = 0, kSec = '', kNad = 'hepsi';
const KT = [['hepsi', 'Hepsi'], ['common', 'Sıradan'], ['rare', 'Nadir'], ['legendary', 'Efsanevi'], ['super', 'Süper']];
// kale ve top rafı aynı düzendir
const SUS = {
  goals: { ad: 'kale', bul: id => db.getGoal(id), alan: 'goalId', tak: id => inv.equipGoal(id), yazi: 'Maçta savunduğun kalede görünür, güce etkisi yoktur.' },
  balls: { ad: 'top', bul: id => db.getBall(id), alan: 'ballId', tak: id => inv.equipBall(id), yazi: 'Maç senin topunla oynanır. Rakibin de topu varsa her golden sonra sıra değişir. Güce etkisi yoktur.' }
};
const susBul = (T, id) => SUS[T] && SUS[T].bul(id), rafT = () => sekme === 'top' ? 'balls' : 'goals';
const kaleRaf = () => db.data[rafT()].filter(g => kNad === 'hepsi' || g.rarity === kNad).sort((a, b) => a.shopCoins - b.shopCoins);
const susTak = (T, id) => inv.getEquipped()[SUS[T].alan] === id;
// kart: hazır olunca bir kez çizilir; ön: saha zemini, oynayan top ve ışıklarla canlı
function kaleKart(c, on) {
  const w = c.clientWidth, h = c.clientHeight, e = Math.min(2, devicePixelRatio || 1), W_ = w * e | 0, H_ = h * e | 0; if (!w) return; const id = c.dataset.id;
  // küçük kartlar saniyede en çok 20 kare (telefonda 12) çizilir, görünmeyen kart çizilmez
  const n_ = performance.now(); if (!on && c.width === W_ && c.height === H_ && c.dataset.son === id) { if (RM || n_ - (c.kz || 0) < (TEL ? 80 : 48)) return; const b = c.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; } c.kz = n_; const im = id ? kaleOn(id) : null;
  if (c.width !== W_ || c.height !== H_) { c.width = W_; c.height = H_; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W_, H_);
  if (!im) { if (id) { x.translate(W_ / 2, H_ / 2); x.rotate(mt * 4); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3 * e; x.beginPath(); x.arc(0, 0, 11 * e, 0, 4.4); x.stroke(); } return; }
  const s = Math.min(W_ / 292, H_ / 412); x.translate(W_ / 2, H_ - 412 * s); x.scale(s, s); x.translate(-134, -270);
  if (on) { golge(x, 130, 640, 130, .4); }
  x.imageSmoothingQuality = 'high'; kaleTam(x, id, mt); if (on) { const b = RM ? 0 : Math.abs(Math.sin(mt * 2.6)) * 66; golge(x, 236, 668, 26 - b * .12, .45); x.drawImage(ballTex(mt * 2.2), 210, 616 - b, 52, 52); }
  c.dataset.son = id;
}
// top kartı: döner, seker; görünüşü canlıysa oynar
function topKart(c, on) {
  const w = c.clientWidth, h = c.clientHeight, e = Math.min(2, devicePixelRatio || 1), W_ = w * e | 0, H_ = h * e | 0; if (!w) return; const id = c.dataset.id, n_ = performance.now();
  if (!on && c.width === W_ && c.height === H_ && c.dataset.son === id && topHazir(id)) { if (RM || n_ - (c.kz || 0) < (TEL ? 80 : 40)) return; const b = c.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; } c.kz = n_;
  if (c.width !== W_ || c.height !== H_) { c.width = W_; c.height = H_; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W_, H_); x.imageSmoothingQuality = 'high';
  const hz = topHazir(id), hl = TOPG[id].h, r = Math.min(W_ * .5, H_ * .5) * (hl ? .56 : on ? .66 : .8), b = RM || !on ? 0 : Math.abs(Math.sin(mt * 2.4)), y = on ? H_ * .56 - b * H_ * .1 : H_ / 2;
  if (on) golge(x, W_ / 2, H_ * .56 + r * 1.12, r * (.95 - b * .2), .5 - b * .15);
  if (hz) topCiz(x, id, W_ / 2, y, r, RM ? 0 : mt * (on ? 1.1 : .5), mt); else { x.translate(W_ / 2, H_ / 2); x.rotate(mt * 4); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3 * e; x.beginPath(); x.arc(0, 0, 11 * e, 0, 4.4); x.stroke(); }
  c.dataset.son = id;
}
const topTuval = id => `<canvas data-t="ball" data-id="${id}"></canvas>`;
const kaleTuval = (id, y = '') => `<canvas data-t="goal" data-id="${id}" ${y}></canvas>`;
function kaleMagaza(kok) {
  const Q = rafT(), U = SUS[Q], T = kaleRaf(), ns = Math.ceil(T.length / 10); kSay = clamp(kSay, 0, ns - 1); const L = T.slice(kSay * 10, kSay * 10 + 10); if (!T.some(g => g.id === kSec)) kSec = L[0].id;
  const d = U.bul(kSec), o = inv.getOwned(Q, kSec), t = susTak(Q, kSec);
  kok.innerHTML = `<div class="dkn"><div class="pnl den"><div class="sah">${urunGor(Q, kSec)}</div><b>${esc(d.name)}</b><p>${nad(d.rarity)} ${U.ad}. ${U.yazi}</p>${o ? `<button class="bt ${t ? '' : 'al'}" data-ktak="${d.id}">${t ? 'Çıkar' : 'Tak'}</button>` : `<button class="bt al ${rafYeter(Q, d.id)}" data-kal="${d.id}">${rafFiyat(Q, d.id)}</button>`}</div><div class="sag"><div class="alt2 skm">${KT.map(([s, a]) => `<button class="${s === kNad ? 'on' : ''}" data-kn="${s}">${a}</button>`).join('')}<span>${ns > 1 ? `<button class="ib" data-ks="-1" aria-label="Önceki sayfa">${ik('geri')}</button>${kSay + 1}/${ns}<button class="ib" data-ks="1" aria-label="Sonraki sayfa">${ik('ileri')}</button>` : ''}</span></div><div class="akg">${L.map(g => { const v = inv.getOwned(Q, g.id), y = db.getRarity(g.rarity).order + 2; return `<button class="ak ${g.id === kSec ? 'secili' : ''} ${susTak(Q, g.id) ? 'kusan' : ''}" style="--c:${renk(g.rarity)}" data-ks_="${g.id}" title="${esc(g.name)}"><span class="ik">${v ? '✓' : IK_.al}</span><span class="kr_">${urunGor(Q, g.id)}</span><em>${esc(g.name)}</em><span class="yz" aria-label="${y} yıldız">${'★'.repeat(y)}<i>${'★'.repeat(5 - y)}</i></span><span class="ft">${v ? (susTak(Q, g.id) ? 'Takılı' : 'Tak') : rafFiyat(Q, g.id)}</span>${!v && prog.isDeal(Q, g.id) ? '<i class="et ind">−%30</i>' : ''}</button>`; }).join('')}</div></div></div>`;
  kartlar = [Object.assign([kok.querySelector('.den canvas'), c => (Q === 'balls' ? topKart : kaleKart)(c, 1)], { hep: 1 }), ...[...kok.querySelectorAll('.ak canvas')].map(canli)];
}
function kisMagaza(kok) {
  const K = db.data.characters.filter(c => c.season === 'kis'), L = db.data.accessories.filter(a => a.season === 'kis'); if (!L.some(a => a.id === aSec)) aSec = L[0].id; const d = db.getAccessory(aSec), k = db.getLevel(inv.getOwned('accessories', aSec)?.level || 1).statMultiplier;
  kok.innerHTML = `<img class="tab_" src="g/t_kis.webp" alt="Kış özel karakterleri, yeni sezon"><div class="kisg">${K.map(c => { const o = inv.getOwned('characters', c.id); return `<div class="urn" style="--c:${c.themeColor}"><canvas data-t="character" data-id="${c.id}"></canvas><b>${esc(c.name)}</b><p>Süper karakter. ${CH[IX.get(c.id)].gad} şutu.</p>${o ? `<button class="bt" data-kus="${c.id}">${inv.getEquipped().characterId === c.id ? 'Seçili' : 'Seç'}</button>` : `<button class="bt mv ${inv.canAfford('diamonds', c.shopDiamonds) ? '' : 'az'}" data-ksat="${c.id}">${fiyat('diamonds', c.shopDiamonds)}</button>`}</div>`; }).join('')}<div class="sag"><div class="pnl dty"><div><b>${esc(d.name)}</b><br>${nad(d.rarity)}. ${statYaz(d, k)}</div>${aksDugme(d).replace(/<p>.*?<\/p>/, '')}</div><div class="akg">${L.map(aksKart).join('')}</div></div></div>`;
  kartlar = [...[...kok.querySelectorAll('.urn canvas')].map(canli), ...canliAks(kok)];
}
$('mgS').onclick = e => { const b = e.target.closest('button'); if (b) { sekme = b.dataset.s; oran = ''; kNad = 'hepsi'; kSay = 0; kSec = ''; magazaCiz(); $('mgR').scrollTop = 0; } };
$('mgR').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ak) { aSec = d.ak; SES.sec(); magazaCiz(); }
  if (d.tm) { aTema = +d.tm; aSay = 0; aSec = ''; SES.sec(); magazaCiz(); }
  if (d.as) { aSlot = d.as; aSay = 0; aSec = ''; magazaCiz(); }
  if (d.sy) { const n = Math.ceil(aksRaf().length / 10); aSay = (aSay + +d.sy + n) % n; aSec = ''; const T = aksRaf(); aSec = T[aSay * 10].id; magazaCiz(); }
  if (d.ks_) { kSec = d.ks_; SES.sec(); magazaCiz(); }
  if (d.kn) { kNad = d.kn; kSay = 0; kSec = ''; magazaCiz(); }
  if (d.ks) { const T = kaleRaf(), n = Math.ceil(T.length / 10); kSay = (kSay + +d.ks + n) % n; kSec = T[kSay * 10].id; magazaCiz(); }
  if (d.kal && sonuc(store.buyItem(rafT(), d.kal))) { SUS[rafT()].tak(d.kal); SES.hazir(); bildir('Satın aldın ve taktın', 1); magazaCiz(); }
  if (d.ktak) { SUS[rafT()].tak(susTak(rafT(), d.ktak) ? '' : d.ktak); SES.sec(); magazaCiz(); }
  if (d.gc && gucAl(d.gc)) { const y = $('mgR').scrollTop; magazaCiz(); $('mgR').scrollTop = y; }
  if (d.cr) { carkId = d.cr; git('cark'); }
  if (d.sat && sonuc(store.buyItem('accessories', d.sat))) { inv.equipAccessory(d.sat); SES.hazir(); bildir('Satın aldın ve taktın', 1); magazaCiz(); }
  if (d.tak) { giyili(d.tak) ? inv.unequipAccessory(db.getAccessory(d.tak).slot) : inv.equipAccessory(d.tak); SES.sec(); magazaCiz(); }
  if (d.yuk && sonuc(inv.upgrade('accessories', d.yuk))) { SES.hazir(); magazaCiz(); }
  if (d.fr) { const [t, id] = d.fr.split(':'); if (sonuc(store.buyItem(t, id))) { SUS[t] ? SUS[t].tak(id) : inv.equipAccessory(id); SES.hazir(); bildir('Satın aldın ve taktın', 1); magazaCiz(); } }
  if (d.if && sonuc(store.buyItem('emotes', d.if))) { SES.hazir(); bildir("Senin oldu, Dolap'tan yuvaya koy", 1); magazaCiz(); }
  if (d.ksat && sonuc(store.buyItem('characters', d.ksat))) { inv.equipCharacter(d.ksat); SES.kazan(); bildir(db.getCharacter(d.ksat).name + ' artık senin', 1); magazaCiz(); }
  if (d.kus) { inv.equipCharacter(d.kus); SES.sec(); magazaCiz(); }
  if (d.o) { const y = $('mgR').scrollTop; oran = oran === d.o ? '' : d.o; magazaCiz(); $('mgR').scrollTop = y; }
  if (d.ac) paketAc(d.ac);
  if (d.kz) kaziAl(d.kz);
  if (d.tk && sonuc(store.buyBooster(d.tk))) { SES.sec(); magazaCiz(); }
  if (d.dv && sonuc(store.exchange(d.dv))) { SES.hazir(); magazaCiz(); }
};
setInterval(() => { // geri sayım
  const b = ekran === 'magaza' && document.querySelector('[data-say]'); if (b) { const s = store.getRemainingSeconds(b.dataset.say); if (s > 0) b.textContent = sure(s); else magazaCiz(); }
}, 1000);

/* ---------- Paket açılışı ---------- */
let acId = '', acN = 0, acHiz = false;
function paketAc(id) { const r = store.openPack(id); if (sonuc(r)) paketSun(id, r.rewards, 'magaza'); }
/** Paketin yalnız kendisi, taşan ışık olmadan: yırtma motorunun dokusu. */
function paketDoku(id) {
  const H = TEL ? 760 : 1000, [ad, , resim] = MASKOT[id], k = document.createElement('canvas'), im = resim && GI[resim]; k.height = H;
  if (!FOLYO[id]) { k.width = Math.round(H * (im ? im.width / im.height : .66)); const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; if (im) x.drawImage(im, 0, 0, k.width, H); return k; }
  const z = H / 273; k.width = Math.round(169 * z); const x = k.getContext('2d'), m = document.createElement('canvas'), y = m.getContext('2d'); m.width = k.width; m.height = H;
  for (const c of [x, y]) c.setTransform(z, 0, 0, z, k.width / 2, H / 2);
  folyoCiz(x, id, ad, .6); y.lineJoin = 'round'; folyoYol(y); y.fill(); y.lineWidth = 2.8; y.stroke();
  x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(m, 0, 0); return k;
}
/** Paketi açılış ekranına koyar: oyuncu yırtar, kartlar ağızdan çıkıp dizilir. Bitince `geri` ekranına döner. */
function paketSun(id, R, geri) {
  paketGeri = geri; acId = id; acN = R.length; acHiz = false; git('ac'); kartlar = [];
  $('acO').innerHTML = R.map(odulKart).join(''); $('acB').innerHTML = `<span>${TEL ? 'Parmağınla' : 'Fareyle'} tutup kenardan kenara yırt</span><button class="bt" id="acH">Hızlı aç</button>`;
  const en = R.reduce((a, r) => r.rarity && db.getRarity(r.rarity).order > (a ? db.getRarity(a).order : -1) ? r.rarity : a, '');
  paBasla({ doku: () => paketDoku(id), renk: MASKOT[id][1], yirtildi: () => { $('acB').innerHTML = ''; if (en === 'super' || en === 'legendary') setTimeout(() => ekran === 'ac' && SES.guc(), 250); }, dagit: a => kartDagit(R, a), bitti: () => kartCevir(R) });
  $('acH').onclick = paOto; $('acP').focus();
}
const odulYazi = r => ({ PIECE: `+${r.shards} parça (${r.have}/${r.need})`, NEW: r.type === 'power' ? `Yeni, ${r.amount} hak` : 'Açıldı!', LEVEL_UP: `Sv. ${r.fromLevel} → ${r.toLevel}`, SHARDS: `+${r.shards} parça`, COINS: `+${say(r.coins)} altın`, STOCK: `+${r.amount} hak`, CURRENCY: `+${say(r.amount)}` })[r.outcome];
function odulKart(r) {
  const c = r.rarity ? renk(r.rarity) : r.type === 'coins' ? '#f0b02a' : '#3fb0ff', cv_ = r.type === 'character' || (r.type === 'accessory' && !RES[r.id]);
  const alt = r.need ? `<i>${r.outcome === 'NEW' ? 'Açıldı!' : `+${r.shards} parça`}</i><u class="pcb" style="--a:${Math.min(100, r.had / r.need * 100)}%;--v:${Math.min(100, r.have / r.need * 100)}%"><s></s><b>${say(r.have)}/${say(r.need)}</b></u>` : `<i>${odulYazi(r)}</i>`;
  return `<div class="odK ${acN > 6 ? 'kck' : ''} ${r.rarity === 'super' || r.rarity === 'legendary' ? 'degerli' : ''} ${r.need && r.outcome === 'NEW' ? 'yeni' : ''}" style="--c:${c}"><div class="odA"><img src="g/logo.webp" alt=""></div><div class="od"><span class="kr_ ${r.outcome === 'PIECE' ? 'yrm' : ''}">${cv_ ? `<canvas data-t="${r.type}" data-id="${r.id}"></canvas>` : (r.type === 'accessory' ? aksGor(r.id).replace('class="" ', '') : r.type === 'power' ? ikon(r.id) : sim(r.type === 'coins' ? (r.amount > 399 ? 'kese' : 'altin') : 'elmas')).replace('<img', '<img class="bg"')}</span><em>${r.name || (r.type === 'coins' ? 'Altın' : 'Elmas')}</em>${alt}</div></div>`;
}
const canli = c => c.dataset.t === 'goal' ? [c, k => kaleKart(k)] : c.dataset.t === 'ball' ? Object.assign([c, k => topKart(k)], { hep: 1 }) : c.dataset.t === 'character' ? [c, IX.get(c.dataset.id), .9, 1] : [c, EKO.secili(), 1, 1, { eq: { [SLOT[db.getAccessory(c.dataset.id).slot][1]]: c.dataset.id }}];
/** Kartlar ağızdan sırayla yükselip yerine uçar. @returns son kartın paketten çıktığı an (ms) */
function kartDagit(R, a) {
  const K = [...$('acO').querySelectorAll('.odK')], ara = RM ? 0 : K.length > 6 ? 120 : 190, sr = RM ? 1 : 780;
  K.forEach((k, i) => {
    const b = k.getBoundingClientRect(), dx = a.x - b.left - b.width / 2, dy = a.y - b.top - b.height / 2, s = Math.min(1.05, a.w * .6 / b.width), h = b.height * s, q = (i % 2 ? 1 : -1) * (2 + i % 3 * 2);
    k.style.visibility = 'visible';
    k.animate([{ transform: `translate(${dx}px,${dy + h * .6}px) scale(${s}) rotate(${q * .3}deg)`, easing: 'cubic-bezier(.25,.7,.35,1)' }, { offset: .4, transform: `translate(${dx + q * 3}px,${dy - h * .56}px) scale(${s}) rotate(${q}deg)`, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'none' }], { duration: sr, delay: i * ara, fill: 'backwards' });
    setTimeout(() => { if (ekran === 'ac') { cal('savur', { v: .34, p: 1.7, s: .15 }); paHisir(.22); } }, i * ara); setTimeout(() => ekran === 'ac' && cal('kon', { v: .3, p: 1.5, s: .1 }), i * ara + sr * .9);
  });
  return (K.length - 1) * ara + sr * .45;
}
/** Kapalı kartları sırayla çevirir; Efsanevi ve Süper kartlar önce titreyip ışıldar. Dokununca hızlanır. */
async function kartCevir(R) {
  const K = [...$('acO').querySelectorAll('.odK')], bek = n => new Promise(r => { const t = performance.now(), f = () => acHiz || RM || performance.now() - t > n || ekran !== 'ac' ? r() : setTimeout(f, 16); f(); }), burada = () => ekran === 'ac' && K[0]?.isConnected;
  await bek(260); if (!burada()) return; kartlar = [...$('acO').querySelectorAll('canvas')].map(canli);
  for (const [i, k] of K.entries()) {
    const ust = k.classList.contains('degerli'), yeni = k.classList.contains('yeni'), hz = acHiz || RM;
    if (ust && !hz) { k.classList.add('par'); cal('sarj', { v: .4, p: 1.5 }); await bek(430); if (!burada()) return; }
    if (!hz) await k.animate([{ transform: 'perspective(60rem) rotateY(0)' }, { transform: 'perspective(60rem) translateY(-1rem) rotateY(90deg)' }], { duration: 130, easing: 'ease-in' }).finished;
    if (!burada()) return; k.classList.add('acik'); if (!hz) k.animate([{ transform: 'perspective(60rem) translateY(-1rem) rotateY(-90deg)' }, { offset: .7, transform: 'perspective(60rem) translateY(-.6rem) rotateY(9deg) scale(1.06)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
    if (yeni) { SES.kazan(); k.classList.add('patla_'); } else if (ust) SES.hazir(); else SES.sec();
    if (i < K.length - 1) await bek(yeni ? 620 : ust ? 330 : 130); if (!burada()) return;
  }
  await bek(250); if (!burada()) return; const s = paketGeri === 'magaza' ? store.getPackState(acId) : {}; $('acB').innerHTML = `<button class="bt al" id="acT">Tamam</button>${s.canOpen ? `<button class="bt mv" id="acY">Bir daha aç ${fiyat(s.currency, s.price)}</button>` : ''}`;
  $('acT').onclick = () => { const e = paketGeri; paketGeri = 'magaza'; git(e === 'son' ? 'menu' : e); odulSira(); }; if ($('acY')) $('acY').onclick = () => paketAc(acId); $('acT').focus();
}
$('acO').onclick = () => { acHiz = true; };

/* ---------- Şans çarkı (çizim cark.js) ---------- */
const CARKY = { wheel_altin: 'Büyük ödül 3.000 altın', wheel_elmas: 'Büyük ödül 150 elmas ya da Süper karakter parçası' };
let carkId = 'wheel_altin';
const carkAd = o => o.type === 'coins' ? `${say(o.maxAmount)} altın` : o.type === 'diamonds' ? `${say(o.maxAmount)} elmas` : `${nad(o.rarity)} ${{ character: 'karakter parçası', accessory: 'aksesuar parçası', power: `güç, ${o.maxAmount} hak` }[o.type]}`;
function carkYaz() {
  const w = db.getWheel(carkId);
  $('crS').innerHTML = db.data.wheels.map(q => `<button class="${q.id === carkId ? 'on' : ''}" data-id="${q.id}">${sim(q.currency === 'coins' ? 'altin' : 'elmas')}${q.name}</button>`).join('');
  $('crL').innerHTML = w.outcomes.slice().sort((a, b) => b.dropRate - a.dropRate).map(o => `<li style="--c:${o.rarity ? renk(o.rarity) : o.type === 'coins' ? '#ffc23a' : '#58c9ff'}"><span>${carkAd(o)}</span><b>%${o.dropRate}</b></li>`).join('');
  $('crD').innerHTML = satDug(w.currency, w.price, 'id="crB"', `Çevir ${fiyat(w.currency, w.price)}`); $('crB').classList.add('buy');
}
SCR.cark = () => { $('crO').hidden = true; kartlar = []; CK.don = null; carkYaz(); ckKur(db.getWheel(carkId)); };
function carkCevir() {
  if (CK.don) return; const w = db.getWheel(carkId), c = inv.getBalance('coins'), d = inv.getBalance('diamonds'), r = wheel.spin(carkId); if (!sonuc(r)) return;
  $('crO').hidden = true; kartlar = []; cuzdan(c - (w.currency === 'coins' ? w.price : 0), d - (w.currency === 'diamonds' ? w.price : 0)); for (const b of $('cark').querySelectorAll('.crP button')) b.disabled = true;
  SES.tos?.(); ckDon(r.index, () => {
    const o = w.outcomes[r.index], az = o.dropRate <= 5; az || r.reward.outcome === 'NEW' ? SES.kazan() : SES.hazir();
    setTimeout(() => { if (ekran !== 'cark' || CK.don) return; cuzdan(); carkYaz(); acN = 1; $('crO').innerHTML = `${odulKart(r.reward)}<div class="sr"><button class="bt al" id="crT">Tamam</button>${satDug(w.currency, w.price, 'id="crY"', `Bir daha ${fiyat(w.currency, w.price)}`)}</div>`; $('crO').hidden = false; kartlar = [...$('crO').querySelectorAll('canvas')].map(canli); requestAnimationFrame(() => requestAnimationFrame(() => $('crO').querySelector('.odK')?.classList.add('acik'))); $('crT').onclick = () => { $('crO').hidden = true; CK.sec = -1; kartlar = []; $('crB').focus(); }; $('crY').onclick = carkCevir; $('crT').focus(); }, RM ? 100 : 750);
  });
}
$('crS').onclick = e => { const b = e.target.closest('button'); if (b && !CK.don) { carkId = b.dataset.id; SCR.cark(); } };
$('crD').onclick = e => { if (e.target.closest('#crB')) carkCevir(); };

/* ---------- Kazı kazan ---------- */
let kz = null; const KW = 1050, KH = 480, HW = 350, HH = 160;
const SYAZI = { altin: 'Altın', kese: 'Bol altın', sandik: 'Hazine', elmas: 'Elmas', aksesuar: 'Aksesuar', karakter: 'Karakter', yildiz: 'Süper' };
const BUYUK = { scratch_altin: 'Büyük ödül: 2.000 altın veya Nadir karakter parçası', scratch_elmas: 'Büyük ödül: Süper karakter parçası' };
const hucre = i => [i % 3 * HW + 9, (i / 3 | 0) * HH + 8, HW - 18, HH - 16];
function kaziAl(id) {
  const r = scratch.buy(id); if (!sonuc(r)) return; const card = db.getScratchCard(id); kz = { ...r, card, bitti: false, son: null, ses: 0 };
  git('kazi'); $('kazB').textContent = card.name; $('kazP').textContent = BUYUK[id]; $('kazR').textContent = '3 aynı simge bul'; $('kazD').innerHTML = '<button class="bt" id="kazH">Hepsini aç</button>'; $('kazH').onclick = kaziBitir;
  const a = $('kazA'), u = $('kazU'); a.width = u.width = KW; a.height = u.height = KH; const x = a.getContext('2d'), y = u.getContext('2d', { willReadFrequently: true });
  r.cells.forEach((s, i) => {
    const [l, t, w, h] = hucre(i), cx = l + w / 2;
    x.save(); x.beginPath(); x.roundRect(l, t, w, h, 16); x.fillStyle = rgr(x, cx, t + h * .42, 190, '#f0a050', [.45, '#a02a58'], [1, '#54184a']); x.fill(); x.clip(); x.globalCompositeOperation = 'lighter'; for (let k = 0; k < 14; k++) { x.save(); x.translate(cx, t + h * .42); x.rotate(k * TAU / 14); x.fillStyle = 'rgba(255,220,140,.10)'; poly(x, 0, 0, -16, -220, 16, -220); x.fill(); x.restore(); } x.restore();
    x.lineWidth = 5; x.strokeStyle = '#ffc94a'; x.beginPath(); x.roundRect(l, t, w, h, 16); x.stroke(); x.drawImage(simge(s, 208), cx - 52, t + 2, 104, 104); txt(x, SYAZI[s].toLocaleUpperCase('tr'), cx, t + h - 20, 33, '#fff', { st: 7, sc: '#3a0c30' });
    y.save(); y.beginPath(); y.roundRect(l, t, w, h, 16); y.fillStyle = lgr(y, l, t, l + w, t + h, '#eef2f8', [.3, '#aab4c4'], [.52, '#e2e8f0'], [.8, '#98a2b4'], [1, '#c4ccd8']); y.fill(); y.clip();
    y.globalAlpha = .3; for (const [X, Y, R] of [[l + 34, t + 26, 34], [l + w - 34, t + 24, 32], [l + 30, t + h - 22, 32], [l + w - 32, t + h - 24, 34], [cx, t + h / 2, 48]]) setCiz(y, 'em_top', X, Y, R * 2.15); y.globalAlpha = 1;
    for (let k = 0; k < 260; k++) { y.fillStyle = `rgba(${k % 2 ? '255,255,255' : '60,70,90'},.14)`; y.fillRect(l + Math.random() * w, t + Math.random() * h, 5, 2); }
    y.lineWidth = 6; y.strokeStyle = '#7a8598'; y.beginPath(); y.roundRect(l, t, w, h, 16); y.stroke(); txt(y, 'KAZI', cx, t + h / 2, 56, '#3f4a60', { sc: 'rgba(255,255,255,.75)', st: 8 }); y.restore();
  });
  y.globalCompositeOperation = 'destination-out'; y.lineCap = y.lineJoin = 'round'; y.lineWidth = 72;
}
const kn_ = e => { const b = $('kazU').getBoundingClientRect(); return [(e.clientX - b.left) / b.width * KW, (e.clientY - b.top) / b.height * KH]; }, para = e => { const c = $('kazC'); c.style.display = kz && !kz.bitti ? 'block' : 'none'; c.style.transform = `translate(${e.clientX}px,${e.clientY}px) rotate(${kz && kz.son ? Math.sin(performance.now() / 60) * 14 : 0}deg)`; };
$('kazU').onpointerdown = e => { if (!kz || kz.bitti) return; try { e.target.setPointerCapture(e.pointerId); } catch { } kz.son = kn_(e); kaziCiz(kz.son); };
$('kazU').onpointermove = e => { para(e); if (kz && kz.son && !kz.bitti) kaziCiz(kn_(e)); };
$('kazU').onpointerleave = () => { if (!kz || !kz.son) $('kazC').style.display = 'none'; };
$('kazU').onpointerup = $('kazU').onpointercancel = () => { if (!kz || kz.bitti) return; kz.son = null; const y = $('kazU').getContext('2d', { willReadFrequently: true }); let acik_ = 0; for (let i = 0; i < 9; i++) { const [l, t, w, h] = hucre(i), d = y.getImageData(l, t, w, h).data; let n = 0, q = 0; for (let k = 3; k < d.length; k += 164) { q++; if (d[k] < 60) n++; } if (n / q > .5) acik_++; } if (acik_ === 9) kaziBitir(); };
function kaziCiz(p) { const y = $('kazU').getContext('2d'); y.beginPath(); y.moveTo(...kz.son); y.lineTo(p[0] + .1, p[1]); y.stroke(); if (Math.hypot(p[0] - kz.son[0], p[1] - kz.son[1]) > 9 && performance.now() - kz.ses > 110) { kz.ses = performance.now(); SES.adim(640, .5); } kz.son = p; }
function kaziBitir() {
  if (!kz || kz.bitti) return; kz.bitti = true; $('kazC').style.display = 'none'; $('kazU').getContext('2d').clearRect(0, 0, KW, KH); const r = kz.reward, x = $('kazA').getContext('2d');
  if (r) { kz.cells.forEach((s, i) => { if (s !== kz.winSymbol) return; const [l, t, w, h] = hucre(i); x.save(); x.shadowColor = '#fff6a0'; x.shadowBlur = 26; x.lineWidth = 11; x.strokeStyle = '#6aff8a'; x.beginPath(); x.roundRect(l + 2, t + 2, w - 4, h - 4, 14); x.stroke(); x.restore(); }); SES.kazan(); } else SES.uuu();
  $('kazR').innerHTML = r ? `${r.name || (r.type === 'coins' ? 'Altın' : 'Elmas')}: ${odulYazi(r)}` : 'Bu sefer olmadı';
  $('kazD').innerHTML = `<button class="bt al" id="kazT">Tamam</button><button class="bt ${kz.card.currency === 'coins' ? 'ys' : 'mv'}" id="kazY">Yeni bilet ${fiyat(kz.card.currency, kz.card.price)}</button>`;
  $('kazT').onclick = () => git('magaza'); $('kazY').onclick = () => kaziAl(kz.card.id);
}

/* ---------- Dolap ---------- */
let dSek = 'characters', dSec = '', gSlot = 0, iSlot = 0;
const DS = [['characters', 'Karakter', 's/3'], ['hat', 'Şapka', 'a/60'], ['glasses', 'Gözlük', 'a/82'], ['collar', 'Yaka', 'a/3'], ['shoes', 'Krampon', 'a/57'], ['tail', 'Kuyruk', 'a/74'], ['goals', 'Kale', 'g/kale'], ['balls', 'Top', 'tp/6'], ['powers', 'Süper güç', '', 'pow_bomba'], ['emotes', 'İfade', '']];
const tablo = () => dSek === 'characters' ? 'characters' : dSek === 'powers' ? 'powers' : SUS[dSek] || dSek === 'emotes' ? dSek : 'accessories';
const liste = () => dSek === 'characters' ? db.data.characters : dSek === 'powers' ? db.data.powers : SUS[dSek] ? db.data[dSek] : dSek === 'emotes' ? db.data.emotes : db.data.accessories.filter(a => a.slot === dSek);
const adi = d => d.name || IFD.find(q => q.id === d.id).ad, sus_ = T => !!SUS[T] || T === 'emotes';
const takili = id => { const e = inv.getEquipped(); return e.emoteIds.includes(id) || id === e.characterId || id === e.goalId || id === e.ballId || e.powerIds.includes(id) || ACCESSORY_SLOTS.some(s => e[s + 'Id'] === id); };
const parca = (T, id) => T === 'characters' || T === 'accessories' ? inv.getPieces(id) : null, sira = (T, id) => { const p = parca(T, id); return inv.getOwned(T, id) ? 2 : p ? p.n / p.need : 0; }; // sahip olunanlar, sonra tamamlanmaya yakın olanlar
function dolapCiz() {
  cuzdan(); const e = inv.getEquipped(), T = tablo(), { stats, bonus } = calc.computeEquipped(), L = liste().slice().sort((a, b) => sira(T, b.id) - sira(T, a.id)), c = db.getCharacter(e.characterId);
  if (!liste().some(x => x.id === dSec)) dSec = (liste().find(x => takili(x.id)) || L[0]).id;
  $('dlS').innerHTML = DS.map(([k, a, r, g]) => `<button class="${k === dSek ? 'on' : ''}" data-s="${k}">${sekIkon(r, g)}${a}</button>`).join('');
  $('ben').innerHTML = `<div class="sah"><canvas></canvas></div><b>${esc(c.name)}</b><small>${nad(c.rarity)}, seviye ${inv.getOwned('characters', c.id).level}</small>${istat([stats.speed, stats.shotPower, stats.jump, stats.size], 1)}<small>${bonusYaz(bonus) ? 'Maç sonu bonusu ' + bonusYaz(bonus) : 'Maç sonu bonusu yok'}</small>`;
  $('izg').innerHTML = L.map(d => { const o = inv.getOwned(T, d.id), m = o && inv.getUpgradeCost(T, d.id), p = !o && parca(T, d.id); return `<button class="kut ${o ? '' : 'yok'} ${takili(d.id) ? 'kusan' : ''} ${d.id === dSec ? 'secili' : ''}" style="--c:${renk(d.rarity)}" data-id="${d.id}">${o ? (sus_(T) ? '' : `<span class="lv">${o.level}</span>`) : `<span class="kl">${ik('kilit')}</span>`}<span class="kr_">${T === 'powers' ? ikon(d.id) : T === 'accessories' ? aksGor(d.id, 'ag') : urunGor(T, d.id)}</span><em>${esc(adi(d))}</em><i>${o && sus_(T) ? (takili(d.id) ? 'Takılı' : 'Senin') : o ? (T === 'powers' ? o.stock + ' hak, ' : '') + (m ? `${o.shards}/${m.shards} parça` : 'En üst seviye') : p ? `${p.n}/${p.need} parça` : nad(d.rarity)}</i>${m ? `<u style="--v:${Math.min(100, o.shards / m.shards * 100)}%"></u>` : p?.n ? `<u class="prc" style="--v:${p.n / p.need * 100}%"></u>` : ''}</button>`; }).join('');
  kartlar = [[$('ben').querySelector('canvas'), EKO.secili(), 1, 1, { eq: eqOf(e) }], ...[...$('izg').querySelectorAll('canvas')].map(canli)];
  // ayrıntı ve yükseltme
  const d = liste().find(x => x.id === dSec), o = inv.getOwned(T, dSec), m = o && inv.getUpgradeCost(T, dSec); let y = '';
  if (T === 'powers') { const lv = d.levels[(o?.level || 1) - 1]; y = `${d.description}. Etki ${String(lv.duration).replace('.', ',')} sn, bekleme ${String(lv.cooldown).replace('.', ',')} sn.`; }
  else if (SUS[T]) y = `${nad(d.rarity)} ${SUS[T].ad}. ${SUS[T].yazi}`;
  else if (T === 'emotes') y = `Yuvanı seç, sonra ifadeye dokun. Maçta ${[0, 1, 2, 3].map(i => tusAd(A.tus[0]['i' + i]) || '-').join(', ')} tuşlarıyla görünür.`;
  else { const s = d.baseStats, k = db.getLevel(o?.level || 1).statMultiplier; y = [['hız', s.speed], ['şut', s.shotPower], ['zıplama', s.jump], ['boyut', s.size]].filter(q => q[1] > 0).map(([a, v]) => `${T === 'characters' ? '' : '+'}${(v * k).toFixed(1).replace('.', ',')} ${a}`).join(', ') + (bonusYaz(d.bonus) ? `. ${bonusYaz(d.bonus)}` : ''); }
  const pr = !o && parca(T, dSec); if (pr) y += `<br>${nad(d.rarity)}. ${pr.need} parçada açılır, ${pr.n} parçan var.`;
  $('dty').innerHTML = (T === 'emotes' ? `<div class="slt" style="flex:none">${e.emoteIds.map((p, i) => `<button class="${i === iSlot ? 'on' : ''}" data-iy="${i}" aria-label="${i + 1}. ifade yuvası"><img alt="" src="${ifResim(p)}"></button>`).join('')}</div>` : '') + (T === 'powers' ? `<div class="slt" style="flex:none">${e.powerIds.map((p, i) => `<button class="${i === gSlot ? 'on' : ''}" data-g="${i}" aria-label="${i + 1}. güç yuvası">${p ? ikon(p) : i + 1}</button>`).join('')}</div>` : '') + `<div><b>${esc(adi(d))}</b><br>${y}</div>` +
    (T === 'powers' ? `<button class="bt al ${rafYeter(T, d.id)}" data-gc="${d.id}">+${db.config.powerBuyStock} hak ${rafFiyat(T, d.id)}</button>` : '') + (!o ? (T === 'powers' ? '' : T === 'accessories' || sus_(T) ? `<button class="bt al ${rafYeter(T, d.id)}" data-al="${d.id}">${rafFiyat(T, d.id)}</button>` : `<span>${T === 'characters' && d.shopDiamonds ? 'Mağazada, Kış özel sekmesinde' : 'Paketlerden çıkar'}</span>`) : ((T === 'accessories' || SUS[T]) && takili(dSec) ? `<button class="bt" data-c="${dSek}">Çıkar</button>` : '') + (m ? `<button class="bt ys ${o.shards < m.shards || !inv.canAfford('coins', m.coins) ? 'az' : ''}" data-y="1">Sv. ${m.level} ${fiyat('coins', m.coins)}</button>` : ''));
}
$('dlS').onclick = e => { const b = e.target.closest('button'); if (b) { dSek = b.dataset.s; dSec = ''; $('izg').scrollTop = 0; dolapCiz(); } };
$('izg').onclick = e => {
  const b = e.target.closest('.kut'); if (!b) return; const id = b.dataset.id, T = tablo(), yer = $('izg').scrollTop; dSec = id;
  if (inv.getOwned(T, id)) { if (T === 'characters') inv.equipCharacter(id); else if (T === 'accessories') inv.equipAccessory(id); else if (SUS[T]) SUS[T].tak(id); else if (T === 'emotes') { inv.equipEmote(iSlot, id); iSlot = (iSlot + 1) % 4; } else { inv.equipPower(gSlot, id); gSlot = (gSlot + 1) % 3; } SES.sec(); }
  dolapCiz(); $('izg').scrollTop = yer;
};
$('dty').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.gc) gucAl(b.dataset.gc); if (b.dataset.g) gSlot = +b.dataset.g; if (b.dataset.iy) iSlot = +b.dataset.iy; if (b.dataset.c) SUS[b.dataset.c] ? SUS[b.dataset.c].tak('') : inv.unequipAccessory(b.dataset.c); if (b.dataset.al && sonuc(store.buyItem(tablo(), b.dataset.al))) { const T = tablo(); SUS[T] ? SUS[T].tak(b.dataset.al) : T === 'emotes' ? inv.equipEmote(iSlot, b.dataset.al) : inv.equipAccessory(b.dataset.al); SES.hazir(); } if (b.dataset.y && sonuc(inv.upgrade(tablo(), dSec))) SES.hazir(); dolapCiz(); };

/* ---------- Maça bağlanma ---------- */
let secT = new Set();
EKO = {
  db, inv, store, rewards, prog, bildir, cuzdan, odulIk, urunGor, urunAd, canli, paketSun,
  odemeSeviye: () => rewards.getProgress(), bedava: () => !!store.getPackState('pack_gunluk').canOpen, ifadeler: () => inv.getEquipped().emoteIds,
  secili: () => IX.get(inv.getEquipped().characterId), sahip: i => !!inv.getOwned('characters', ID[i]), seviye: i => inv.getOwned('characters', ID[i])?.level || 1,
  kusan: i => inv.equipCharacter(ID[i]), eq: () => eqOf(inv.getEquipped()), harca: id => inv.consumePower(id),
  oyuncu: () => ({ stats: statTr(calc.computeEquipped().stats), eq: eqOf(inv.getEquipped()) }),
  // online: kendi seviyelerin; güçler [kimlik, seviye] olarak gider
  online() { const e = inv.getEquipped(); return { st: statTr(calc.computeEquipped().stats), eq: eqOf(e), ifs: e.emoteIds, gc: e.powerIds.filter(Boolean).map(id => [id, inv.getOwned('powers', id)?.level || 1]) }; },
  gucYap: (id, lv) => gucVer(id, lv, 99),
  takviyeCiz() {
    const L = mod === 'iki' ? [] : inv.getAllOwned('boosters').filter(b => b.count > 0); $('gT').hidden = !L.length; for (const id of secT) if (!L.some(b => b.id === id)) secT.delete(id);
    $('oT').innerHTML = L.map(b => `<button class="${secT.has(b.id) ? 'on' : ''}" data-b="${b.id}">${db.getBooster(b.id).name} ×${b.count}</button>`).join('');
  },
  // Aranan rakibin seviyesi ve süper güçleri
  rakipUret(zor) { const d = db.data.difficulties[zor]; return { sv: Math.max(1, d.botLevel - (Math.random() < .4 ? 1 : 0)), guc: db.data.powers.slice().sort(() => Math.random() - .5).slice(0, d.botPowers).map(q => q.id) }; },
  guclerim() { return inv.getEquipped().powerIds.filter(Boolean); },
  macHazirla(m, rakip, zor, bul) {
    const e = inv.getEquipped(), P = e.powerIds.filter(Boolean);
    if (m === 'iki') return { ekA: { eq: e.goalId || e.ballId ? { k: e.goalId || undefined, b: e.ballId || undefined } : null, gucler: P.map(id => gucVer(id, 1, 99)) }, ekB: { gucler: P.map(id => gucVer(id, 1, 99)) } };
    if (m === 'ant') { this.akt = []; return { ekA: { ...this.oyuncu(), ifs: e.emoteIds, gucler: P.map(id => gucVer(id, inv.getOwned('powers', id)?.level || 1, 99)) }, ekB: { gucler: [] }, dolu: true }; }
    const d = db.data.difficulties[zor], sv = bul ? bul.sv : 0, H = bul ? bul.guc.map(id => ({ id })) : db.data.powers.slice().sort(() => Math.random() - .5).slice(0, d.botPowers);
    this.akt = [...secT].filter(id => inv.consumeBooster(id).ok); const deg = f => this.akt.map(id => db.getBooster(id)).filter(b => b.effect === f).reduce((t, b) => t + b.value, 0);
    return { ekA: { ...this.oyuncu(), ifs: e.emoteIds, stoklu: true, gucler: P.map(id => { const o = inv.getOwned('powers', id); return gucVer(id, o.level, o.stock); }) }, ekB: { eq: bul ? bul.eq : Object.fromEntries(['h', 's', 't', 'y'].filter(() => Math.random() < .2 + zor * .18).map(y => [y, pick(Object.keys(RES).filter(k => RES[k].yer === y))]).concat(Math.random() < .25 + zor * .12 ? [['k', pick(Object.keys(KALE))]] : []).concat(!e.ballId && Math.random() < .2 + zor * .1 ? [['b', pick(Object.keys(TOPG))]] : [])), stats: Object.fromEntries(Object.entries(statTr(calc.computeCharacter(ID[rakip], sv || d.botLevel).stats)).map(([k, v]) => [k, v * d.botStatMultiplier])), gucler: H.map(q => gucVer(q.id, Math.min(5, sv || d.botLevel), 99)) }, ekSure: deg('extraTime'), dolu: deg('startEnergy') > 0 };
  },
  /** @returns {{pay:object, prog:object}|null} maç ödülü ve ilerleme; antrenman ödül vermez */
  macSonu(o) {
    if (o.mode === 'ant') return null;
    const pay = rewards.grant({ won: o.won, goals: o.goals, difficulty: o.difficulty, cupWon: o.cupWon, boosterIds: this.akt || [] }); this.akt = [];
    const hazir = () => prog.getAchievements().filter(a => a.ready), once = new Set(hazir().map(a => a.id)), p = prog.record(o); p.basarim = hazir().filter(a => !once.has(a.id));
    return { pay, prog: p };
  },
  ekran(e, once) { cuzdan(); if (e === 'magaza') magazaCiz(); if (e === 'dolap') dolapCiz(); if (once === 'ac' || once === 'magaza') oran = ''; if (e !== 'magaza') window.KAR = false; }
};
$('oT').onclick = e => { const b = e.target.closest('button'); if (b) { const id = b.dataset.b; secT.has(id) ? secT.delete(id) : secT.add(id); EKO.takviyeCiz(); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-mg]'); if (!b) return; sekme = b.dataset.mg; oran = ''; if (ekran === 'magaza') magazaCiz(); else git('magaza'); });
kaleHazir(inv.getEquipped().goalId); topHazir(inv.getEquipped().ballId); // kendi kalen maçtan önce insin
cuzdan(); if (ekran === 'menu') SCR.menu();
