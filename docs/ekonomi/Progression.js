/**
 * İlerleme: istatistik, lig, günlük giriş ödülü, günlük görevler, günün fırsatları, başarımlar, macera ve antrenman. DOM bilmez.
 * Kurallar itemsData.json içindeki `league`, `daily`, `tasks`, `achievements`, `adventure`, `drills` tablolarından gelir.
 */
const fail = reason => ({ ok: false, reason });
const STATS = ['matches', 'wins', 'goals', 'conceded', 'streak', 'bestStreak', 'volleys', 'bicycles', 'perfects', 'headers', 'specials', 'saves', 'dashes', 'bestCombo', 'onlineWins', 'cleanSheets', 'cups', 'longShots', 'bigWins', 'crazyWins'];

/** Aynı gün herkeste aynı seçimi veren küçük üreteç */
export function seeded(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Progression {
  /** @param {{db:object, inventory:object, store:object, now?:()=>number, offsetMinutes?:()=>number}} deps */
  constructor({ db, inventory, store, now = Date.now, offsetMinutes = () => new Date().getTimezoneOffset() }) {
    this.db = db; this.inventory = inventory; this.store = store; this.now = now; this.offsetMinutes = offsetMinutes;
  }

  get _p() { return this.inventory.saves.data.progress; }
  get _t() { return this.db.data; }

  /** Oyuncunun yerel takvimine göre gün numarası */
  today() { return Math.floor((this.now() - this.offsetMinutes() * 60000) / 86400000); }
  secondsToMidnight() { return Math.ceil(86400 - ((this.now() - this.offsetMinutes() * 60000) / 1000) % 86400); }

  init() { this._sanitize(); this.rollDay(); }

  /** Gün değiştiyse yeni görevleri ve fırsatları seçer. @returns {boolean} yeni gün mü */
  rollDay() {
    const p = this._p, day = this.today();
    if (p.day === day) return false;
    // saat geri alındıysa gün ilerlemez
    if (p.day > day && p.day - day < 3) return false;
    const r = seeded(day), pick = list => list[Math.floor(r() * list.length)];
    p.day = day; p.bonusClaimed = false;
    p.tasks = [0, 1, 2].map(level => ({ id: pick(this._t.tasks.filter(t => t.level === level)).id, value: 0, claimed: false }));
    p.deals = this._pickDeals(pick);
    this.inventory._commit();
    return true;
  }

  _pickDeals(pick) {
    const inv = this.inventory, free = (table, list) => list.filter(d => d.shopCoins > 0 && !inv.getOwned(table, d.id)), out = [];
    const add = (table, list) => { const left = list.filter(d => !out.includes(table + ':' + d.id)); if (left.length) out.push(table + ':' + pick(left).id); };
    const acc = free('accessories', this._t.accessories), goals = free('goals', this._t.goals);
    add('accessories', acc.filter(d => ['legendary', 'super'].includes(d.rarity)));
    const balls = free('balls', this._t.balls), top = balls.length && (!goals.length || this.today() % 2); // kale ile top gün aşırı değişir
    add(top ? 'balls' : 'goals', top ? balls : goals);
    add('accessories', acc.filter(d => ['common', 'rare'].includes(d.rarity)));
    return out;
  }

  /** @returns {{table:string,id:string,price:number,fullPrice:number,owned:boolean}[]} */
  getDeals() {
    return this._p.deals.map(k => { const [table, id] = k.split(':'), o = this.store.getShelfPrice(table, id); return o && { table, id, price: o.price, fullPrice: o.fullPrice, owned: !!this.inventory.getOwned(table, id) }; }).filter(Boolean);
  }
  isDeal(table, id) { return this._p.day === this.today() && this._p.deals.includes(table + ':' + id); }

  // ---------- Ödül ----------
  /** @param {{type:'coins'|'diamonds'|'xp'|'booster'|'pack', id:string, amount:number}[]} list @returns verilenler; paketler açılmış hâliyle döner */
  grantAll(list) {
    const given = [];
    for (const r of list) {
      if (r.type === 'booster') { this.inventory.addBooster(r.id, r.amount || 1); given.push({ ...r }); }
      else if (r.type === 'pack') given.push({ ...r, rewards: this.store.rollPack(this.db.getPack(r.id)).map(d => this.store.grant(d)) });
      else { this.inventory.addCurrency(r.type, r.amount); given.push({ ...r }); }
    }
    return given;
  }
  _give(list) { return this.inventory.transaction(() => ({ ok: true, given: this.grantAll(list) })); }

  // ---------- Günlük giriş ----------
  getLogin() { const p = this._p, n = this._t.daily.login.length, ready = p.loginDay !== this.today(); return { ready, index: ready ? p.loginCount % n : (p.loginCount - 1 + n) % n, rewards: this._t.daily.login, total: p.loginCount }; }
  claimLogin() {
    this.rollDay(); const s = this.getLogin(); if (!s.ready || this._p.loginDay > this.today()) return fail('ALREADY_CLAIMED');
    return this.inventory.transaction(() => { this._p.loginDay = this.today(); this._p.loginCount++; return { ok: true, index: s.index, given: this.grantAll(s.rewards[s.index].rewards) }; });
  }

  // ---------- Günlük görevler ----------
  getTasks() { return this._p.tasks.map(t => { const d = this._t.tasks.find(q => q.id === t.id); return { ...d, value: Math.min(t.value, d.target), done: t.value >= d.target, claimed: t.claimed }; }); }
  claimTask(id) {
    const t = this._p.tasks.find(q => q.id === id), d = this._t.tasks.find(q => q.id === id);
    if (!t || !d) return fail('UNKNOWN_ITEM'); if (t.claimed) return fail('ALREADY_CLAIMED'); if (t.value < d.target) return fail('NOT_DONE');
    return this.inventory.transaction(() => { t.claimed = true; return { ok: true, given: this.grantAll(d.reward) }; });
  }
  getBonus() { const p = this._p; return { ready: !p.bonusClaimed && p.tasks.length > 0 && p.tasks.every(t => t.claimed), claimed: p.bonusClaimed, reward: this._t.daily.bonus, count: p.tasks.filter(t => t.claimed).length }; }
  claimBonus() { if (!this.getBonus().ready) return fail(this._p.bonusClaimed ? 'ALREADY_CLAIMED' : 'NOT_DONE'); return this.inventory.transaction(() => { this._p.bonusClaimed = true; return { ok: true, given: this.grantAll(this._t.daily.bonus) }; }); }

  // ---------- Başarımlar ----------
  _statValue(stat) { const p = this._p, inv = this.inventory; return stat === 'leagueBest' ? p.leagueBest : stat === 'adventureStars' ? this.getStars() : stat === 'characters' ? inv.getAllOwned('characters').length : stat === 'accessories' ? inv.getAllOwned('accessories').length : stat === 'goalSkins' ? inv.getAllOwned('goals').length : p.stats[stat] || 0; }
  getAchievements() {
    return this._t.achievements.map(a => { const tier = this._p.achievements.find(q => q.id === a.id)?.tier || 0, max = a.targets.length, value = this._statValue(a.stat), full = tier >= max, target = a.targets[Math.min(tier, max - 1)]; return { ...a, tier, max, value, target, full, ready: !full && value >= target, reward: full ? null : this._t.daily.achievementDiamonds[tier] }; });
  }
  claimAchievement(id) {
    const a = this.getAchievements().find(q => q.id === id); if (!a) return fail('UNKNOWN_ITEM'); if (!a.ready) return fail(a.full ? 'ALREADY_CLAIMED' : 'NOT_DONE');
    return this.inventory.transaction(() => { const o = this._p.achievements.find(q => q.id === id); if (o) o.tier++; else this._p.achievements.push({ id, tier: 1 }); return { ok: true, tier: a.tier + 1, given: this.grantAll([{ type: 'diamonds', id: '', amount: a.reward }]) }; });
  }

  /** Alınmayı bekleyen ödül sayısı: menüdeki kırmızı nokta */
  getPending() { return { login: this.getLogin().ready ? 1 : 0, tasks: this.getTasks().filter(t => t.done && !t.claimed).length + (this.getBonus().ready ? 1 : 0), achievements: this.getAchievements().filter(a => a.ready).length }; }

  // ---------- Lig ----------
  getLeague(points = this._p.leaguePoints) {
    const L = this._t.league.tiers; let i = 0; while (i + 1 < L.length && points >= L[i + 1].points) i++;
    const next = L[i + 1]; return { index: i, tier: L[i], next: next || null, points, progress: next ? (points - L[i].points) / (next.points - L[i].points) : 1 };
  }
  /** Bot zorluğu: 0 Kolay, 1 Orta, 2 Zor, 3 Efsane; aradaki değerler ikisinin karışımıdır */
  getLeagueSkill() { const P = this._p.leaguePoints, C = this._t.league.skill; for (let i = 1; i < C.length; i++) if (P < C[i].points) { const a = C[i - 1], b = C[i]; return a.skill + (b.skill - a.skill) * (P - a.points) / (b.points - a.points); } return C[C.length - 1].skill; }
  _leagueMatch(won, diff, online) {
    const p = this._p, before = this.getLeague(), R = this._t.league, gain = won ? R.win + Math.min(R.maxDiffBonus, Math.max(0, diff - 1) * R.diffBonus) + (online ? R.onlineBonus : 0) : -before.tier.loss;
    p.leaguePoints = Math.max(0, p.leaguePoints + gain);
    const after = this.getLeague(), result = { before: before.points, after: after.points, change: after.points - before.points, from: before, to: after, promoted: null, given: [] };
    p.leagueBest = Math.max(p.leagueBest, p.leaguePoints);
    // her küme ödülü bir kez verilir
    while (p.leagueClaimed < after.index) { p.leagueClaimed++; const t = R.tiers[p.leagueClaimed]; result.promoted = t; result.given.push(...this.grantAll(t.reward)); }
    return result;
  }

  // ---------- Macera ----------
  getLevels() { let n = 0; return this._t.adventure.regions.flatMap((r, ri) => r.levels.map((l, li) => ({ ...l, no: ++n, region: ri, regionName: r.name, arena: r.arena, color: r.color, boss: li === r.levels.length - 1, stars: this._p.adventure[n - 1] || 0 }))); }
  getStars() { return this._p.adventure.reduce((a, b) => a + b, 0); }
  getNextLevel() { const i = this.getLevels().findIndex(l => !l.stars); return i < 0 ? this.getLevels().length : i + 1; }
  _adventure(no, won, goals, conceded) {
    const L = this.getLevels(), l = L[no - 1]; if (!l || no > this.getNextLevel()) return null;
    const stars = !won ? 0 : 1 + (goals - conceded >= 2 ? 1 : 0) + (conceded <= l.maxConceded ? 1 : 0), old = l.stars, gained = Math.max(0, stars - old), A = this._t.adventure, given = [];
    if (gained) { while (this._p.adventure.length < no) this._p.adventure.push(0); this._p.adventure[no - 1] = stars; given.push(...this.grantAll([{ type: 'coins', id: '', amount: gained * (A.starCoins + A.starCoinsPerLevel * no) }, ...(!old && l.boss ? A.bossReward : [])])); }
    return { no, stars, old, first: !old && stars > 0, given, level: l };
  }

  // ---------- Antrenman ----------
  getDrills() { return this._t.drills.map(d => ({ ...d, done: this._p.drills.includes(d.id) })); }
  finishDrill(id) {
    const d = this._t.drills.find(q => q.id === id); if (!d) return fail('UNKNOWN_ITEM'); if (this._p.drills.includes(id)) return fail('ALREADY_CLAIMED');
    return this.inventory.transaction(() => { this._p.drills.push(id); const all = this._p.drills.length === this._t.drills.length; return { ok: true, all, given: this.grantAll([...d.reward, ...(all ? this._t.daily.drillBonus : [])]) }; });
  }

  // ---------- Maç kaydı ----------
  getStats() { return { ...this._p.stats }; }
  /**
   * Biten maçı işler. @param {{mode:string, won:boolean, goals:number, conceded:number, online?:boolean, cupWon?:boolean, level?:number, moves?:object}} m
   * @returns {{ok:boolean, league:object|null, adventure:object|null, tasks:object[]}} tasks: bu maçta ilerleyen görevler
   */
  record(m) {
    this.rollDay();
    return this.inventory.transaction(() => {
      const p = this._p, s = p.stats, q = m.moves || {}, d = { matches: 1, wins: m.won ? 1 : 0, goals: m.goals, conceded: m.conceded, volleys: q.volleys || 0, bicycles: q.bicycles || 0, perfects: q.perfects || 0, headers: q.headers || 0, specials: q.specials || 0, saves: q.saves || 0, dashes: q.dashes || 0, longShots: q.longShots || 0, onlineWins: m.online && m.won ? 1 : 0, cleanSheets: m.won && !m.conceded ? 1 : 0, cups: m.cupWon ? 1 : 0, bigWins: m.won && m.goals - m.conceded >= 3 ? 1 : 0, crazyWins: m.mode === 'cilgin' && m.won ? 1 : 0, online: m.online ? 1 : 0 };
      for (const k of STATS) if (d[k]) s[k] += d[k];
      s.streak = m.won ? s.streak + 1 : 0; s.bestStreak = Math.max(s.bestStreak, s.streak); s.bestCombo = Math.max(s.bestCombo, q.combo || 0);
      const tasks = []; for (const t of p.tasks) { const def = this._t.tasks.find(x => x.id === t.id), add = def.stat === 'streak' ? 0 : def.stat === 'combo' ? 0 : d[def.stat] || 0, old = t.value; t.value = def.stat === 'streak' ? Math.max(t.value, s.streak) : def.stat === 'combo' ? Math.max(t.value, q.combo || 0) : t.value + add; if (t.value !== old && old < def.target) tasks.push({ ...def, from: Math.min(old, def.target), value: Math.min(t.value, def.target), done: t.value >= def.target }); }
      return { ok: true, tasks, league: m.mode === 'lig' || m.ranked ? this._leagueMatch(m.won, m.goals - m.conceded, !!m.online) : null, adventure: m.mode === 'macera' ? this._adventure(m.level, m.won, m.goals, m.conceded) : null };
    });
  }

  _sanitize() {
    const p = this._p, T = this._t, int = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0, once = (rows, ok) => { const seen = new Set(); return rows.filter(o => o && ok(o.id) && !seen.has(o.id) && seen.add(o.id)); };
    for (const k of STATS) p.stats[k] = int(p.stats[k]);
    for (const k of ['leaguePoints', 'leagueBest', 'loginCount', 'loginDay', 'day']) p[k] = int(p[k]);
    p.leagueClaimed = Math.min(int(p.leagueClaimed), T.league.tiers.length - 1);
    p.tasks = once(p.tasks, id => T.tasks.some(t => t.id === id)).map(t => ({ id: t.id, value: int(t.value), claimed: !!t.claimed })); if (p.tasks.length !== 3) p.day = 0;
    p.achievements = once(p.achievements, id => T.achievements.some(a => a.id === id)).map(a => ({ id: a.id, tier: Math.min(int(a.tier), T.achievements.find(q => q.id === a.id).targets.length) }));
    p.adventure = p.adventure.slice(0, this._t.adventure.regions.reduce((n, r) => n + r.levels.length, 0)).map(v => Math.min(3, int(v)));
    p.drills = [...new Set(p.drills)].filter(id => T.drills.some(d => d.id === id));
    p.deals = p.deals.filter(k => typeof k === 'string' && ((t, id) => t === 'goals' ? this.db.getGoal(id) : t === 'balls' ? this.db.getBall(id) : t === 'accessories' && this.db.getAccessory(id))(...k.split(':')));
  }
}
export const createProgress = () => ({ day: 0, loginDay: 0, loginCount: 0, bonusClaimed: false, tasks: [], deals: [], leaguePoints: 0, leagueBest: 0, leagueClaimed: 0, achievements: [], adventure: [], drills: [], stats: Object.fromEntries(STATS.map(k => [k, 0])) });
