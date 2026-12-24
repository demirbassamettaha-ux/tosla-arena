import { ACCESSORY_SLOTS } from './ItemDatabase.js?v=ac3f2a53f7';

/**
 * Kuşanılan karakter + 4 aksesuarı maç motorunun okuyacağı tek nesneye indirir. DOM bilmez.
 *   stat  = karakter tabanı x seviye çarpanı + (aksesuar tabanı x kendi seviye çarpanı) toplamı
 *   bonus = 1 + her parçanın 1'in üstündeki payı (çarpımla şişmez)
 */
const STATS = ['speed', 'jump', 'shotPower', 'size'], BONUSES = ['coinMultiplier', 'fanMultiplier', 'xpMultiplier'];
const round2 = n => Math.round(n * 100) / 100;

export class StatsCalculator {
  constructor(db, inventory) { this.db = db; this.inventory = inventory; }

  /** Oyuncunun kuşandığı set. */
  computeEquipped() {
    const e = this.inventory.getEquipped();
    const parts = [{ def: this.db.getCharacter(e.characterId), level: this.inventory.getOwned('characters', e.characterId).level }];
    for (const slot of ACCESSORY_SLOTS) {
      const id = e[slot + 'Id'];
      if (id) parts.push({ def: this.db.getAccessory(id), level: this.inventory.getOwned('accessories', id).level });
    }
    return this.compute(parts);
  }

  /** Bot: çıplak karakter, verilen seviyede. */
  computeCharacter(characterId, level = 1) { return this.compute([{ def: this.db.getCharacter(characterId), level }]); }

  /** @param {{def:object, level:number}[]} parts */
  compute(parts) {
    const stats = {}, bonus = {};
    for (const s of STATS) stats[s] = round2(parts.reduce((sum, p) => sum + p.def.baseStats[s] * this.db.getLevel(p.level).statMultiplier, 0));
    for (const b of BONUSES) bonus[b] = round2(parts.reduce((sum, p) => sum + p.def.bonus[b] - 1, 1));
    return { stats, bonus };
  }

  /** Güç seviyesinin maçta geçerli değerleri. */
  getPowerLevel(powerId) {
    const owned = this.inventory.getOwned('powers', powerId);
    return owned ? this.db.getPower(powerId).levels.find(l => l.level === owned.level) : null;
  }
}
