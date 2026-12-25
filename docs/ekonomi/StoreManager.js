import { pickWeighted, pickUniform, randomInt } from './WeightedRandom.js?v=66c40e951e';

/**
 * Mağaza: paket açma, takviye satın alma, elmas bozdurma. DOM bilmez.
 * Ödeme ve ödüller tek işlemde yürür: ortada hata olursa para da geri döner.
 *
 * @typedef {{type:string, id:string, name:string, rarity:string, outcome:string, fromLevel:number, toLevel:number, amount:number, shards:number, coins:number, had:number, have:number, need:number}} Reward
 *   outcome: 'PIECE' | 'NEW' | 'LEVEL_UP' | 'SHARDS' | 'COINS' | 'STOCK' | 'CURRENCY'
 *   amount:  para miktarı ya da güç kullanım hakkı
 */
/** Günün fırsatı fiyat oranı */
const DEAL_RATE = 0.7;
const fail = reason => ({ ok: false, reason });
const POOL_TABLES = { character: 'characters', accessory: 'accessories', power: 'powers' };

export class StoreManager {
  /**
   * @param {import('./ItemDatabase.js?v=66c40e951e').ItemDatabase} db
   * @param {import('./InventoryManager.js?v=66c40e951e').InventoryManager} inventory
   * @param {{random?:()=>number, now?:()=>number}} [options]
   */
  constructor(db, inventory, { random = Math.random, now = Date.now } = {}) {
    this.db = db;
    this.inventory = inventory;
    this.random = random;
    this.now = now;
  }

  // ---------- Paketler ----------
  /** Arayüzün butonu çizmek için ihtiyaç duyduğu her şey. */
  getPackState(packId) {
    const pack = this.db.getPack(packId);
    if (!pack) return null;
    const remainingSeconds = this.getRemainingSeconds(packId);
    let reason = '';
    if (remainingSeconds > 0) reason = 'ON_COOLDOWN';
    else if (pack.currency !== 'free' && !this.inventory.canAfford(pack.currency, pack.price)) reason = 'NOT_ENOUGH_' + pack.currency.toUpperCase();
    return { id: pack.id, name: pack.name, currency: pack.currency, price: pack.price, canOpen: reason === '', reason, remainingSeconds };
  }

  /** Paketin açılmasına kalan süre. Saat geri alınırsa bekleme en fazla bir tam süre olur. */
  getRemainingSeconds(packId) {
    const pack = this.db.getPack(packId), openedAt = this.inventory.getPackOpenedAt(packId);
    if (!pack || pack.cooldownSeconds <= 0 || openedAt === 0) return 0;
    const remaining = pack.cooldownSeconds - (this.now() - openedAt) / 1000;
    return Math.ceil(Math.min(pack.cooldownSeconds, Math.max(0, remaining)));
  }

  /** @returns {{ok:true, packId:string, rewards:Reward[]} | {ok:false, reason:string}} */
  openPack(packId) {
    const pack = this.db.getPack(packId);
    if (!pack) return fail('UNKNOWN_PACK');
    const state = this.getPackState(packId);
    if (!state.canOpen) return fail(state.reason);
    return this.inventory.transaction(() => {
      if (pack.currency !== 'free') {
        const payment = this.inventory.spendCurrency(pack.currency, pack.price);
        if (!payment.ok) return payment;
      }
      if (pack.cooldownSeconds > 0) this.inventory.setPackOpenedAt(packId, this.now());
      const rewards = [];
      for (const drop of this.rollPack(pack)) rewards.push(this.grant(drop));
      return { ok: true, packId, rewards };
    });
  }

  /** Paketin bütün çekilişleri. Garanti edilen nadirlikte karakter çıkmadıysa son çekiliş ona çevrilir. */
  rollPack(pack) {
    const drops = [];
    for (let i = 0; i < pack.rolls; i++) drops.push(this.rollDrop(pack));
    const g = pack.guaranteedRarity;
    if (g && !drops.some(d => d.type === 'character' && this.db.getCharacter(d.id).rarity === g))
      drops[drops.length - 1] = this.rollDrop({ drops: pack.drops.filter(d => d.type === 'character' && d.rarity === g) });
    return drops;
  }

  /** Envantere dokunmadan tek çekiliş yapar. @returns {{type:string, id:string, level:number, amount:number}} */
  rollDrop(pack) { return this.resolveDrop(pickWeighted(pack.drops, d => d.dropRate, this.random)); }

  /** Seçilmiş oran satırını somut ödüle çevirir. Kazı Kazan da kullanır. */
  resolveDrop(drop) {
    const amount = randomInt(drop.minAmount, drop.maxAmount, this.random);
    const table = POOL_TABLES[drop.type];
    if (!table) return { type: drop.type, id: '', level: 0, amount };
    const pool = this.db.data[table].filter(item => item.rarity === drop.rarity);
    return { type: drop.type, id: this._pick(pool, drop.type).id, level: this._rollLevel(drop.minLevel, drop.maxLevel), amount };
  }

  /** Parçası toplanmaya başlanmış kart `pieceFocus` oranında öne geçer; tamamlanmaya yakın olan daha sık gelir. */
  _pick(pool, type) {
    if (type !== 'power') {
      const started = pool.map(item => ({ item, p: this.inventory.getPieces(item.id) })).filter(q => q.p?.n > 0);
      if (started.length && this.random() < this.db.config.pieceFocus) return pickWeighted(started, q => q.p.n / q.p.need, this.random).item;
    }
    return pickUniform(pool, this.random);
  }

  /** Mağazada gösterilecek oranlar: bir çekilişte türü ve nadirliği görme yüzdesi. */
  getDropRates(packId) {
    const pack = this.db.getPack(packId);
    return pack ? pack.drops.map(d => ({ type: d.type, rarity: d.rarity, dropRate: d.dropRate, minLevel: d.minLevel, maxLevel: d.maxLevel })) : [];
  }

  // ---------- Takviye ve döviz ----------
  buyBooster(boosterId, count = 1) {
    const booster = this.db.getBooster(boosterId);
    if (!booster) return fail('UNKNOWN_ITEM');
    if (!Number.isInteger(count) || count < 1) return fail('INVALID_AMOUNT');
    return this.inventory.transaction(() => {
      const payment = this.inventory.spendCurrency('coins', booster.coinPrice * count);
      return payment.ok ? this.inventory.addBooster(boosterId, count) : payment;
    });
  }

  /** Raftan doğrudan satın alma: aksesuar, kale ve top altınla, sezon karakteri elmasla. Günün fırsatında `isDeal` indirimi uygular. @param {'characters'|'accessories'|'goals'|'balls'|'emotes'} table */
  getShelfPrice(table, id) {
    const def = table === 'characters' ? this.db.getCharacter(id) : table === 'goals' ? this.db.getGoal(id) : table === 'balls' ? this.db.getBall(id) : table === 'emotes' ? this.db.getEmote(id) : table === 'powers' ? this.db.getPower(id) : this.db.getAccessory(id);
    if (!def) return null;
    const currency = table === 'characters' ? 'diamonds' : 'coins', price = table === 'characters' ? def.shopDiamonds : def.shopCoins;
    // günün fırsatı: indirimli fiyat bütün raflarda aynıdır
    return price > 0 ? { currency, price: this.isDeal?.(table, id) ? Math.round(price * DEAL_RATE / 10) * 10 : price, fullPrice: price } : null;
  }

  buyItem(table, id) {
    if (table === 'powers') return this.buyPower(id);
    const offer = this.getShelfPrice(table, id);
    if (!offer) return fail('NOT_FOR_SALE');
    if (this.inventory.getOwned(table, id)) return fail('ALREADY_OWNED');
    return this.inventory.transaction(() => {
      const payment = this.inventory.spendCurrency(offer.currency, offer.price);
      if (!payment.ok) return payment;
      if (table === 'goals') return this.inventory.addGoal(id);
      if (table === 'balls') return this.inventory.addBall(id);
      if (table === 'emotes') return this.inventory.addEmote(id);
      return table === 'characters' ? this.inventory.addCharacter(id) : this.inventory.addAccessory(id);
    });
  }

  /** Süper güç: her alışta config.powerBuyStock kullanım hakkı verir, ilk alış gücü de açar. Tekrar alınabilir. */
  buyPower(id) {
    const offer = this.getShelfPrice('powers', id);
    if (!offer) return fail('NOT_FOR_SALE');
    return this.inventory.transaction(() => {
      const payment = this.inventory.spendCurrency(offer.currency, offer.price);
      return payment.ok ? this.inventory.addPower(id, this.db.config.powerBuyStock) : payment;
    });
  }

  /** Elması altına çevirir. */
  exchange(exchangeId) {
    const offer = this.db.getExchange(exchangeId);
    if (!offer) return fail('UNKNOWN_ITEM');
    return this.inventory.transaction(() => {
      const payment = this.inventory.spendCurrency('diamonds', offer.diamonds);
      if (!payment.ok) return payment;
      this.inventory.addCurrency('coins', offer.coins);
      return { ok: true, spentDiamonds: offer.diamonds, gainedCoins: offer.coins };
    });
  }

  // ---------- İç işler ----------
  /** Her üst seviyenin ihtimali bir öncekinin config.levelDropDecay katıdır (0.5 = yarısı). */
  _rollLevel(min, max) {
    const levels = [];
    for (let level = min; level <= max; level++) levels.push(level);
    return pickWeighted(levels, level => Math.pow(this.db.config.levelDropDecay, level - min), this.random);
  }

  /** Çekilişi envantere işler. Karakter ve aksesuar kartı parça verir (InventoryManager.addCard). @returns {Reward} */
  grant({ type, id, level, amount }) {
    const reward = { type, id, name: '', rarity: '', outcome: 'CURRENCY', fromLevel: 0, toLevel: 0, amount, shards: 0, coins: 0, had: 0, have: 0, need: 0 };
    if (!POOL_TABLES[type]) {
      this.inventory.addCurrency(type, amount);
      return reward;
    }
    const inv = this.inventory;
    const [def, result] = type === 'character' ? [this.db.getCharacter(id), inv.addCard('characters', id, level)]
      : type === 'accessory' ? [this.db.getAccessory(id), inv.addCard('accessories', id, level)]
      : [this.db.getPower(id), inv.addPower(id, amount, level)];
    if (!result.ok) throw new Error(`Ödül verilemedi: ${id} (${result.reason})`);
    return { ...reward, name: def.name, rarity: def.rarity, outcome: result.outcome, fromLevel: result.fromLevel ?? 0, toLevel: result.toLevel ?? 0, shards: result.shards, coins: result.coins ?? 0, had: result.had ?? 0, have: result.have ?? 0, need: result.need ?? 0 };
  }
}
