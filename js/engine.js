/* =========================================================
   GODS OF THE COSMOS — engine
   State, persistence, expeditions, combat rules.
   Everything is party-based: solo is a party of one,
   co-op is two players sharing one screen.
   UI hooks live in G.UI (ui.js).
   ========================================================= */
(function () {
  const SAVE_KEY = 'gotc_save_v1';
  const W = 5, H = 4;

  /* ---------- tiny utils ---------- */
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const d6 = () => rnd(1, 6);
  const d20 = () => rnd(1, 20);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const sleep = ms => new Promise(r => setTimeout(r, G.fast ? ms * 0.35 : ms));
  Object.assign(G, { rnd, d6, d20, pick, shuffle, sleep });

  /* co-op tuning: enemies get tougher, rewards get bigger */
  G.COOP = { hp: 1.9, bossHp: 2.2, dmg: 1.9, shards: 1.5 }; // tuned with tools/sim-tune.js
  // an enemy attack's per-hit damage, after co-op scaling, Strength, Weak and Paralyze
  G.atkOf = (e, m) => { if (!m || !m.atk) return 0; let n = Math.round(m.atk * (G.coop() ? G.COOP.dmg : 1)) + (e.st.str || 0) - (e.st.weak ? 2 : 0); if (e.st.paralyze) n = Math.floor(n / 2); return Math.max(0, n); };

  /* ---------- state ---------- */
  G.S = null;
  G.pi = 0; // the player currently in context (acting, or being hit)
  const migrate = S => {
    if (S.players) return S;
    S.players = [{ patron: S.patron, deck: S.deck || [], equipped: S.equipped || [] }];
    S.mode = 'solo';
    delete S.patron; delete S.deck; delete S.equipped;
    if (S.exp) { S.exp.party = [{ hull: S.exp.hull }]; delete S.exp.hull; }
    S.combat = null; S.v = 2;
    return S;
  };
  G.save = () => { try { if (G.S) localStorage.setItem(SAVE_KEY, JSON.stringify(G.S)); } catch (e) {} };
  G.load = () => { try { const s = localStorage.getItem(SAVE_KEY); if (s) { G.S = migrate(JSON.parse(s)); return true; } } catch (e) {} return false; };
  G.hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
  G.wipe = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} G.S = null; };

  const mkCard = (id, up = false, temp = false) => {
    const S = G.S; S.uid = (S.uid || 0) + 1;
    const c = { u: S.uid, id, up };
    if (temp) c.temp = true;
    return c;
  };
  G.mkCard = mkCard;

  const STARTER = ['laser_cannon', 'laser_cannon', 'laser_cannon', 'missile_barrage', 'missile_barrage', 'deflector', 'deflector', 'deflector', 'hull_patch'];
  G.newGame = (patrons) => {
    if (typeof patrons === 'string') patrons = [patrons];
    G.S = { v: 2, mode: patrons.length > 1 ? 'coop' : 'solo', uid: 0,
      players: patrons.map(p => ({ patron: p, deck: [], equipped: [] })),
      gear: [], vault: {}, shards: 4 * patrons.length, keys: [], structures: [], purges: 0, lootNext: 0,
      stats: { expeditions: 0, wins: 0, deaths: 0, bosses: 0, kills: 0 }, exp: null, combat: null, won: false, intro: true };
    G.S.players.forEach(pl => [...STARTER, G.PATRONS[pl.patron].card].forEach(id => pl.deck.push(mkCard(id))));
    G.pi = 0;
    G.save();
  };

  /* ---------- party accessors ---------- */
  G.np = () => G.S.players.length;
  G.coop = () => !!G.S && G.S.players.length > 1;
  G.P = (i = G.pi) => G.S.players[i];
  G.patronOf = (i = G.pi) => G.PATRONS[G.S.players[i].patron];
  G.has = (id, i = G.pi) => !!G.S && !!G.S.players[i] && G.S.players[i].equipped.includes(id);
  G.anyHas = id => !!G.S && G.S.players.some(p => p.equipped.includes(id));
  G.built = id => !!G.S && G.S.structures.includes(id);
  G.hasKey = id => !!G.S && G.S.keys.includes(id);
  G.maxHull = (i = G.pi) => {
    const S = G.S; let h = G.PATRONS[S.players[i].patron].hull;
    if (G.has('adaptive_plating', i)) h += 8;
    if (G.built('heartwood_loom')) h += 4;
    if (G.built('salvage_foundry')) h += 4;
    if (G.hasKey('heartwood_core')) h += 6;
    if (S.exp) h += S.exp.bonusHull || 0;
    return h;
  };
  G.gearSlots = () => 2 + (G.built('storm_anvil') ? 1 : 0) + (G.built('godforge') ? 1 : 0);
  G.supplyMax = () => 10 + (G.built('sap_cistern') ? 3 : 0);
  G.gearOwned = id => G.S.gear.filter(g => g === id).length;
  G.gearFree = id => G.gearOwned(id) - G.S.players.filter(p => p.equipped.includes(id)).length;
  G.ownerOf = uid => G.S.players.findIndex(p => p.deck.some(c => c.u === uid));
  G.allCards = () => G.S.players.flatMap(p => p.deck);
  G.biomeUnlocked = i => i === 0 || G.hasKey(G.BIOMES[i].requires);
  G.tierOf = cardId => G.CARDS[cardId].tier || 0;
  G.canAfford = cost => Object.entries(cost).every(([k, v]) => (k === 'shards' ? G.S.shards : (G.S.vault[k] || 0)) >= v);
  G.pay = cost => Object.entries(cost).forEach(([k, v]) => { if (k === 'shards') G.S.shards -= v; else G.S.vault[k] -= v; });
  G.purgeCost = () => 5 + G.S.purges * 2;
  G.rewardPool = (tier) => G.REWARD_POOL.filter(id => G.CARDS[id].tier <= tier && (!G.CARDS[id].coop || G.coop()));

  /* hull lives on the expedition */
  G.hull = (i = G.pi) => G.S.exp.party[i].hull;
  G.healHull = (i, n) => { const m = G.S.exp.party[i]; const b = m.hull; m.hull = Math.min(G.maxHull(i), m.hull + n); return m.hull - b; };
  G.partyHurt = n => G.S.exp.party.forEach(m => { m.hull = Math.max(1, m.hull - n); });
  G.partyHeal = n => G.S.exp.party.forEach((m, i) => G.healHull(i, n));

  /* ---------- card text helpers (shared with UI) ---------- */
  G.upOps = (ops, up) => !up ? ops : ops.map(o => {
    const c = { ...o };
    if (o.op === 'dmg') c.n = o.n + (o.n >= 6 ? 2 : 1);
    if (o.op === 'splash') c.n = o.n + 1;
    if (o.op === 'block') c.n = o.n + 3;
    if (o.op === 'heal') c.n = o.n + 2;
    if (o.op === 'st' && (o.s === 'burn' || o.s === 'weak')) c.n = o.n + 1;
    return c;
  });
  G.cardCost = (card) => {
    const d = G.CARDS[card.id]; if (d.t === 'hazard') return 1;
    let c = d.cost; if (card.up && d.upCost !== undefined) c = d.upCost; return c;
  };
  G.isRoll = d => !!d.p;
  G.needsTarget = d => {
    const ops = d.p ? [...d.p, ...d.s] : (d.fx || []);
    return ops.some(o => (o.op === 'dmg' && !o.all) || (o.op === 'st' && !o.all));
  };

  /* =========================================================
     EXPEDITIONS
     ========================================================= */
  G.startExpedition = (bi) => {
    const S = G.S;
    const tiles = [];
    const bag = ['hostile', 'hostile', 'hostile', 'hostile', 'hostile', 'hostile', 'hostile', 'elite',
      'salvage', 'salvage', 'salvage', 'salvage', 'cache', 'cache', 'anomaly', 'anomaly', 'shrine', 'merchant'];
    shuffle(bag);
    const altarC = rnd(0, W - 1);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      let type;
      if (r === H - 1 && c === 2) type = 'landing';
      else if (r === 0 && c === altarC) type = 'altar';
      else type = bag.pop();
      tiles.push({ type, seen: type === 'landing', done: type === 'landing' });
    }
    const near = [(H - 2) * W + 2, (H - 1) * W + 1, (H - 1) * W + 3];
    near.forEach(i => { if (tiles[i].type === 'elite') { const j = tiles.findIndex((t, k) => k < W * 2 && t.type === 'hostile'); if (j >= 0) [tiles[i].type, tiles[j].type] = [tiles[j].type, tiles[i].type]; } });
    if (G.built('dream_observatory')) {
      shuffle(tiles.map((t, i) => i).filter(i => !tiles[i].seen)).slice(0, 3).forEach(i => tiles[i].seen = true);
    }
    S.exp = { b: bi, tiles, supply: G.supplyMax(), haul: {}, bonusHull: 0, bossDown: false, party: [] };
    S.exp.party = S.players.map(() => ({ hull: 0 }));
    S.exp.party.forEach((m, i) => m.hull = G.maxHull(i));
    S.stats.expeditions++;
    G.save();
  };

  G.adj = i => {
    const r = Math.floor(i / W), c = i % W, out = [];
    if (r > 0) out.push(i - W); if (r < H - 1) out.push(i + W);
    if (c > 0) out.push(i - 1); if (c < W - 1) out.push(i + 1);
    return out;
  };
  G.reachable = i => {
    const t = G.S.exp.tiles[i];
    return !t.done && G.adj(i).some(j => G.S.exp.tiles[j].done);
  };
  G.GRID = { W, H };

  G.addHaul = (res, n) => { if (n <= 0) return; const h = G.S.exp.haul; h[res] = (h[res] || 0) + n; };
  G.countHazard = (id, includeCombat) => {
    let n = G.allCards().filter(c => c.id === id).length;
    if (includeCombat && G.S.combat) G.S.combat.ps.forEach(p => { n += [...p.draw, ...p.hand, ...p.discard].filter(c => c.temp && c.id === id).length; });
    return n;
  };
  G.trophyCount = () => { const B = G.BIOMES[G.S.exp.b]; return (G.S.exp.haul[B.trophy] || 0) + (G.S.vault[B.trophy] || 0); };

  G.enterTile = (i) => {
    const S = G.S, E = S.exp, t = E.tiles[i], B = G.BIOMES[E.b];
    if (!G.reachable(i) || E.supply <= 0) return null;
    E.supply--; t.seen = true; t.done = true;
    const out = { type: t.type };
    switch (t.type) {
      case 'hostile': G.startCombat(pick(B.groups), 'hostile'); break;
      case 'elite': G.startCombat(pick(B.elites), 'elite'); break;
      case 'salvage': {
        const pen = G.countHazard('over_encumbered');
        const gains = {};
        const n = rnd(3, 4) - pen + (G.coop() ? 1 : 0);
        for (let k = 0; k < n; k++) { const r = pick(B.res); gains[r] = (gains[r] || 0) + 1; }
        if (B.tier > 1 && Math.random() < 0.4 && n > 0) { const prev = pick(G.BIOMES[B.tier - 2].res); gains[prev] = (gains[prev] || 0) + 1; }
        Object.entries(gains).forEach(([k, v]) => G.addHaul(k, v));
        out.gains = gains; out.pen = pen; break;
      }
      case 'cache': { let n = rnd(3, 6) + B.tier; if (G.coop()) n = Math.round(n * G.COOP.shards); S.shards += n; out.shards = n; break; }
      case 'anomaly': out.event = pick(G.EVENTS); break;
      case 'merchant': out.stock = G.merchantStock(); t.stock = out.stock; break;
    }
    G.save();
    return out;
  };

  G.merchantStock = () => {
    const pool = G.rewardPool(G.BIOMES[G.S.exp.b].tier);
    return shuffle([...pool]).slice(0, 3).map(id => ({ id, price: 4 + G.CARDS[id].tier * 2, sold: false }));
  };

  G.returnToSanctum = () => {
    const S = G.S;
    if (!S.exp) return;
    Object.entries(S.exp.haul).forEach(([k, v]) => S.vault[k] = (S.vault[k] || 0) + v);
    const haul = S.exp.haul;
    S.exp = null; S.combat = null;
    G.save();
    return haul;
  };

  G.dieOnExpedition = () => {
    const S = G.S, lost = {};
    Object.entries(S.exp.haul).forEach(([k, v]) => { const l = Math.ceil(v / 2); lost[k] = l; S.exp.haul[k] = v - l; });
    S.stats.deaths++;
    S.combat = null;
    const kept = { ...S.exp.haul };
    Object.entries(kept).forEach(([k, v]) => S.vault[k] = (S.vault[k] || 0) + v);
    S.exp = null;
    G.save();
    return { lost, kept };
  };

  G.summonBoss = () => {
    const S = G.S, B = G.BIOMES[S.exp.b];
    let need = B.summon;
    const fromHaul = Math.min(need, S.exp.haul[B.trophy] || 0);
    S.exp.haul[B.trophy] = (S.exp.haul[B.trophy] || 0) - fromHaul; need -= fromHaul;
    S.vault[B.trophy] = (S.vault[B.trophy] || 0) - need;
    G.startCombat([B.boss], 'boss');
  };

  /* =========================================================
     COMBAT
     ========================================================= */
  const fp = i => 'p' + i; // float/shake target id for a player

  G.startCombat = (ids, kind) => {
    const S = G.S, co = G.coop();
    const enemies = ids.map((id, idx) => {
      const d = G.ENEMIES[id];
      let hp = rnd(d.hp[0], d.hp[1]);
      if (co) hp = Math.round(hp * (d.coopHp || (d.boss ? G.COOP.bossHp : G.COOP.hp)));
      return { id, i: idx, n: d.n, hp, max: hp, guard: 0, st: {}, pi: 0, tgt: 0, boss: !!d.boss, elite: !!d.elite, dead: false, phase2: false };
    });
    enemies.forEach((e, k) => { const d = G.ENEMIES[e.id]; e.pi = d.boss ? 0 : (k + rnd(0, d.pattern.length - 1)) % d.pattern.length; if (d.plating) e.st.plating = d.plating; });
    const ps = S.players.map((pl, i) => ({
      draw: shuffle(pl.deck.map(c => ({ ...c }))), hand: [], discard: [], exhaust: [],
      energy: 0, shield: 0, st: {}, firstHit: true, absorbUsed: false, bonusNext: 0, firstRoll: true,
      nextRoll: d6(), freeNext: false, down: S.exp.party[i].hull <= 0 }));
    S.combat = { kind, enemies, ps, active: 0, turn: 0, over: false, kills: 0 };
    if (G.UI && G.UI.logLines) G.UI.logLines.length = 0;
    ps.forEach((p, i) => {
      if (G.has('warp_overcharge', i)) p.st.evade = (p.st.evade || 0) + 2;
      if (G.hasKey('void_lens')) p.st.evade = (p.st.evade || 0) + 1;
    });
    if (G.anyHas('tractor_beam')) enemies.forEach(e => { if (!e.boss) e.st.stun = 1; });
    enemies.forEach(e => G.setIntent(e));
    G.save();
  };

  G.PC = (i = G.pi) => G.S.combat.ps[i];
  G.alive = () => G.S.combat.ps.map((_, i) => i).filter(i => !G.S.combat.ps[i].down);
  G.allyOf = (i, allowDown) => {
    const C = G.S.combat;
    const idx = C.ps.map((_, j) => j).filter(j => j !== i && (allowDown || !C.ps[j].down));
    if (allowDown) idx.sort((a, b) => (C.ps[b].down ? 1 : 0) - (C.ps[a].down ? 1 : 0));
    return idx.length ? idx[0] : -1;
  };

  G.enemyDef = e => G.ENEMIES[e.id];
  G.setIntent = e => {
    const d = G.ENEMIES[e.id];
    const pat = e.phase2 && d.pattern2 ? d.pattern2 : d.pattern;
    e.intent = pat[e.pi % pat.length];
    const al = G.alive();
    e.tgt = al.length ? pick(al) : 0;
  };
  G.intentMove = e => G.ENEMIES[e.id].moves[e.intent];
  G.living = () => G.S.combat.enemies.filter(e => !e.dead);
  G.targetable = () => G.living().filter(e => !e.st.phased || G.has('phase_disruptor'));

  G.drawCards = (n, i = G.pi) => {
    const P = G.PC(i); const drawn = [];
    for (let k = 0; k < n; k++) {
      if (!P.draw.length) {
        if (!P.discard.length) break;
        P.draw = shuffle(P.discard); P.discard = [];
        G.UI.toast('Discard reshuffled');
      }
      const c = P.draw.pop();
      if (P.hand.length >= 10) { P.discard.push(c); continue; }
      P.hand.push(c); drawn.push(c);
      const d = G.CARDS[c.id];
      if (d.onDraw === 'hurt') G.hullLoss(1, 'Spore Rot', i);
      if (d.onDraw === 'drain') { P.energy = Math.max(0, P.energy - 1); G.UI.toast('Static Charge drains 1 Aether'); }
    }
    G.UI.markNew(drawn.map(c => c.u));
    return drawn;
  };

  G.inHand = (flag, i = G.pi) => G.PC(i).hand.filter(c => G.CARDS[c.id].inHand === flag).length;

  G.downPlayer = (i) => {
    const P = G.PC(i); if (P.down) return;
    P.down = true; G.S.exp.party[i].hull = 0; P.shield = 0;
    P.discard.push(...P.hand); P.hand = [];
    const name = G.patronOf(i).n;
    G.UI.log(`${name}'s vessel is down!`);
    if (G.coop() && G.alive().length) G.UI.toast(`${name} is down. Win the fight to get them back up.`, 'big');
  };

  /* direct hull loss (ignores shields) */
  G.hullLoss = (n, why, i = G.pi) => {
    const m = G.S.exp.party[i]; if (n <= 0 || G.PC(i).down) return;
    m.hull -= n;
    G.UI.float(fp(i), '-' + n, 'dmg');
    if (why) G.UI.log(`${why}: ${G.coop() ? G.patronOf(i).n + ' loses' : 'you lose'} ${n} Hull.`);
    if (m.hull <= 0) G.downPlayer(i);
  };

  /* Fate Die */
  G.previewMod = (i = G.pi) => {
    const P = G.PC(i), st = P.st;
    if (st.allsix) return { all6: true, mod: 0, parts: [] };
    let mod = 0; const parts = [];
    if (G.has('targeting_system', i)) { mod += 1; parts.push('+1 Targeting'); }
    if (st.fate) { mod += st.fate; parts.push(`+${st.fate} Fate`); }
    if (P.firstRoll && G.hasKey('worldmind_eye')) { mod += 2; parts.push('+2 Worldmind Eye'); }
    if (st.jam) { mod -= 1; parts.push('−1 Jammed'); }
    return { mod, parts };
  };
  G.rollFate = () => {
    const P = G.PC(), st = P.st;
    const raw = P.nextRoll; P.nextRoll = d6();
    const pm = G.previewMod();
    st.fate = 0; P.firstRoll = false;
    if (pm.all6) return { raw: 6, val: 6, parts: ['Fate-Locked'] };
    return { raw, val: Math.max(1, Math.min(6, raw + pm.mod)), parts: pm.parts };
  };

  /* --- damage to enemies --- */
  G.hitEnemy = (e, n, opts = {}) => {
    if (!e || e.dead) return 0;
    if (e.st.pshield) n = Math.ceil(n / 2);
    const pierce = opts.pierce || G.has('phase_disruptor');
    if (!pierce && e.guard > 0) { const a = Math.min(e.guard, n); e.guard -= a; n -= a; if (a) G.UI.float('e' + e.i, a, 'guard'); }
    if (n > 0) { e.hp -= n; G.UI.float('e' + e.i, '-' + n, 'dmg'); G.UI.shake('e' + e.i); }
    if (e.hp <= 0) G.killEnemy(e);
    return n;
  };
  G.killEnemy = e => {
    if (e.dead) return;
    if (G.UI.kill) G.UI.kill(e);
    e.dead = true; e.hp = 0;
    const C = G.S.combat; C.kills++; G.S.stats.kills++;
    G.UI.log(`${e.n} is destroyed.`);
    C.ps.forEach((P, i) => {
      if (P.down || G.S.players[i].patron !== 'nyxar') return;
      P.shield += 4;
      if (i === C.active) P.energy += 1; else P.bonusNext += 1;
      G.UI.float(fp(i), '+4 Shield · +1 Aether', 'buff');
    });
  };

  /* --- damage to a player --- */
  G.hurtPlayer = (i, n, src = {}) => {
    const C = G.S.combat, P = C.ps[i], st = P.st;
    if (P.down) return 0;
    const prev = G.pi; G.pi = i;
    try {
      if (st.invuln) { G.UI.float(fp(i), 'Immune', 'buff'); return 0; }
      if (st.evade > 0) { st.evade--; G.UI.float(fp(i), 'Evaded', 'buff'); return 0; }
      if (G.has('phase_cloak', i) && P.firstHit) { P.firstHit = false; G.UI.float(fp(i), 'Phase-shifted', 'buff'); return 0; }
      P.firstHit = false;
      if (G.has('disruptor_field', i) && d6() === 1) { G.UI.float(fp(i), 'Malfunction!', 'buff'); return 0; }
      if (src.special && G.has('dampening_field', i)) n -= 4;
      if (G.has('graviton_repulsor', i)) n -= 1;
      if (st.field) n -= st.field;
      n = Math.max(0, n);
      const a = Math.min(P.shield, n); P.shield -= a; const rest = n - a;
      if (a > 0) G.UI.float(fp(i), a, 'guard');
      if (a > 0 && rest === 0 && G.has('energy_absorption', i) && !P.absorbUsed) { P.absorbUsed = true; P.bonusNext++; G.UI.toast('Energy Absorption: +1 Aether next turn'); }
      if (rest > 0) {
        G.S.exp.party[i].hull -= rest; G.UI.float(fp(i), '-' + rest, 'dmg'); G.UI.shake(fp(i));
        const ae = G.inHand('after', i); if (ae) { st.burn = (st.burn || 0) + ae; G.UI.toast('After Effects: +' + ae + ' Burn'); }
        if (G.S.exp.party[i].hull <= 0) G.downPlayer(i);
      }
      if (st.thorns && src.enemy && !src.enemy.dead) G.hitEnemy(src.enemy, st.thorns);
      return rest;
    } finally { G.pi = prev; }
  };

  /* --- resolve card ops for the acting player --- */
  G.runOps = (ops, ctx) => {
    const C = G.S.combat, me = ctx.pi, P = C.ps[me], st = P.st;
    for (const o of ops) {
      const tgt = o.ally ? G.allyOf(me, o.op === 'heal') : me;
      if (tgt < 0) continue;
      const T = C.ps[tgt];
      switch (o.op) {
        case 'dmg': {
          let n = o.n + (st.empower || 0);
          if (ctx.branch === 'p' && G.has('plasma_lance', me)) n += 2;
          if (ctx.branch === 's' && G.has('resonance_amp', me)) n += 2;
          for (let k = 0; k < (o.x || 1); k++) {
            if (o.all) G.targetable().forEach(e => G.hitEnemy(e, n, o));
            else { const t = ctx.target && !ctx.target.dead ? ctx.target : G.targetable()[0]; if (!t) break; G.hitEnemy(t, n, o); }
          }
          break;
        }
        case 'splash': G.living().filter(e => e !== ctx.target).forEach(e => G.hitEnemy(e, o.n)); break;
        case 'self': G.hullLoss(o.n, 'Recoil', me); break;
        case 'block': { if (T.down) break; const n = o.n + (G.has('shield_booster', me) ? 2 : 0); T.shield += n; G.UI.float(fp(tgt), '+' + n + ' Shield', 'guard'); break; }
        case 'heal': {
          if (T.down) { T.down = false; G.S.exp.party[tgt].hull = o.n; G.UI.float(fp(tgt), 'Revived!', 'heal'); G.UI.toast(`${G.patronOf(tgt).n} is back in the fight`, 'big'); break; }
          G.UI.float(fp(tgt), '+' + G.healHull(tgt, o.n), 'heal'); break;
        }
        case 'draw': if (!T.down) G.drawCards(o.n, tgt); break;
        case 'energy': if (T.down) break; if (tgt === C.active) T.energy += o.n; else T.bonusNext += o.n; G.UI.float(fp(tgt), '+' + o.n + ' Aether', 'buff'); break;
        case 'st': {
          const targets = o.all ? G.living() : [ctx.target && !ctx.target.dead ? ctx.target : G.targetable()[0]].filter(Boolean);
          targets.forEach(e => {
            let s = o.s;
            if (s === 'stun' && e.boss) s = 'disable';
            e.st[s] = (e.st[s] || 0) + o.n;
            G.UI.float('e' + e.i, G.STATUS[s].n, 'status');
          });
          break;
        }
        case 'buff': {
          if (T.down) break;
          const s2 = T.st;
          if (o.s === 'field') { s2.field = Math.max(s2.field || 0, o.n); s2.fieldT = Math.max(s2.fieldT || 0, o.t || 1); }
          else s2[o.s] = (s2[o.s] || 0) + o.n;
          G.UI.float(fp(tgt), G.STATUS[o.s].n, 'buff');
          break;
        }
        case 'cleanse': ['stasis', 'jam', 'voidgaze', 'burn'].forEach(k => delete T.st[k]); G.UI.float(fp(tgt), 'Cleansed', 'buff'); break;
        case 'purge': {
          const hz = P.hand.filter(c => G.CARDS[c.id].t === 'hazard');
          hz.forEach(c => { P.hand.splice(P.hand.indexOf(c), 1); P.exhaust.push(c); });
          if (hz.length) G.drawCards(hz.length, me);
          G.UI.toast(hz.length ? `Purged ${hz.length} hazard${hz.length > 1 ? 's' : ''}` : 'No hazards in hand');
          break;
        }
        case 'free': P.freeNext = true; break;
      }
    }
  };

  G.canPlay = (card) => {
    const C = G.S.combat; if (!C || C.over) return false;
    const P = C.ps[C.active];
    const cost = P.freeNext && G.CARDS[card.id].t !== 'hazard' ? 0 : G.cardCost(card);
    return P.energy >= cost;
  };

  /* play a card — async because the die rolls on screen */
  G.playCard = async (uid, targetI) => {
    const C = G.S.combat; if (!C || C.over || G.busy) return;
    G.pi = C.active;
    const P = C.ps[C.active];
    const idx = P.hand.findIndex(c => c.u === uid); if (idx < 0) return;
    const card = P.hand[idx], d = G.CARDS[card.id];
    if (!G.canPlay(card)) { G.UI.toast('Not enough Aether'); return; }
    G.busy = true;
    const isHaz = d.t === 'hazard';
    const cost = P.freeNext && !isHaz ? 0 : G.cardCost(card);
    if (!isHaz && P.freeNext) P.freeNext = false;
    P.energy -= cost;
    if (G.UI.cast) G.UI.cast(uid, d, C.active);
    P.hand.splice(idx, 1);
    const target = targetI !== undefined ? C.enemies[targetI] : null;
    if (isHaz) {
      P.exhaust.push(card);
      G.UI.log(`${d.n} purged.`);
      G.busy = false; G.afterAction(); return;
    }
    G.UI.render();
    if (G.isRoll(d)) {
      const r = G.rollFate();
      const branch = r.val <= 3 ? 'p' : 's';
      const fear = G.inHand('fear') > 0 && r.val < 3;
      await G.UI.showRoll(r, d, branch, fear);
      if (G.UI.strike) await G.UI.strike(d, fear ? [] : d[branch], target, C.active, { miss: fear, branch });
      if (fear) { G.UI.log(`${d.n}: rolled ${r.val}. Fear Factor — the shot goes wide.`); G.UI.float(fp(C.active), 'Miss — Fear Factor', 'status'); }
      else {
        G.UI.log(`${d.n}: rolled ${r.val} → ${branch === 'p' ? 'primary' : d.sn}.`);
        G.runOps(G.upOps(d[branch], card.up), { branch, target, pi: C.active });
      }
    } else {
      if (G.UI.strike) await G.UI.strike(d, d.fx, target, C.active, {});
      G.runOps(G.upOps(d.fx, card.up), { target, pi: C.active });
      G.UI.log(`${d.n} played.`);
    }
    (d.exhaust ? P.exhaust : P.discard).push(card);
    G.busy = false;
    G.afterAction();
  };

  G.afterAction = () => {
    const C = G.S.combat;
    G.UI.render(); G.save();
    if (!G.alive().length) return G.defeat();
    if (!G.living().length && !C.over) { C.over = true; setTimeout(() => G.victory(), G.fast ? 600 : 1150); return; }
    // the active player went down on their own turn (recoil, spores…) — pass the turn on
    if (C.ps[C.active].down && !G.busy) G.endTurn();
  };

  /* --- turns: each living player takes a turn, then the enemies act --- */
  G.startTurn = async () => {
    const C = G.S.combat; if (!C || C.over) return;
    C.turn++;
    const first = G.alive()[0];
    if (first === undefined) return G.defeat();
    await G.startPlayerTurn(first);
  };

  G.startPlayerTurn = async (i) => {
    const S = G.S, C = S.combat, P = C.ps[i], st = P.st;
    C.active = i; G.pi = i;
    if (G.coop()) { G.busy = true; G.UI.render(); await G.UI.handoff(i); G.busy = false; }
    P.shield = 0;
    delete st.thorns; delete st.invuln; delete st.allsix;
    if (st.fieldT) { st.fieldT--; if (st.fieldT <= 0) { delete st.field; delete st.fieldT; } }
    P.energy = 3 + (st.reactor || 0) + (G.has('pantheon_sigil', i) ? 1 : 0) + P.bonusNext;
    P.bonusNext = 0; P.absorbUsed = false; P.firstRoll = true;
    if (G.has('nanite_repair', i)) G.healHull(i, 1);
    if (G.has('quantum_shield', i)) P.shield += 3;
    let n = 5 + (S.players[i].patron === 'vehl' ? 1 : 0);
    if (C.turn === 1) { if (G.has('ion_thrusters', i)) n += 2; if (G.hasKey('thunder_talon')) n += 1; }
    if (st.stasis) { n -= st.stasis; G.UI.toast(`Stasis: draw ${st.stasis} fewer`); delete st.stasis; }
    G.drawCards(Math.max(2, n), i);
    G.UI.render();
    if (st.voidgaze && !P.down) {
      G.busy = true;
      const r = d20();
      await G.UI.showD20(r, 'Void Gaze', r >= 11 ? 'You break free of the gaze.' : 'The gaze holds. Shield drained, −1 Aether.');
      if (r >= 11) delete st.voidgaze; else { P.shield = 0; P.energy = Math.max(0, P.energy - 1); }
      G.busy = false;
    }
    G.UI.render(); G.save();
    if (!G.alive().length) return G.defeat();
    if (P.down) return G.endTurn();
  };

  G.endTurn = async () => {
    const S = G.S, C = S.combat; if (!C || C.over || G.busy) return;
    G.busy = true;
    const i = C.active, P = C.ps[i], st = P.st;
    G.pi = i;
    if (!P.down) {
      if (st.burn) { G.hullLoss(st.burn, 'Burn', i); if (st.burn) { st.burn--; if (!st.burn) delete st.burn; } }
      if (st.jam) { st.jam--; if (!st.jam) delete st.jam; }
    }
    P.discard.push(...P.hand); P.hand = []; P.freeNext = false;
    G.UI.render();
    if (!G.alive().length) { G.busy = false; return G.defeat(); }
    const next = G.alive().find(j => j > i);
    if (next !== undefined) { G.busy = false; return G.startPlayerTurn(next); }
    await sleep(300);
    await G.enemyTurn();
    if (C.over) { G.busy = false; return; }
    if (!G.alive().length) { G.busy = false; return G.defeat(); }
    G.busy = false;
    await G.startTurn();
  };

  /* --- enemy turn --- */
  G.enemyTurn = async () => {
    const C = G.S.combat;
    for (const e of C.enemies) {
      if (e.dead || C.over) continue;
      if (!G.alive().length) return;
      const d = G.ENEMIES[e.id];
      e.guard = 0; delete e.st.phased;
      if (e.st.plating) e.guard += e.st.plating;
      G.UI.setActing(e.i, true);
      if (d.phaseRoll) {
        const r = d6();
        if (r <= 2) { e.st.phased = 1; G.UI.float('e' + e.i, `d6: ${r} — Phased out`, 'status'); G.UI.log(`${e.n} rolls ${r} and phases out of reality.`); }
        else G.UI.float('e' + e.i, `d6: ${r} — stays`, 'status');
        G.UI.render(); G.UI.setActing(e.i, true);
        await sleep(500);
      }
      if (e.st.stun) {
        e.st.stun--; if (!e.st.stun) delete e.st.stun;
        G.UI.float('e' + e.i, 'Stunned', 'status'); G.UI.log(`${e.n} is stunned.`);
      } else {
        await G.doMove(e, G.intentMove(e));
      }
      G.UI.render();
      await sleep(420);
      G.UI.setActing(e.i, false);
    }
    for (const e of C.enemies) {
      if (e.dead) continue;
      if (e.st.burn) { G.hitEnemy(e, e.st.burn, { pierce: true }); if (!e.dead) { e.st.burn--; if (!e.st.burn) delete e.st.burn; } }
      ['weak', 'pshield'].forEach(k => { if (e.st[k]) { e.st[k]--; if (!e.st[k]) delete e.st[k]; } });
      if (e.dead) continue;
      e.pi++;
      const d = G.ENEMIES[e.id];
      if (d.pattern2 && !e.phase2 && e.hp <= e.max / 2) {
        e.phase2 = true; e.pi = 0; e.st.str = (e.st.str || 0) + 3;
        G.UI.toast(`${e.n} ascends — Apotheosis! (+3 Strength)`, 'big');
        G.UI.log(`${e.n} enters its second phase.`);
      }
      G.setIntent(e);
    }
    G.UI.render();
    if (!G.living().length && !C.over) { C.over = true; setTimeout(() => G.victory(), G.fast ? 600 : 1150); }
  };

  G.doMove = async (e, m) => {
    const C = G.S.combat;
    let t = e.tgt;
    if (!C.ps[t] || C.ps[t].down) { const al = G.alive(); if (!al.length) return; t = pick(al); }
    G.pi = t;
    const P = C.ps[t], pst = P.st, who = G.coop() ? ` on ${G.patronOf(t).n}` : '';
    G.UI.log(`${e.n} uses ${m.n}${m.atk || m.hex || m.pdebuff || m.fx ? who : ''}.`);
    G.UI.banner(e.i, m.n, m.special);
    if (m.special && e.st.disable) {
      e.st.disable--; if (!e.st.disable) delete e.st.disable;
      G.UI.float('e' + e.i, 'Disabled!', 'status'); G.UI.log(`…but it fizzles. Disabled.`);
      return;
    }
    if (m.guard) { e.guard += m.guard; G.UI.float('e' + e.i, '+' + m.guard + ' Guard', 'guard'); }
    if (m.str) e.st.str = (e.st.str || 0) + m.str;
    if (m.heal) { e.hp = Math.min(e.max, e.hp + m.heal); G.UI.float('e' + e.i, '+' + m.heal, 'heal'); }
    if (m.healAll) G.living().forEach(x => { x.hp = Math.min(x.max, x.hp + m.healAll); G.UI.float('e' + x.i, '+' + m.healAll, 'heal'); });
    if (m.phase) e.st.phased = 1;
    if (m.pshield) e.st.pshield = (e.st.pshield || 0) + m.pshield;
    if (m.hex) {
      const n = m.hexN || 1;
      for (let k = 0; k < n; k++) P.discard.push(G.mkCard(m.hex, false, true));
      G.UI.toast(`${G.CARDS[m.hex].n} ×${n} shuffled into ${G.coop() ? G.patronOf(t).n + "'s" : 'your'} discard`);
    }
    if (m.pdebuff) Object.entries(m.pdebuff).forEach(([k, v]) => {
      let n = v; if (k === 'stasis') n += G.inHand('stasis', t);
      pst[k] = (pst[k] || 0) + n; G.UI.float(fp(t), G.STATUS[k].n + ' ' + n, 'status');
    });
    if (m.pburn) { pst.burn = (pst.burn || 0) + m.pburn; G.UI.float(fp(t), 'Burn ' + m.pburn, 'status'); }
    if (m.fx === 'void_gaze') { pst.voidgaze = 1; G.UI.toast(`Void Gaze locks onto ${G.coop() ? G.patronOf(t).n + "'s" : 'your'} vessel`); }
    if (m.fx === 'astral_gaze') {
      G.UI.render();
      const r = d20();
      await G.UI.showD20(r, 'Astral Gaze — resist', r <= 10 ? 'Cosmic madness: 14 damage and Stasis 2.' : 'You hold your mind together: 7 damage.');
      if (r <= 10) { G.hurtPlayer(t, 14, { enemy: e, special: true }); if (!P.down) pst.stasis = (pst.stasis || 0) + 2 + G.inHand('stasis', t); }
      else G.hurtPlayer(t, 7, { enemy: e, special: true });
    }
    if (m.fx === 'unmake') {
      const gone = shuffle([...P.draw]).slice(0, 2);
      gone.forEach(c => { P.draw.splice(P.draw.indexOf(c), 1); P.exhaust.push(c); });
      if (gone.length) G.UI.toast('Unmade: ' + gone.map(c => G.CARDS[c.id].n).join(', '));
    }
    if (m.atk) {
      const hits = m.x || 1;
      for (let k = 0; k < hits; k++) {
        const victims = m.all ? G.alive() : [t].filter(j => !C.ps[j].down);
        if (!victims.length) break;
        const n = G.atkOf(e, m);
        if (e.st.blind) {
          const r = d6();
          if (r <= 3) { G.UI.float(fp(victims[0]), `Blind d6: ${r} — miss`, 'buff'); continue; }
        }
        if (G.UI.lunge) await G.UI.lunge(e, victims, m, k);
        victims.forEach(v => G.hurtPlayer(v, n, { enemy: e, special: m.special }));
        G.UI.render();
        if (hits > 1) await sleep(180);
      }
      if (e.st.paralyze) { e.st.paralyze--; if (!e.st.paralyze) delete e.st.paralyze; }
      if (e.st.blind) { e.st.blind--; if (!e.st.blind) delete e.st.blind; }
    }
  };

  /* --- outcomes --- */
  G.victory = () => {
    const S = G.S, C = S.combat, B = G.BIOMES[S.exp.b];
    if (!C) return;
    const co = G.coop();
    const R = { kind: C.kind, shards: 0, res: {}, cards: [], loot: 0, key: null, heals: [], revived: [], notes: [] };
    const coinPen = G.countHazard('coin_drop', true), lootPen = G.countHazard('loot_drop', true), encPen = G.countHazard('over_encumbered', true);
    if (C.kind === 'hostile') { R.shards = rnd(3, 5); R.res[B.trophy] = C.enemies.length; }
    if (C.kind === 'elite') { R.shards = rnd(8, 10); R.res[B.trophy] = 2; B.res.forEach(r => R.res[r] = co ? 2 : 1); R.loot = co ? 2 : 1; }
    if (C.kind === 'boss') { R.shards = 16; B.res.forEach(r => R.res[r] = co ? 4 : 3); R.loot = 2; R.key = B.key; }
    if (co) R.shards = Math.round(R.shards * G.COOP.shards);
    if (coinPen) { R.shards = Math.max(0, R.shards - coinPen); R.notes.push(`Coin Drop: −${coinPen} Shard${coinPen > 1 ? 's' : ''}`); }
    if (lootPen && R.loot) { const was = R.loot; R.loot = Math.max(0, R.loot - lootPen); R.notes.push(`Loot Drop: −${was - R.loot} Loot`); }
    if (encPen && C.kind !== 'hostile') { const k = B.res[0]; if (R.res[k]) { R.res[k] = Math.max(0, R.res[k] - encPen); R.notes.push(`Over Encumbered: −${encPen} ${G.RES[k].n}`); } }
    S.shards += R.shards;
    Object.entries(R.res).forEach(([k, v]) => G.addHaul(k, v));
    // downed allies get patched up
    C.ps.forEach((P, i) => { if (P.down) { S.exp.party[i].hull = Math.ceil(G.maxHull(i) * 0.25); R.revived.push(i); } });
    // after-fight healing
    const ygg = S.players.some(p => p.patron === 'yggdras');
    S.players.forEach((p, i) => {
      let h = 0; if (ygg) h += 3; if (G.has('sap_condenser', i)) h += 4;
      R.heals[i] = h ? G.healHull(i, h) : 0;
    });
    // one card choice per player
    const tier = B.tier;
    const pool = G.rewardPool(tier);
    const weighted = [...pool, ...pool.filter(id => G.CARDS[id].tier === tier), ...pool.filter(id => G.CARDS[id].tier === tier)];
    R.cards = S.players.map(() => { const s = new Set(); let g = 0; while (s.size < 3 && g++ < 100) s.add(pick(weighted)); return [...s]; });
    if (R.key && !S.keys.includes(R.key)) { S.keys.push(R.key); S.stats.bosses++; S.exp.bossDown = true; }
    S.stats.wins++;
    if (R.key === 'warden_crown') S.won = true;
    S.combat = null;
    G.save();
    G.UI.showRewards(R);
  };

  G.defeat = () => {
    if (!G.S.combat || G.S.combat.dead) return;
    G.S.combat.dead = true;
    G.busy = false;
    setTimeout(() => G.UI.showDefeat(G.dieOnExpedition()), 500);
  };

  G.lootChoices = () => shuffle([...G.LOOT_POOL]).slice(0, 3);
})();
