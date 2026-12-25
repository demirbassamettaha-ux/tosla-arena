import { ACCESSORY_SLOTS } from './ItemDatabase.js?v=df8887de18';

/**
 * Cüzdan, sahip olunan eşyalar, yükseltme ve kuşanma. DOM bilmez.
 * Hiçbir metot arayüze yazı göndermez: sonuç nesnesi döner, arayüz onu gösterir.
 *   başarı: { ok:true, ... }   hata: { ok:false, reason:'NOT_ENOUGH_COINS' }
 *
 * Her değişiklik kaydedilir. Paket açmak gibi çok adımlı işleri `transaction` içinde yap:
 * tek kez kaydeder, ortada hata çıkarsa her şeyi geri alır.
 */
const CURRENCIES = ['coins', 'diamonds', 'fans', 'xp'];
const fail = reason => ({ ok: false, reason });
const isPositiveInt = n => Number.isInteger(n) && n > 0;

export class InventoryManager {
  /** @param {import('./ItemDatabase.js?v=df8887de18').ItemDatabase} db @param {import('./SaveManager.js?v=df8887de18').SaveManager} saveManager */
  constructor(db, saveManager) {
    this.db = db;
    this.saves = saveManager;
    this._listeners = new Set();
    this._depth = 0;
  }

  /** Kaydı okur, eşya dosyasından silinmiş id'leri ayıklar, yeni oyuncuya başlangıç paketini verir. */
  init() {
    const { status } = this.saves.load();
    this._sanitize();
    if (this._d.characters.length === 0) this._grantStarter();
    this._commit();
    return { status };
  }

  /** @returns {() => void} aboneliği bitiren fonksiyon */
  onChange(listener) { this._listeners.add(listener); return () => this._listeners.delete(listener); }

  transaction(work) {
    const backup = JSON.stringify(this._d);
    this._depth++;
    let result;
    try { result = work(); }
    catch (error) { this.saves.data = JSON.parse(backup); throw error; }
    finally { this._depth--; }
    if (result && result.ok === false) this.saves.data = JSON.parse(backup);
    else this._commit();
    return result;
  }

  // ---------- Cüzdan ----------
  getBalance(currency) { this._assertCurrency(currency); return this._d[currency]; }
  canAfford(currency, amount) { return this.getBalance(currency) >= amount; }

  addCurrency(currency, amount) {
    this._assertCurrency(currency);
    if (!Number.isInteger(amount) || amount < 0) return fail('INVALID_AMOUNT');
    this._d[currency] += amount;
    this._commit();
    return { ok: true, balance: this._d[currency] };
  }

  spendCurrency(currency, amount) {
    this._assertCurrency(currency);
    if (!Number.isInteger(amount) || amount < 0) return fail('INVALID_AMOUNT');
    if (this._d[currency] < amount) return fail('NOT_ENOUGH_' + currency.toUpperCase());
    this._d[currency] -= amount;
    this._commit();
    return { ok: true, balance: this._d[currency] };
  }

  // ---------- Eşya kazanma ----------
  addCharacter(id) { return this._unlock('characters', this.db.getCharacter(id)); }
  addAccessory(id) { return this._unlock('accessories', this.db.getAccessory(id)); }

  /** Mağazadan doğrudan alış: eşya hemen açılır, birikmiş parçası yükseltme parçası olur. */
  _unlock(table, def) {
    if (!def) return fail('UNKNOWN_ITEM');
    if (this._find(table, def.id)) return fail('ALREADY_OWNED');
    this._d[table].push({ id: def.id, level: 1, shards: this._takePieces(def.id) });
    this._commit();
    return { ok: true, outcome: 'NEW', id: def.id };
  }

  /**
   * Paketten çıkan karakter ya da aksesuar kartı parça verir. Kartın seviyesi parça sayısını artırır:
   *   sahip değil      -> 'PIECE'   nadirliğin unlockShards sayısına kadar birikir
   *   sayı tamamlandı  -> 'NEW'     1. seviyede açılır, artan parça yükseltmeye kalır
   *   sahip            -> 'SHARDS'  yükseltme parçası
   *   mevcut = en üst  -> 'COINS'   altına dönüşür
   * had/have/need: çubuğun önceki ve sonraki yeri ile hedefi.
   * @param {'characters'|'accessories'} table
   */
  addCard(table, id, level = 1) {
    const def = table === 'characters' ? this.db.getCharacter(id) : this.db.getAccessory(id);
    if (!def) return fail('UNKNOWN_ITEM');
    if (!Number.isInteger(level) || level < 1 || level > this.db.config.maxLevel) return fail('INVALID_LEVEL');
    const rarity = this.db.getRarity(def.rarity), owned = this._find(table, id);
    const result = { ok: true, outcome: '', id, shards: 0, coins: 0, had: 0, have: 0, need: 0 };
    if (!owned) {
      const need = rarity.unlockShards, had = this.getPieces(id)?.n ?? 0, gain = rarity.cardShards + level - 1, have = had + gain;
      Object.assign(result, { shards: gain, had, have: Math.min(have, need), need });
      this._takePieces(id);
      if (have >= need) { this._d[table].push({ id, level: 1, shards: have - need }); result.outcome = 'NEW'; }
      else { this._d.pieces.push({ id, n: have }); result.outcome = 'PIECE'; }
    } else if (owned.level >= this.db.config.maxLevel) {
      result.outcome = 'COINS';
      result.coins = rarity.maxedCoins * level;
      this._d.coins += result.coins;
    } else {
      result.outcome = 'SHARDS';
      result.shards = rarity.duplicateShards * level;
      result.had = owned.shards;
      owned.shards += result.shards;
      result.have = owned.shards;
      result.need = this.getUpgradeCost(table, id).shards;
    }
    this._commit();
    return result;
  }

  /** Henüz açılmamış karakter ya da aksesuarın parça durumu. Sahipse null. @returns {{n:number, need:number}|null} */
  getPieces(id) {
    const def = this.db.getCharacter(id) || this.db.getAccessory(id);
    if (!def || this._find('characters', id) || this._find('accessories', id)) return null;
    return { n: this._find('pieces', id)?.n ?? 0, need: this.db.getRarity(def.rarity).unlockShards };
  }

  _takePieces(id) {
    const i = this._d.pieces.findIndex(o => o.id === id);
    return i < 0 ? 0 : this._d.pieces.splice(i, 1)[0].n;
  }

  /** Kale görünümü bir kez alınır; seviyesi ve parçası yoktur. */
  addGoal(id) {
    if (!this.db.getGoal(id)) return fail('UNKNOWN_ITEM');
    if (this._find('goals', id)) return fail('ALREADY_OWNED');
    this._d.goals.push({ id });
    this._commit();
    return { ok: true, outcome: 'NEW', id };
  }

  /** İfade: bir kez alınır. */
  addEmote(id) {
    if (!this.db.getEmote(id)) return fail('UNKNOWN_ITEM');
    if (this._find('emotes', id)) return fail('ALREADY_OWNED');
    this._d.emotes.push({ id });
    this._commit();
    return { ok: true, outcome: 'NEW', id };
  }

  /** Güç kartı: kullanım hakkı verir. Sahip olunan güçte kart sayısı kadar parça da ekler. */
  addPower(id, amount = 1, level = 1) {
    const def = this.db.getPower(id);
    if (!def) return fail('UNKNOWN_ITEM');
    if (!isPositiveInt(amount)) return fail('INVALID_AMOUNT');
    if (!Number.isInteger(level) || level < 1 || level > this.db.config.maxPowerLevel) return fail('INVALID_LEVEL');
    let owned = this._find('powers', id);
    const result = { ok: true, outcome: 'STOCK', id, fromLevel: owned ? owned.level : 0, toLevel: level, stock: amount, shards: 0 };
    if (!owned) {
      owned = { id, level, shards: 0, stock: 0 };
      this._d.powers.push(owned);
      result.outcome = 'NEW';
    } else {
      if (level > owned.level) { owned.level = level; result.outcome = 'LEVEL_UP'; }
      if (owned.level < this.db.config.maxPowerLevel) { result.shards = amount; owned.shards += amount; }
      result.toLevel = owned.level;
    }
    owned.stock += amount;
    this._commit();
    return result;
  }

  /** Maçta güç kullanıldığında çağrılır. */
  consumePower(id) {
    const owned = this._find('powers', id);
    if (!owned) return fail('NOT_OWNED');
    if (owned.stock < 1) return fail('OUT_OF_STOCK');
    owned.stock--;
    this._commit();
    return { ok: true, stock: owned.stock };
  }

  addBooster(id, count = 1) {
    if (!this.db.getBooster(id)) return fail('UNKNOWN_ITEM');
    if (!isPositiveInt(count)) return fail('INVALID_AMOUNT');
    let owned = this._find('boosters', id);
    if (!owned) { owned = { id, count: 0 }; this._d.boosters.push(owned); }
    owned.count += count;
    this._commit();
    return { ok: true, count: owned.count };
  }

  consumeBooster(id) {
    const owned = this._find('boosters', id);
    if (!owned || owned.count < 1) return fail('OUT_OF_STOCK');
    owned.count--;
    this._commit();
    return { ok: true, count: owned.count };
  }

  // ---------- Paket zamanlayıcısı ----------
  /** @returns {number} son açılış (ms), hiç açılmadıysa 0 */
  getPackOpenedAt(packId) { return this._find('packTimers', packId)?.lastOpenedAt ?? 0; }

  setPackOpenedAt(packId, timestamp) {
    const timer = this._find('packTimers', packId);
    if (timer) timer.lastOpenedAt = timestamp;
    else this._d.packTimers.push({ id: packId, lastOpenedAt: timestamp });
    this._commit();
  }

  // ---------- Yükseltme ----------
  /** Sonraki seviyenin bedeli. En üst seviyede ya da sahip değilken null. @param {'characters'|'accessories'|'powers'} table */
  getUpgradeCost(table, id) {
    const owned = this._find(table, id);
    if (!owned || table === 'goals' || table === 'balls' || table === 'emotes') return null;
    if (table === 'powers') {
      const next = this.db.getPower(id).levels.find(l => l.level === owned.level + 1);
      return next ? { level: next.level, shards: next.shardsRequired, coins: next.coinCost } : null;
    }
    const next = this.db.getLevel(owned.level + 1);
    if (!next) return null;
    const def = table === 'characters' ? this.db.getCharacter(id) : this.db.getAccessory(id);
    return { level: next.level, shards: next.shardsRequired, coins: Math.round(next.coinCost * this.db.getRarity(def.rarity).upgradeCostMultiplier) };
  }

  upgrade(table, id) {
    const owned = this._find(table, id);
    if (!owned) return fail('NOT_OWNED');
    const cost = this.getUpgradeCost(table, id);
    if (!cost) return fail('MAX_LEVEL');
    if (owned.shards < cost.shards) return fail('NOT_ENOUGH_SHARDS');
    if (this._d.coins < cost.coins) return fail('NOT_ENOUGH_COINS');
    owned.shards -= cost.shards;
    this._d.coins -= cost.coins;
    owned.level = cost.level;
    this._commit();
    return { ok: true, id, level: owned.level, spentShards: cost.shards, spentCoins: cost.coins };
  }

  // ---------- Kuşanma ----------
  equipCharacter(id) {
    if (!this._find('characters', id)) return fail('NOT_OWNED');
    this._d.equipped.characterId = id;
    this._commit();
    return { ok: true };
  }

  /** Slotu eşyanın kendisi belirler. */
  equipAccessory(id) {
    if (!this._find('accessories', id)) return fail('NOT_OWNED');
    this._d.equipped[this.db.getAccessory(id).slot + 'Id'] = id;
    this._commit();
    return { ok: true };
  }

  unequipAccessory(slot) {
    if (!ACCESSORY_SLOTS.includes(slot)) return fail('INVALID_SLOT');
    this._d.equipped[slot + 'Id'] = '';
    this._commit();
    return { ok: true };
  }

  /** Top görünümü bir kez alınır. */
  addBall(id) {
    if (!this.db.getBall(id)) return fail('UNKNOWN_ITEM');
    if (this._find('balls', id)) return fail('ALREADY_OWNED');
    this._d.balls.push({ id });
    this._commit();
    return { ok: true, outcome: 'NEW', id };
  }

  /** id = '' sade topa döner. */
  equipBall(id) {
    if (id && !this._find('balls', id)) return fail('NOT_OWNED');
    this._d.equipped.ballId = id;
    this._commit();
    return { ok: true };
  }

  /** id = '' sahanın kendi kalesine döner. */
  equipGoal(id) {
    if (id && !this._find('goals', id)) return fail('NOT_OWNED');
    this._d.equipped.goalId = id;
    this._commit();
    return { ok: true };
  }

  /** Dört ifade yuvası hep doludur; başka yuvadaki ifade seçilirse ikisi yer değiştirir. */
  equipEmote(slotIndex, id) {
    const slots = this._d.equipped.emoteIds;
    if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= slots.length) return fail('INVALID_SLOT');
    if (!this._find('emotes', id)) return fail('NOT_OWNED');
    const other = slots.indexOf(id);
    if (other >= 0) slots[other] = slots[slotIndex];
    slots[slotIndex] = id;
    this._commit();
    return { ok: true };
  }

  /** id = '' slotu boşaltır. Güç başka slottaysa iki slot yer değiştirir. */
  equipPower(slotIndex, id) {
    const slots = this._d.equipped.powerIds;
    if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= slots.length) return fail('INVALID_SLOT');
    if (id && !this._find('powers', id)) return fail('NOT_OWNED');
    const other = id ? slots.indexOf(id) : -1;
    if (other >= 0) slots[other] = slots[slotIndex];
    slots[slotIndex] = id;
    this._commit();
    return { ok: true };
  }

  // ---------- Okuma (kopya döner) ----------
  getOwned(table, id) { const o = this._find(table, id); return o ? { ...o } : null; }
  getAllOwned(table) { return this._d[table].map(o => ({ ...o })); }
  getEquipped() { const e = this._d.equipped; return { ...e, powerIds: [...e.powerIds], emoteIds: [...e.emoteIds] }; }

  // ---------- İç işler ----------
  get _d() { return this.saves.data; }
  _find(table, id) { return this._d[table].find(o => o.id === id); }
  _assertCurrency(c) { if (!CURRENCIES.includes(c)) throw new Error('Bilinmeyen para birimi: ' + c); }

  _commit() {
    if (this._depth > 0) return;
    this.lastSaveOk = this.saves.save();
    for (const listener of this._listeners) listener(this);
  }

  _grantStarter() {
    const s = this.db.data.starter, d = this._d, e = d.equipped;
    d.coins += s.coins;
    d.diamonds += s.diamonds;
    d.characters.push({ id: s.characterId, level: 1, shards: 0 });
    e.characterId = s.characterId;
    for (const id of s.accessoryIds) if (!this._find('accessories', id)) {
      d.accessories.push({ id, level: 1, shards: 0 });
      e[this.db.getAccessory(id).slot + 'Id'] = id;
    }
    s.powerIds.forEach((id, i) => {
      if (!this._find('powers', id)) d.powers.push({ id, level: 1, shards: 0, stock: s.powerStock });
      if (i < e.powerIds.length) e.powerIds[i] = id;
    });
  }

  _sanitize() {
    const d = this._d, { maxLevel, maxPowerLevel, powerSlots } = this.db.config;
    const int = (v, min, max = Number.MAX_SAFE_INTEGER) => Number.isFinite(v) ? Math.min(max, Math.max(min, Math.floor(v))) : min;
    const clean = (rows, get, map) => {
      const seen = new Set();
      return rows.filter(o => o && get(o.id) && !seen.has(o.id) && seen.add(o.id)).map(map);
    };
    for (const c of CURRENCIES) d[c] = int(d[c], 0);
    // oyundan kaldırılan karaktere harcanan yükseltme altını geri verilir
    for (const c of d.characters) {
      const rarity = c && !this.db.getCharacter(c.id) && this.db.data.retired?.[c.id];
      if (rarity) for (let l = 2; l <= int(c.level, 1, maxLevel); l++) d.coins += Math.round(this.db.getLevel(l).coinCost * this.db.getRarity(rarity).upgradeCostMultiplier);
    }
    const leveled = o => ({ id: o.id, level: int(o.level, 1, maxLevel), shards: int(o.shards, 0) });
    d.characters = clean(d.characters, id => this.db.getCharacter(id), leveled);
    d.accessories = clean(d.accessories, id => this.db.getAccessory(id), leveled);
    d.pieces = clean(d.pieces, id => this.getPieces(id), o => ({ id: o.id, n: int(o.n, 0, this.getPieces(o.id).need - 1) })).filter(o => o.n > 0);
    d.goals = clean(d.goals, id => this.db.getGoal(id), o => ({ id: o.id }));
    d.balls = clean(d.balls, id => this.db.getBall(id), o => ({ id: o.id }));
    d.emotes = clean(d.emotes, id => this.db.getEmote(id), o => ({ id: o.id }));
    const freeEmotes = this.db.data.emotes.filter(x => !x.shopCoins).map(x => x.id);
    for (const id of freeEmotes) if (!this._find('emotes', id)) d.emotes.push({ id });
    d.powers = clean(d.powers, id => this.db.getPower(id), o => ({ id: o.id, level: int(o.level, 1, maxPowerLevel), shards: int(o.shards, 0), stock: int(o.stock, 0) }));
    d.boosters = clean(d.boosters, id => this.db.getBooster(id), o => ({ id: o.id, count: int(o.count, 0) }));
    d.packTimers = clean(d.packTimers, id => this.db.getPack(id), o => ({ id: o.id, lastOpenedAt: int(o.lastOpenedAt, 0) }));
    const e = d.equipped;
    if (!this._find('characters', e.characterId)) e.characterId = d.characters[0]?.id ?? '';
    for (const slot of ACCESSORY_SLOTS) {
      const id = e[slot + 'Id'];
      if (id && (!this._find('accessories', id) || this.db.getAccessory(id).slot !== slot)) e[slot + 'Id'] = '';
    }
    if (!this._find('goals', e.goalId)) e.goalId = '';
    if (!this._find('balls', e.ballId)) e.ballId = '';
    e.emoteIds = e.emoteIds.filter((id, i, a) => this._find('emotes', id) && a.indexOf(id) === i).slice(0, 4);
    for (const id of [...freeEmotes, ...d.emotes.map(o => o.id)]) if (e.emoteIds.length < 4 && !e.emoteIds.includes(id)) e.emoteIds.push(id);
    e.powerIds = Array.from({ length: powerSlots }, (_, i) => {
      const id = e.powerIds[i];
      return this._find('powers', id) && e.powerIds.indexOf(id) === i ? id : '';
    });
  }
}
