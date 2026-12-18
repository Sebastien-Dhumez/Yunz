/* Yunz · sauvegardes locales et reliquaire.
   Les clés historiques boat, shards et shells désignent le reliquaire, les
   fragments d’âme et les runes. Le jeu transmet les transitions de visibilité. */
const Profile = (() => {
  'use strict';
  // La clé de stockage reste stable, seul le schéma interne évolue.
  const KEY = 'yunz.profile.v1', BACKUP = KEY + '.backup', VERSION = 7;
  const SECTORS = 5, SLOTS = 7, LEGACY = 3;
  // Comme RPG.valid, réserver les identifiants de la prochaine expédition.
  const MAX_BASE = (Number.MAX_SAFE_INTEGER - 1000) / LEGACY;
  const HOUR = 3600000, LIMIT = 12 * HOUR, COSTS = [20, 30, 50, 100];
  const defaults = {
    music: .55, effects: .8, ambient: .4, muted: false, left: false,
    reduced: false, aim: true, large: false, vibe: false, low: false
  };
  function initialEquipment(wins) {
    const worn = [0,1,2];
    return {
      xp: 0, magnet: 0, hero: 0, sector: 0, stars: [wins,0,0,0,0], skill: 'burst',
      bag: worn.map(id => ({id, level: 0, locked: false})), worn: [...worn,-1,-1,-1,-1], stash: []
    };
  }
  const blankMarks = () => Array.from({length:3}, () => Array(11).fill(0));
  const blankWatch = () => ({times:[0,0,0], full:[0,0,0], wings:false});
  const ascent = () => ({
    tower: null, records: [0,1,2].map(() => ({floor:0, score:0})), nimbus: false
  });
  const data = {
    ...ascent(), hunts: blankMarks(), watch: blankWatch(),
    rank: 0, shards: 0, shells: 0, blue: false, unlockedBlue: false,
    wins: 0, attempts: 0, companion: 'locked', run: null, lastTrio: [], settings: {...defaults},
    ...initialEquipment(0)
  };
  // Chaque ressource a sa propre réserve en millisecondes. Lorsque l'une
  // plafonne, l'autre continue à cumuler ses fractions jusqu'à son plafond.
  let cargo = { unlocked: false, crystalMs: 0, shellMs: 0 };
  let storage = null, available = false, hidden = false;
  let revision = 0, stamp = Date.now(), lastSave = 0, lastWritten = null;
  let prevUpgrade = -Infinity, prevDye = -Infinity;
  const uint = (x, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(x) && x >= 0 && x <= max;
  const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const optional = ['talents','dusk','activeSets','eclipse'];
  const trio = (a,valid) => Array.isArray(a) && a.length === 3 && a.every(valid);

  // Les temps sont en centièmes. Zéro indique une victoire encore à obtenir.
  function validWatch(w) {
    return obj(w) && Object.keys(w).length === 3 && trio(w.times,n => uint(n)) && trio(w.full,n => uint(n)) &&
      w.full.every((n,i) => n === 0 || (w.times[i] > 0 && n >= w.times[i])) &&
      typeof w.wings === 'boolean' && (!w.wings || w.full.some(Boolean));
  }

  function validRun(r) {
    return obj(r) && !r.practice && uint(r.room,5) && r.room > 0 && Number.isFinite(r.hp) &&
      Number.isSafeInteger(r.seed) && Array.isArray(r.powers) && r.powers.length <= 6;
  }

  function validProgress(d, sectors) {
    // Un équipement initial et un par secteur, tous de trois pièces.
    const itemCount = LEGACY * (sectors + 1);
    if (!uint(d.hero,2) || !uint(d.magnet,3) || !uint(d.xp) || !uint(d.sector,sectors-1) ||
        !Array.isArray(d.stars) || d.stars.length !== sectors || !d.stars.every(n => uint(n)) ||
        (d.sector > 0 && !d.stars[d.sector-1]) ||
        !(d.skill === 'burst' || (d.skill === 'nova' && d.rank >= 4)) ||
        !Array.isArray(d.bag) || d.bag.length > itemCount ||
        !Array.isArray(d.stash) || d.stash.length > Loot.CAP ||
        !Array.isArray(d.worn) || d.worn.length !== SLOTS) return false;
    // Un nouveau choix au village ne modifie pas les talents au départ
    // d’une expédition. La Tour conserve exclusivement sa tenue de prêt.
    const kit = d.run?.loadout;
    if (d.tower?.run?.loadout?.talents !== undefined) return false;
    if (optional.some(key => own(d,key)) || kit?.talents !== undefined) {
      const rules = yunzProgressionRules(), level = rules.progression(d.xp).level;
      const validMask = mask => rules.valid(mask,level);
      if ((own(d,'talents') && !trio(d.talents,validMask)) ||
          (own(d,'dusk') && !trio(d.dusk,validMask)) ||
          (own(d,'activeSets') && !trio(d.activeSets,rules.validSlot)) ||
          (own(d,'eclipse') && !trio(d.eclipse,rules.validTime))) return false;
      if (kit?.talents !== undefined && (!uint(kit.hero,2) || kit.level > level ||
          !rules.valid(kit.talents,kit.level))) return false;
    }
    const owned = new Map();
    for (const item of d.bag) {
      if (!obj(item) || own(item,'kind') || !uint(item.id,itemCount-1) || owned.has(item.id) ||
          !uint(item.level,3) || typeof item.locked !== 'boolean') return false;
      owned.set(item.id,item);
    }
    let last = 0;
    const ordinal = Loot.ordinal;
    for (const item of d.stash) {
      if (!Loot.valid(item) || owned.has(item.id)) return false;
      owned.set(item.id,item);
      last = Math.max(last,ordinal(item.id));
    }
    if (last > MAX_BASE) return false;
    // Le sanctuaire équipe uniquement des objets déjà crédités.
    if (!d.worn.every((id,slot) =>
      id === -1 || (owned.has(id) && d.worn.indexOf(id) === slot && Loot.fits(owned.get(id),slot)))) return false;
    // Une expédition peut avoir commencé avant le recyclage d’une pièce.
    // Les identifiants des trouvailles restent réservés au-delà de cet indice.
    if (d.run !== null) {
      const base = d.run?.loadout?.lootBase;
      if (base === undefined ? last > 0 : !uint(base,MAX_BASE) || base < last) return false;
      // Les parties 0.6.0 ont déjà crédité leurs pièces dans finds.
      // Une nouvelle pièce ne peut figurer à la fois sur la carte et dans un sac.
      const {finds = [], ground = []} = d.run;
      if (!Array.isArray(finds) || !Array.isArray(ground) || finds.length + ground.length > Loot.CAP) return false;
      if (finds.length || ground.length) {
        const ids = new Set();
        for (const item of [...finds, ...ground.map(q => q?.item)]) {
          if (!Loot.valid(item) || owned.has(item.id)) return false;
          const n = ordinal(item.id);
          if (n <= (base ?? 0) || n > MAX_BASE || ids.has(n)) return false;
          ids.add(n);
        }
      }
    }
    return true;
  }

  function decode(raw, validateRun) {
    if (!raw || typeof raw !== 'string' || raw.length > 5000000) return null;
    try {
      const file = JSON.parse(raw, (key, value) => {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype')
          throw new Error('Clé non prise en charge');
        return value;
      });
      if (!obj(file) || ![1,2,3,4,5,6,VERSION].includes(file.version) || !uint(file.savedAt) ||
          !uint(file.revision) || !obj(file.data) || !obj(file.cargo)) return null;
      const d = file.data, c = file.cargo;
      if (!own(d,'companion')) d.companion='locked';
      if (!['locked','on','off'].includes(d.companion)) return null;
      if (!uint(d.rank, COSTS.length) || !uint(d.shards) || !uint(d.shells) ||
          !uint(d.wins) || !uint(d.attempts) || typeof d.blue !== 'boolean' ||
          typeof d.unlockedBlue !== 'boolean' || (d.blue && !d.unlockedBlue) ||
          !obj(d.settings) || !Array.isArray(d.lastTrio) || d.lastTrio.length > 3 ||
          !d.lastTrio.every(id => Number.isSafeInteger(id) ||
                                 (typeof id === 'string' && id.length < 100)) ||
          typeof c.unlocked !== 'boolean' || !uint(c.crystalMs,LIMIT) ||
          !uint(c.shellMs,LIMIT) || (!c.unlocked && (c.crystalMs || c.shellMs))) return null;
      for (const [k,v] of Object.entries(defaults)) {
        const value = d.settings[k];
        if (!own(d.settings,k) || typeof value !== typeof v ||
            (typeof v === 'number' && !(value >= 0 && value <= 1))) return null;
      }
      // Migration locale à l'objet décodé. Le combat sauvegardé est transmis
      // intact au moteur, y compris les choix déjà tirés dans l'ancien secteur.
      if (file.version === 1) {
        if (d.rank > 3) return null;
        Object.assign(d,initialEquipment(d.wins));
      } else if (file.version === 2) {
        d.hero = 0;
        if (!own(d, 'magnet')) d.magnet = 0;
      }
      // Les schémas 1 à 3 ne possèdent que la collection de pièces fixes.
      if (file.version < 4) d.stash = [];
      // Valider avant l’extension. Le premier schéma reçoit initialEquipment
      // ci-dessus. La réserve et l’expédition suspendue gardent leurs numéros.
      const sectors = file.version === 2 ? 3 : [3,4].includes(file.version) ? 4 : SECTORS;
      // Les talismans restent en position 2. Les nouveaux emplacements
      // sont vides, sans modifier les statistiques d’une partie en cours.
      if (file.version < 7 && file.version !== 1) {
        if (!Array.isArray(d.worn) || d.worn.length !== LEGACY) return null;
        d.worn.push(-1,-1,-1,-1);
      }
      for (const list of [d.run?.loadout?.gear,d.run?.initialGear]) {
        if (list === undefined) continue;
        if (!Array.isArray(list)) return null;
        if (file.version < 7 && list.length === LEGACY)
          while (list.length < SLOTS) list.push([-1,0]);
        if (list.length !== SLOTS) return null;
      }
      if (!validProgress(d, sectors)) return null;
      while (d.stars.length < SECTORS) d.stars.push(0);
      // La campagne et la Tour ont chacune leur emplacement. Le moteur
      // contrôle les combats à l'import et une fois chargé au démarrage.
      if (file.version < 6) Object.assign(d,ascent());
      if (!Array.isArray(d.records) || d.records.length !== 3 ||
          !d.records.every(v => obj(v) && uint(v.floor) && uint(v.score) &&
            v.score >= v.floor*1000 && v.score <= v.floor*3000) ||
          typeof d.nimbus !== 'boolean' || (d.nimbus && !d.records.some(v => v.floor >= 5)) ||
          (d.tower !== null && !Tower.valid(d.tower,d.records,validateRun)) ||
          d.run?.tower !== undefined) return null;
      if (!own(d,'hunts')) d.hunts = blankMarks();
      if (!Array.isArray(d.hunts) || d.hunts.length !== 3 ||
          !d.hunts.every(row => Array.isArray(row) && row.length === 11 && row.every(v => uint(v,2)))) return null;
      if (!own(d,'watch')) d.watch = blankWatch();
      if (!validWatch(d.watch)) return null;
      file.version = VERSION;
      if (d.run !== null && (!validRun(d.run) || (validateRun && !validateRun(d.run)))) return null;
      return file;
    } catch { return null; }
  }

  function apply(file) {
    const d = file.data;
    for (const k of Object.keys(data)) if (k !== 'settings') data[k] = d[k];
    // Un ancien profil remplace aussi les choix et records facultatifs.
    for (const key of optional) {
      if (own(d,key)) data[key] = d[key];
      else delete data[key];
    }
    for (const k of Object.keys(defaults)) data.settings[k] = d.settings[k];
    cargo = {...file.cargo};
  }

  function awardAbsence(from, now) {
    if (!cargo.unlocked || now <= from) return;
    const elapsed = Math.min(LIMIT, now - from);
    cargo.crystalMs = Math.min(LIMIT, cargo.crystalMs + elapsed);
    cargo.shellMs = Math.min(LIMIT, cargo.shellMs + elapsed);
  }

  function pack(pretty = false) {
    return JSON.stringify({version: VERSION, revision, savedAt: stamp, data, cargo},
                          null, pretty ? 2 : 0);
  }

  function save() {
    const now = Date.now();
    if (!hidden) stamp = now;
    lastSave = now;
    if (!storage) return false;
    try {
      // Un autre onglet a déjà sauvegardé ce profil. Éviter qu'un onglet
      // obsolète écrase une collecte, une victoire ou une partie plus récente.
      if (lastWritten !== null && storage.getItem(KEY) !== lastWritten) {
        storage = null;
        return available = false;
      }
      const previous = lastWritten;
      revision++;
      const raw = pack();
      if (!decode(raw)) return false;
      storage.setItem(KEY,raw);
      lastWritten = raw;
      available = true;
      // Chaque écriture est atomique. Un échec du miroir laisse le principal valide.
      try { storage.setItem(BACKUP,raw); } catch {
        if (previous === null) try { storage.removeItem(BACKUP); } catch {}
      }
      return true;
    } catch {
      return available = false;
    }
  }

  function init() {
    try {
      storage = globalThis.localStorage;
      if (!storage) return;
      const raw = storage.getItem(KEY);
      const file = decode(raw) || decode(storage.getItem(BACKUP));
      if (file) {
        apply(file);
        revision = file.revision;
        awardAbsence(file.savedAt, Date.now());
      }
      lastWritten = raw;
      save();
    } catch { storage = null; available = false; }
  }

  function foreground() {
    if (!hidden) return;
    hidden = false;
    awardAbsence(stamp, Date.now());
    save();
  }
  function background() {
    if (hidden) return;
    hidden = true;
    stamp = Date.now();
    save();
  }
  function heartbeat() {
    if (!hidden && Math.abs(Date.now() - lastSave) >= 5000) save();
  }

  function unlockBoat() {
    if (cargo.unlocked) return false;
    cargo.unlocked = true;
    save();
    return true;
  }

  function boat() {
    const {unlocked, crystalMs, shellMs} = cargo;
    const shards = Math.floor(crystalMs / HOUR);
    const shells = Math.floor(shellMs / (6*HOUR));
    const remaining = Math.min(
      shards < 12 ? HOUR - crystalMs % HOUR : Infinity,
      shells < 2 ? 6*HOUR - shellMs % (6*HOUR) : Infinity
    );
    return {unlocked, shards, shells,
      next: unlocked && isFinite(remaining) ? Math.ceil(remaining / 1000) : 0};
  }

  function collect() {
    const {unlocked, shards, shells} = boat();
    if (!unlocked || !(shards || shells)) return false;
    data.shards += shards;
    data.shells += shells;
    cargo.crystalMs %= HOUR;
    cargo.shellMs %= 6*HOUR;
    save();
    return true;
  }

  function upgrade() {
    const cost = COSTS[data.rank], now = Date.now();
    if (!cost || data.shards < cost || Math.abs(now-prevUpgrade) < 300) return false;
    prevUpgrade = now;
    data.shards -= cost;
    data.rank++;
    save();
    return true;
  }

  function dye() {
    const now = Date.now();
    if (Math.abs(now-prevDye) < 300) return false;
    if (!data.unlockedBlue) {
      if (data.shells < 2) return false;
      data.shells -= 2;
      data.unlockedBlue = true;
    }
    prevDye = now;
    data.blue = !data.blue;
    save();
    return true;
  }

  function importJSON(text, validateRun) {
    const file = decode(text, validateRun);
    if (!file || ((file.data.run !== null || file.data.tower?.run) && typeof validateRun !== 'function')) return false;
    // Un fichier est un instantané, sa date ne doit pas générer de butin.
    apply(file);
    prevUpgrade = prevDye = -Infinity;
    stamp = Date.now();
    save();
    return true;
  }

  // Le bestiaire conserve seulement la meilleure médaille de chaque duel.
  // Une guérison après avoir perdu des PV ne rend pas la médaille d'or.
  function medal(run) {
    if (!run?.practice || run.stage !== 'won' || !uint(run.hunt,10) ||
        !uint(run.loadout?.hero,2) || typeof run.untouched !== 'boolean') return false;
    const marks = data.hunts[run.loadout.hero], earned = run.untouched ? 2 : 1;
    if (marks[run.hunt] >= earned) return false;
    marks[run.hunt] = earned;
    save();
    return true;
  }

  // Les deux objectifs doivent être réussis dans une même victoire.
  // Le premier succès équipe les ailes, les suivants respectent le choix du joueur.
  function watch(run) {
    const goals = run?.belfry, hero = run?.loadout?.hero;
    if (!obj(goals) || typeof goals.evaded !== 'boolean' || typeof goals.silenced !== 'boolean' ||
        run.practice !== true || run.testForge !== true || run.stage !== 'won' || run.wave !== 2 ||
        run.hunt !== undefined || run.tower !== undefined || run.runeTrial || run.fitting ||
        !uint(hero,2) || !Number.isFinite(run.time)) return null;
    const time = Math.round(run.time * 100);
    if (!uint(time) || time === 0) return null;
    const {times,full} = data.watch;
    const record = !times[hero] || time < times[hero];
    const fullRecord = goals.evaded && goals.silenced && (!full[hero] || time < full[hero]);
    const unlocked = fullRecord && !full.some(Boolean);
    if (record) times[hero] = time;
    if (fullRecord) full[hero] = time;
    if (unlocked) data.watch.wings = true;
    if (record || fullRecord) save();
    return {record,fullRecord,unlocked};
  }
  function toggleWings() {
    if (!data.watch.full.some(Boolean)) return false;
    data.watch.wings = !data.watch.wings;
    save();
    return true;
  }
  init();
  return {
    data, get available() { return available; },
    save, medal, watch, toggleWings, unlockBoat, boat, collect, upgrade, dye, background, foreground,
    heartbeat, exportJSON: () => pack(true), importJSON
  };
})();
