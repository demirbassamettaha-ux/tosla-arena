/**
 * itemsData.json için salt okunur erişim ve doğrulama. DOM bilmez.
 * Unity: JsonUtility.FromJson<ItemsData>(textAsset.text) + Dictionary<string, T>.
 *
 * @typedef {{speed:number, jump:number, shotPower:number, size:number}} Stats
 * @typedef {{coinMultiplier:number, fanMultiplier:number, xpMultiplier:number}} Bonus
 * @typedef {{id:string, name:string, rarity:string, spriteId:number, themeColor:string, signatureShot:string, baseStats:Stats, bonus:Bonus}} CharacterDef
 * @typedef {{id:string, name:string, slot:string, rarity:string, assetKey:string, baseStats:Stats, bonus:Bonus}} AccessoryDef
 * @typedef {{level:number, duration:number, cooldown:number, magnitude:number, shardsRequired:number, coinCost:number}} PowerLevel
 * @typedef {{id:string, name:string, category:string, rarity:string, description:string, levels:PowerLevel[]}} PowerDef
 */
export const ACCESSORY_SLOTS = ['glasses', 'hat', 'shoes', 'tail', 'collar'];

export class ItemDatabase {
  /** @param {object} data itemsData.json içeriği */
  constructor(data) {
    this.data = data;
    this.config = data.config;
    this._index = {};
    for (const table of ['rarities', 'characters', 'accessories', 'goals', 'balls', 'emotes', 'powers', 'packs', 'boosters', 'currencyExchange', 'scratchCards', 'wheels']) {
      this._index[table] = new Map(data[table].map(item => [item.id, item]));
    }
    const errors = this.validate();
    if (errors.length) throw new Error('itemsData.json hatalı:\n- ' + errors.join('\n- '));
  }

  /** Tarayıcıda yüklemek için. @returns {Promise<ItemDatabase>} */
  static async load(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url} okunamadı (${response.status})`);
    return new ItemDatabase(await response.json());
  }

  getRarity(id) { return this._index.rarities.get(id); }
  /** @returns {CharacterDef|undefined} */
  getCharacter(id) { return this._index.characters.get(id); }
  /** @returns {AccessoryDef|undefined} */
  getAccessory(id) { return this._index.accessories.get(id); }
  /** Kale görünümü: yalnız süs, statı ve seviyesi yok. */
  getGoal(id) { return this._index.goals.get(id); }
  /** Top görünümü: yalnız süs. */
  getBall(id) { return this._index.balls.get(id); }
  /** Maç içi ifade: yalnız süs. */
  getEmote(id) { return this._index.emotes.get(id); }
  /** @returns {PowerDef|undefined} */
  getPower(id) { return this._index.powers.get(id); }
  getPack(id) { return this._index.packs.get(id); }
  getBooster(id) { return this._index.boosters.get(id); }
  getExchange(id) { return this._index.currencyExchange.get(id); }
  getScratchCard(id) { return this._index.scratchCards.get(id); }
  getWheel(id) { return this._index.wheels.get(id); }
  getLevel(level) { return this.data.levels.find(l => l.level === level); }

  /** Veri dosyasındaki yazım hatalarını oyun açılırken yakalar. @returns {string[]} */
  validate() {
    const { characters, accessories, goals, powers, packs, starter, levels, config } = this.data, errors = [];
    const check = (ok, message) => { if (!ok) errors.push(message); };
    for (const table in this._index) check(this._index[table].size === this.data[table].length, `${table}: tekrar eden id var`);
    for (const item of [...characters, ...accessories, ...goals, ...this.data.balls, ...this.data.emotes, ...powers]) check(this.getRarity(item.rarity), `${item.id}: bilinmeyen nadirlik "${item.rarity}"`);
    for (const a of accessories) check(ACCESSORY_SLOTS.includes(a.slot), `${a.id}: bilinmeyen slot "${a.slot}"`);
    for (const g of [...goals, ...this.data.balls]) check(g.shopCoins > 0, `${g.id}: altın fiyatı olmalı`);
    for (const p of powers) check(p.levels.length === config.maxPowerLevel, `${p.id}: ${config.maxPowerLevel} seviye olmalı`);
    for (const p of powers) check(p.shopCoins > 0, `${p.id}: altın fiyatı olmalı`);
    check(levels.length === config.maxLevel, `levels: ${config.maxLevel} satır olmalı`);
    check(config.levelDropDecay > 0 && config.levelDropDecay <= 1, 'config.levelDropDecay 0 ile 1 arasında olmalı');
    const pools = { character: characters, accessory: accessories, power: powers };
    for (const pack of packs) {
      const total = pack.drops.reduce((sum, d) => sum + d.dropRate, 0);
      check(Math.abs(total - 100) < 0.001, `${pack.id}: dropRate toplamı 100 değil (${total})`);
      check(['free', 'coins', 'diamonds'].includes(pack.currency), `${pack.id}: bilinmeyen para birimi "${pack.currency}"`);
      check(Number.isInteger(pack.rolls) && pack.rolls > 0, `${pack.id}: rolls en az 1 olmalı`);
      for (const d of pack.drops) {
        const top = d.type === 'power' ? config.maxPowerLevel : config.maxLevel;
        check(pools[d.type] || d.type === 'coins' || d.type === 'diamonds', `${pack.id}: bilinmeyen ödül türü "${d.type}"`);
        check(d.dropRate >= 0 && d.minAmount >= 1 && d.minAmount <= d.maxAmount, `${pack.id}: ${d.type} oranı ya da miktarı hatalı`);
        if (!pools[d.type]) continue;
        check(pools[d.type].some(i => i.rarity === d.rarity), `${pack.id}: ${d.type}/${d.rarity} havuzu boş`);
        check(d.minLevel >= 1 && d.minLevel <= d.maxLevel && d.maxLevel <= top, `${pack.id}: ${d.type}/${d.rarity} seviye aralığı hatalı`);
      }
    }
    for (const card of [...this.data.scratchCards, ...this.data.wheels]) {
      const total = card.outcomes.reduce((sum, o) => sum + o.dropRate, 0);
      check(Math.abs(total - 100) < 0.001, `${card.id}: dropRate toplamı 100 değil (${total})`);
      for (const o of card.outcomes) if (pools[o.type]) check(pools[o.type].some(i => i.rarity === o.rarity), `${card.id}: ${o.type}/${o.rarity} havuzu boş`);
    }
    for (const pack of packs) if (pack.guaranteedRarity) check(pack.drops.some(d => d.type === 'character' && d.rarity === pack.guaranteedRarity), `${pack.id}: garanti edilen nadirlik pakette yok`);
    // ilerleme tabloları: ödüller ve rakipler gerçekten var mı
    const { league, daily, tasks, achievements, adventure, drills, emotes } = this.data;
    const reward = (list, where) => { for (const r of list) check(r.type === 'booster' ? this.getBooster(r.id) : r.type === 'pack' ? this.getPack(r.id) : ['coins', 'diamonds', 'xp'].includes(r.type) && r.amount > 0, `${where}: ödül hatalı`); };
    for (const t of league.tiers) reward(t.reward, `lig ${t.name}`);
    for (const list of [...daily.login.map(g => g.rewards), daily.bonus, daily.drillBonus, adventure.bossReward]) reward(list, 'daily');
    for (const t of [...tasks, ...drills]) { reward(t.reward, t.id); check(t.target > 0, `${t.id}: hedef hatalı`); }
    for (const level of [0, 1, 2]) check(tasks.some(t => t.level === level), `tasks: ${level}. zorlukta görev yok`);
    for (const a of achievements) check(a.targets.length === daily.achievementDiamonds.length && a.targets.every((t, i) => !i || t > a.targets[i - 1]), `${a.id}: hedefler hatalı`);
    for (const r of adventure.regions) for (const l of r.levels) check(characters.some(c => c.spriteId === l.rival), `${r.name}: rakip ${l.rival} yok`);
    check(emotes.filter(e => !e.shopCoins).length >= 4, 'emotes: en az dört bedava ifade olmalı');
    check(this.getCharacter(starter.characterId), 'starter: karakter bulunamadı');
    for (const id of starter.accessoryIds) check(this.getAccessory(id), `starter: ${id} bulunamadı`);
    for (const id of starter.powerIds) check(this.getPower(id), `starter: ${id} bulunamadı`);
    return errors;
  }
}
