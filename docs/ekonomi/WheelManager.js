import { pickWeighted } from './WeightedRandom.js?v=7c16f6b1c0';

/**
 * Şans çarkı: sonuç çevirme anında belirlenir ve ödül hemen işlenir; oyuncu çark dönerken çıksa da kaybolmaz.
 * Dilim sırası wheels[].outcomes sırasıdır.
 */
export class WheelManager {
  /** @param {import('./StoreManager.js?v=7c16f6b1c0').StoreManager} store */
  constructor(db, inventory, store, { random = Math.random } = {}) {
    this.db = db; this.inventory = inventory; this.store = store; this.random = random;
  }

  /** @returns {{ok:true, index:number, reward:object} | {ok:false, reason:string}} */
  spin(wheelId) {
    const wheel = this.db.getWheel(wheelId);
    if (!wheel) return { ok: false, reason: 'UNKNOWN_ITEM' };
    return this.inventory.transaction(() => {
      const payment = this.inventory.spendCurrency(wheel.currency, wheel.price);
      if (!payment.ok) return payment;
      const outcome = pickWeighted(wheel.outcomes, o => o.dropRate, this.random);
      return { ok: true, index: wheel.outcomes.indexOf(outcome), reward: this.store.grant(this.store.resolveDrop(outcome)) };
    });
  }
}
