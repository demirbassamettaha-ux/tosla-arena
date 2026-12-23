/** Maç sonu kazancı ve oyuncu seviyesi. DOM bilmez. */
export class MatchRewards {
  constructor(db, inventory, statsCalculator) { this.db = db; this.inventory = inventory; this.stats = statsCalculator; }

  /** @returns {{level:number, current:number, needed:number}} XP'den oyuncu seviyesi: n. seviye n x xpPerLevel ister */
  getProgress(xp = this.inventory.getBalance('xp')) {
    const step = this.db.data.matchRewards.xpPerLevel;
    let level = 1;
    while (xp >= level * step) { xp -= level * step; level++; }
    return { level, current: xp, needed: level * step };
  }

  /** @param {{won:boolean, goals:number, difficulty:number, cupWon?:boolean, boosterIds?:string[]}} match */
  compute({ won, goals, difficulty, cupWon = false, boosterIds = [] }) {
    const r = this.db.data.matchRewards, d = this.db.data.difficulties[difficulty], { bonus } = this.stats.computeEquipped();
    const boost = effect => boosterIds.map(id => this.db.getBooster(id)).filter(b => b && b.effect === effect).reduce((m, b) => m * b.value, 1);
    const base = (won ? r.winCoins : r.loseCoins) + Math.min(goals, r.maxPaidGoals) * r.coinsPerGoal;
    return {
      coins: Math.round(base * d.rewardMultiplier * bonus.coinMultiplier * boost('coinMultiplier')) + (cupWon ? r.cupCoins : 0),
      diamonds: (won ? d.winDiamonds : 0) + (cupWon ? r.cupDiamonds : 0),
      fans: Math.round((won ? r.winFans : r.loseFans) * d.rewardMultiplier * bonus.fanMultiplier * boost('fanMultiplier')),
      xp: Math.round((won ? r.winXp : r.loseXp) * d.rewardMultiplier * bonus.xpMultiplier)
    };
  }

  /** Kazancı hesaba yazar, seviye atlandıysa hediyesini de verir. */
  grant(match) {
    const r = this.db.data.matchRewards, inv = this.inventory;
    return inv.transaction(() => {
      const gain = this.compute(match), before = this.getProgress().level;
      for (const c of ['coins', 'diamonds', 'fans', 'xp']) inv.addCurrency(c, gain[c]);
      const levelsGained = this.getProgress().level - before;
      const levelUp = { levels: levelsGained, coins: levelsGained * r.levelUpCoins, diamonds: levelsGained * r.levelUpDiamonds };
      inv.addCurrency('coins', levelUp.coins);
      inv.addCurrency('diamonds', levelUp.diamonds);
      return { ok: true, ...gain, levelUp, playerLevel: before + levelsGained };
    });
  }
}
