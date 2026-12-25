/**
 * Kayıt sistemi. Depo adaptörünün metotları Unity PlayerPrefs ile aynı adı taşır:
 * getString, setString, hasKey, deleteKey, save.
 *
 * Kayıt şeması JsonUtility'nin sınırlarına uyar: sözlük yok, null yok, boş slot = "".
 * Zaman damgaları milisaniyedir; C# tarafında `long` kullan (int'e sığmaz).
 */
import { createProgress } from './Progression.js?v=66c40e951e';
export const SAVE_VERSION = 1;

export class LocalStoragePrefs {
  getString(key, fallback = '') { const v = localStorage.getItem(key); return v === null ? fallback : v; }
  setString(key, value) { localStorage.setItem(key, value); }
  hasKey(key) { return localStorage.getItem(key) !== null; }
  deleteKey(key) { localStorage.removeItem(key); }
  save() {} // Unity: PlayerPrefs.Save()
}

/** Testler ve localStorage'ın kapalı olduğu tarayıcılar için. */
export class MemoryPrefs {
  constructor() { this._map = new Map(); }
  getString(key, fallback = '') { return this._map.has(key) ? this._map.get(key) : fallback; }
  setString(key, value) { this._map.set(key, String(value)); }
  hasKey(key) { return this._map.has(key); }
  deleteKey(key) { this._map.delete(key); }
  save() {}
}

export function createDefaultPrefs() {
  try {
    localStorage.setItem('__deneme', '1');
    localStorage.removeItem('__deneme');
    return new LocalStoragePrefs();
  } catch { return new MemoryPrefs(); }
}

/** Yeni oyuncunun kaydı. Bütün alanlar burada tanımlıdır. */
export function createEmptySave() {
  return {
    version: SAVE_VERSION,
    coins: 0, diamonds: 0, fans: 0, xp: 0,
    characters: [],   // { id, level, shards }
    accessories: [],  // { id, level, shards }
    pieces: [],       // { id, n } açılmamış karakter ve aksesuarın biriken parçası
    goals: [],        // { id }
    balls: [],        // { id }
    emotes: [],       // { id }
    powers: [],       // { id, level, shards, stock }
    boosters: [],     // { id, count }
    packTimers: [],   // { id, lastOpenedAt }
    equipped: { characterId: '', glassesId: '', hatId: '', shoesId: '', tailId: '', collarId: '', goalId: '', ballId: '', powerIds: ['', '', ''], emoteIds: ['', '', '', ''] },
    progress: createProgress(), // Progression.js
    gifts: [],        // alınan duyuru hediyeleri
    savedAt: 0
  };
}

/** Eski sürümden bir sonrakine taşıma. Örnek: { 1: data => { data.yeniAlan = 0; } } */
const MIGRATIONS = {};

export class SaveManager {
  /** @param {{prefs?:object, key?:string, now?:()=>number}} [options] */
  constructor({ prefs = createDefaultPrefs(), key = 'tosla-ekonomi', now = Date.now } = {}) {
    this.prefs = prefs;
    this.key = key;
    this.now = now;
    this.data = createEmptySave();
  }

  /** @returns {{status:'new'|'loaded'|'corrupt'}} Bozuk kayıt silinmez, `<key>.bozuk` altına kopyalanır. */
  load() {
    this.data = createEmptySave();
    const raw = this.prefs.getString(this.key);
    if (!raw) return { status: 'new' };
    try {
      const stored = JSON.parse(raw);
      if (!isObject(stored) || !Number.isInteger(stored.version)) throw new Error('geçersiz kayıt');
      if (stored.version > SAVE_VERSION) throw new Error('kayıt daha yeni bir sürümden');
      for (let v = stored.version; v < SAVE_VERSION; v++) { MIGRATIONS[v]?.(stored); stored.version = v + 1; }
      this.data = mergeWithDefaults(createEmptySave(), stored);
      return { status: 'loaded' };
    } catch {
      try { this.prefs.setString(this.key + '.bozuk', raw); } catch { /* depo dolu olabilir */ }
      return { status: 'corrupt' };
    }
  }

  /** @returns {boolean} Yazılamadıysa (depo dolu ya da kapalı) false döner. */
  save() {
    try {
      this.data.savedAt = this.now();
      this.prefs.setString(this.key, JSON.stringify(this.data));
      this.prefs.save();
      return true;
    } catch { return false; }
  }

  reset() {
    this.prefs.deleteKey(this.key);
    this.data = createEmptySave();
  }

  exportJson() { return JSON.stringify(this.data); }
}

const isObject = v => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Eksik ya da türü yanlış alanları varsayılanla doldurur, bilinmeyen alanları atar. */
function mergeWithDefaults(defaults, stored) {
  const out = {};
  for (const key of Object.keys(defaults)) {
    const d = defaults[key], s = stored[key];
    if (Array.isArray(d)) out[key] = Array.isArray(s) ? s : d;
    else if (isObject(d)) out[key] = isObject(s) ? mergeWithDefaults(d, s) : d;
    else if (typeof d === 'number') out[key] = Number.isFinite(s) ? s : d;
    else out[key] = typeof s === typeof d ? s : d;
  }
  return out;
}
