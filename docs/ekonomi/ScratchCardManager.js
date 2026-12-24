import { pickWeighted, pickUniform } from './WeightedRandom.js?v=e966e8a5d8';

/**
 * Kazı Kazan: önce sonuç belirlenir, 9 hücre ona göre dizilir.
 * Kazanan kartta kazanan simge tam 3 kez, diğerleri en çok 2 kez geçer; boş kartta hiçbir simge 3 olmaz.
 * Ödül satın alma anında işlenir: oyuncu sayfayı kapatsa da kaybolmaz.
 */
const CELL_COUNT = 9, MATCH_COUNT = 3;

export class ScratchCardManager {
  /** @param {import('./StoreManager.js?v=e966e8a5d8').StoreManager} store */
  constructor(db, inventory, store, { random = Math.random } = {}) {
    this.db = db; this.inventory = inventory; this.store = store; this.random = random;
  }

  /** @returns {{ok:true, cells:string[], winSymbol:string, reward:object|null} | {ok:false, reason:string}} */
  buy(cardId) {
    const card = this.db.getScratchCard(cardId);
    if (!card) return { ok: false, reason: 'UNKNOWN_ITEM' };
    return this.inventory.transaction(() => {
      const payment = this.inventory.spendCurrency(card.currency, card.price);
      if (!payment.ok) return payment;
      const outcome = pickWeighted(card.outcomes, o => o.dropRate, this.random), won = outcome.type !== 'none';
      return { ok: true, cells: this.buildCells(card, outcome.symbol), winSymbol: outcome.symbol, reward: won ? this.store.grant(this.store.resolveDrop(outcome)) : null };
    });
  }

  buildCells(card, winSymbol) {
    const symbols = [...new Set(card.outcomes.map(o => o.symbol).filter(Boolean))], used = new Map();
    const cells = winSymbol ? Array(MATCH_COUNT).fill(winSymbol) : [];
    while (cells.length < CELL_COUNT) {
      const s = pickUniform(symbols.filter(x => x !== winSymbol && (used.get(x) || 0) < MATCH_COUNT - 1), this.random);
      used.set(s, (used.get(s) || 0) + 1);
      cells.push(s);
    }
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(this.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    return cells;
  }
}
