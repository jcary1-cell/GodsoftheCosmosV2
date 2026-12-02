/* =========================================================
   GODS OF THE COSMOS — game data
   Everything the engine reads: resources, cards, gear,
   enemies, biomes, structures, recipes, events.
   ========================================================= */
window.G = window.G || {};

/* ---------- Resources ---------- */
G.RES = {
  shards:        { n: 'Aether Shards', c: '#f5c66b', shape: 'coin',    t: 0 },
  heartwood:     { n: 'Heartwood',     c: '#d39a5c', shape: 'hex',     t: 1 },
  lumen_sap:     { n: 'Lumen Sap',     c: '#7cf2b0', shape: 'drop',    t: 1 },
  thrall_bark:   { n: 'Thrall Bark',   c: '#a9cf6e', shape: 'shard',   t: 1, trophy: true },
  storm_glass:   { n: 'Storm Glass',   c: '#9fd8ff', shape: 'diamond', t: 2 },
  ion_crystal:   { n: 'Ion Crystal',   c: '#4fe6ff', shape: 'hex',     t: 2 },
  ion_feather:   { n: 'Ion Feather',   c: '#ffe066', shape: 'shard',   t: 2, trophy: true },
  scrap_alloy:   { n: 'Scrap Alloy',   c: '#c3c3d3', shape: 'hex',     t: 3 },
  plasma_cell:   { n: 'Plasma Cell',   c: '#ff8a3d', shape: 'drop',    t: 3 },
  cortex_chip:   { n: 'Cortex Chip',   c: '#38e0c8', shape: 'diamond', t: 3, trophy: true },
  crimson_ichor: { n: 'Crimson Ichor', c: '#ff3d6e', shape: 'drop',    t: 4 },
  dream_silk:    { n: 'Dream Silk',    c: '#c79bff', shape: 'hex',     t: 4 },
  psy_pearl:     { n: 'Psy-Pearl',     c: '#ff9de2', shape: 'coin',    t: 4, trophy: true },
  starsteel:     { n: 'Starsteel',     c: '#eef2ff', shape: 'diamond', t: 5 },
  aether_flame:  { n: 'Aether Flame',  c: '#7aa8ff', shape: 'drop',    t: 5 },
  god_ash:       { n: 'God-Ash',       c: '#e0cda6', shape: 'shard',   t: 5, trophy: true },
};

/* ---------- Status glossary ---------- */
G.STATUS = {
  // on enemies
  weak:     { n: 'Weak',      d: 'Deals 2 less damage per hit. Ticks down each turn.' },
  blind:    { n: 'Blind',     d: 'Its next attack rolls a d6. On 1–3 it misses.' },
  stun:     { n: 'Stun',      d: 'Skips its next action. Bosses are Unshakable: Stun becomes Disable.' },
  paralyze: { n: 'Paralyze',  d: 'Its next attack deals half damage.' },
  disable:  { n: 'Disable',   d: 'Its next special ability fizzles.' },
  burn:     { n: 'Burn',      d: 'Takes damage equal to Burn at end of turn, then Burn drops by 1.' },
  phased:   { n: 'Phased',    d: 'Slipped out of reality. Cannot be targeted until its next turn.' },
  str:      { n: 'Strength',  d: '+1 damage per hit for each stack.' },
  pshield:  { n: 'Planetary Shield', d: 'Halves all incoming damage. Ticks down each turn.' },
  plating:  { n: 'Plating',   d: 'Gains this much Guard at the start of each of its turns.' },
  // on the player
  evade:    { n: 'Evade',     d: 'The next attack that hits you misses.' },
  field:    { n: 'Plasma Field', d: 'Each hit against you is reduced by this amount.' },
  stasis:   { n: 'Stasis',    d: 'Draw 1 fewer card next turn per stack.' },
  jam:      { n: 'Jammed',    d: 'Your d6 rolls are −1. Ticks down each turn.' },
  voidgaze: { n: 'Void Gaze', d: 'At turn start roll a d20. 11+ breaks free. Otherwise lose 1 Aether and your Shield is drained.' },
  empower:  { n: 'Empowered', d: 'Your weapons deal this much extra damage this combat.' },
  thorns:   { n: 'Reflect',   d: 'Deals this much damage back to attackers this turn.' },
  invuln:   { n: 'Invulnerable', d: 'Take no damage this turn.' },
  fate:     { n: 'Fate',      d: 'Your next d6 roll gets this bonus.' },
  allsix:   { n: 'Fate-Locked', d: 'Every roll this turn is a 6.' },
  reactor:  { n: 'Reactor',   d: 'Gain this much extra Aether each turn.' },
};

/* ---------- Cards ----------
   t: weapon | tactic | hazard | loot | divine
   Weapons (and some others) roll the Fate Die: p = 1–3 result, s = 4–6 result.
   Others use fx.
   ops: dmg{n,x,all,pierce} splash{n} self{n} block{n} heal{n} draw{n} energy{n}
        st{s,n,all}  buff{s,n,t} cleanse  purge  free
*/
G.CARDS = {
  /* --- Weapons from the original card art --- */
  laser_cannon:   { n: 'Laser Cannon', t: 'weapon', cost: 1, tier: 0, art: 'laser_cannon',
    p: [{ op: 'dmg', n: 3 }], sn: 'Laser Burst', s: [{ op: 'dmg', n: 3, x: 2 }, { op: 'self', n: 1 }] },
  missile_barrage:{ n: 'Missile Barrage', t: 'weapon', cost: 1, tier: 0, art: 'missile_barrage',
    p: [{ op: 'dmg', n: 3 }], sn: 'Homing Missile', s: [{ op: 'dmg', n: 3 }, { op: 'st', s: 'blind', n: 1 }, { op: 'st', s: 'weak', n: 2 }] },
  plasma_torpedo: { n: 'Plasma Torpedo', t: 'weapon', cost: 1, tier: 3, art: 'plasma_torpedo',
    p: [{ op: 'dmg', n: 3 }, { op: 'block', n: 2 }], sn: 'Plasma Field', s: [{ op: 'dmg', n: 3 }, { op: 'buff', s: 'field', n: 2, t: 2 }] },
  ion_pulse:      { n: 'Ion Pulse', t: 'weapon', cost: 0, tier: 2, art: 'ion_pulse',
    p: [{ op: 'dmg', n: 2 }], sn: 'Ion Shock', s: [{ op: 'dmg', n: 2 }, { op: 'st', s: 'paralyze', n: 1 }] },
  quantum_bomb:   { n: 'Quantum Bomb', t: 'weapon', cost: 2, tier: 3, art: 'quantum_bomb',
    p: [{ op: 'dmg', n: 4, all: true }], sn: 'Quantum Shift', s: [{ op: 'dmg', n: 4, all: true }, { op: 'st', s: 'weak', n: 2, all: true }] },
  neutron_blaster:{ n: 'Neutron Blaster', t: 'weapon', cost: 1, tier: 3, art: 'neutron_blaster',
    p: [{ op: 'dmg', n: 4 }], sn: 'Neutron Grenade', s: [{ op: 'dmg', n: 4 }, { op: 'splash', n: 2 }] },
  emp_wave:       { n: 'EMP Wave', t: 'weapon', cost: 1, tier: 2, art: 'emp_wave',
    p: [{ op: 'dmg', n: 3 }], sn: 'EMP Bomb', s: [{ op: 'dmg', n: 3 }, { op: 'st', s: 'disable', n: 1 }] },
  warp_drive:     { n: 'Warp Drive', t: 'weapon', cost: 1, tier: 4, art: 'warp_drive',
    p: [{ op: 'dmg', n: 5 }], sn: 'Warp Dodge', s: [{ op: 'dmg', n: 5 }, { op: 'buff', s: 'evade', n: 1 }] },
  gravity_well:   { n: 'Gravity Well', t: 'weapon', cost: 2, tier: 2, art: 'gravity_well',
    p: [{ op: 'dmg', n: 7 }], sn: 'Gravity Slam', s: [{ op: 'dmg', n: 5 }, { op: 'st', s: 'stun', n: 1 }] },

  /* --- New weapons --- */
  thornlance:     { n: 'Thornlance Driver', t: 'weapon', cost: 1, tier: 1, art: 'yggdras_thrall', hue: 0,
    p: [{ op: 'dmg', n: 4 }], sn: 'Thornburst', s: [{ op: 'dmg', n: 3 }, { op: 'st', s: 'burn', n: 3 }] },
  arc_repeater:   { n: 'Arc Repeater', t: 'weapon', cost: 1, tier: 2, art: 'ion_pulse', hue: 40,
    p: [{ op: 'dmg', n: 2, x: 2 }], sn: 'Chain Lightning', s: [{ op: 'dmg', n: 2, x: 3 }, { op: 'splash', n: 1 }] },
  salvo_protocol: { n: 'Salvo Protocol', t: 'weapon', cost: 2, tier: 3, art: 'missile_barrage', hue: 160,
    p: [{ op: 'dmg', n: 4, all: true }], sn: 'Full Salvo', s: [{ op: 'dmg', n: 4, x: 2, all: true }] },
  psy_lash:       { n: 'Psy Lash', t: 'weapon', cost: 1, tier: 4, art: 'ichor_stalker',
    p: [{ op: 'dmg', n: 7 }], sn: 'Mindbreak', s: [{ op: 'dmg', n: 5 }, { op: 'st', s: 'stun', n: 1 }] },
  ichor_siphon:   { n: 'Ichor Siphon', t: 'weapon', cost: 1, tier: 4, art: 'boss_worldmind',
    p: [{ op: 'dmg', n: 6 }], sn: 'Siphon', s: [{ op: 'dmg', n: 6 }, { op: 'heal', n: 4 }] },
  starfall_edict: { n: 'Starfall Edict', t: 'weapon', cost: 2, tier: 5, art: 'exarch',
    p: [{ op: 'dmg', n: 14 }], sn: 'Starfall', s: [{ op: 'dmg', n: 10, all: true }] },
  godspark_lance: { n: 'Godspark Lance', t: 'weapon', cost: 1, tier: 5, art: 'iron_paladin',
    p: [{ op: 'dmg', n: 9 }], sn: 'Godspark', s: [{ op: 'dmg', n: 9, pierce: true }, { op: 'draw', n: 1 }] },

  /* --- Tactics --- */
  deflector:      { n: 'Deflector Screen', t: 'tactic', cost: 1, tier: 0, art: 'plasma_torpedo', hue: 300,
    fx: [{ op: 'block', n: 5 }] },
  hull_patch:     { n: 'Hull Patch', t: 'tactic', cost: 1, tier: 0, art: 'over_encumbered', hue: 180, exhaust: true,
    fx: [{ op: 'heal', n: 4 }, { op: 'block', n: 3 }] },
  targeting_scan: { n: 'Targeting Scan', t: 'tactic', cost: 0, tier: 1, art: 'warp_drive', hue: 120,
    fx: [{ op: 'buff', s: 'fate', n: 2 }, { op: 'draw', n: 1 }] },
  sap_ward:       { n: 'Sap Ward', t: 'tactic', cost: 1, tier: 1, art: 'yggdras', hue: 0,
    fx: [{ op: 'block', n: 8 }] },
  overclock:      { n: 'Overclock', t: 'tactic', cost: 0, tier: 2, art: 'emp_wave', hue: 200, exhaust: true,
    fx: [{ op: 'energy', n: 2 }, { op: 'self', n: 3 }] },
  emergency_vent: { n: 'Emergency Vent', t: 'tactic', cost: 1, tier: 2, art: 'after_effects', hue: 120,
    fx: [{ op: 'cleanse' }, { op: 'block', n: 6 }] },
  purge_protocol: { n: 'Purge Protocol', t: 'tactic', cost: 0, tier: 3, art: 'skull_ghost',
    fx: [{ op: 'purge' }] },
  bulwark_matrix: { n: 'Bulwark Matrix', t: 'tactic', cost: 2, tier: 3, art: 'skull_circuit',
    fx: [{ op: 'block', n: 12 }, { op: 'buff', s: 'thorns', n: 3 }] },
  mindwall:       { n: 'Mindwall', t: 'tactic', cost: 2, tier: 4, art: 'locked_in_stasis', hue: 220,
    fx: [{ op: 'block', n: 16 }] },
  fates_edge:     { n: "Fate's Edge", t: 'tactic', cost: 1, tier: 4, art: 'god_of_knowledge', exhaust: true,
    fx: [{ op: 'buff', s: 'allsix', n: 1 }, { op: 'draw', n: 1 }] },
  firmament_aegis:{ n: 'Firmament Aegis', t: 'tactic', cost: 2, tier: 5, art: 'star_marine',
    fx: [{ op: 'block', n: 18 }, { op: 'buff', s: 'field', n: 3, t: 2 }] },

  /* --- Co-op tactics (only appear when playing together) --- */
  aegis_tether:   { n: 'Aegis Tether', t: 'tactic', cost: 1, tier: 1, art: 'yggdras_ember', hue: 160, coop: true,
    fx: [{ op: 'block', n: 5 }, { op: 'block', n: 5, ally: true }] },
  rally_beacon:   { n: 'Rally Beacon', t: 'tactic', cost: 1, tier: 2, art: 'star_marine', hue: 30, coop: true,
    fx: [{ op: 'draw', n: 1 }, { op: 'draw', n: 2, ally: true }, { op: 'energy', n: 1, ally: true }] },
  lifebind:       { n: 'Lifebind', t: 'tactic', cost: 1, tier: 3, art: 'yggdras', hue: 300, coop: true, exhaust: true,
    fx: [{ op: 'heal', n: 5 }, { op: 'heal', n: 7, ally: true }] },
  twin_fates:     { n: 'Twin Fates', t: 'tactic', cost: 0, tier: 4, art: 'god_of_knowledge', hue: 200, coop: true,
    fx: [{ op: 'buff', s: 'fate', n: 3 }, { op: 'buff', s: 'fate', n: 3, ally: true }, { op: 'draw', n: 1 }] },

  /* --- Divine (patron) cards --- */
  bloom_of_yggdras: { n: 'Bloom of Yggdras', t: 'divine', cost: 1, tier: 0, art: 'yggdras',
    fx: [{ op: 'heal', n: 3 }, { op: 'block', n: 6 }] },
  soulrend:       { n: 'Soulrend', t: 'divine', cost: 1, tier: 0, art: 'god_of_death', weapon: true,
    p: [{ op: 'dmg', n: 5 }], sn: 'Reap', s: [{ op: 'dmg', n: 5 }, { op: 'heal', n: 3 }] },
  burning_page:   { n: 'Burning Page', t: 'divine', cost: 0, tier: 0, art: 'god_of_knowledge', exhaust: true,
    fx: [{ op: 'draw', n: 2 }, { op: 'buff', s: 'fate', n: 2 }] },

  /* --- Hazards (the blue cards) --- */
  over_encumbered:  { n: 'Over Encumbered', t: 'hazard', art: 'over_encumbered',
    text: 'Salvage yields 1 fewer resource while this is in your deck.', reward: 'salvage' },
  coin_drop:        { n: 'Coin Drop', t: 'hazard', art: 'coin_drop',
    text: 'Encounters pay 1 fewer Aether Shard while this is in your deck.', reward: 'currency' },
  loot_drop:        { n: 'Loot Drop', t: 'hazard', art: 'loot_drop',
    text: 'Gain 1 fewer Loot card from Encounters while this is in your deck.', reward: 'loot' },
  after_effects:    { n: 'After Effects', t: 'hazard', art: 'after_effects',
    text: 'While in hand: whenever you take Hull damage, gain 1 Burn.', inHand: 'after' },
  locked_in_stasis: { n: 'Locked in Stasis', t: 'hazard', art: 'locked_in_stasis',
    text: 'While in hand: Stasis inflicted on you is increased by 1.', inHand: 'stasis' },
  fear_factor:      { n: 'Fear Factor', t: 'hazard', art: 'fear_factor',
    text: 'While in hand: you must roll 3 or higher to attack. Lower rolls miss.', inHand: 'fear' },
  spore_rot:        { n: 'Spore Rot', t: 'hazard', art: 'yggdras_thrall', hue: 70,
    text: 'When drawn, take 1 damage.', onDraw: 'hurt' },
  static_charge:    { n: 'Static Charge', t: 'hazard', art: 'ion_pulse', hue: 180,
    text: 'When drawn, lose 1 Aether.', onDraw: 'drain' },

  /* --- Loot cards (boss & elite drops) --- */
  quantum_core:     { n: 'Quantum Core Fragment', t: 'loot', cost: 0, art: 'quantum_bomb', hue: 200,
    fx: [{ op: 'energy', n: 1 }, { op: 'buff', s: 'fate', n: 3 }] },
  celestial_shard:  { n: 'Celestial Crystal Shard', t: 'loot', cost: 1, art: 'loot_drop',
    fx: [{ op: 'block', n: 7 }, { op: 'buff', s: 'thorns', n: 4 }] },
  plasma_capacitor: { n: 'Plasma Capacitor', t: 'loot', cost: 1, art: 'plasma_torpedo',
    fx: [{ op: 'block', n: 10 }, { op: 'buff', s: 'field', n: 2, t: 2 }] },
  hyperdrive:       { n: 'Hyperdrive Module', t: 'loot', cost: 0, art: 'warp_drive', exhaust: true,
    fx: [{ op: 'draw', n: 2 }, { op: 'buff', s: 'evade', n: 1 }] },
  nanotech_injector:{ n: 'Nanotech Injector', t: 'loot', cost: 1, art: 'skull_ghost', hue: 90, exhaust: true,
    fx: [{ op: 'heal', n: 10 }] },
  graviton_cannon:  { n: 'Graviton Cannon', t: 'loot', cost: 2, art: 'gravity_well', hue: 260, weapon: true,
    p: [{ op: 'dmg', n: 7, all: true }], sn: 'Graviton Collapse', s: [{ op: 'dmg', n: 7, all: true }, { op: 'st', s: 'weak', n: 2, all: true }] },
  shield_generator: { n: 'Energy Shield Generator', t: 'loot', cost: 1, art: 'plasma_torpedo', hue: 140,
    fx: [{ op: 'buff', s: 'field', n: 4, t: 1 }, { op: 'block', n: 4 }] },
  encryption_key:   { n: 'Quantum Encryption Key', t: 'loot', cost: 0, art: 'skull_circuit', hue: 120,
    fx: [{ op: 'free' }, { op: 'draw', n: 1 }] },
  chrono_drive:     { n: 'Chrono Drive Module', t: 'loot', cost: 1, art: 'warp_drive', hue: 60, exhaust: true,
    fx: [{ op: 'energy', n: 3 }, { op: 'draw', n: 2 }] },
  antimatter_injector:{ n: 'Antimatter Injector', t: 'loot', cost: 1, art: 'neutron_blaster', hue: 120, exhaust: true,
    fx: [{ op: 'buff', s: 'empower', n: 2 }] },
  void_essence:     { n: 'Void Essence Crystal', t: 'loot', cost: 2, art: 'boss_sentinel', exhaust: true,
    fx: [{ op: 'buff', s: 'invuln', n: 1 }] },
  quantum_resonator:{ n: 'Quantum Resonator', t: 'loot', cost: 1, art: 'quantum_bomb', hue: 280,
    fx: [{ op: 'buff', s: 'allsix', n: 1 }] },
  chrono_grenade:   { n: 'Chrono-Plasma Grenade', t: 'loot', cost: 2, art: 'emp_wave', hue: 300, weapon: true,
    p: [{ op: 'dmg', n: 6, all: true }], sn: 'Time Shatter', s: [{ op: 'dmg', n: 6, all: true }, { op: 'st', s: 'stun', n: 1, all: true }] },
  hyperion_reactor: { n: 'Hyperion Reactor', t: 'loot', cost: 1, art: 'quantum_bomb', exhaust: true,
    fx: [{ op: 'buff', s: 'reactor', n: 1 }] },
  dark_matter_core: { n: 'Dark Matter Core', t: 'loot', cost: 2, art: 'first_warden', weapon: true,
    p: [{ op: 'dmg', n: 12, pierce: true }], sn: 'Event Horizon', s: [{ op: 'dmg', n: 16, pierce: true }] },
  solar_flare:      { n: 'Solar Flare Emitter', t: 'loot', cost: 2, art: 'quantum_bomb', hue: 330,
    fx: [{ op: 'dmg', n: 5, all: true }, { op: 'st', s: 'burn', n: 4, all: true }] },
  shield_matrix:    { n: 'Quantum Shield Matrix', t: 'loot', cost: 2, art: 'locked_in_stasis',
    fx: [{ op: 'block', n: 14 }, { op: 'cleanse' }] },
  fusion_core:      { n: 'Plasma Fusion Core', t: 'loot', cost: 1, art: 'missile_barrage', hue: 200, exhaust: true,
    fx: [{ op: 'buff', s: 'empower', n: 3 }] },
  void_siphon:      { n: 'Void Siphon Converter', t: 'loot', cost: 3, art: 'skull_ghost', exhaust: true,
    fx: [{ op: 'heal', n: 15 }, { op: 'block', n: 12 }] },
  cosmic_resonator: { n: 'Cosmic Essence Resonator', t: 'loot', cost: 3, art: 'yggdras_thrall', exhaust: true, weapon: true,
    p: [{ op: 'dmg', n: 22 }], sn: 'Transcend', s: [{ op: 'dmg', n: 32 }] },
};
G.LOOT_POOL = Object.keys(G.CARDS).filter(k => G.CARDS[k].t === 'loot');

/* card ids by tier that can show up as combat rewards / merchant stock */
G.REWARD_POOL = Object.keys(G.CARDS).filter(k => {
  const c = G.CARDS[k];
  return (c.t === 'weapon' || c.t === 'tactic') && c.tier >= 1;
});

/* ---------- Gear modules (installed on your vessel) ---------- */
G.GEAR = {
  nanite_repair:     { n: 'Nanite Repair Module', tier: 1, d: 'Repair 1 Hull at the start of each turn.' },
  adaptive_plating:  { n: 'Adaptive Hull Plating', tier: 1, d: '+8 maximum Hull.' },
  sap_condenser:     { n: 'Sap Condenser', tier: 1, d: 'Repair 4 Hull after every won Encounter.' },
  targeting_system:  { n: 'Advanced Targeting System', tier: 2, d: 'All of your d6 rolls get +1.' },
  ion_thrusters:     { n: 'Ion Thrusters', tier: 2, d: 'Draw 2 extra cards on your first turn of combat.' },
  shield_booster:    { n: 'Shield Booster', tier: 2, d: 'Cards that grant Shield grant 2 more.' },
  warp_overcharge:   { n: 'Warp Core Overcharge', tier: 2, d: 'Begin every combat with Evade 2.' },
  graviton_repulsor: { n: 'Graviton Repulsor', tier: 3, d: 'Every enemy hit deals 1 less damage to you.' },
  disruptor_field:   { n: 'Disruptor Field Generator', tier: 3, d: 'Each enemy hit rolls a d6. On a 1 it malfunctions and misses.' },
  energy_absorption: { n: 'Energy Absorption Matrix', tier: 3, d: 'The first time each turn your Shield fully blocks a hit, gain 1 Aether next turn.' },
  quantum_shield:    { n: 'Quantum Shield', tier: 3, d: 'Gain 3 Shield at the start of each turn.' },
  plasma_lance:      { n: 'Plasma Lance', tier: 4, d: 'Your 1–3 weapon results deal +2 damage.' },
  resonance_amp:     { n: 'Quantum Resonance Amplifier', tier: 4, d: 'Your 4–6 weapon results deal +2 damage.' },
  phase_cloak:       { n: 'Quantum Phase Shift Cloak', tier: 4, d: 'The first enemy hit each combat misses you.' },
  dampening_field:   { n: 'Energy Dampening Field', tier: 4, d: 'Enemy special abilities deal 4 less damage per hit.' },
  tractor_beam:      { n: 'Tractor Beam Projector', tier: 5, d: 'At the start of combat, Stun every non-boss enemy.' },
  phase_disruptor:   { n: 'Phase Disruptor', tier: 5, d: 'Your attacks ignore Guard and can hit Phased enemies.' },
  pantheon_sigil:    { n: 'Sigil of the Pantheon', tier: 5, d: 'Gain 1 extra Aether every turn.' },
};

/* ---------- Patrons (the Gods) ---------- */
G.PATRONS = {
  yggdras: {
    n: 'Yggdras', title: 'God of All Life', art: 'yggdras', hull: 52, card: 'bloom_of_yggdras', color: '#7cf2b0',
    passive: 'Evergrowth', pd: 'Repair 3 Hull after every won Encounter. Your vessel is hardier than most.',
    lore: 'Every root in every world drinks from the same unseen spring. Yggdras is that spring. When the Pantheon fell silent, it was the first god to reach out a branch.',
  },
  nyxar: {
    n: 'Nyxar', title: 'God of Death', art: 'god_of_death', hull: 46, card: 'soulrend', color: '#ff5a3c',
    passive: 'Reaping', pd: 'Whenever an enemy dies, gain 4 Shield and 1 Aether.',
    lore: 'Nyxar does not hate the living. It simply keeps the ledger. Something out in the dark has started skipping the count, and Nyxar wants a word.',
  },
  vehl: {
    n: 'Vehl', title: 'God of Knowledge', art: 'god_of_knowledge', hull: 42, card: 'burning_page', color: '#ffb347',
    passive: 'Foresight', pd: 'You always see the next Fate Die roll before you commit to it. Draw 1 extra card each turn.',
    lore: 'Vehl wrote the universe down so it would not forget itself. Then the pages began to burn from the edges inward.',
  },
};

/* ---------- Keys (boss drops that unlock the next biome) ---------- */
G.KEYS = {
  heartwood_core: { n: 'Heartwood Core', power: '+6 maximum Hull.', art: 'yggdrisil' },
  thunder_talon:  { n: 'Thunder Talon',  power: 'Draw 1 extra card on your first turn.', art: 'gryffion' },
  void_lens:      { n: 'Void Lens',      power: 'Begin every combat with Evade 1.', art: 'boss_sentinel' },
  worldmind_eye:  { n: 'Worldmind Eye',  power: 'Your first d6 roll each turn gets +2.', art: 'boss_worldmind' },
  warden_crown:   { n: "Warden's Crown", power: 'You are the Pantheon now.', art: 'first_warden' },
};

/* ---------- Enemies ----------
   move fields: atk, x, guard, heal, healAll, str, hex, hexN, pdebuff{}, pburn, phase, pshield, fx, special
*/
G.ENEMIES = {
  /* T1 — The Rootlands */
  bramble_thrall: { n: 'Bramble Thrall', art: 'yggdras_thrall', hp: [19, 22],
    moves: { lash: { n: 'Thorn Lash', atk: 7 }, hide: { n: 'Thornhide', guard: 5, atk: 3 }, snare: { n: 'Root Snare', atk: 4, pdebuff: { stasis: 1 } } },
    pattern: ['lash', 'hide', 'snare'] },
  emberbark: { n: 'Emberbark Sentry', art: 'yggdras_ember', hp: [14, 16],
    moves: { slash: { n: 'Ember Slash', atk: 8 }, spore: { n: 'Spore Burst', atk: 4, hex: 'spore_rot' }, kindle: { n: 'Kindle', pburn: 3 } },
    pattern: ['slash', 'spore', 'kindle'] },
  elder_treant: { n: 'Elder Treant', art: 'elder_treant', hp: [46, 48], elite: true,
    moves: { bough: { n: 'Crushing Bough', atk: 13 }, wall: { n: 'Barkwall', guard: 10, str: 2 }, sporefall: { n: 'Sporefall', atk: 6, hex: 'after_effects' } },
    pattern: ['bough', 'sporefall', 'wall'] },
  rootwarden: { n: 'The Hollow Rootwarden', art: 'yggdrisil', hp: [74, 74], boss: true, coopHp: 2.5,
    lore: 'Yggdras planted a guardian at the edge of its first garden. The garden died. The guardian did not notice.',
    moves: {
      roots: { n: 'Grasping Roots', atk: 10, pdebuff: { stasis: 1 } },
      sporefall: { n: 'Sporefall', atk: 6, guard: 6, hex: 'after_effects', hexN: 2 },
      slam: { n: 'Worldtree Slam', atk: 18, special: true },
      regrowth: { n: 'Regrowth', atk: 6, heal: 6, str: 1, special: true },
    },
    pattern: ['roots', 'sporefall', 'slam', 'roots', 'regrowth'] },

  /* T2 — Stormcrown Nebula */
  static_wisp: { n: 'Static Wisp', art: 'ion_pulse', hp: [18, 21],
    moves: { arc: { n: 'Arc', atk: 4, x: 2 }, static: { n: 'Static Kiss', atk: 4, hex: 'static_charge' }, overcharge: { n: 'Overcharge', guard: 4, str: 2 } },
    pattern: ['arc', 'static', 'overcharge'] },
  tempest_raptor: { n: 'Tempest Raptor', art: 'emp_wave', hp: [22, 25],
    moves: { shriek: { n: 'Shriek', atk: 4, pdebuff: { jam: 2 } }, dive: { n: 'Stoop', atk: 13 }, talons: { n: 'Talons', atk: 6, x: 2 } },
    pattern: ['shriek', 'dive', 'talons'] },
  stormcaller: { n: 'Stormcaller Marine', art: 'star_marine', hp: [54, 56], elite: true,
    moves: { suppress: { n: 'Suppressing Fire', atk: 8, hex: 'fear_factor' }, volley: { n: 'Rail Volley', atk: 6, x: 3 }, bulwark: { n: 'Bulwark', guard: 12, str: 1 } },
    pattern: ['suppress', 'volley', 'bulwark'] },
  gryffion: { n: 'Gryffion, Storm Sovereign', art: 'gryffion', hp: [86, 86], boss: true, coopHp: 3.0,
    lore: 'It hunts the lightning between stars and has never once been the thing that was hunted. It would like to keep it that way.',
    moves: {
      dive: { n: 'Thunder Dive', atk: 10, x: 2 },
      crown: { n: 'Static Crown', hex: 'fear_factor', pdebuff: { jam: 2 }, atk: 6, special: true },
      mantle: { n: 'Storm Mantle', atk: 6, guard: 12, str: 2 },
      skyfall: { n: 'Skyfall Lightning', atk: 22, special: true, all: true },
    },
    pattern: ['dive', 'crown', 'mantle', 'skyfall'] },

  /* T3 — The Derelict Reach */
  circuit_revenant: { n: 'Circuit Revenant', art: 'skull_circuit', hp: [28, 31],
    moves: { strike: { n: 'Servo Strike', atk: 11 }, overload: { n: 'Data Overload', atk: 7, hex: 'over_encumbered' }, reboot: { n: 'Reboot', guard: 9, atk: 6 } },
    pattern: ['strike', 'overload', 'reboot'] },
  molten_skull: { n: 'Molten Cortex', art: 'skull_molten', hp: [25, 27],
    moves: { slag: { n: 'Slag Spit', atk: 7, pburn: 3 }, vent: { n: 'Heat Vent', guard: 7, str: 1 }, meltdown: { n: 'Meltdown', atk: 18 } },
    pattern: ['slag', 'vent', 'meltdown'] },
  ghost_protocol: { n: 'Ghost Protocol', art: 'skull_ghost', hp: [22, 25],
    moves: { leech: { n: 'Data Leech', atk: 8, heal: 5 }, phase: { n: 'Ghost Step', phase: true, guard: 6 }, skim: { n: 'Skim', atk: 6, hex: 'coin_drop' } },
    pattern: ['leech', 'phase', 'skim'] },
  gilded_husk: { n: 'The Gilded Husk', art: 'skull_gilded', hp: [74, 76], elite: true,
    moves: { ram: { n: 'Gilded Ram', atk: 20 }, curse: { n: "Miser's Curse", guard: 10, hex: 'loot_drop' }, overclock: { n: 'Overclock', str: 3, atk: 6 } },
    pattern: ['ram', 'curse', 'overclock'] },
  sentinel: { n: 'The Sentinel of the Void', art: 'boss_sentinel', hp: [124, 124], boss: true, plating: 3, phaseRoll: true,
    lore: 'A colossal head adrift in the dark, wreathed in pulsing energy. None can say whence it came or what it guards, only that those who drift too close are swallowed by its gaze.',
    moves: {
      gaze: { n: 'Void Gaze', fx: 'void_gaze', atk: 6, special: true },
      strike: { n: 'Null Strike', atk: 7, x: 2 },
      beam: { n: 'Cosmic Beam', atk: 22, special: true },
    },
    pattern: ['gaze', 'strike', 'beam', 'strike'] },

  /* T4 — The Crimson Deep */
  ichor_stalker: { n: 'Ichor Stalker', art: 'ichor_stalker', hp: [36, 40],
    moves: { rend: { n: 'Rend', atk: 8, x: 2 }, bleed: { n: 'Seep', atk: 7, hex: 'after_effects' }, skitter: { n: 'Skitter', phase: true, guard: 8 } },
    pattern: ['rend', 'bleed', 'skitter'] },
  starspawn: { n: 'Crimson Starspawn', art: 'quantum_bomb', hp: [30, 34],
    moves: { flare: { n: 'Flare', atk: 11, pburn: 2 }, swell: { n: 'Swell', str: 3, guard: 6 } },
    pattern: ['flare', 'swell', 'flare'] },
  psy_prism: { n: 'Psychic Prism', art: 'neutron_blaster', hp: [32, 35],
    moves: { spike: { n: 'Mind Spike', atk: 10, pdebuff: { stasis: 1 } }, lock: { n: 'Lockstep', atk: 6, hex: 'locked_in_stasis' }, refract: { n: 'Refract', guard: 14 } },
    pattern: ['spike', 'lock', 'refract'] },
  drowned_choir: { n: 'The Drowned Choir', art: 'plasma_torpedo', hp: [92, 95], elite: true,
    moves: { hymn: { n: 'Hymn of Teeth', atk: 7, x: 3 }, dirge: { n: 'Dirge', pdebuff: { jam: 2, stasis: 2 } }, requiem: { n: 'Requiem', atk: 24 } },
    pattern: ['hymn', 'dirge', 'requiem'] },
  worldmind: { n: 'The Crimson Worldmind', art: 'boss_worldmind', hp: [200, 200], boss: true, plating: 4,
    lore: 'A sentient, floating planet with eyes that burn like crimson flames. It holds the secrets of the cosmos, and those who seek them must first survive its trials.',
    moves: {
      maw: { n: 'Devour', atk: 8, x: 2 },
      astral: { n: 'Astral Gaze', fx: 'astral_gaze', special: true },
      pshield: { n: 'Planetary Shield', atk: 8, pshield: 2 },
      eruption: { n: 'Cosmic Eruption', atk: 29, special: true, all: true },
    },
    pattern: ['maw', 'astral', 'pshield', 'eruption'] },

  /* T5 — The Shattered Firmament */
  iron_paladin: { n: 'Fallen Paladin', art: 'iron_paladin', hp: [50, 54],
    moves: { judgment: { n: 'Judgment', atk: 18 }, oath: { n: 'Broken Oath', str: 3, guard: 6 }, aegis: { n: 'Aegis', guard: 18 } },
    pattern: ['judgment', 'oath', 'aegis'] },
  exarch: { n: 'Exarch of the Pantheon', art: 'exarch', hp: [46, 50],
    moves: { lance: { n: 'Sunlance', atk: 11, x: 2 }, edict: { n: 'Edict', hex: 'fear_factor', pdebuff: { stasis: 1 } }, rally: { n: 'Rally', healAll: 10 } },
    pattern: ['lance', 'edict', 'rally'] },
  void_herald: { n: 'Void Herald', art: 'warp_drive', hp: [40, 44],
    moves: { fold: { n: 'Fold Space', phase: true, atk: 13 }, rift: { n: 'Rift Tear', atk: 7, x: 3 } },
    pattern: ['fold', 'rift'] },
  singularity_wyrm: { n: 'Singularity Wyrm', art: 'gravity_well', hp: [120, 124], elite: true,
    moves: { crush: { n: 'Event Crush', atk: 27 }, pull: { n: 'Pull', atk: 11, pdebuff: { stasis: 2 } }, devour: { n: 'Devour Light', atk: 8, x: 3 } },
    pattern: ['pull', 'crush', 'devour'] },
  first_warden: { n: 'The First Warden', art: 'first_warden', hp: [250, 250], boss: true, coopHp: 2.0, plating: 5,
    lore: 'The gods built it to protect the universe. It studied every threat the universe had ever faced, and the longest entry in its list was the gods themselves.',
    moves: {
      starfall: { n: 'Starfall', atk: 8, x: 4 },
      judgment: { n: 'Judgment of the Gods', atk: 36, special: true },
      unmake: { n: 'Unmaking', fx: 'unmake', atk: 8, special: true },
      ward: { n: 'Primordial Ward', atk: 10, guard: 22 },
    },
    pattern: ['starfall', 'unmake', 'ward', 'judgment'],
    pattern2: ['starfall', 'judgment', 'unmake', 'starfall', 'ward'] },
};

/* ---------- Biomes ---------- */
G.BIOMES = [
  { id: 'rootlands', n: 'The Rootlands', sub: 'Where life first took root', tier: 1,
    art: 'elder_treant', a: '#7cf2b0', b: '#173a2a', glow: 'rgba(124,242,176,.35)',
    lore: 'A tangle of worldtrees grown so large they drift between stars, trailing roots like comet tails. Something hollow walks among them.',
    res: ['heartwood', 'lumen_sap'], trophy: 'thrall_bark', key: 'heartwood_core', boss: 'rootwarden', summon: 3,
    groups: [['bramble_thrall'], ['emberbark', 'emberbark'], ['bramble_thrall', 'emberbark'], ['bramble_thrall']],
    elites: [['elder_treant']] },
  { id: 'stormcrown', n: 'Stormcrown Nebula', sub: 'The sky that never stops screaming', tier: 2,
    art: 'gryffion', a: '#9fd8ff', b: '#13263f', glow: 'rgba(120,200,255,.35)', requires: 'heartwood_core',
    lore: 'A nebula wound tight with lightning. Ships do not sail here so much as get thrown.',
    res: ['storm_glass', 'ion_crystal'], trophy: 'ion_feather', key: 'thunder_talon', boss: 'gryffion', summon: 3,
    groups: [['static_wisp', 'static_wisp'], ['tempest_raptor'], ['static_wisp', 'tempest_raptor'], ['tempest_raptor', 'static_wisp']],
    elites: [['stormcaller']] },
  { id: 'derelict', n: 'The Derelict Reach', sub: 'Graveyard of thinking machines', tier: 3,
    art: 'skull_circuit', a: '#38e0c8', b: '#0f2426', glow: 'rgba(56,224,200,.32)', requires: 'thunder_talon',
    lore: 'Hulks of a machine civilization that tried to calculate the gods. The math is still running.',
    res: ['scrap_alloy', 'plasma_cell'], trophy: 'cortex_chip', key: 'void_lens', boss: 'sentinel', summon: 3,
    groups: [['circuit_revenant'], ['molten_skull', 'ghost_protocol'], ['ghost_protocol', 'circuit_revenant'], ['molten_skull', 'molten_skull']],
    elites: [['gilded_husk']] },
  { id: 'crimson', n: 'The Crimson Deep', sub: 'A sea of thought with teeth', tier: 4,
    art: 'boss_worldmind', a: '#ff4d7e', b: '#2a0f22', glow: 'rgba(255,77,126,.33)', requires: 'void_lens',
    lore: 'Here the void is not empty. It is full of something that dreams, and the dreams bite.',
    res: ['crimson_ichor', 'dream_silk'], trophy: 'psy_pearl', key: 'worldmind_eye', boss: 'worldmind', summon: 3,
    groups: [['ichor_stalker'], ['starspawn', 'psy_prism'], ['psy_prism', 'ichor_stalker'], ['starspawn', 'starspawn']],
    elites: [['drowned_choir']] },
  { id: 'firmament', n: 'The Shattered Firmament', sub: 'Ruins of the Pantheon itself', tier: 5,
    art: 'first_warden', a: '#e8c27a', b: '#24190c', glow: 'rgba(232,194,122,.35)', requires: 'worldmind_eye',
    lore: 'The floor of heaven, cracked open. Thrones lie empty. One guardian still stands its post.',
    res: ['starsteel', 'aether_flame'], trophy: 'god_ash', key: 'warden_crown', boss: 'first_warden', summon: 3,
    groups: [['iron_paladin'], ['exarch', 'void_herald'], ['void_herald', 'iron_paladin'], ['exarch', 'iron_paladin']],
    elites: [['singularity_wyrm']] },
];

/* ---------- Sanctum structures (build pieces) ---------- */
G.STRUCTURES = {
  heartwood_loom:   { n: 'Heartwood Loom', tier: 1, cost: { heartwood: 5, lumen_sap: 3 },
    d: 'Unlocks Tier I forge recipes and card Tempering. +4 maximum Hull.' },
  sap_cistern:      { n: 'Sap Cistern', tier: 1, cost: { heartwood: 3, lumen_sap: 4, thrall_bark: 1 },
    d: '+3 Supply on every expedition.' },
  storm_anvil:      { n: 'Storm Anvil', tier: 2, cost: { storm_glass: 5, ion_crystal: 4, heartwood: 3 },
    d: 'Unlocks Tier II forge recipes. +1 gear slot.' },
  salvage_foundry:  { n: 'Salvage Foundry', tier: 3, cost: { scrap_alloy: 6, plasma_cell: 4, storm_glass: 2 },
    d: 'Unlocks Tier III forge recipes. +4 maximum Hull.' },
  dream_observatory:{ n: 'Dream Observatory', tier: 4, cost: { dream_silk: 5, crimson_ichor: 4, scrap_alloy: 3 },
    d: 'Unlocks Tier IV forge recipes. Reveals 3 sectors at the start of every expedition.' },
  godforge:         { n: 'The Godforge', tier: 5, cost: { starsteel: 6, aether_flame: 4, dream_silk: 3 },
    d: 'Unlocks Tier V forge recipes. +1 gear slot.' },
};
G.TIER_STRUCT = { 1: 'heartwood_loom', 2: 'storm_anvil', 3: 'salvage_foundry', 4: 'dream_observatory', 5: 'godforge' };

/* ---------- Forge recipes ---------- */
G.RECIPES = [
  // Tier I
  { kind: 'card', id: 'thornlance',     tier: 1, cost: { heartwood: 3, thrall_bark: 1 } },
  { kind: 'card', id: 'sap_ward',       tier: 1, cost: { lumen_sap: 3 } },
  { kind: 'card', id: 'targeting_scan', tier: 1, cost: { lumen_sap: 2, heartwood: 1 } },
  { kind: 'gear', id: 'nanite_repair',  tier: 1, cost: { lumen_sap: 4, heartwood: 3 } },
  { kind: 'gear', id: 'adaptive_plating', tier: 1, cost: { heartwood: 5, thrall_bark: 2 } },
  { kind: 'card', id: 'aegis_tether',   tier: 1, cost: { heartwood: 2, lumen_sap: 2 }, coop: true },
  { kind: 'gear', id: 'sap_condenser',  tier: 1, cost: { lumen_sap: 3, thrall_bark: 1 } },
  // Tier II
  { kind: 'card', id: 'ion_pulse',      tier: 2, cost: { storm_glass: 2, ion_crystal: 1 } },
  { kind: 'card', id: 'arc_repeater',   tier: 2, cost: { ion_crystal: 3, ion_feather: 1 } },
  { kind: 'card', id: 'emp_wave',       tier: 2, cost: { storm_glass: 3 } },
  { kind: 'card', id: 'gravity_well',   tier: 2, cost: { storm_glass: 2, ion_crystal: 2, ion_feather: 1 } },
  { kind: 'card', id: 'overclock',      tier: 2, cost: { ion_crystal: 2 } },
  { kind: 'card', id: 'emergency_vent', tier: 2, cost: { storm_glass: 2, lumen_sap: 2 } },
  { kind: 'card', id: 'rally_beacon',   tier: 2, cost: { ion_crystal: 2, storm_glass: 1 }, coop: true },
  { kind: 'gear', id: 'targeting_system', tier: 2, cost: { storm_glass: 4, ion_feather: 2 } },
  { kind: 'gear', id: 'ion_thrusters',  tier: 2, cost: { ion_crystal: 4, storm_glass: 2 } },
  { kind: 'gear', id: 'shield_booster', tier: 2, cost: { storm_glass: 3, heartwood: 3 } },
  { kind: 'gear', id: 'warp_overcharge', tier: 2, cost: { ion_crystal: 3, ion_feather: 1 } },
  // Tier III
  { kind: 'card', id: 'neutron_blaster', tier: 3, cost: { scrap_alloy: 3, plasma_cell: 1 } },
  { kind: 'card', id: 'quantum_bomb',   tier: 3, cost: { plasma_cell: 3, cortex_chip: 1 } },
  { kind: 'card', id: 'salvo_protocol', tier: 3, cost: { scrap_alloy: 3, plasma_cell: 2 } },
  { kind: 'card', id: 'plasma_torpedo', tier: 3, cost: { plasma_cell: 2, scrap_alloy: 1 } },
  { kind: 'card', id: 'purge_protocol', tier: 3, cost: { scrap_alloy: 2 } },
  { kind: 'card', id: 'bulwark_matrix', tier: 3, cost: { scrap_alloy: 4, cortex_chip: 1 } },
  { kind: 'card', id: 'lifebind',       tier: 3, cost: { plasma_cell: 2, lumen_sap: 2 }, coop: true },
  { kind: 'gear', id: 'graviton_repulsor', tier: 3, cost: { scrap_alloy: 5, cortex_chip: 2 } },
  { kind: 'gear', id: 'disruptor_field', tier: 3, cost: { plasma_cell: 4, scrap_alloy: 2 } },
  { kind: 'gear', id: 'energy_absorption', tier: 3, cost: { plasma_cell: 3, cortex_chip: 2 } },
  { kind: 'gear', id: 'quantum_shield', tier: 3, cost: { scrap_alloy: 4, plasma_cell: 3, cortex_chip: 1 } },
  // Tier IV
  { kind: 'card', id: 'warp_drive',     tier: 4, cost: { dream_silk: 2, crimson_ichor: 1 } },
  { kind: 'card', id: 'psy_lash',       tier: 4, cost: { dream_silk: 3, psy_pearl: 1 } },
  { kind: 'card', id: 'ichor_siphon',   tier: 4, cost: { crimson_ichor: 3 } },
  { kind: 'card', id: 'mindwall',       tier: 4, cost: { dream_silk: 3, crimson_ichor: 2 } },
  { kind: 'card', id: 'fates_edge',     tier: 4, cost: { psy_pearl: 2, dream_silk: 2 } },
  { kind: 'card', id: 'twin_fates',     tier: 4, cost: { dream_silk: 2, psy_pearl: 1 }, coop: true },
  { kind: 'gear', id: 'plasma_lance',   tier: 4, cost: { crimson_ichor: 5, psy_pearl: 2 } },
  { kind: 'gear', id: 'resonance_amp',  tier: 4, cost: { crimson_ichor: 3, psy_pearl: 2 } },
  { kind: 'gear', id: 'phase_cloak',    tier: 4, cost: { dream_silk: 4, psy_pearl: 1 } },
  { kind: 'gear', id: 'dampening_field', tier: 4, cost: { dream_silk: 3, crimson_ichor: 3 } },
  // Tier V
  { kind: 'card', id: 'starfall_edict', tier: 5, cost: { starsteel: 3, god_ash: 1 } },
  { kind: 'card', id: 'godspark_lance', tier: 5, cost: { starsteel: 2, aether_flame: 2 } },
  { kind: 'card', id: 'firmament_aegis', tier: 5, cost: { starsteel: 3, aether_flame: 2 } },
  { kind: 'gear', id: 'tractor_beam',   tier: 5, cost: { starsteel: 5, god_ash: 2 } },
  { kind: 'gear', id: 'phase_disruptor', tier: 5, cost: { aether_flame: 4, starsteel: 3 } },
  { kind: 'gear', id: 'pantheon_sigil', tier: 5, cost: { god_ash: 3, aether_flame: 3, starsteel: 3 } },
];
/* Temper (upgrade) cost by card tier */
G.TEMPER_COST = {
  0: { heartwood: 2, lumen_sap: 1 }, 1: { heartwood: 2, lumen_sap: 1 }, 2: { storm_glass: 2, ion_crystal: 1 },
  3: { scrap_alloy: 2, plasma_cell: 1 }, 4: { crimson_ichor: 2, dream_silk: 1 }, 5: { starsteel: 2, aether_flame: 1 },
};

/* ---------- Anomaly events ---------- */
G.EVENTS = [
  { id: 'lifepod', n: 'Derelict Lifepod', art: 'over_encumbered',
    text: 'A lifepod tumbles past, its hatch sealed with someone else\'s sigil. Something inside is heavy, and humming.',
    opts: [
      { t: 'Crack it open', d: 'Choose a Loot card. Add Over Encumbered to your deck.', fx: 'lifepod' },
      { t: 'Let it drift', d: 'Nothing happens.', fx: 'none' } ] },
  { id: 'whisper', n: 'The Whispering Nebula', art: 'locked_in_stasis',
    text: 'The gas here speaks in the voice of your patron, though your patron swears it is not them.',
    opts: [
      { t: 'Listen closely', d: 'Temper a random card. Take 6 damage.', fx: 'whisper' },
      { t: 'Close the vents', d: 'Gain 1 Supply.', fx: 'supply1' } ] },
  { id: 'eddy', n: 'Gravity Eddy', art: 'gravity_well',
    text: 'A slow spiral of bent space. Ride it and you could slingshot deep into the sector. Or into a rock.',
    opts: [
      { t: 'Ride the eddy', d: 'Gain 3 Supply. Take 5 damage.', fx: 'eddy' },
      { t: 'Hold steady', d: 'Gain 1 Supply.', fx: 'supply1' } ] },
  { id: 'hoard', n: 'A Cursed Hoard', art: 'coin_drop',
    text: 'Shards spill from a cracked vault, warm to the touch. Coins should not be warm.',
    opts: [
      { t: 'Take it all', d: 'Gain 14 Aether Shards. Add Coin Drop to your deck.', fx: 'hoard' },
      { t: 'Take a handful', d: 'Gain 4 Aether Shards.', fx: 'hoardsmall' } ] },
  { id: 'echo', n: 'Echo of the Pantheon', art: 'yggdras_ember',
    text: 'For one breath, a god who is not yours looks at you. It seems almost kind.',
    opts: [
      { t: 'Accept its blessing', d: 'Repair 12 Hull.', fx: 'heal12' },
      { t: 'Ask for strength', d: '+3 maximum Hull for this expedition and repair 3.', fx: 'maxhull' } ] },
  { id: 'fallenstar', n: 'A Fallen Star', art: 'quantum_bomb',
    text: 'A star the size of a house, cooling in the dark. Its core is worth a fortune, if you can get to it.',
    opts: [
      { t: 'Mine the core', d: 'Roll a d20. 9+: gain 4 resources. Lower: take 8 damage.', fx: 'star' },
      { t: 'Leave it', d: 'Nothing happens.', fx: 'none' } ] },
  { id: 'codex', n: 'Burning Codex Fragment', art: 'god_of_knowledge',
    text: 'A single page, still on fire after a thousand years. You could feed it something you no longer need.',
    opts: [
      { t: 'Feed it a card', d: 'Remove a card from your deck.', fx: 'remove' },
      { t: 'Read it', d: 'Gain 1 Supply. Gain 3 Aether Shards.', fx: 'read' } ] },
  { id: 'pact', n: 'The Hollow Bargain', art: 'god_of_death',
    text: 'A voice offers you power in exchange for your health. It does not specify whose.',
    opts: [
      { t: 'Shake on it', d: 'Lose 8 Hull. Choose a Loot card.', fx: 'pact' },
      { t: 'Decline', d: 'Nothing happens.', fx: 'none' } ] },
];
