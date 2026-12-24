/* Ekonomi sınıfları (ekonomi/) ile oyun ekranları arasındaki köprü. Bütün DOM işi burada; mantık sınıfları DOM bilmez. */
import { ItemDatabase, ACCESSORY_SLOTS } from './ekonomi/ItemDatabase.js?v=3ebc9b77c7';
import { SaveManager } from './ekonomi/SaveManager.js?v=3ebc9b77c7';
import { InventoryManager } from './ekonomi/InventoryManager.js?v=3ebc9b77c7';
import { StoreManager } from './ekonomi/StoreManager.js?v=3ebc9b77c7';
import { StatsCalculator } from './ekonomi/StatsCalculator.js?v=3ebc9b77c7';
import { MatchRewards } from './ekonomi/MatchRewards.js?v=3ebc9b77c7';
import { ScratchCardManager } from './ekonomi/ScratchCardManager.js?v=3ebc9b77c7';
import { Progression } from './ekonomi/Progression.js?v=3ebc9b77c7';

const db = await ItemDatabase.load('ekonomi/itemsData.json');
const inv = new InventoryManager(db, new SaveManager()); inv.init();
const store = new StoreManager(db, inv), calc = new StatsCalculator(db, inv), rewards = new MatchRewards(db, inv, calc), scratch = new ScratchCardManager(db, inv, store), prog = new Progression({ db, inventory: inv, store });
store.isDeal = (table, id) => prog.isDeal(table, id); prog.init();

const IX = new Map(db.data.characters.map(d => [d.id, CH.findIndex(c => c.no === d.spriteId)])), ID = CH.map(c => db.data.characters.find(d => d.spriteId === c.no).id);
const SLOT = { glasses: ['Gözlük', 'g'], hat: ['Şapka', 'h'], shoes: ['Krampon', 's'], tail: ['Kuyruk', 't'], collar: ['Yaka', 'y'] };
const say = n => Math.round(n).toLocaleString('tr-TR'), renk = r => db.getRarity(r).color, nad = r => db.getRarity(r).name;
const urls = {}, SIMG = { altin: 'g/para.webp', elmas: 'g/gem.webp', kese: 'g/yigin.webp', sandik: 'g/sandik.webp' }, sim = n => `<img alt="" src="${SIMG[n] || (urls[n] ||= simge(n).toDataURL())}">`, ikon = id => `<img alt="" src="${urls[id] ||= gucIkon(id).toDataURL()}">`;
const HATA = { NOT_ENOUGH_COINS: 'Altın yetmiyor', NOT_ENOUGH_DIAMONDS: 'Elmas yetmiyor', NOT_ENOUGH_SHARDS: 'Parça yetmiyor', ON_COOLDOWN: 'Paket henüz hazır değil' };
const statTr = s => ({ hiz: s.speed, zip: s.jump, sut: s.shotPower, den: s.size });
const eqOf = e => ({ g: e.glassesId, h: e.hatId, s: e.shoesId, t: e.tailId, y: e.collarId, k: e.goalId || undefined });
const aksGor = (id, sinif = '') => RES[id] ? `<img alt="" class="${sinif}" src="a/${RES[id].n}.webp">` : `<canvas data-t="accessory" data-id="${id}"></canvas>`;
const bonusYaz = b => [['coinMultiplier', 'altın'], ['fanMultiplier', 'taraftar'], ['xpMultiplier', 'XP']].filter(([k]) => b[k] > 1.0001).map(([k, t]) => `+%${Math.round((b[k] - 1) * 100)} ${t}`).join(', ');
const fiyat = (cur, n) => cur === 'free' ? 'Ücretsiz' : `<span class="pr">${sim(cur === 'coins' ? 'altin' : 'elmas')}${say(n)}</span>`;
const gucVer = (id, level, stok) => { const d = db.getPower(id); return { id, ad: d.name, tur: d.category, lv: d.levels.find(l => l.level === level), stok }; };
let bt = 0;
function bildir(s, iyi) { const b = $('bild'); b.textContent = s; b.classList.toggle('iyi', !!iyi); b.classList.add('on'); clearTimeout(bt); bt = setTimeout(() => b.classList.remove('on'), 1900); }
const sonuc = r => { if (r.ok) return true; bildir(HATA[r.reason] || 'Bu şu an yapılamıyor'); return false; };

/* ---------- Cüzdan ---------- */
function cuzdan() {
  const h = `<button data-mg="takviye" title="Elmas bozdurup altın al">${sim('altin')}${say(inv.getBalance('coins'))}${ik('arti')}</button><span>${sim('elmas')}${say(inv.getBalance('diamonds'))}</span>`;
  for (const e of document.querySelectorAll('[data-cuz]')) e.innerHTML = h;
}
// Ödül simgesi ve adı: [resim, yazı]
const TKV = { boost_cift_altin: ['Çift altın', () => simge('kese')], boost_cift_taraftar: ['Çift taraftar', () => simge('taraftar')], boost_ekstra_sure: ['Ek süre', () => gucIkon('pow_zaman_yavaslat')], boost_dolu_enerji: ['Dolu enerji', () => gucIkon('pow_ates_topu')] };
const odulIk = r => r.type === 'coins' ? [(r.amount > 499 ? SIMG.kese : SIMG.altin), 'altın'] : r.type === 'diamonds' ? [SIMG.elmas, 'elmas'] : r.type === 'booster' ? [urls[r.id] ||= TKV[r.id][1]().toDataURL(), TKV[r.id][0]] : r.type === 'pack' ? ['g/p_kar2.webp', db.getPack(r.id).name] : r.type === 'fans' ? [urls.taraftar ||= simge('taraftar').toDataURL(), 'taraftar'] : [xpResim(), 'XP'];
const xpResim = () => urls.xp ||= resimYap('xp', 96, 96, c => { c.translate(48, 48); poly(c, 0, -42, 38, -20, 38, 20, 0, 42, -38, 20, -38, -20); hat(c, 9); c.fillStyle = lgr(c, 0, -42, 0, 42, '#a6e4ff', [.5, '#3f8ff0'], [1, '#173f9e']); c.fill(); txt(c, 'XP', 0, 4, 44, '#fff', { st: 6, sc: '#160a35' }); });
const urunGor = (table, id) => table === 'goals' ? kaleTuval(id) : table === 'emotes' ? `<img alt="" src="${ifResim(id)}">` : table === 'characters' ? `<canvas data-t="character" data-id="${id}"></canvas>` : aksGor(id);
const urunAd = (table, id) => table === 'emotes' ? IFD.find(q => q.id === id).ad : (table === 'goals' ? db.getGoal(id) : table === 'characters' ? db.getCharacter(id) : db.getAccessory(id)).name;
// indirim varsa eski fiyat üstü çizili durur
const rafFiyat = (table, id) => { const p = store.getShelfPrice(table, id); return `<span class="pr">${sim(p.currency === 'coins' ? 'altin' : 'elmas')}${p.price < p.fullPrice ? `<s>${say(p.fullPrice)}</s>` : ''}${say(p.price)}</span>`; };
const rafYeter = (table, id) => { const p = store.getShelfPrice(table, id); return inv.canAfford(p.currency, p.price) ? '' : 'az'; };

/* ---------- Mağaza ---------- */
const MASKOT = { pack_gunluk: ['Şampiyon', '#3fae6a'], pack_siradan: ['Korsan', '#7f9ad8'], pack_nadir: ['Ninja', '#2f8ff0'], pack_efsanevi: ['Aslan', '#f09a1c'], pack_super: ['Yıldırım', '#c03cf0'], pack_ozel_karakter: ['', '#e0a01c', 'p_kar2'], pack_ozel_aksesuar: ['', '#9a4ae0', 'p_aks2'], pack_mega_karakter: ['', '#b8641c', 'p_kar1'], pack_mega_aksesuar: ['', '#5a3ad0', 'p_aks1'], pack_guc: ['', '#e0503a'], pack_guc_buyuk: ['', '#7a3ce0'] };
const SEK = [['vitrin', 'Vitrin', 'g/sandik'], ['paket', 'Paketler', 'g/p_kar2'], ['aks', 'Aksesuarlar', 'a/60'], ['kale', 'Kaleler', 'g/kale'], ['ifade', 'İfadeler', ''], ['kis', 'Kış özel', 'a/0'], ['kazi', 'Kazı kazan', 'g/bpara'], ['takviye', 'Takviye, altın', 'g/elmas3']];
const sekIkon = (r, g) => `<img alt="" src="${r ? r + '.webp' : g ? ikon(g).match(/src="([^"]+)/)[1] : ifResim('gul')}">`;
let sekme = 'vitrin', oran = '', paketGeri = 'magaza';
// Folyo paket: tırtıklı kenar, parlama, içinden taşan karakter ya da güç ikonları
function paketCiz(id, c) {
  const w = c.clientWidth, h = c.clientHeight, e = Math.min(2, devicePixelRatio || 1); if (!w) return;
  if (c.width !== (w * e | 0) || c.height !== (h * e | 0)) { c.width = w * e; c.height = h * e; }
  const x = c.getContext('2d'), s = Math.min(c.width / 200, c.height / 262), [ad, r, resim] = MASKOT[id], t = mt;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.translate(c.width / 2, c.height / 2 + 14 * s); x.scale(s, s); x.rotate(Math.sin(t * 1.3 + id.length) * .02);
  if (resim) { const im = GI[resim]; if (im) { const q = Math.min(176 / im.width, 236 / im.height); x.globalCompositeOperation = 'lighter'; gl_(x, r, 0, -8, 150, .55); x.globalCompositeOperation = 'source-over'; x.drawImage(im, -im.width * q / 2, -im.height * q / 2 - 8, im.width * q, im.height * q); } return; }
  const yol = () => { x.beginPath(); for (let i = 0; i <= 14; i++) x[i ? 'lineTo' : 'moveTo'](-77 + i * 11, -98 - (i % 2 ? 7 : 0)); for (let i = 14; i >= 0; i--) x.lineTo(-77 + i * 11, 106 + (i % 2 ? 7 : 0)); x.closePath(); };
  yol(); x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#140b2e'; x.stroke(); x.fillStyle = lgr(x, -77, -100, 77, 106, [0, '#ffffff'], [.16, r], [.5, r], [.72, hexA(r, .92)], [1, '#1a0d44']); x.fill();
  x.save(); yol(); x.clip(); x.fillStyle = 'rgba(20,11,46,.28)'; x.fillRect(-80, -88, 160, 5); x.fillRect(-80, 90, 160, 5);
  x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { x.save(); x.translate(0, 6); x.rotate(i * Math.PI / 6 + t * .12); x.fillStyle = 'rgba(255,255,255,.10)'; poly(x, 0, 0, -13, -150, 13, -150); x.fill(); x.restore(); }
  const q = ((t * .45 + id.length * .13) % 2.6) * 220 - 160; x.fillStyle = 'rgba(255,255,255,.3)'; poly(x, q, -120, q + 26, -120, q - 40, 120, q - 66, 120); x.fill(); x.globalCompositeOperation = 'source-over'; x.restore();
  if (ad) drawChar(x, CH.findIndex(k => k.ad === ad), 0, 74, .56, 1, idle(t, id.length), t);
  else { const L = id === 'pack_guc' ? ['pow_bomba', 'pow_dev_top', 'pow_ates_topu'] : ['pow_zaman_yavaslat', 'pow_klon_kaleci', 'pow_buz_kale']; [[-34, 14, 58], [36, 18, 58], [0, -34, 74]].forEach(([a, b, z], i) => x.drawImage(gucIkon(L[i]), a - z / 2, b - z / 2 + Math.sin(t * 2 + i) * 3, z, z)); }
  txt(x, 'TOSLA', 0, 86, 32, '#fff', { st: 7 });
}
const oranAd = d => d.type === 'coins' ? 'Altın' : d.type === 'diamonds' ? 'Elmas' : `${nad(d.rarity)} ${{ character: 'karakter', accessory: 'aksesuar', power: 'güç' }[d.type]}`;
const sure = s => { const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return h ? `${h} sa ${m} dk` : `${m} dk ${String(s % 60).padStart(2, '0')} sn`; };
const paketYazi = p => p.category === 'special' ? (p.id.endsWith('karakter') ? `${p.rolls} karakter kartı. En az bir Süper karakter garanti${p.id.includes('mega') ? ', hepsi Efsanevi veya Süper' : ''}.` : `${p.rolls} aksesuar kartı. ${p.id.includes('mega') ? 'Hepsi Efsanevi veya Süper, yüksek seviyeli.' : 'Nadir, Efsanevi ve Süper ekipman.'}`) : p.category === 'power' ? `${p.rolls} güç kartı. Kullanım hakkı ve parça verir.` : p.id === 'pack_gunluk' ? `4 saatte bir açılır. ${p.rolls} ödül.` : p.guaranteedRarity ? `${p.rolls} ödül. En az bir Süper karakter garanti.` : `${p.rolls} ödül: karakter, aksesuar ya da altın.`;
const satDug = (cur, n, a, y = '') => `<button class="bt ${cur === 'diamonds' ? 'mv' : cur === 'free' ? 'ys' : 'al'} ${cur !== 'free' && !inv.canAfford(cur, n) ? 'az' : ''}" ${a}>${y || fiyat(cur, n)}</button>`;
const urunKart = (c, ust, ad, p, b, ek = '') => `<div class="urn" style="--c:${c}">${ek}${ust}<b>${ad}</b>${p}${b}</div>`;
const paketGor = id => MASKOT[id][2] ? `<img class="pk" src="g/${MASKOT[id][2]}.webp" alt="">` : `<canvas data-p="${id}"></canvas>`;
const paketDug = p => { const st = store.getPackState(p.id); return st.remainingSeconds > 0 ? `<button class="bt" disabled data-say="${p.id}">${sure(st.remainingSeconds)}</button>` : satDug(p.currency, p.price, `data-ac="${p.id}"`); };
function paketKart(p) {
  const ac = oran === p.id;
  return urunKart(MASKOT[p.id][1], ac ? '' : paketGor(p.id), p.name, ac ? `<ul>${store.getDropRates(p.id).map(d => `<li><span>${oranAd(d)}</span><span>%${d.dropRate}</span></li>`).join('')}</ul>` : `<p>${paketYazi(p)}</p>`, paketDug(p), `<button class="orn" data-o="${p.id}" title="Çıkma oranları" aria-label="${p.name} çıkma oranları">${ik(ac ? 'kapat' : 'bilgi')}</button>`);
}
const paketTuval = R => [...R.querySelectorAll('canvas[data-p]')].map(c => [c, k => paketCiz(k.dataset.p, k)]);
function magazaCiz() {
  cuzdan(); $('mgS').innerHTML = SEK.map(([k, a, r, g]) => `<button class="${k === sekme ? 'on' : ''}" data-s="${k}" ${k === 'vitrin' && store.getPackState('pack_gunluk').canOpen ? 'data-n="1"' : ''}>${sekIkon(r, g)}${a}</button>`).join('');
  const kok = $('mgR'); kartlar = []; window.KAR = sekme === 'kis'; $('magaza').classList.toggle('kis', sekme === 'kis');
  ({ vitrin: vitrinRaf, paket: paketRaf, aks: aksMagaza, kale: kaleMagaza, ifade: ifadeRaf, kis: kisMagaza, kazi: kaziRaf, takviye: takviyeRaf })[sekme](kok);
}
function vitrinRaf(kok) {
  const g = db.getPack('pack_gunluk'), one = db.data.packs.filter(p => p.category === 'special'), o = one[prog.today() % one.length], D = prog.getDeals();
  kok.innerHTML = `<div class="vtr"><div class="vbg" style="--u:${MASKOT[o.id][1]};--a:#3a1c78"><i class="et">Bugünün paketi</i>${paketGor(o.id)}<b>${o.name}</b><p>${paketYazi(o)}</p>${paketDug(o)}</div><div class="vbg" style="--u:#46dba6;--a:#0f6f5a"><i class="et">Ücretsiz</i>${paketGor(g.id)}<b>${g.name}</b><p>${paketYazi(g)}</p>${paketDug(g)}</div></div>
  <h3>Günün fırsatları<small>Yenilenmesine ${sa_(prog.secondsToMidnight())}</small></h3><div class="frg">${D.map(d => { const t = d.table === 'goals' ? db.getGoal(d.id) : db.getAccessory(d.id); return `<div class="urn fr1" style="--c:${renk(t.rarity)}"><i class="et">−%30</i><span class="kr_">${urunGor(d.table, d.id)}</span><b>${esc(t.name)}</b><p>${nad(t.rarity)} ${d.table === 'goals' ? 'kale' : SLOT[t.slot][0].toLocaleLowerCase('tr')}${d.owned ? '' : `<br><s>${say(d.fullPrice)}</s>`}</p>${d.owned ? '<button class="bt" disabled>Senin</button>' : `<button class="bt al ${rafYeter(d.table, d.id)}" data-fr="${d.table}:${d.id}">${fiyat('coins', d.price)}</button>`}</div>`; }).join('')}</div>`;
  kartlar = [...paketTuval(kok), ...[...kok.querySelectorAll('.fr1 canvas')].map(canli)];
}
function paketRaf(kok) {
  const G = [['special', 'Özel paketler', 'Süper ödüller elmasla'], ['character', 'Karakter paketleri', 'Karakter, aksesuar ve altın'], ['power', 'Güç paketleri', 'Maçta kullandığın süper güçler']];
  kok.innerHTML = G.map(([c, a, y]) => `<h3>${a}<small>${y}</small></h3><div class="raf">${db.data.packs.filter(p => p.category === c).map(paketKart).join('')}</div>`).join(''); kartlar = paketTuval(kok);
}
function ifadeRaf(kok) {
  kok.innerHTML = `<h3>İfadeler<small>Maçta tek tuşla göster, Dolap'tan yuvaya koy</small></h3><div class="raf">${db.data.emotes.map(d => { const o = inv.getOwned('emotes', d.id), t = inv.getEquipped().emoteIds.includes(d.id); return urunKart(renk(d.rarity), `<img alt="" src="${ifResim(d.id)}">`, IFD.find(q => q.id === d.id).ad, '', o ? `<button class="bt" disabled>${t ? 'Yuvada' : 'Senin'}</button>` : `<button class="bt al ${rafYeter('emotes', d.id)}" data-if="${d.id}">${rafFiyat('emotes', d.id)}</button>`); }).join('')}</div>`;
}
function kaziRaf(kok) {
  kok.innerHTML = `<h3>Kazı kazan<small>Aynı simgeden 3 tane bulursan ödül senin</small></h3><div class="vtr es">${db.data.scratchCards.map((s, i) => `<div class="vbg" style="--u:${i ? '#4aa0ff' : '#ffb52e'};--a:${i ? '#2a2f9a' : '#a8400c'}"><img src="g/${i ? 'elmas3' : 'sandik'}.webp" alt=""><b>${s.name}</b><p>${BUYUK[s.id]}. Kazanma şansı %${100 - s.outcomes[0].dropRate}.</p>${satDug(s.currency, s.price, `data-kz="${s.id}"`)}</div>`).join('')}</div>`;
}
function takviyeRaf(kok) {
  const N = { boost_cift_altin: 'Sonraki maçta kazandığın altın iki katına çıkar.', boost_cift_taraftar: 'Sonraki maçta iki kat taraftar kazanırsın.', boost_ekstra_sure: 'Maça 15 saniye eklenir.', boost_dolu_enerji: 'Maça özel şut enerjin dolu başlarsın.' };
  kok.innerHTML = `<h3>Takviyeler<small>Serbest maç ve kupada, karakter seçerken aç</small></h3><div class="raf">${db.data.boosters.map(b => { const v = inv.getOwned('boosters', b.id)?.count || 0; return urunKart('#8a6cf0', `<img alt="" src="${odulIk({ type: 'booster', id: b.id })[0]}">`, b.name, `<p>${N[b.id]}</p>`, satDug('coins', b.coinPrice, `data-tk="${b.id}"`), v ? `<i class="et ind">×${v}</i>` : ''); }).join('')}</div><h3>Elmas bozdur<small>Elmasını altına çevir</small></h3><div class="raf">${db.data.currencyExchange.map((x, i) => urunKart('#3f8bf0', sim(['altin', 'kese', 'sandik'][i]), x.name, `<p>${say(x.coins)} altın</p>`, satDug('diamonds', x.diamonds, `data-dv="${x.id}"`))).join('')}</div>`;
}
/* ---------- Aksesuar rafı ---------- */
let aSlot = 'hepsi', aSay = 0, aSec = '';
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
const aksRaf = () => { const L = db.data.accessories.filter(a => aSlot === 'hepsi' || a.slot === aSlot), y = a => a.imageId > 85; return [...L.filter(y), ...L.filter(a => !y(a))]; };
function aksMagaza(kok) {
  const T = aksRaf(), ns = Math.ceil(T.length / 10); aSay = clamp(aSay, 0, ns - 1); const L = T.slice(aSay * 10, aSay * 10 + 10);
  if (!T.some(a => a.id === aSec)) aSec = L[0].id; const d = db.getAccessory(aSec), k = db.getLevel(inv.getOwned('accessories', aSec)?.level || 1).statMultiplier;
  kok.innerHTML = `<div class="dkn"><div class="pnl den"><div class="sah"><canvas></canvas></div><b>${esc(d.name)}</b><p>${nad(d.rarity)}. ${statYaz(d, k)}${bonusYaz(d.bonus) ? '. ' + bonusYaz(d.bonus) : ''}</p>${aksDugme(d)}</div><div class="sag"><div class="alt2 skm">${AT.map(([s, a]) => `<button class="${s === aSlot ? 'on' : ''}" data-as="${s}">${a}</button>`).join('')}<span>${ns > 1 ? `<button class="ib" data-sy="-1" aria-label="Önceki sayfa">${ik('geri')}</button>${aSay + 1}/${ns}<button class="ib" data-sy="1" aria-label="Sonraki sayfa">${ik('ileri')}</button>` : ''}</span></div><div class="akg">${L.map(aksKart).join('')}</div></div></div>`;
  kartlar = [[kok.querySelector('.den canvas'), EKO.secili(), 1, 1, { eq: deneEq(d) }], ...canliAks(kok)];
}
/* ---------- Kale rafı ---------- */
let kSay = 0, kSec = '', kNad = 'hepsi';
const KT = [['hepsi', 'Hepsi'], ['common', 'Sıradan'], ['rare', 'Nadir'], ['legendary', 'Efsanevi'], ['super', 'Süper']];
const kaleRaf = () => db.data.goals.filter(g => kNad === 'hepsi' || g.rarity === kNad).sort((a, b) => a.shopCoins - b.shopCoins);
const kaleTak = id => inv.getEquipped().goalId === id;
// kart: hazır olunca bir kez çizilir; ön: saha zemini, oynayan top ve ışıklarla canlı
function kaleKart(c, on) {
  const w = c.clientWidth, h = c.clientHeight, e = Math.min(2, devicePixelRatio || 1), W_ = w * e | 0, H_ = h * e | 0; if (!w) return; const id = c.dataset.id;
  if (!on && c.width === W_ && c.height === H_ && c.dataset.son === id) return; const im = id ? kaleOn(id) : null;
  if (c.width !== W_ || c.height !== H_) { c.width = W_; c.height = H_; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W_, H_);
  if (!im) { if (id) { x.translate(W_ / 2, H_ / 2); x.rotate(mt * 4); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3 * e; x.beginPath(); x.arc(0, 0, 11 * e, 0, 4.4); x.stroke(); } return; }
  const s = Math.min(W_ / 292, H_ / 412); x.translate(W_ / 2, H_ - 412 * s); x.scale(s, s); x.translate(-134, -270);
  if (on) { golge(x, 130, 640, 130, .4); }
  x.imageSmoothingQuality = 'high'; x.drawImage(im, -12, 270, 300, 420); if (on) { kaleIsik(x, KALE[id], mt); const b = RM ? 0 : Math.abs(Math.sin(mt * 2.6)) * 66; golge(x, 236, 668, 26 - b * .12, .45); x.drawImage(ballTex(mt * 2.2), 210, 616 - b, 52, 52); }
  c.dataset.son = id;
}
const kaleTuval = (id, y = '') => `<canvas data-t="goal" data-id="${id}" ${y}></canvas>`;
function kaleMagaza(kok) {
  const T = kaleRaf(), ns = Math.ceil(T.length / 10); kSay = clamp(kSay, 0, ns - 1); const L = T.slice(kSay * 10, kSay * 10 + 10); if (!T.some(g => g.id === kSec)) kSec = L[0].id;
  const d = db.getGoal(kSec), o = inv.getOwned('goals', kSec), t = kaleTak(kSec);
  kok.innerHTML = `<div class="dkn"><div class="pnl den"><div class="sah">${kaleTuval(kSec)}</div><b>${esc(d.name)}</b><p>${nad(d.rarity)} kale. Maçta savunduğun kalede görünür, güce etkisi yoktur.</p>${o ? `<button class="bt ${t ? '' : 'al'}" data-ktak="${d.id}">${t ? 'Çıkar' : 'Tak'}</button>` : `<button class="bt al ${rafYeter('goals', d.id)}" data-kal="${d.id}">${rafFiyat('goals', d.id)}</button>`}</div><div class="sag"><div class="alt2 skm">${KT.map(([s, a]) => `<button class="${s === kNad ? 'on' : ''}" data-kn="${s}">${a}</button>`).join('')}<span>${ns > 1 ? `<button class="ib" data-ks="-1" aria-label="Önceki sayfa">${ik('geri')}</button>${kSay + 1}/${ns}<button class="ib" data-ks="1" aria-label="Sonraki sayfa">${ik('ileri')}</button>` : ''}</span></div><div class="akg">${L.map(g => { const v = inv.getOwned('goals', g.id), y = db.getRarity(g.rarity).order + 2; return `<button class="ak ${g.id === kSec ? 'secili' : ''} ${kaleTak(g.id) ? 'kusan' : ''}" style="--c:${renk(g.rarity)}" data-ks_="${g.id}" title="${esc(g.name)}"><span class="ik">${v ? '✓' : IK_.al}</span><span class="kr_">${kaleTuval(g.id)}</span><em>${esc(g.name)}</em><span class="yz" aria-label="${y} yıldız">${'★'.repeat(y)}<i>${'★'.repeat(5 - y)}</i></span><span class="ft">${v ? (kaleTak(g.id) ? 'Takılı' : 'Tak') : rafFiyat('goals', g.id)}</span>${!v && prog.isDeal('goals', g.id) ? '<i class="et ind">−%30</i>' : ''}</button>`; }).join('')}</div></div></div>`;
  kartlar = [[kok.querySelector('.den canvas'), c => kaleKart(c, 1)], ...[...kok.querySelectorAll('.ak canvas')].map(canli)];
}
function kisMagaza(kok) {
  const K = db.data.characters.filter(c => c.season === 'kis'), L = db.data.accessories.filter(a => a.season === 'kis'); if (!L.some(a => a.id === aSec)) aSec = L[0].id; const d = db.getAccessory(aSec), k = db.getLevel(inv.getOwned('accessories', aSec)?.level || 1).statMultiplier;
  kok.innerHTML = `<img class="tab_" src="g/t_kis.webp" alt="Kış özel karakterleri, yeni sezon"><div class="kisg">${K.map(c => { const o = inv.getOwned('characters', c.id); return `<div class="urn" style="--c:${c.themeColor}"><canvas data-t="character" data-id="${c.id}"></canvas><b>${esc(c.name)}</b><p>Süper karakter. ${CH[IX.get(c.id)].gad} şutu.</p>${o ? `<button class="bt" data-kus="${c.id}">${inv.getEquipped().characterId === c.id ? 'Seçili' : 'Seç'}</button>` : `<button class="bt mv ${inv.canAfford('diamonds', c.shopDiamonds) ? '' : 'az'}" data-ksat="${c.id}">${fiyat('diamonds', c.shopDiamonds)}</button>`}</div>`; }).join('')}<div class="sag"><div class="pnl dty"><div><b>${esc(d.name)}</b><br>${nad(d.rarity)}. ${statYaz(d, k)}</div>${aksDugme(d).replace(/<p>.*?<\/p>/, '')}</div><div class="akg">${L.map(aksKart).join('')}</div></div></div>`;
  kartlar = [...[...kok.querySelectorAll('.urn canvas')].map(canli), ...canliAks(kok)];
}
$('mgS').onclick = e => { const b = e.target.closest('button'); if (b) { sekme = b.dataset.s; oran = ''; magazaCiz(); $('mgR').scrollTop = 0; } };
$('mgR').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ak) { aSec = d.ak; SES.sec(); magazaCiz(); }
  if (d.as) { aSlot = d.as; aSay = 0; aSec = ''; magazaCiz(); }
  if (d.sy) { const n = Math.ceil(aksRaf().length / 10); aSay = (aSay + +d.sy + n) % n; aSec = ''; const T = aksRaf(); aSec = T[aSay * 10].id; magazaCiz(); }
  if (d.ks_) { kSec = d.ks_; SES.sec(); magazaCiz(); }
  if (d.kn) { kNad = d.kn; kSay = 0; kSec = ''; magazaCiz(); }
  if (d.ks) { const T = kaleRaf(), n = Math.ceil(T.length / 10); kSay = (kSay + +d.ks + n) % n; kSec = T[kSay * 10].id; magazaCiz(); }
  if (d.kal && sonuc(store.buyItem('goals', d.kal))) { inv.equipGoal(d.kal); SES.hazir(); bildir('Satın aldın ve taktın', 1); magazaCiz(); }
  if (d.ktak) { inv.equipGoal(kaleTak(d.ktak) ? '' : d.ktak); SES.sec(); magazaCiz(); }
  if (d.sat && sonuc(store.buyItem('accessories', d.sat))) { inv.equipAccessory(d.sat); SES.hazir(); bildir('Satın aldın ve taktın', 1); magazaCiz(); }
  if (d.tak) { giyili(d.tak) ? inv.unequipAccessory(db.getAccessory(d.tak).slot) : inv.equipAccessory(d.tak); SES.sec(); magazaCiz(); }
  if (d.yuk && sonuc(inv.upgrade('accessories', d.yuk))) { SES.hazir(); magazaCiz(); }
  if (d.fr) { const [t, id] = d.fr.split(':'); if (sonuc(store.buyItem(t, id))) { t === 'goals' ? inv.equipGoal(id) : inv.equipAccessory(id); SES.hazir(); bildir('Satın aldın ve taktın', 1); magazaCiz(); } }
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
let acR = null, acId = '', acN = 0;
function paketAc(id) { const r = store.openPack(id); if (sonuc(r)) paketSun(id, r.rewards, 'magaza'); }
/** Ödülleri belli bir paketi açılış ekranında gösterir; bitince `geri` ekranına döner. */
function paketSun(id, oduller, geri) { paketGeri = geri; acR = oduller; acId = id; acN = acR.length; git('ac'); $('acP').hidden = false; $('acP').className = ''; $('acO').innerHTML = ''; $('acB').innerHTML = '<span>Açmak için pakete tıkla</span>'; kartlar = [[$('acP'), k => paketCiz(acId, k)]]; $('acP').focus(); }
const odulYazi = r => ({ NEW: r.type === 'power' ? `Yeni, ${r.amount} hak` : r.toLevel > 1 ? `Yeni, Sv. ${r.toLevel}` : 'Yeni', LEVEL_UP: `Sv. ${r.fromLevel} → ${r.toLevel}`, SHARDS: `+${r.shards} parça`, COINS: `+${say(r.coins)} altın`, STOCK: `+${r.amount} hak`, CURRENCY: `+${say(r.amount)}` })[r.outcome];
function odulKart(r, i) {
  const c = r.rarity ? renk(r.rarity) : r.type === 'coins' ? '#f0b02a' : '#3fb0ff', cv_ = r.type === 'character' || (r.type === 'accessory' && !RES[r.id]);
  return `<div class="od ${acN > 6 ? 'kck' : ''}" style="--c:${c};animation-delay:${i * .16}s"><span class="kr_">${cv_ ? `<canvas data-t="${r.type}" data-id="${r.id}"></canvas>` : (r.type === 'accessory' ? aksGor(r.id).replace('class="" ', '') : r.type === 'power' ? ikon(r.id) : sim(r.type === 'coins' ? (r.amount > 399 ? 'kese' : 'altin') : 'elmas')).replace('<img', '<img class="bg"')}</span><em>${r.name || (r.type === 'coins' ? 'Altın' : 'Elmas')}</em><i>${odulYazi(r)}</i></div>`;
}
const canli = c => c.dataset.t === 'goal' ? [c, k => kaleKart(k)] : c.dataset.t === 'character' ? [c, IX.get(c.dataset.id), .9, 1] : [c, EKO.secili(), 1, 1, { eq: { [SLOT[db.getAccessory(c.dataset.id).slot][1]]: c.dataset.id }}];
function paketPatlat() {
  const p = $('acP'); if (!acR || p.className) return; const R = acR; acR = null; p.className = 'titre'; SES.guc();
  setTimeout(() => {
    if (ekran !== 'ac') return; p.hidden = true; const iyi = R.some(r => r.rarity === 'super' || r.rarity === 'legendary'); SES.patla(); if (iyi) SES.kazan();
    $('acO').innerHTML = R.map(odulKart).join(''); kartlar = [...$('acO').querySelectorAll('canvas')].map(canli); R.forEach((_, i) => setTimeout(() => ekran === 'ac' && SES.sec(), i * 160 + 120));
    const s = paketGeri === 'magaza' ? store.getPackState(acId) : {}; $('acB').innerHTML = `<button class="bt al" id="acT">Tamam</button>${s.canOpen ? `<button class="bt mv" id="acY">Bir daha aç ${fiyat(s.currency, s.price)}</button>` : ''}`;
    $('acT').onclick = () => { const e = paketGeri; paketGeri = 'magaza'; git(e === 'son' ? 'menu' : e); odulSira(); }; if ($('acY')) $('acY').onclick = () => paketAc(acId); $('acT').focus();
  }, RM ? 60 : 700);
}
$('acP').onclick = paketPatlat; $('acP').onkeydown = e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); paketPatlat(); } };

/* ---------- Kazı kazan ---------- */
let kz = null; const KW = 1050, KH = 480, HW = 350, HH = 160;
const SYAZI = { altin: 'Altın', kese: 'Bol altın', sandik: 'Hazine', elmas: 'Elmas', aksesuar: 'Aksesuar', karakter: 'Karakter', yildiz: 'Süper' };
const BUYUK = { scratch_altin: 'Büyük ödül: 2.000 altın veya Nadir karakter', scratch_elmas: 'Büyük ödül: Süper karakter' };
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
    y.globalAlpha = .3; for (const [X, Y, R] of [[l + 34, t + 26, 34], [l + w - 34, t + 24, 32], [l + 30, t + h - 22, 32], [l + w - 32, t + h - 24, 34], [cx, t + h / 2, 48]]) top_(y, X, Y, R); y.globalAlpha = 1;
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
const DS = [['characters', 'Karakter', 's/3'], ['hat', 'Şapka', 'a/60'], ['glasses', 'Gözlük', 'a/82'], ['collar', 'Yaka', 'a/3'], ['shoes', 'Krampon', 'a/57'], ['tail', 'Kuyruk', 'a/74'], ['goals', 'Kale', 'g/kale'], ['powers', 'Süper güç', '', 'pow_bomba'], ['emotes', 'İfade', '']];
const tablo = () => dSek === 'characters' ? 'characters' : dSek === 'powers' ? 'powers' : dSek === 'goals' || dSek === 'emotes' ? dSek : 'accessories';
const liste = () => dSek === 'characters' ? db.data.characters : dSek === 'powers' ? db.data.powers : dSek === 'goals' ? db.data.goals : dSek === 'emotes' ? db.data.emotes : db.data.accessories.filter(a => a.slot === dSek);
const adi = d => d.name || IFD.find(q => q.id === d.id).ad, sus_ = T => T === 'goals' || T === 'emotes';
const takili = id => { const e = inv.getEquipped(); return e.emoteIds.includes(id) || id === e.characterId || id === e.goalId || e.powerIds.includes(id) || ACCESSORY_SLOTS.some(s => e[s + 'Id'] === id); };
function dolapCiz() {
  cuzdan(); const e = inv.getEquipped(), T = tablo(), { stats, bonus } = calc.computeEquipped(), L = liste().slice().sort((a, b) => !!inv.getOwned(T, b.id) - !!inv.getOwned(T, a.id)), c = db.getCharacter(e.characterId);
  if (!liste().some(x => x.id === dSec)) dSec = (liste().find(x => takili(x.id)) || L[0]).id;
  $('dlS').innerHTML = DS.map(([k, a, r, g]) => `<button class="${k === dSek ? 'on' : ''}" data-s="${k}">${sekIkon(r, g)}${a}</button>`).join('');
  $('ben').innerHTML = `<div class="sah"><canvas></canvas></div><b>${esc(c.name)}</b><small>${nad(c.rarity)}, seviye ${inv.getOwned('characters', c.id).level}</small>${istat([stats.speed, stats.shotPower, stats.jump, stats.size], 1)}<small>${bonusYaz(bonus) ? 'Maç sonu bonusu ' + bonusYaz(bonus) : 'Maç sonu bonusu yok'}</small>`;
  $('izg').innerHTML = L.map(d => { const o = inv.getOwned(T, d.id), m = o && inv.getUpgradeCost(T, d.id); return `<button class="kut ${o ? '' : 'yok'} ${takili(d.id) ? 'kusan' : ''} ${d.id === dSec ? 'secili' : ''}" style="--c:${renk(d.rarity)}" data-id="${d.id}">${o ? (sus_(T) ? '' : `<span class="lv">${o.level}</span>`) : `<span class="kl">${ik('kilit')}</span>`}<span class="kr_">${T === 'powers' ? ikon(d.id) : T === 'accessories' ? aksGor(d.id, 'ag') : urunGor(T, d.id)}</span><em>${esc(adi(d))}</em><i>${o && sus_(T) ? (takili(d.id) ? 'Takılı' : 'Senin') : o ? (T === 'powers' ? o.stock + ' hak, ' : '') + (m ? `${o.shards}/${m.shards} parça` : 'En üst seviye') : nad(d.rarity)}</i>${m ? `<u style="--v:${Math.min(100, o.shards / m.shards * 100)}%"></u>` : ''}</button>`; }).join('');
  kartlar = [[$('ben').querySelector('canvas'), EKO.secili(), 1, 1, { eq: eqOf(e) }], ...[...$('izg').querySelectorAll('canvas')].map(canli)];
  // ayrıntı ve yükseltme
  const d = liste().find(x => x.id === dSec), o = inv.getOwned(T, dSec), m = o && inv.getUpgradeCost(T, dSec); let y = '';
  if (T === 'powers') { const lv = d.levels[(o?.level || 1) - 1]; y = `${d.description}. Etki ${String(lv.duration).replace('.', ',')} sn, bekleme ${String(lv.cooldown).replace('.', ',')} sn.`; }
  else if (T === 'goals') y = `${nad(d.rarity)} kale. Maçta savunduğun kalede görünür, güce etkisi yoktur.`;
  else if (T === 'emotes') y = `Yuvanı seç, sonra ifadeye dokun. Maçta ${[0, 1, 2, 3].map(i => tusAd(A.tus[0]['i' + i]) || '-').join(', ')} tuşlarıyla görünür.`;
  else { const s = d.baseStats, k = db.getLevel(o?.level || 1).statMultiplier; y = [['hız', s.speed], ['şut', s.shotPower], ['zıplama', s.jump], ['boyut', s.size]].filter(q => q[1] > 0).map(([a, v]) => `${T === 'characters' ? '' : '+'}${(v * k).toFixed(1).replace('.', ',')} ${a}`).join(', ') + (bonusYaz(d.bonus) ? `. ${bonusYaz(d.bonus)}` : ''); }
  $('dty').innerHTML = (T === 'emotes' ? `<div class="slt" style="flex:none">${e.emoteIds.map((p, i) => `<button class="${i === iSlot ? 'on' : ''}" data-iy="${i}" aria-label="${i + 1}. ifade yuvası"><img alt="" src="${ifResim(p)}"></button>`).join('')}</div>` : '') + (T === 'powers' ? `<div class="slt" style="flex:none">${e.powerIds.map((p, i) => `<button class="${i === gSlot ? 'on' : ''}" data-g="${i}" aria-label="${i + 1}. güç yuvası">${p ? ikon(p) : i + 1}</button>`).join('')}</div>` : '') + `<div><b>${esc(adi(d))}</b><br>${y}</div>` +
    (!o ? (T === 'accessories' || sus_(T) ? `<button class="bt al ${rafYeter(T, d.id)}" data-al="${d.id}">${rafFiyat(T, d.id)}</button>` : `<span>${T === 'characters' && d.shopDiamonds ? 'Mağazada, Kış özel sekmesinde' : 'Paketlerden çıkar'}</span>`) : ((T === 'accessories' || T === 'goals') && takili(dSec) ? `<button class="bt" data-c="${dSek}">Çıkar</button>` : '') + (m ? `<button class="bt ys ${o.shards < m.shards || !inv.canAfford('coins', m.coins) ? 'az' : ''}" data-y="1">Sv. ${m.level} ${fiyat('coins', m.coins)}</button>` : ''));
}
$('dlS').onclick = e => { const b = e.target.closest('button'); if (b) { dSek = b.dataset.s; dSec = ''; $('izg').scrollTop = 0; dolapCiz(); } };
$('izg').onclick = e => {
  const b = e.target.closest('.kut'); if (!b) return; const id = b.dataset.id, T = tablo(), yer = $('izg').scrollTop; dSec = id;
  if (inv.getOwned(T, id)) { if (T === 'characters') inv.equipCharacter(id); else if (T === 'accessories') inv.equipAccessory(id); else if (T === 'goals') inv.equipGoal(id); else if (T === 'emotes') { inv.equipEmote(iSlot, id); iSlot = (iSlot + 1) % 4; } else { inv.equipPower(gSlot, id); gSlot = (gSlot + 1) % 3; } SES.sec(); }
  dolapCiz(); $('izg').scrollTop = yer;
};
$('dty').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g) gSlot = +b.dataset.g; if (b.dataset.iy) iSlot = +b.dataset.iy; if (b.dataset.c) b.dataset.c === 'goals' ? inv.equipGoal('') : inv.unequipAccessory(b.dataset.c); if (b.dataset.al && sonuc(store.buyItem(tablo(), b.dataset.al))) { const T = tablo(); T === 'goals' ? inv.equipGoal(b.dataset.al) : T === 'emotes' ? inv.equipEmote(iSlot, b.dataset.al) : inv.equipAccessory(b.dataset.al); SES.hazir(); } if (b.dataset.y && sonuc(inv.upgrade(tablo(), dSec))) SES.hazir(); dolapCiz(); };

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
    if (m === 'iki') return { ekA: { eq: e.goalId ? { k: e.goalId } : null, gucler: P.map(id => gucVer(id, 1, 99)) }, ekB: { gucler: P.map(id => gucVer(id, 1, 99)) } };
    if (m === 'ant') { this.akt = []; return { ekA: { ...this.oyuncu(), ifs: e.emoteIds, gucler: P.map(id => gucVer(id, inv.getOwned('powers', id)?.level || 1, 99)) }, ekB: { gucler: [] }, dolu: true }; }
    const d = db.data.difficulties[zor], sv = bul ? bul.sv : 0, H = bul ? bul.guc.map(id => ({ id })) : db.data.powers.slice().sort(() => Math.random() - .5).slice(0, d.botPowers);
    this.akt = [...secT].filter(id => inv.consumeBooster(id).ok); const deg = f => this.akt.map(id => db.getBooster(id)).filter(b => b.effect === f).reduce((t, b) => t + b.value, 0);
    return { ekA: { ...this.oyuncu(), ifs: e.emoteIds, stoklu: true, gucler: P.map(id => { const o = inv.getOwned('powers', id); return gucVer(id, o.level, o.stock); }) }, ekB: { eq: bul ? bul.eq : Object.fromEntries(['h', 's', 't', 'y'].filter(() => Math.random() < .2 + zor * .18).map(y => [y, pick(Object.keys(RES).filter(k => RES[k].yer === y))]).concat(Math.random() < .25 + zor * .12 ? [['k', pick(Object.keys(KALE))]] : [])), stats: Object.fromEntries(Object.entries(statTr(calc.computeCharacter(ID[rakip], sv || d.botLevel).stats)).map(([k, v]) => [k, v * d.botStatMultiplier])), gucler: H.map(q => gucVer(q.id, Math.min(5, sv || d.botLevel), 99)) }, ekSure: deg('extraTime'), dolu: deg('startEnergy') > 0 };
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
kaleHazir(inv.getEquipped().goalId); // kendi kalen maçtan önce insin
cuzdan(); if (ekran === 'menu') SCR.menu();
