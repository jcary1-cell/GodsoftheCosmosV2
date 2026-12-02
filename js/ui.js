/* =========================================================
   GODS OF THE COSMOS — UI
   ========================================================= */
(function () {
  const U = G.UI = {};
  const $ = s => document.querySelector(s);
  const ART = id => `assets/art/${id}.jpg`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V'];

  U.screen = 'title'; U.tab = 'map'; U.sel = 0; U.targeting = null; U.ap = 0;
  U.draft = { mode: 'solo', picks: [] };
  U.newUids = new Set(); U.logLines = []; U.acting = null; U.shakes = {};
  U.mfn = {};

  /* ---------- icons ---------- */
  const I = {
    sword: '<path d="M14.5 3.5 20.5 3.5 20.5 9.5 10 20 7.5 17.5 4 21 3 20 6.5 16.5 4 14Z" fill="currentColor"/>',
    shield: '<path d="M12 2 20 5v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z" fill="currentColor"/>',
    heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="currentColor"/>',
    up: '<path d="M12 3 20 12h-5v9H9v-9H4z" fill="currentColor"/>',
    card: '<rect x="5" y="3" width="12" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8" y="6" width="12" height="15" rx="2" fill="currentColor"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
    spiral: '<path d="M12 12a2 2 0 1 1 2-2 4 4 0 1 1-4-4 6 6 0 1 1-6 6 8 8 0 1 1 8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="currentColor"/>',
    skull: '<path d="M12 2a8 8 0 0 0-8 8c0 3 1.5 5 3 6v3h2v-2h2v2h2v-2h2v2h2v-3c1.5-1 3-3 3-6a8 8 0 0 0-8-8zM8.5 13a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm7 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" fill="currentColor"/>',
    swords: '<path d="M3 3h4l9 9-2 2-9-9zM21 3h-4l-9 9 2 2 9-9zM5 17l2 2-2 2-2-2zM19 17l-2 2 2 2 2-2zM8 14l2 2-3 3-2-2zM16 14l-2 2 3 3 2-2z" fill="currentColor"/>',
    crown: '<path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z" fill="currentColor"/>',
    crate: '<path d="M12 2 21 6.5v11L12 22l-9-4.5v-11z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 6.5 12 11l9-4.5M12 11v11" fill="none" stroke="currentColor" stroke-width="2"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6l3.5 6L12 18l-3.5-6z" fill="currentColor"/>',
    leaf: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l9-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    scales: '<path d="M12 3v18M6 21h12M4 7h16M6 7l-3 7h6zM18 7l-3 7h6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    altar: '<path d="M8 21V9l4-6 4 6v12zM4 21h16" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="11" r="2" fill="currentColor"/>',
    ship: '<path d="M12 2l4 9-4 11-4-11z M4 14l4-3v6zM20 14l-4-3v6z" fill="currentColor"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
    die: '<rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/><circle cx="16" cy="16" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/>',
    gear: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 5v-2l-2.3-.6a7 7 0 0 0-.8-1.9l1.2-2-1.4-1.4-2 1.2a7 7 0 0 0-1.9-.8L13 3h-2l-.6 2.3a7 7 0 0 0-1.9.8l-2-1.2L5.1 6.3l1.2 2a7 7 0 0 0-.8 1.9L3 11v2l2.3.6c.2.7.5 1.3.8 1.9l-1.2 2 1.4 1.4 2-1.2c.6.4 1.2.6 1.9.8L11 21h2l.6-2.3c.7-.2 1.3-.5 1.9-.8l2 1.2 1.4-1.4-1.2-2c.4-.6.6-1.2.8-1.9z" fill="currentColor"/>',
    users: '<circle cx="8.5" cy="8" r="3.5" fill="currentColor"/><circle cx="16.5" cy="9" r="3" fill="currentColor" opacity=".7"/><path d="M2 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6zM14 20c0-2 .8-3.7 2.2-4.8 3 .1 5.8 2 5.8 4.8z" fill="currentColor"/>',
  };
  const ico = (k, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[k] || ''}</svg>`;
  U.ico = ico;

  const SHAPES = {
    hex: '<path d="M12 2 20.7 7v10L12 22l-8.7-5V7z"/>',
    drop: '<path d="M12 2c3 5 7 8.5 7 12.5A7 7 0 0 1 5 14.5C5 10.5 9 7 12 2z"/>',
    diamond: '<path d="M12 2l8 10-8 10-8-10z"/>',
    shard: '<path d="M14 2l5 7-7 13-7-9 5-8z"/>',
    coin: '<circle cx="12" cy="12" r="9"/>',
  };
  U.res = (k, size = 18) => {
    const r = G.RES[k]; if (!r) return '';
    return `<svg class="res-ico" width="${size}" height="${size}" viewBox="0 0 24 24" style="color:${r.c}" aria-hidden="true">
      <g fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.6">${SHAPES[r.shape]}</g>
      <g fill="currentColor" transform="translate(12 12) scale(.42) translate(-12 -12)">${SHAPES[r.shape]}</g></svg>`;
  };
  const resList = (obj, cls = '') => Object.entries(obj).filter(([, v]) => v > 0)
    .map(([k, v]) => `<span class="res-pill ${cls}" data-tip="${esc(G.RES[k].n)}">${U.res(k)}<b>${v}</b></span>`).join('');
  const costList = (cost) => Object.entries(cost).map(([k, v]) => {
    const have = k === 'shards' ? G.S.shards : (G.S.vault[k] || 0);
    return `<span class="res-pill ${have >= v ? '' : 'short'}" data-tip="${esc(G.RES[k].n)} — you have ${have}">${U.res(k)}<b>${v}</b></span>`;
  }).join('');

  /* ---------- player identity ---------- */
  const pName = i => G.patronOf(i).n;
  const pFace = (i, cls = '') => `<span class="pface ${cls}" style="background-image:url(${ART(G.patronOf(i).art)});--pc:${G.patronOf(i).color}"></span>`;

  /* ---------- card text ---------- */
  const SN = s => G.STATUS[s] ? G.STATUS[s].n : s;
  const kw = (s) => `<span class="kw" data-tip="${esc(G.STATUS[s] ? G.STATUS[s].d : '')}">${SN(s)}</span>`;
  const ALLY = '<span class="ally">Ally</span>';
  U.opText = (o) => {
    const who = o.ally ? `${ALLY} ` : '';
    switch (o.op) {
      case 'dmg': return `Deal <b>${o.n}</b>${o.x > 1 ? ` ×${o.x}` : ''}${o.all ? ' to ALL enemies' : ''}${o.pierce ? ', ignoring Guard' : ''}.`;
      case 'splash': return `Deal <b>${o.n}</b> to all other enemies.`;
      case 'self': return `Take ${o.n} recoil.`;
      case 'block': return o.ally ? `${ALLY} gains <b>${o.n}</b> Shield.` : `Gain <b>${o.n}</b> Shield.`;
      case 'heal': return o.ally ? `${ALLY} repairs <b>${o.n}</b> Hull, or is revived if down.` : `Repair <b>${o.n}</b> Hull.`;
      case 'draw': return o.ally ? `${ALLY} draws ${o.n}.` : `Draw ${o.n}.`;
      case 'energy': return o.ally ? `${ALLY} gains <b>${o.n}</b> Aether.` : `Gain <b>${o.n}</b> Aether.`;
      case 'st': return `Apply ${kw(o.s)}${['stun', 'blind', 'paralyze', 'disable'].includes(o.s) ? '' : ' ' + o.n}${o.all ? ' to ALL enemies' : ''}.`;
      case 'buff':
        if (o.s === 'field') return `${who}${kw('field')} ${o.n} for ${o.t} turn${o.t > 1 ? 's' : ''}.`;
        if (o.s === 'fate') return o.ally ? `${ALLY}'s next roll <b>+${o.n}</b>.` : `Next roll <b>+${o.n}</b>.`;
        if (o.s === 'allsix') return `Every roll this turn is a <b>6</b>.`;
        if (o.s === 'empower') return `Weapons deal <b>+${o.n}</b> this combat.`;
        if (o.s === 'thorns') return `${kw('thorns')} ${o.n} this turn.`;
        if (o.s === 'invuln') return `Become ${kw('invuln')} this turn.`;
        if (o.s === 'reactor') return `+${o.n} Aether every turn this combat.`;
        return `${who}Gain ${kw(o.s)} ${o.n}.`;
      case 'cleanse': return `Cleanse your debuffs.`;
      case 'purge': return `Purge every Hazard in your hand. Draw 1 for each.`;
      case 'free': return `Your next card costs 0.`;
    }
    return '';
  };
  U.opsText = ops => ops.map(U.opText).join(' ');

  const TYPE_LABEL = { weapon: 'Weapon', tactic: 'Tactic', hazard: 'Hazard', loot: 'Loot', divine: 'Divine' };
  U.card = (inst, opt = {}) => {
    const d = G.CARDS[inst.id]; if (!d) return '';
    const up = !!inst.up, t = d.t, roll = G.isRoll(d);
    const cost = t === 'hazard' ? null : (opt.free ? 0 : G.cardCost(inst));
    let body;
    if (t === 'hazard') body = `<p class="c-text">${esc(d.text)}</p><p class="c-purge">Purge for 1 Aether.</p>`;
    else if (roll) {
      body = `<div class="c-roll lo ${opt.hl === 'p' ? 'hl' : ''}"><span class="rng">1–3</span><span class="txt">${U.opsText(G.upOps(d.p, up))}</span></div>
              <div class="c-roll hi ${opt.hl === 's' ? 'hl' : ''}"><span class="rng">4–6</span><span class="txt"><em>${esc(d.sn)}.</em> ${U.opsText(G.upOps(d.s, up))}</span></div>`;
    } else body = `<p class="c-text">${U.opsText(G.upOps(d.fx, up))}</p>`;
    const tierTxt = t === 'loot' ? 'Relic' : t === 'divine' ? 'Patron' : d.coop ? 'Co-op' : (d.tier ? 'Tier ' + ROMAN[d.tier] : 'Standard');
    const hue = d.hue ? `filter:hue-rotate(${d.hue}deg) saturate(1.15);` : '';
    return `<div class="card t-${t} ${roll ? 'is-roll' : ''} ${up ? 'up' : ''} ${d.coop ? 'is-coop' : ''} ${opt.cls || ''}" ${opt.attrs || ''} data-uid="${inst.u || ''}">
      <div class="c-inner">
        <div class="c-art" style="background-image:url(${ART(d.art)});${hue}"></div>
        <div class="c-sheen"></div>
        ${cost !== null ? `<div class="c-cost">${cost}</div>` : `<div class="c-cost haz">−</div>`}
        ${roll ? `<div class="c-die" data-tip="Fate Die: roll a d6 when played">${ico('die')}</div>` : d.coop ? `<div class="c-die" data-tip="Co-op card: helps your ally">${ico('users')}</div>` : ''}
        <div class="c-head"><div class="c-type">${TYPE_LABEL[t]} · ${tierTxt}</div><div class="c-name">${esc(d.n)}${up ? '<sup>+</sup>' : ''}</div></div>
        <div class="c-body">${body}${d.exhaust ? '<p class="c-ex">Exhaust</p>' : ''}</div>
      </div></div>`;
  };

  /* ---------- tooltip ---------- */
  const tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip);
  document.addEventListener('mouseover', e => {
    const el = e.target.closest('[data-tip]');
    if (!el || !el.dataset.tip) { tip.classList.remove('on'); return; }
    tip.innerHTML = el.dataset.tip; tip.classList.add('on');
    const r = el.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = r.left + r.width / 2 - tw / 2, y = r.top - th - 10;
    if (y < 8) y = r.bottom + 10;
    x = Math.max(8, Math.min(innerWidth - tw - 8, x));
    tip.style.transform = `translate(${x}px,${y}px)`;
  });

  /* ---------- toasts / log / floats ---------- */
  U.toast = (txt, kind = '') => {
    const box = $('#toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = txt; box.appendChild(t);
    setTimeout(() => t.classList.add('out'), kind === 'big' ? 2600 : 1900);
    setTimeout(() => t.remove(), kind === 'big' ? 3200 : 2500);
  };
  U.log = (txt) => { U.logLines.push(txt); if (U.logLines.length > 80) U.logLines.shift(); const el = $('#clog-list'); if (el) { el.innerHTML = logHTML(); el.scrollTop = 1e6; } };
  const logHTML = () => U.logLines.slice(-30).map(l => `<li>${esc(l)}</li>`).join('');
  U.float = (fid, txt, kind) => {
    const el = document.querySelector(`[data-fid="${fid}"]`); if (!el) return;
    const r = el.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'float f-' + kind; f.textContent = txt;
    const jitter = (Math.random() - .5) * 60;
    f.style.left = (r.left + r.width / 2 + jitter) + 'px'; f.style.top = (r.top + r.height * .35) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1400);
  };
  U.shake = fid => { U.shakes[fid] = Date.now(); const el = document.querySelector(`[data-fid="${fid}"]`); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } };
  U.markNew = uids => uids.forEach(u => U.newUids.add(u));
  U.setActing = (i, on) => { U.acting = on ? i : null; document.querySelectorAll('.enemy').forEach(el => el.classList.toggle('acting', on && +el.dataset.ei === i)); };
  U.banner = (i, name, special) => U.float('e' + i, name, special ? 'move special' : 'move');

  /* co-op turn handoff */
  U.handoff = (i) => new Promise(res => {
    const ov = $('#dice'); const P = G.patronOf(i);
    ov.className = 'dice-ov on handoff';
    ov.innerHTML = `<div class="ho" style="--pc:${P.color}"><div class="ho-art" style="background-image:url(${ART(P.art)})"></div>
      <div class="ho-txt"><small>Player ${i + 1} · Turn ${G.S.combat.turn}</small><b>${P.n}'s turn</b><span>Pass the controls.</span></div></div>`;
    setTimeout(() => { ov.className = 'dice-ov'; ov.innerHTML = ''; res(); }, G.fast ? 450 : 1250);
  });

  /* ---------- dice ---------- */
  const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const dieFace = v => `<div class="die-face">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(p => `<i class="${PIPS[v].includes(p) ? 'on' : ''}"></i>`).join('')}</div>`;
  U.dieFace = dieFace;
  U.showRoll = (r, d, branch, fear) => new Promise(res => {
    const ov = $('#dice'); ov.className = 'dice-ov on';
    const label = fear ? 'Fear Factor — miss' : branch === 'p' ? `1–3 · Primary` : `4–6 · ${esc(d.sn)}`;
    ov.innerHTML = `<div class="die-wrap"><div class="die tumbling">${dieFace(G.d6())}</div></div>
      <div class="roll-read"><div class="rr-card">${esc(d.n)}</div><div class="rr-math"></div><div class="rr-out ${fear ? 'fear' : branch}">${label}</div></div>`;
    const die = ov.querySelector('.die');
    let n = 0; const iv = setInterval(() => { die.innerHTML = dieFace(G.d6()); if (++n > 7) { clearInterval(iv); die.innerHTML = dieFace(r.val); die.classList.remove('tumbling'); die.classList.add('landed', branch === 'p' ? 'lo' : 'hi'); ov.querySelector('.rr-math').innerHTML = r.parts && r.parts.length ? `Rolled ${r.raw} ${r.parts.map(esc).join(' ')} = <b>${r.val}</b>` : `Rolled <b>${r.val}</b>`; ov.classList.add('settled'); } }, G.fast ? 30 : 70);
    setTimeout(() => { ov.className = 'dice-ov'; res(); }, G.fast ? 650 : 1500);
  });
  U.showD20 = (r, title, text) => new Promise(res => {
    const ov = $('#dice'); ov.className = 'dice-ov on d20';
    ov.innerHTML = `<div class="die-wrap"><div class="d20 tumbling"><span>${G.d20()}</span></div></div>
      <div class="roll-read"><div class="rr-card">${esc(title)}</div><div class="rr-math">d20${G.coop() && G.S.combat ? ' · ' + esc(pName(G.pi)) : ''}</div><div class="rr-out">${esc(text)}</div></div>`;
    const die = ov.querySelector('.d20');
    let n = 0; const iv = setInterval(() => { die.innerHTML = `<span>${G.d20()}</span>`; if (++n > 9) { clearInterval(iv); die.innerHTML = `<span>${r}</span>`; die.classList.remove('tumbling'); die.classList.add('landed'); ov.classList.add('settled'); } }, G.fast ? 30 : 60);
    setTimeout(() => { ov.className = 'dice-ov'; res(); }, G.fast ? 900 : 2200);
  });

  /* ---------- modal ---------- */
  U.modal = (html, cls = '') => {
    const m = $('#modal'); m.className = 'modal on ' + cls;
    m.innerHTML = `<div class="modal-scrim"></div><div class="modal-box">${html}</div>`;
  };
  U.closeModal = () => { const m = $('#modal'); m.className = 'modal'; m.innerHTML = ''; U.mfn = {}; };
  const mbtn = (label, fn, cls = '', dis = false) => { const k = 'k' + Math.random().toString(36).slice(2, 8); U.mfn[k] = fn; return `<button class="btn ${cls}" data-act="m" data-k="${k}" ${dis ? 'disabled' : ''}>${label}</button>`; };
  const mclick = (fn) => { const k = 'k' + Math.random().toString(36).slice(2, 8); U.mfn[k] = fn; return `data-act="m" data-k="${k}"`; };

  /* cards can come from either player's deck; tag the owner in co-op */
  const ownerTag = c => { if (!G.coop() || !c.u) return ''; const o = G.ownerOf(c.u); return o < 0 ? '' : `<div class="owner-tag">${pFace(o, 'sm')}${esc(pName(o))}</div>`; };
  U.pickCard = ({ title, sub = '', cards, onPick, skip = 'Skip', cls = '', who = null }) => {
    U.modal(`<div class="pick ${cls}">${who !== null && G.coop() ? `<div class="pick-who" style="--pc:${G.patronOf(who).color}">${pFace(who, 'lg')}<span>Player ${who + 1}</span></div>` : ''}<h2 class="m-title">${title}</h2>${sub ? `<p class="m-sub">${sub}</p>` : ''}
      <div class="pick-row">${cards.map(c => `<div class="pick-slot" ${mclick(() => { U.closeModal(); onPick(c); })}>${U.card(c)}${ownerTag(c)}</div>`).join('')}</div>
      ${skip ? `<div class="m-actions">${mbtn(skip, () => { U.closeModal(); onPick(null); }, 'ghost')}</div>` : ''}</div>`, 'wide');
  };
  U.confirm = (title, text, yes, onYes) => {
    U.modal(`<h2 class="m-title">${title}</h2><p class="m-sub">${text}</p><div class="m-actions">${mbtn('Cancel', U.closeModal, 'ghost')}${mbtn(yes, () => { U.closeModal(); onYes(); }, 'gold')}</div>`);
  };
  /* choose which player gets something (instant in solo) */
  U.choosePlayer = (title, sub, cb) => {
    if (!G.coop()) return cb(0);
    U.modal(`<h2 class="m-title">${title}</h2>${sub ? `<p class="m-sub">${sub}</p>` : ''}
      <div class="who-row">${G.S.players.map((p, i) => `<button class="who" ${mclick(() => { U.closeModal(); cb(i); })} style="--pc:${G.PATRONS[p.patron].color}">${pFace(i, 'xl')}<small>Player ${i + 1}</small><b>${esc(pName(i))}</b><span>${p.deck.length} cards</span></button>`).join('')}</div>
      <div class="m-actions">${mbtn('Cancel', U.closeModal, 'ghost')}</div>`);
  };
  const giveCard = (id, after, title) => U.choosePlayer(title || `Who takes ${G.CARDS[id].n}?`, '', i => { G.S.players[i].deck.push(G.mkCard(id)); G.save(); U.toast(`${G.CARDS[id].n} added to ${G.coop() ? pName(i) + "'s" : 'your'} deck`); if (after) after(i); });

  /* =========================================================
     RENDER
     ========================================================= */
  U.go = (screen) => { U.screen = screen; U.targeting = null; U.render(); window.scrollTo(0, 0); };
  U.render = () => {
    const S = G.S;
    if (S && S.combat && U.screen !== 'title') U.screen = 'combat';
    const app = $('#app');
    let theme = null;
    if (U.screen === 'combat' || U.screen === 'expedition') theme = G.BIOMES[S.exp.b];
    if (U.screen === 'sanctum') theme = G.BIOMES[U.sel];
    const root = document.documentElement;
    if (theme) { root.style.setProperty('--a', theme.a); root.style.setProperty('--b', theme.b); root.style.setProperty('--glow', theme.glow); }
    else { root.style.setProperty('--a', '#e8c27a'); root.style.setProperty('--b', '#1a1230'); root.style.setProperty('--glow', 'rgba(160,120,255,.3)'); }
    app.innerHTML = ({ title: renderTitle, patron: renderPatron, sanctum: renderSanctum, expedition: renderExpedition, combat: renderCombat })[U.screen]();
    app.dataset.screen = U.screen;
    if (window.Music) {
      const C = S && S.combat, inRealm = S && S.exp && (U.screen === 'combat' || U.screen === 'expedition');
      Music.place(app.querySelector('.music-slot'));
      Music.set(inRealm ? 'realm' + S.exp.b : 'sanctum', C && U.screen === 'combat' ? (C.kind === 'boss' ? 'boss' : 'fight') : 'calm');
    }
    if (U.screen === 'combat') {
      U.newUids.clear();
      const cl = $('#clog-list'); if (cl) cl.scrollTop = 1e6;
      const hand = $('.hand');
      if (hand) { const C = G.S.combat, n = C.ps[C.active].hand.length, cw = parseFloat(getComputedStyle(hand.querySelector('.card') || hand).getPropertyValue('--cw')) || 168; hand.style.setProperty('--sp', Math.min(cw * .8, (hand.clientWidth - cw - 10) / Math.max(1, n - 1)) + 'px'); }
      const now = Date.now();
      Object.entries(U.shakes).forEach(([fid, t]) => { if (now - t < 350) { const el = document.querySelector(`[data-fid="${fid}"]`); if (el) el.classList.add('shake'); } });
    }
  };

  /* ---------- TITLE ---------- */
  function renderTitle() {
    const has = G.hasSave();
    return `<section class="title-screen">
      <div class="triptych">
        <div class="tp" style="background-image:url(${ART('god_of_death')})"></div>
        <div class="tp mid" style="background-image:url(${ART('yggdras')})"></div>
        <div class="tp" style="background-image:url(${ART('god_of_knowledge')})"></div>
      </div>
      <div class="title-veil"></div>
      <div class="title-block">
        <div class="t-eyebrow"><span></span>A deck-building odyssey through the broken heavens<span></span></div>
        <h1 class="t-logo"><span class="t-small">Gods of the</span><span class="t-big">COSMOS</span></h1>
        <p class="t-lede">The Pantheon has gone quiet. Five realms, five guardians, one ship, or two. Draw, build, roll the Fate Die, and climb.</p>
        <div class="t-actions">
          ${has ? `<button class="btn gold xl" data-act="continue">Continue the Ascent</button>` : ''}
          <button class="btn ${has ? 'ghost' : 'gold xl'}" data-act="newgame">${has ? 'New Ascent' : 'Begin the Ascent'}</button>
        </div>
      </div>
      <div class="t-foot">v1.1 · solo or two-player co-op on one screen · progress saves in this browser</div>
    </section>`;
  }

  /* ---------- PATRON DRAFT ---------- */
  function renderPatron() {
    const D = U.draft, need = D.mode === 'coop' ? 2 : 1, k = D.picks.length;
    const heading = D.mode === 'coop' ? `Player ${k + 1}, choose your Patron` : 'Choose your Patron';
    const sub = D.mode === 'coop'
      ? 'Two vessels, one expedition. You share the map, the Sanctum and every resource, but each of you keeps your own god, deck, gear and hull. Each player picks a different god.'
      : 'A god rides with you. It shapes your hull, grants a power, and slips one of its own cards into your deck.';
    return `<section class="patron-screen">
      <header class="ps-head">
        <div class="mode-toggle" role="tablist">
          <button class="${D.mode === 'solo' ? 'on' : ''}" data-act="mode" data-k="solo">Solo</button>
          <button class="${D.mode === 'coop' ? 'on' : ''}" data-act="mode" data-k="coop">${ico('users')} Co-op · 2 players</button>
        </div>
        <div class="eyebrow">${D.mode === 'coop' ? `Pick ${k + 1} of ${need}` : 'Before the Ascent'}</div><h2>${heading}</h2><p>${sub}</p>
        ${k ? `<button class="btn sm ghost" data-act="undopick">Undo last pick</button>` : ''}</header>
      <div class="patrons">${Object.entries(G.PATRONS).map(([key, p]) => {
        const taken = D.picks.indexOf(key);
        return `<button class="patron ${taken >= 0 ? 'taken' : ''}" data-act="pickpatron" data-k="${key}" style="--pc:${p.color}" ${taken >= 0 ? 'disabled' : ''}>
          <div class="p-art" style="background-image:url(${ART(p.art)})"></div>
          <div class="p-shade"></div>
          ${taken >= 0 ? `<div class="p-taken">Player ${taken + 1}</div>` : ''}
          <div class="p-info">
            <div class="p-title">${p.title}</div>
            <div class="p-name">${p.n}</div>
            <p class="p-lore">${p.lore}</p>
            <div class="p-stats"><span>${ico('shield')} ${p.hull} Hull</span><span>${ico('card')} ${G.CARDS[p.card].n}</span></div>
            <div class="p-passive"><b>${p.passive}</b> ${p.pd}</div>
          </div>
        </button>`; }).join('')}</div>
    </section>`;
  }

  /* ---------- SANCTUM ---------- */
  const resourceBar = () => {
    const S = G.S;
    const vault = Object.entries(S.vault).filter(([, v]) => v > 0);
    return `<div class="vault-strip"><span class="res-pill big" data-tip="Aether Shards — spent at merchants and to purge cards">${U.res('shards', 20)}<b>${S.shards}</b></span>
      ${vault.length ? vault.map(([k, v]) => `<span class="res-pill" data-tip="${esc(G.RES[k].n)}">${U.res(k)}<b>${v}</b></span>`).join('') : '<span class="muted small">Vault empty. Go gather.</span>'}</div>`;
  };
  function renderSanctum() {
    const S = G.S;
    const tabs = [['map', 'Star Chart'], ['forge', 'Forge'], ['armory', 'Armory'], ['codex', 'Codex']];
    const body = { map: tabMap, forge: tabForge, armory: tabArmory, codex: tabCodex }[U.tab]();
    const chips = S.players.map((pl, i) => { const P = G.PATRONS[pl.patron]; return `<div class="patron-chip" data-tip="<b>${P.passive}</b> — ${esc(P.pd)}"><div class="pc-art" style="background-image:url(${ART(P.art)})"></div><div><small>${G.coop() ? 'Player ' + (i + 1) : P.title}</small><b>${P.n}</b></div></div>`; }).join('');
    const hulls = S.players.map((_, i) => G.maxHull(i)).join(' / ');
    return `<section class="sanctum">
      <header class="topbar">
        <div class="brand" data-act="totitle" data-tip="Back to title"><span>Gods of the</span><b>Cosmos</b></div>
        <nav class="tabs">${tabs.map(([k, l]) => `<button class="tab ${U.tab === k ? 'on' : ''}" data-act="tab" data-k="${k}">${l}</button>`).join('')}</nav>
        <div class="chips">${chips}</div>
      </header>
      <div class="sanctum-sub"><div class="ss-title"><span class="eyebrow">The Sanctum${G.coop() ? ' · Co-op' : ''}</span><span class="muted">Your base between expeditions. Hull ${hulls} · Supply ${G.supplyMax()} · Gear slots ${G.gearSlots()}${G.coop() ? ' each' : ''}</span></div>${resourceBar()}</div>
      <div class="sanctum-body tab-${U.tab}">${body}</div>
    </section>`;
  }

  function tabMap() {
    const S = G.S, B = G.BIOMES[U.sel];
    const pos = [[12, 72], [30, 40], [50, 62], [69, 30], [87, 52]];
    const nodes = G.BIOMES.map((b, i) => {
      const un = G.biomeUnlocked(i), done = G.hasKey(b.key);
      return `<button class="orb ${un ? '' : 'locked'} ${done ? 'done' : ''} ${U.sel === i ? 'sel' : ''}" style="left:${pos[i][0]}%;top:${pos[i][1]}%;--oa:${b.a}" data-act="selbiome" data-i="${i}">
        <span class="orb-ring"></span><span class="orb-art" style="background-image:url(${ART(b.art)})"></span>
        ${un ? '' : `<span class="orb-lock">${ico('lock')}</span>`}
        <span class="orb-label"><small>${ROMAN[b.tier]}</small>${b.n}</span></button>`;
    }).join('');
    const path = pos.map((p, i) => (i ? 'L' : 'M') + p[0] * 10 + ' ' + p[1] * 5).join(' ');
    const un = G.biomeUnlocked(U.sel), bossDef = G.ENEMIES[B.boss], K = G.KEYS[B.key];
    const enemies = [...new Set(B.groups.flat())].map(id => G.ENEMIES[id]);
    const elite = G.ENEMIES[B.elites[0][0]];
    const bossHp = G.coop() ? Math.round(bossDef.hp[0] * (bossDef.coopHp || G.COOP.bossHp)) : bossDef.hp[0];
    return `<div class="chart">
        <svg class="chart-lines" viewBox="0 0 1000 500" preserveAspectRatio="none"><path d="${path}" /></svg>
        ${nodes}
        <div class="chart-caption">${S.keys.length ? `${S.keys.length} of 5 guardians felled` : 'Every realm you conquer opens the way to the next.'}</div>
      </div>
      <aside class="biome-panel">
        <div class="bp-hero" style="background-image:url(${ART(B.art)})"><div class="bp-tier">Realm ${ROMAN[B.tier]}</div></div>
        <div class="bp-body">
          <h2>${B.n}</h2><div class="bp-sub">${B.sub}</div>
          <p class="lore">${B.lore}</p>
          <div class="bp-grid">
            <div><h4>Resources</h4><div class="pills">${B.res.map(r => `<span class="res-pill">${U.res(r)}${G.RES[r].n}</span>`).join('')}<span class="res-pill trophy" data-tip="Trophy — dropped by every enemy here. Offer ${B.summon} at the altar to summon the guardian.">${U.res(B.trophy)}${G.RES[B.trophy].n}</span></div></div>
            <div><h4>Denizens</h4><div class="faces">${enemies.map(e => `<span class="face" data-tip="${esc(e.n)}" style="background-image:url(${ART(e.art)})"></span>`).join('')}<span class="face elite" data-tip="Elite: ${esc(elite.n)}" style="background-image:url(${ART(elite.art)})"></span></div></div>
          </div>
          <div class="boss-strip">
            <div class="bs-art" style="background-image:url(${ART(bossDef.art)})"></div>
            <div class="bs-info"><small>Guardian · ${bossHp} Hull${G.coop() ? ' (co-op)' : ''}</small><b>${bossDef.n}</b><p>${bossDef.lore}</p></div>
          </div>
          <div class="key-strip ${G.hasKey(B.key) ? 'owned' : ''}">${ico('crown')}<div><small>${G.hasKey(B.key) ? 'Claimed' : 'Drops'}</small><b>${K.n}</b><span>${K.power}</span></div></div>
          ${un ? `<button class="btn gold xl block" data-act="launch">Launch Expedition</button>`
               : `<div class="locked-note">${ico('lock')} Defeat <b>${G.ENEMIES[G.BIOMES[U.sel - 1].boss].n}</b> and claim the <b>${G.KEYS[B.requires].n}</b> to chart this realm.</div>`}
        </div>
      </aside>`;
  }

  const gearChip = (id, cls = '') => {
    const g = G.GEAR[id]; const init = g.n.split(' ').filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('');
    return `<div class="gear-chip tier${g.tier} ${cls}"><span>${init}</span></div>`;
  };

  function tabForge() {
    const co = G.coop();
    const structs = Object.entries(G.STRUCTURES).map(([k, s]) => {
      const built = G.built(k), afford = G.canAfford(s.cost);
      return `<div class="struct ${built ? 'built' : ''}">
        <div class="st-tier">${ROMAN[s.tier]}</div>
        <div class="st-body"><b>${s.n}</b><p>${s.d}</p>${built ? '<div class="st-built">Built</div>' : `<div class="pills">${costList(s.cost)}</div>`}</div>
        ${built ? '' : `<button class="btn sm ${afford ? 'gold' : ''}" data-act="build" data-k="${k}" ${afford ? '' : 'disabled'}>Build</button>`}
      </div>`;
    }).join('');
    const tiers = [1, 2, 3, 4, 5].map(t => {
      const open = G.built(G.TIER_STRUCT[t]);
      const rs = G.RECIPES.filter(r => r.tier === t && (!r.coop || co));
      return `<div class="recipe-tier ${open ? '' : 'closed'}">
        <h3><span>Tier ${ROMAN[t]}</span>${open ? '' : `<em>${ico('lock')} Build the ${G.STRUCTURES[G.TIER_STRUCT[t]].n}</em>`}</h3>
        <div class="recipes">${rs.map(r => {
          const owned = r.kind === 'gear' && G.gearOwned(r.id) >= G.np();
          const can = open && !owned && G.canAfford(r.cost);
          if (r.kind === 'card') return `<div class="recipe card-r">${U.card({ id: r.id }, { cls: 'mini' })}<div class="r-foot"><div class="pills">${costList(r.cost)}</div><button class="btn sm ${can ? 'gold' : ''}" data-act="craft" data-id="${r.id}" ${can ? '' : 'disabled'}>Forge</button></div></div>`;
          const g = G.GEAR[r.id], have = G.gearOwned(r.id);
          return `<div class="recipe gear-r ${owned ? 'owned' : ''}">${gearChip(r.id)}<div class="r-info"><b>${g.n}</b><p>${g.d}</p></div><div class="r-foot"><div class="pills">${owned ? `<span class="muted small">Owned${co ? ' ×' + have : ''}</span>` : costList(r.cost)}${!owned && co && have ? `<span class="muted small">Owned ×${have}</span>` : ''}</div>${owned ? '' : `<button class="btn sm ${can ? 'gold' : ''}" data-act="craft" data-id="${r.id}" ${can ? '' : 'disabled'}>Forge</button>`}</div></div>`;
        }).join('')}</div></div>`;
    }).join('');
    return `<div class="forge">
      <section class="structures"><h2 class="sec-title">Build Pieces <small>Raise structures in the Sanctum to unlock forge tiers and permanent upgrades.</small></h2><div class="struct-list">${structs}</div></section>
      <section class="recipe-wrap"><h2 class="sec-title">Recipes <small>${co ? 'Forge cards into either deck, and gear for either vessel. Each vessel can carry its own copy of a module.' : 'Forge cards into your deck and gear for your vessel.'}</small></h2>${tiers}</section>
    </div>`;
  }

  function tabArmory() {
    const S = G.S, co = G.coop();
    if (U.ap >= G.np()) U.ap = 0;
    const pl = S.players[U.ap];
    const slots = G.gearSlots();
    const slotHTML = Array.from({ length: slots }, (_, i) => {
      const id = pl.equipped[i];
      return id ? `<div class="slot full">${gearChip(id)}<div><b>${G.GEAR[id].n}</b><p>${G.GEAR[id].d}</p></div><button class="btn sm ghost" data-act="unequip" data-id="${id}">Remove</button></div>`
        : `<div class="slot empty"><div class="gear-chip empty"><span>+</span></div><div><b>Empty slot</b><p>Forge gear, then install it here.</p></div></div>`;
    }).join('');
    const spare = [...new Set(S.gear)].filter(g => G.gearFree(g) > 0 && !pl.equipped.includes(g));
    const keys = S.keys.map(k => `<div class="key-chip"><span style="background-image:url(${ART(G.KEYS[k].art)})"></span><b>${G.KEYS[k].n}</b><small>${G.KEYS[k].power}</small></div>`).join('');
    const order = { divine: 0, weapon: 1, tactic: 2, loot: 3, hazard: 4 };
    const deck = [...pl.deck].sort((a, b) => order[G.CARDS[a.id].t] - order[G.CARDS[b.id].t] || G.CARDS[a.id].n.localeCompare(G.CARDS[b.id].n));
    const switcher = co ? `<div class="player-switch">${S.players.map((p, i) => `<button class="${U.ap === i ? 'on' : ''}" data-act="armoryplayer" data-i="${i}" style="--pc:${G.PATRONS[p.patron].color}">${pFace(i)}<span><small>Player ${i + 1}</small>${esc(pName(i))}</span></button>`).join('')}</div>` : '';
    return `${switcher}<div class="armory">
      <section class="gear-sec">
        <h2 class="sec-title">${co ? esc(pName(U.ap)) + "'s Loadout" : 'Vessel Loadout'} <small>${pl.equipped.length}/${slots} gear slots in use</small></h2>
        <div class="slots">${slotHTML}</div>
        ${spare.length ? `<h4 class="mini-h">In storage</h4><div class="spare">${spare.map(id => `<div class="slot spare-g">${gearChip(id)}<div><b>${G.GEAR[id].n}</b><p>${G.GEAR[id].d}</p></div><button class="btn sm ${pl.equipped.length < slots ? 'gold' : ''}" data-act="equip" data-id="${id}" ${pl.equipped.length < slots ? '' : 'disabled'}>Install</button></div>`).join('')}</div>` : ''}
        <h4 class="mini-h">Guardian Keys${co ? ' · powers apply to both vessels' : ''}</h4>
        <div class="keys">${keys || '<p class="muted small">Every guardian you fell drops a key, and every key carries a permanent power.</p>'}</div>
      </section>
      <section class="deck-sec">
        <h2 class="sec-title">${co ? esc(pName(U.ap)) + "'s Deck" : 'Your Deck'} <small>${pl.deck.length} cards · click a card to Temper or Purge it</small></h2>
        <div class="deck-grid">${deck.map(c => `<div class="dg-slot" data-act="cardmenu" data-uid="${c.u}">${U.card(c)}</div>`).join('')}</div>
      </section>
    </div>`;
  }

  function tabCodex() {
    return `<div class="codex">
      <article>
        <h2>How the cosmos works</h2>
        <div class="codex-cols">
          <div><h3>${ico('die')} The Fate Die</h3><p>Every weapon card rolls a d6 when you play it. Roll <b>1–3</b> and you get its primary effect. Roll <b>4–6</b> and you unleash its secondary, which is usually nastier. Gear, Fate, and keys nudge the roll up. Being <b>Jammed</b> drags it down.</p></div>
          <div><h3>${ico('bolt')} Your turn</h3><p>You get <b>3 Aether</b> and draw <b>5 cards</b>. Spend Aether to play cards. Shield soaks damage but fades at the start of your next turn. Read enemy intents above their heads before you commit.</p></div>
          <div><h3>${ico('crate')} Expeditions</h3><p>Every realm is a fresh grid of face-down sectors. Each step costs <b>1 Supply</b>. Sectors hold fights, salvage, caches, anomalies, shrines, and merchants. Head home whenever you like and keep what you gathered.</p></div>
          <div><h3>${ico('skull')} Dying</h3><p>If your hull hits zero, half of everything you hauled this expedition is lost in the wreck. Cards, gear, structures, and keys are always safe.</p></div>
          <div><h3>${ico('altar')} Guardians</h3><p>Every enemy drops the realm's <b>trophy</b>. Find the altar and offer <b>3 trophies</b> to summon the guardian. Defeat it to claim its <b>key</b>, which opens the next realm and grants a permanent power.</p></div>
          <div><h3>${ico('gear')} The Sanctum</h3><p>Build structures with resources to unlock forge tiers, then forge new cards and gear. Temper cards to strengthen them. Purge weak cards and Hazards with Aether Shards.</p></div>
          <div><h3>${ico('card')} Hazards</h3><p>The blue cards are bad news. Some punish you while they sit in your hand. Others shrink your rewards while they're anywhere in your deck at the end of a fight. Spend 1 Aether to purge one mid-combat.</p></div>
          <div><h3>${ico('crown')} Loot</h3><p>Elites and guardians drop gold <b>Loot</b> cards: relics salvaged from the fallen that hit far harder than anything you can forge.</p></div>
          <div class="wide"><h3>${ico('users')} Co-op</h3><p>Two players share one screen. Each round, Player 1 takes a full turn, then Player 2, then the enemies act. Every enemy picks a target, shown by the portrait on its intent. If a vessel's hull hits zero it is <b>down</b>: it sits out until the fight is won, then gets patched to a quarter hull. If both go down, the expedition is lost. Ally cards (marked ${ico('users')}) shield, heal, fuel and even revive your partner. Enemies are tougher, and rewards are bigger, with a card pick for each player.</p></div>
        </div>
        <h3 class="codex-h">Status glossary</h3>
        <div class="gloss">${Object.values(G.STATUS).map(s => `<div><b>${s.n}</b><span>${s.d}</span></div>`).join('')}</div>
        <div class="codex-foot">
          <label class="toggle"><input type="checkbox" data-act="fast" ${G.fast ? 'checked' : ''}> Fast animations</label>
          <label class="toggle vol">Music <input type="range" min="0" max="1" step="0.05" value="${window.Music ? Music.vol : .5}" oninput="Music.volume(+this.value)"></label>
          <button class="btn sm ghost danger" data-act="abandon">Abandon this Ascent</button>
        </div>
      </article></div>`;
  }

  /* ---------- EXPEDITION ---------- */
  const TILE = {
    hostile: { i: 'swords', n: 'Hostiles' }, elite: { i: 'crown', n: 'Elite' }, salvage: { i: 'crate', n: 'Salvage' },
    cache: { i: 'coin', n: 'Cache' }, anomaly: { i: 'eye', n: 'Anomaly' }, shrine: { i: 'leaf', n: 'Still Point' },
    merchant: { i: 'scales', n: 'Merchant' }, altar: { i: 'altar', n: 'Guardian Altar' }, landing: { i: 'ship', n: 'Landing' },
  };
  const hullBar = (i, sh = 0, down = false) => {
    const hull = G.hull(i), max = G.maxHull(i);
    return `<div class="hull ${down ? 'down' : ''}" data-fid="p${i}"><div class="hull-bar"><i style="width:${Math.max(0, hull / max * 100)}%"></i>${sh ? `<em style="width:${Math.min(100, sh / max * 100)}%"></em>` : ''}</div><span>${ico('heart')} <b>${Math.max(0, hull)}</b>/${max}${sh ? ` <span class="sh">${ico('shield')}${sh}</span>` : ''}</span></div>`;
  };

  function renderExpedition() {
    const S = G.S, E = S.exp, B = G.BIOMES[E.b];
    const tiles = E.tiles.map((t, i) => {
      const reach = G.reachable(i) && E.supply > 0;
      const T = TILE[t.type];
      const face = t.seen ? `<div class="tile-face">${ico(T.i)}<span>${T.n}</span></div>` : `<div class="tile-back"><span></span></div>`;
      const fl = U.justFlipped === i ? 'flipin' : '';
      return `<button class="tile ${t.seen ? 'seen' : 'hidden'} ${t.done ? 'done' : ''} ${reach ? 'reach' : ''} tt-${t.type} ${fl}" data-act="tile" data-i="${i}">${face}</button>`;
    }).join('');
    U.justFlipped = null;
    const tc = G.trophyCount();
    const bossDef = G.ENEMIES[B.boss];
    const altarFound = E.tiles.some(t => t.type === 'altar' && t.seen);
    const party = S.players.map((_, i) => `<div class="party-m">${G.coop() ? pFace(i) : ''}${hullBar(i)}</div>`).join('');
    return `<section class="expedition">
      <header class="topbar ex">
        <div class="ex-name"><small>Realm ${ROMAN[B.tier]} · Expedition${G.coop() ? ' · Co-op' : ''}</small><b>${B.n}</b></div>
        <div class="party">${party}</div>
        <div class="supply" data-tip="Supply — each sector you enter costs 1"><small>Supply</small><div class="pips">${Array.from({ length: G.supplyMax() }, (_, i) => `<i class="${i < E.supply ? 'on' : ''}"></i>`).join('')}</div><b>${E.supply}</b></div>
        <div class="ex-actions"><button class="btn sm ghost" data-act="viewdeck">Deck${G.coop() ? 's' : ' · ' + S.players[0].deck.length}</button><button class="btn sm gold" data-act="return">Return to Sanctum</button></div>
      </header>
      <div class="ex-main">
        <aside class="ex-side">
          <div class="quest ${E.bossDown ? 'complete' : ''}">
            <div class="q-art" style="background-image:url(${ART(bossDef.art)})"></div>
            <div class="q-body">
              <small>${E.bossDown ? 'Guardian felled' : 'Objective'}</small>
              <b>${E.bossDown ? G.KEYS[B.key].n + ' claimed' : 'Summon ' + bossDef.n}</b>
              ${E.bossDown ? `<p>The way to the next realm is open. Explore on, or head home.</p>` : `
              <div class="trophies">${Array.from({ length: B.summon }, (_, i) => `<span class="${i < tc ? 'got' : ''}">${U.res(B.trophy, 22)}</span>`).join('')}<em>${Math.min(tc, B.summon)}/${B.summon} ${G.RES[B.trophy].n}</em></div>
              <p>${altarFound ? 'The altar has been found.' : 'Find the altar somewhere in the far sectors.'}</p>`}
            </div>
          </div>
          <div class="haul"><h4>Expedition haul${G.coop() ? ' · shared' : ''}</h4><div class="pills">${resList(E.haul) || '<span class="muted small">Nothing yet.</span>'}</div><p class="muted small">Banked when you return. Half is lost if ${G.coop() ? 'both vessels fall' : 'you fall'}.</p></div>
          <div class="legend">${['hostile', 'elite', 'salvage', 'cache', 'anomaly', 'shrine', 'merchant', 'altar'].map(k => `<span>${ico(TILE[k].i)}${TILE[k].n}</span>`).join('')}</div>
        </aside>
        <div class="board-wrap"><div class="board" style="--cols:${G.GRID.W}">${tiles}</div>
          ${E.supply <= 0 ? `<div class="board-note">Out of supply. ${altarFound && !E.bossDown ? 'You can still challenge the altar, or ' : ''}head home to resupply.</div>` : ''}</div>
      </div>
    </section>`;
  }

  /* ---------- COMBAT ---------- */
  const statusChips = (st) => Object.entries(st).filter(([k, v]) => v && G.STATUS[k] && k !== 'fieldT').map(([k, v]) =>
    `<span class="chip s-${k}" data-tip="<b>${G.STATUS[k].n}</b> — ${esc(G.STATUS[k].d)}">${G.STATUS[k].n}${['stun', 'phased', 'invuln', 'allsix', 'voidgaze', 'blind', 'paralyze', 'disable'].includes(k) && v === 1 ? '' : ' ' + v}</span>`).join('');

  const aims = m => G.coop() && !m.all && (m.atk || m.hex || m.pdebuff || m.pburn || m.fx);
  const describeMove = (e, m) => {
    const out = [`<b>${m.n}</b>${m.special ? ' (special)' : ''}`];
    if (m.atk) { const n = G.atkOf(e, m); out.push(`Attack${m.all && G.coop() ? ' every vessel' : ''} for ${n}${m.x > 1 ? ' ×' + m.x : ''}.`); }
    if (m.guard) out.push(`Gain ${m.guard} Guard.`);
    if (m.heal) out.push(`Heal ${m.heal}.`); if (m.healAll) out.push(`Heal all allies ${m.healAll}.`);
    if (m.str) out.push(`Gain ${m.str} Strength.`);
    if (m.hex) out.push(`Shuffle ${m.hexN || 1} ${G.CARDS[m.hex].n} into ${G.coop() ? "the target's" : 'your'} discard.`);
    if (m.pdebuff) out.push('Inflict ' + Object.entries(m.pdebuff).map(([k, v]) => `${G.STATUS[k].n} ${v}`).join(', ') + '.');
    if (m.pburn) out.push(`Inflict Burn ${m.pburn}.`);
    if (m.phase) out.push('Phase out of reality.');
    if (m.pshield) out.push(`Planetary Shield for ${m.pshield} turns (halves damage).`);
    if (m.fx === 'void_gaze') out.push('Lock you in the Void Gaze: each turn, roll a d20 to break free or lose Shield and Aether.');
    if (m.fx === 'astral_gaze') out.push('Roll a d20 to resist. 1–10: 14 damage and Stasis 2. 11–20: 7 damage.');
    if (m.fx === 'unmake') out.push('Erase 2 random cards from your draw pile for this combat.');
    if (aims(m)) out.push(`Targeting <b>${esc(pName(e.tgt))}</b>.`);
    return out.join('<br>');
  };
  const intentHTML = (e) => {
    const m = G.intentMove(e); if (!m) return '';
    if (e.st.stun) return `<div class="intent stunned" data-tip="Stunned — it will skip this action">${ico('spiral')}<span>Stunned</span></div>`;
    const parts = [];
    if (m.atk) {
      const n = G.atkOf(e, m);
      parts.push(`<span class="ip atk">${ico('sword')}${n}${m.x > 1 ? `<small>×${m.x}</small>` : ''}${m.all && G.coop() ? '<small>ALL</small>' : ''}</span>`);
    }
    if (m.guard) parts.push(`<span class="ip def">${ico('shield')}${m.guard}</span>`);
    if (m.heal || m.healAll) parts.push(`<span class="ip heal">${ico('heart')}${m.heal || m.healAll}</span>`);
    if (m.str) parts.push(`<span class="ip buff">${ico('up')}${m.str}</span>`);
    if (m.hex) parts.push(`<span class="ip hex">${ico('card')}</span>`);
    if (m.pdebuff || m.pburn) parts.push(`<span class="ip debuff">${ico(m.pburn ? 'flame' : 'skull')}</span>`);
    if (m.fx) parts.push(`<span class="ip fx">${ico('eye')}</span>`);
    if (m.phase) parts.push(`<span class="ip phase">${ico('spiral')}</span>`);
    if (m.pshield) parts.push(`<span class="ip def">${ico('globe')}</span>`);
    return `<div class="intent ${m.special ? 'special' : ''}" data-tip="${esc(describeMove(e, m))}"><div class="ip-row">${parts.join('')}${aims(m) ? `<span class="ip-tgt">${pFace(e.tgt, 'sm')}</span>` : ''}</div><span class="ip-name">${m.special ? '★ ' : ''}${esc(m.n)}</span></div>`;
  };

  function renderCombat() {
    const S = G.S, C = S.combat, E = S.exp, B = G.BIOMES[E.b];
    if (!C) return renderExpedition();
    const co = G.coop(), A = C.active, AP = C.ps[A];
    const enemies = C.enemies.map(e => {
      const d = G.ENEMIES[e.id];
      const tgt = U.targeting && !e.dead && (!e.st.phased || G.has('phase_disruptor', A));
      return `<div class="enemy ${e.boss ? 'boss' : ''} ${e.elite ? 'elite' : ''} ${e.dead ? 'dead' : ''} ${e.st.phased ? 'phased' : ''} ${tgt ? 'targetable' : ''} ${U.acting === e.i ? 'acting' : ''}" data-ei="${e.i}" data-fid="e${e.i}" ${tgt ? `data-act="target" data-i="${e.i}"` : ''}>
        ${e.dead ? '' : intentHTML(e)}
        <div class="e-card">
          <div class="e-art" style="background-image:url(${ART(d.art)})"></div>
          ${e.boss ? '<div class="e-tag">Guardian</div>' : e.elite ? '<div class="e-tag elite">Elite</div>' : ''}
          <div class="e-foot">
            <div class="e-name">${esc(e.n)}</div>
            <div class="e-hp"><div class="e-bar"><i style="width:${e.hp / e.max * 100}%"></i></div><span>${e.hp}/${e.max}</span>${e.guard ? `<span class="e-guard" data-tip="Guard — absorbs damage, resets each turn">${ico('shield')}${e.guard}</span>` : ''}</div>
          </div>
        </div>
        <div class="e-status">${statusChips(e.st)}</div>
      </div>`;
    }).join('');

    const hand = AP.hand, n = hand.length;
    const handHTML = hand.map((c, i) => {
      const off = i - (n - 1) / 2;
      const rot = off * Math.min(5, 26 / Math.max(1, n));
      const y = Math.abs(off) * Math.abs(off) * 3.2;
      const d = G.CARDS[c.id];
      const playable = G.canPlay(c) && !G.busy;
      const isT = U.targeting === c.u;
      return `<div class="hand-slot ${U.newUids.has(c.u) ? 'drawn' : ''} ${isT ? 'aiming' : ''}" style="--off:${off};--r:${rot}deg;--y:${y}px;--i:${i};z-index:${isT ? 50 : 10 + i}" data-act="play" data-uid="${c.u}">
        ${U.card(c, { cls: `${playable ? 'playable' : 'unaffordable'}`, free: AP.freeNext && d.t !== 'hazard' })}</div>`;
    }).join('');

    const ships = C.ps.map((P, i) => {
      const pat = G.patronOf(i), on = i === A;
      return `<div data-pi="${i}" class="ship-panel ${co ? 'compact' : ''} ${on && co ? 'active' : ''} ${P.down ? 'is-down' : ''}" style="--pc:${pat.color}">
        <div class="sp-top"><div class="sp-art" style="background-image:url(${ART(pat.art)})" data-tip="<b>${pat.passive}</b> — ${esc(pat.pd)}"></div>
          <div class="sp-info"><small>${co ? `P${i + 1} · ` : ''}${pat.n} · ${P.down ? '<em class="downed">Down</em>' : on && co ? '<em>Acting</em>' : pat.passive}</small>${hullBar(i, P.shield, P.down)}</div></div>
        <div class="sp-status">${statusChips(P.st) || (co ? '' : '<span class="muted small">No effects</span>')}${co && !on && !P.down ? `<span class="muted small pile-mini">${P.hand.length ? P.hand.length + ' in hand · ' : ''}${P.draw.length} draw</span>` : ''}</div>
        ${S.players[i].equipped.length && (!co || on) ? `<div class="sp-gear">${S.players[i].equipped.map(id => `<span data-tip="<b>${esc(G.GEAR[id].n)}</b> — ${esc(G.GEAR[id].d)}">${gearChip(id, 'xs')}</span>`).join('')}</div>` : ''}
      </div>`;
    }).join('');

    const pm = G.previewMod(A);
    const showNext = S.players[A].patron === 'vehl';
    const nextVal = pm.all6 ? 6 : Math.max(1, Math.min(6, AP.nextRoll + pm.mod));
    const nextIdx = G.alive().find(j => j > A);
    const endLabel = co ? (nextIdx !== undefined ? `End Turn → P${nextIdx + 1}` : 'End Round') : 'End Turn';
    return `<section class="combat ${U.targeting ? 'is-targeting' : ''} ${co ? 'coop' : ''}" style="--pc:${G.patronOf(A).color}">
      <div class="cb-bg" style="background-image:url(${ART(B.art)})"></div>
      <header class="cb-top">
        <div class="ex-name"><small>${B.n} · ${C.kind === 'boss' ? 'Guardian battle' : C.kind === 'elite' ? 'Elite encounter' : 'Encounter'}</small><b>Turn ${C.turn}${co ? ` · <span class="who-now">${pFace(A, 'sm')}${esc(pName(A))}</span>` : ''}</b></div>
        <div class="cb-help">${U.targeting ? 'Choose a target <kbd>Esc</kbd> to cancel' : 'Click a card to play it · <kbd>E</kbd> ends your turn'}</div>
        <div class="cb-tools"><span class="music-slot"></span><button class="btn sm ghost" data-act="pile" data-k="draw">Draw · ${AP.draw.length}</button><button class="btn sm ghost" data-act="pile" data-k="discard">Discard · ${AP.discard.length}</button>${AP.exhaust.length ? `<button class="btn sm ghost" data-act="pile" data-k="exhaust">Exhausted · ${AP.exhaust.length}</button>` : ''}</div>
      </header>
      <div class="arena"><div class="enemies n${C.enemies.length}">${enemies}</div></div>
      <div class="tableau">
        <div class="ships">${ships}</div>
        <div class="aether" data-tip="Aether — spend it to play cards">
          <div class="orb-e"><b>${AP.energy}</b><small>Aether</small></div>
          <div class="fate ${showNext ? 'seer' : ''}" data-tip="${showNext ? 'Foresight: the Fate Die\'s next result' : 'Fate Die modifiers on your next roll'}">
            ${showNext ? `<div class="mini-die ${nextVal <= 3 ? 'lo' : 'hi'}">${dieFace(nextVal)}</div><span>Next roll · ${nextVal}</span>` : `${ico('die')}<span>${pm.all6 ? 'All 6s' : (pm.mod >= 0 ? '+' : '') + pm.mod}</span>`}
          </div>
        </div>
        <div class="hand">${handHTML}</div>
        <div class="turn-ctl">
          <button class="btn end ${G.busy ? '' : 'gold'}" data-act="endturn" ${G.busy ? 'disabled' : ''}>${endLabel}</button>
          <div class="clog"><ul id="clog-list">${logHTML()}</ul></div>
        </div>
      </div>
    </section>`;
  }

  /* =========================================================
     FLOWS (modals)
     ========================================================= */
  U.showRewards = (R) => {
    const S = G.S, B = G.BIOMES[S.exp.b], co = G.coop();
    const isBoss = R.kind === 'boss';
    const head = isBoss ? `<div class="reward-hero" style="background-image:url(${ART(G.KEYS[R.key].art)})"><div><small>Guardian felled</small><h2>${G.KEYS[R.key].n}</h2><p>${G.KEYS[R.key].power}</p></div></div>` : `<h2 class="m-title">${R.kind === 'elite' ? 'Elite defeated' : 'Victory'}</h2>`;
    const next = isBoss && G.BIOMES[B.tier] ? `<p class="unlock-note">${ico('globe')} <b>${G.BIOMES[B.tier].n}</b> is now on your Star Chart.</p>` : '';
    const heals = (R.heals || []).map((h, i) => h ? `<span class="res-pill big heal">${co ? pFace(i, 'sm') : ico('heart')}<b>+${h}</b> Hull</span>` : '').join('');
    const revived = R.revived && R.revived.length ? `<p class="unlock-note">${ico('heart')} ${R.revived.map(i => esc(pName(i))).join(' & ')} patched back up to ${R.revived.map(i => G.hull(i)).join(' & ')} hull.</p>` : '';
    const gains = `<div class="gains">${R.shards ? `<span class="res-pill big">${U.res('shards', 20)}<b>+${R.shards}</b></span>` : ''}${resList(R.res, 'big')}${heals}</div>${R.notes.length ? `<p class="penalty">${R.notes.join(' · ')}</p>` : ''}${revived}`;
    const finish = () => {
      if (R.key === 'warden_crown') return U.showGameWon();
      let loot = R.loot;
      const lootStep = () => {
        if (loot <= 0) { G.save(); U.render(); return; }
        loot--;
        const who = (S.lootNext || 0) % G.np(); S.lootNext = (S.lootNext || 0) + 1;
        U.pickCard({ title: co ? `${esc(pName(who))} claims a Loot card` : 'Claim a Loot card', sub: 'Relics salvaged from the fallen. Choose one to add to your deck.', cards: G.lootChoices().map(id => ({ id })), cls: 'loot', who,
          onPick: c => { if (c) { S.players[who].deck.push(G.mkCard(c.id)); G.save(); U.toast(`${G.CARDS[c.id].n} added to ${co ? pName(who) + "'s" : 'your'} deck`); } lootStep(); } });
      };
      lootStep();
    };
    const cardStep = (i) => {
      if (i >= G.np()) return finish();
      const cards = R.cards[i].map(id => ({ id }));
      const take = c => { if (c) { S.players[i].deck.push(G.mkCard(c.id)); G.save(); U.toast(`${G.CARDS[c.id].n} added to ${co ? pName(i) + "'s" : 'your'} deck`); } cardStep(i + 1); };
      if (i === 0) {
        U.modal(`<div class="rewards ${isBoss ? 'boss' : ''}">${head}${next}${gains}
          <h3 class="pick-h">${co ? `${pFace(0, 'sm')} ${esc(pName(0))}: add a card to your deck` : 'Add a card to your deck'}</h3>
          <div class="pick-row">${cards.map(c => `<div class="pick-slot" ${mclick(() => { U.closeModal(); take(c); })}>${U.card(c)}</div>`).join('')}</div>
          <div class="m-actions">${mbtn('Skip card', () => { U.closeModal(); take(null); }, 'ghost')}</div></div>`, 'wide');
      } else {
        U.pickCard({ title: `${esc(pName(i))}: add a card to your deck`, cards, who: i, skip: 'Skip card', onPick: take });
      }
    };
    U.screen = 'expedition';
    U.render();
    cardStep(0);
  };

  U.showDefeat = ({ lost, kept }) => {
    U.screen = 'sanctum';
    U.modal(`<div class="defeat"><div class="eyebrow red">${G.coop() ? 'Both vessels lost' : 'Vessel lost'}</div><h2 class="m-title">The dark takes its share</h2>
      <p class="m-sub">${G.coop() ? 'Your patrons drag what is left of you both home.' : "Your patron drags what's left of you home."} Half your haul stayed behind in the wreck.</p>
      <div class="dl"><div><h4>Lost</h4><div class="pills">${resList(lost) || '<span class="muted small">Nothing</span>'}</div></div><div><h4>Recovered</h4><div class="pills">${resList(kept) || '<span class="muted small">Nothing</span>'}</div></div></div>
      <div class="m-actions">${mbtn('Return to the Sanctum', () => { U.closeModal(); U.go('sanctum'); }, 'gold')}</div></div>`);
    U.render();
  };

  U.showGameWon = () => {
    const S = G.S, co = G.coop();
    const names = S.players.map(p => G.PATRONS[p.patron].n).join(' and ');
    U.modal(`<div class="won"><div class="won-art" style="background-image:url(${ART('first_warden')})"></div>
      <div class="eyebrow">The Ascent is complete</div><h2 class="m-title">${co ? 'You are the Pantheon now. Both of you.' : 'You are the Pantheon now'}</h2>
      <p class="m-sub">The First Warden falls, and with it the last wall between you and the empty thrones. ${names} ${co ? 'ride beside you as equals' : 'rides beside you as an equal'}.</p>
      <div class="won-stats"><span><b>${S.stats.expeditions}</b>expeditions</span><span><b>${S.stats.kills}</b>foes felled</span><span><b>${S.stats.deaths}</b>${co ? 'wipes' : 'vessels lost'}</span><span><b>${G.allCards().length}</b>cards in ${co ? 'decks' : 'deck'}</span></div>
      <div class="m-actions">${mbtn('Keep exploring', () => { U.closeModal(); U.render(); }, 'gold')}</div></div>`, 'wide');
  };

  const tileResult = (out, i) => {
    if (!out) return;
    if (out.type === 'hostile' || out.type === 'elite') {
      U.logLines.length = 0; U.log(out.type === 'elite' ? 'An elite blocks your path.' : 'Hostiles close in.');
      U.go('combat'); G.startTurn(); return;
    }
    U.render();
    if (out.type === 'salvage') U.toast(`Salvaged ${Object.entries(out.gains).map(([k, v]) => `${v} ${G.RES[k].n}`).join(', ') || 'nothing'}${out.pen ? ` <em>(Over Encumbered −${out.pen})</em>` : ''}`);
    if (out.type === 'cache') U.toast(`Found a cache: +${out.shards} Aether Shards`);
    if (out.type === 'anomaly') showEvent(out.event);
    if (out.type === 'shrine') showShrine();
    if (out.type === 'merchant') showMerchant(i);
    if (out.type === 'altar') showAltar();
  };

  const showEvent = (ev) => {
    const opts = ev.opts.map(o => mbtn(`<b>${o.t}</b><small>${o.d}${G.coop() && /damage|Hull/.test(o.d) ? ' Applies to both vessels.' : ''}</small>`, () => { U.closeModal(); doEvent(o.fx); }, 'opt')).join('');
    U.modal(`<div class="event"><div class="ev-art" style="background-image:url(${ART(ev.art)})"></div><div class="ev-body"><div class="eyebrow">Anomaly</div><h2 class="m-title">${ev.n}</h2><p class="lore">${ev.text}</p><div class="ev-opts">${opts}</div></div></div>`, 'wide');
  };
  const temperable = () => G.allCards().filter(c => !c.up && ['weapon', 'tactic', 'divine'].includes(G.CARDS[c.id].t));
  const removeCard = (c) => { const o = G.ownerOf(c.u); if (o < 0) return false; const deck = G.S.players[o].deck; if (deck.length <= 5) { U.toast('A deck needs at least 5 cards'); return false; } deck.splice(deck.indexOf(c), 1); return true; };
  const doEvent = (fx) => {
    const S = G.S, E = S.exp, B = G.BIOMES[E.b];
    const done = (msg) => { G.save(); U.render(); if (msg) U.toast(msg); };
    const lootPick = (title, sub, after) => U.pickCard({ title, sub, cards: G.lootChoices().map(id => ({ id })), cls: 'loot', onPick: c => { if (c) giveCard(c.id, after); else after(null); } });
    switch (fx) {
      case 'none': return done();
      case 'lifepod': return lootPick('Inside the lifepod', 'Choose a Loot card. Something heavy comes with it.', (i) => { S.players[i === null ? 0 : i].deck.push(G.mkCard('over_encumbered')); done(`Over Encumbered added to ${G.coop() ? pName(i === null ? 0 : i) + "'s" : 'your'} deck`); });
      case 'whisper': { const t = temperable(); G.partyHurt(6); if (t.length) { const c = G.pick(t); c.up = true; return done(`${G.CARDS[c.id].n} is Tempered. The whispers cost 6 Hull.`); } return done('The whispers have nothing to teach. −6 Hull.'); }
      case 'supply1': E.supply += 1; return done('+1 Supply');
      case 'eddy': E.supply += 3; G.partyHurt(5); return done('+3 Supply. The hull groans: −5 Hull.');
      case 'hoard': { S.shards += 14; const k = Math.floor(Math.random() * G.np()); S.players[k].deck.push(G.mkCard('coin_drop')); return done(`+14 Aether Shards. A Coin Drop slipped into ${G.coop() ? pName(k) + "'s" : 'your'} deck.`); }
      case 'hoardsmall': S.shards += 4; return done('+4 Aether Shards');
      case 'heal12': G.partyHeal(12); return done('Repaired 12 Hull');
      case 'maxhull': E.bonusHull += 3; G.partyHeal(3); return done('+3 maximum Hull for this expedition');
      case 'star': {
        const r = G.d20();
        U.showD20(r, 'Mining the star core', r >= 9 ? 'The core cracks open.' : 'It flares. You get burned.').then(() => {
          if (r >= 9) { const g = {}; for (let k = 0; k < (G.coop() ? 6 : 4); k++) { const x = G.pick(B.res); g[x] = (g[x] || 0) + 1; } Object.entries(g).forEach(([k, v]) => G.addHaul(k, v)); done('Gained ' + Object.entries(g).map(([k, v]) => `${v} ${G.RES[k].n}`).join(', ')); }
          else { G.partyHurt(8); done('−8 Hull'); }
        });
        return;
      }
      case 'remove': return U.pickCard({ title: 'Feed the Codex', sub: 'Choose a card to burn away forever.', cards: G.allCards(), onPick: c => { if (c && removeCard(c)) done(`${G.CARDS[c.id].n} burns away.`); else done(); } });
      case 'read': E.supply += 1; S.shards += 3; return done('+1 Supply, +3 Aether Shards');
      case 'pact': G.partyHurt(8); return lootPick('The Hollow Bargain', 'It took 8 Hull. Choose what you got for it.', () => done());
    }
  };

  const showShrine = () => {
    const S = G.S, co = G.coop();
    const heal = i => Math.ceil(G.maxHull(i) * 0.3);
    U.modal(`<div class="event"><div class="ev-art" style="background-image:url(${ART('yggdras')})"></div><div class="ev-body"><div class="eyebrow">Still Point</div><h2 class="m-title">A pocket of quiet</h2>
      <p class="lore">Space holds its breath here. Something old and kind has kept this corner safe. You have time for one thing.</p>
      <div class="ev-opts">${mbtn(`<b>Rest</b><small>Repair ${co ? '30% Hull on both vessels' : heal(0) + ' Hull'}.</small>`, () => { S.players.forEach((_, i) => G.healHull(i, heal(i))); U.closeModal(); G.save(); U.render(); U.toast('Hull repaired'); }, 'opt')}
      ${mbtn(`<b>Meditate</b><small>Temper a card for free${co ? ', from either deck' : ''}.</small>`, () => { U.closeModal(); U.pickCard({ title: 'Temper a card', sub: 'Tempered cards hit harder and shield more.', cards: temperable(), onPick: c => { if (c) { c.up = true; G.save(); U.toast(`${G.CARDS[c.id].n} Tempered`); } U.render(); } }); }, 'opt', !temperable().length)}</div></div></div>`, 'wide');
  };

  const showMerchant = (i) => {
    const S = G.S, E = S.exp, t = E.tiles[i];
    if (!t.stock) t.stock = G.merchantStock();
    const draw = () => {
      const pc = G.purgeCost();
      U.modal(`<div class="merchant"><div class="eyebrow">Merchant</div><h2 class="m-title">The Drifting Bazaar</h2><p class="m-sub">A trader who swears they've never heard of the gods. You have <b>${S.shards}</b> Aether Shards.</p>
        <div class="pick-row">${t.stock.map(s => `<div class="shop-item ${s.sold ? 'sold' : ''}">${U.card({ id: s.id })}${s.sold ? '<div class="sold-tag">Sold</div>' : mbtn(`${U.res('shards', 16)} ${s.price}`, () => { if (S.shards < s.price) return U.toast('Not enough shards'); giveCard(s.id, () => { S.shards -= s.price; s.sold = true; G.save(); draw(); }, `Who gets ${G.CARDS[s.id].n}?`); }, S.shards >= s.price ? 'gold sm' : 'sm', S.shards < s.price)}</div>`).join('')}</div>
        <div class="services">
          ${mbtn(`<b>Purge a card</b><small>${pc} shards</small>`, () => { if (S.shards < pc) return U.toast('Not enough shards'); U.pickCard({ title: 'Purge a card', cards: G.allCards(), onPick: c => { if (c && removeCard(c)) { S.shards -= pc; S.purges++; G.save(); U.toast(`${G.CARDS[c.id].n} purged`); } showMerchant(i); } }); }, 'opt', S.shards < pc)}
          ${mbtn(`<b>Patch the hull</b><small>4 shards · repair 10${G.coop() ? ' on both vessels' : ''}</small>`, () => { if (S.shards < 4) return; S.shards -= 4; G.partyHeal(10); G.save(); U.render(); draw(); }, 'opt', S.shards < 4 || S.players.every((_, k) => G.hull(k) >= G.maxHull(k)))}
        </div>
        <div class="m-actions">${mbtn('Leave', () => { U.closeModal(); U.render(); }, 'ghost')}</div></div>`, 'wide');
    };
    draw();
  };

  const showAltar = () => {
    const S = G.S, E = S.exp, B = G.BIOMES[E.b], d = G.ENEMIES[B.boss];
    if (E.bossDown) { U.modal(`<h2 class="m-title">The altar is cold</h2><p class="m-sub">Its guardian has fallen. Nothing answers.</p><div class="m-actions">${mbtn('Leave', U.closeModal, 'ghost')}</div>`); return; }
    const tc = G.trophyCount(), ok = tc >= B.summon;
    const hp = G.coop() ? Math.round(d.hp[0] * (d.coopHp || G.COOP.bossHp)) : d.hp[0];
    U.modal(`<div class="altar"><div class="al-art" style="background-image:url(${ART(d.art)})"></div><div class="al-body"><div class="eyebrow">Guardian Altar</div><h2 class="m-title">${d.n}</h2><p class="lore">${d.lore}</p>
      <div class="al-stats"><span>${ico('heart')} ${hp} Hull</span>${d.plating ? `<span>${ico('shield')} Plating ${d.plating}</span>` : ''}<span>${ico('crown')} Drops ${G.KEYS[B.key].n}</span></div>
      <div class="trophies big">${Array.from({ length: B.summon }, (_, k) => `<span class="${k < tc ? 'got' : ''}">${U.res(B.trophy, 30)}</span>`).join('')}<em>Offer ${B.summon} ${G.RES[B.trophy].n} · you carry ${tc}</em></div>
      <p class="muted small">${ok ? 'Make sure your hull is ready. There is no retreat from a guardian.' : 'Every enemy in this realm drops a trophy. Come back with enough to make the offering.'}</p>
      <div class="m-actions">${mbtn('Not yet', U.closeModal, 'ghost')}${mbtn('Make the offering', () => { U.closeModal(); G.summonBoss(); U.log(`${d.n} answers the offering.`); U.go('combat'); G.startTurn(); }, 'gold', !ok)}</div></div></div>`, 'wide');
  };

  const showPile = (k) => {
    const C = G.S.combat, P = C.ps[C.active]; const cards = [...P[k]];
    if (k === 'draw') cards.sort((a, b) => G.CARDS[a.id].n.localeCompare(G.CARDS[b.id].n));
    U.modal(`<h2 class="m-title">${{ draw: 'Draw pile', discard: 'Discard pile', exhaust: 'Exhausted' }[k]} <small>${G.coop() ? esc(pName(C.active)) + ' · ' : ''}${cards.length}</small></h2>${k === 'draw' ? '<p class="m-sub">Shown in alphabetical order. The real order is a secret.</p>' : ''}
      <div class="deck-grid modal-grid">${cards.map(c => U.card(c)).join('') || '<p class="muted">Empty.</p>'}</div><div class="m-actions">${mbtn('Close', U.closeModal, 'ghost')}</div>`, 'wide');
  };
  const showDeck = () => {
    const S = G.S;
    U.modal(S.players.map((p, i) => `<h2 class="m-title">${G.coop() ? `${pFace(i, 'sm')} ${esc(pName(i))}'s deck` : 'Your deck'} <small>${p.deck.length}</small></h2><div class="deck-grid modal-grid">${p.deck.map(c => U.card(c)).join('')}</div>`).join('<div class="m-sep"></div>') + `<div class="m-actions">${mbtn('Close', U.closeModal, 'ghost')}</div>`, 'wide');
  };

  const cardMenu = (uid) => {
    const S = G.S, o = G.ownerOf(uid); if (o < 0) return;
    const c = S.players[o].deck.find(x => x.u === uid);
    const d = G.CARDS[c.id];
    const canTemper = !c.up && ['weapon', 'tactic', 'divine'].includes(d.t);
    const tc = G.TEMPER_COST[d.tier || 0];
    const loom = G.built('heartwood_loom');
    const pc = G.purgeCost();
    U.modal(`<div class="cardmenu"><div class="cm-card">${U.card(c)}</div><div class="cm-side">
      <h2 class="m-title">${d.n}${c.up ? '<sup>+</sup>' : ''}</h2>
      ${canTemper ? `<div class="cm-act"><h4>Temper</h4><p>${loom ? 'Damage, Shield and Repair values go up.' : 'Requires the Heartwood Loom (Forge).'}</p><div class="temper-preview">${U.card({ id: c.id, up: true }, { cls: 'mini' })}</div><div class="pills">${costList(tc)}</div>${mbtn('Temper', () => { G.pay(tc); c.up = true; G.save(); U.closeModal(); U.render(); U.toast(`${d.n} Tempered`); }, 'gold sm', !loom || !G.canAfford(tc))}</div>` : `<p class="muted small">${c.up ? 'Already Tempered.' : 'This card cannot be Tempered.'}</p>`}
      <div class="cm-act"><h4>Purge</h4><p>Remove it from the deck for good. Price rises each time.</p><div class="pills">${costList({ shards: pc })}</div>${mbtn('Purge', () => { if (!removeCard(c)) return; S.shards -= pc; S.purges++; G.save(); U.closeModal(); U.render(); U.toast(`${d.n} purged`); }, 'sm danger', S.shards < pc || S.players[o].deck.length <= 5)}</div>
      <div class="m-actions">${mbtn('Close', U.closeModal, 'ghost')}</div></div></div>`, 'wide');
  };

  const showIntro = () => {
    const co = G.coop();
    U.modal(`<div class="intro"><div class="eyebrow">Welcome to the Sanctum${co ? ' · Co-op' : ''}</div><h2 class="m-title">How an Ascent works</h2>
      <ol class="steps">
        <li><span><b>Launch an expedition</b> into a realm from the Star Chart. Flip sectors, fight, and gather.</span></li>
        <li><span><b>Roll the Fate Die.</b> Weapons hit with their 1–3 effect, or their stronger 4–6 effect.</span></li>
        <li><span><b>Bring resources home.</b> Build structures and forge new cards and gear.</span></li>
        <li><span><b>Collect 3 trophies</b> and make an offering at the altar to summon the realm's guardian.</span></li>
        <li><span><b>Claim its key</b> to open the next realm. Five realms stand between you and the empty thrones.</span></li>
        ${co ? `<li><span><b>Take turns.</b> Player 1 plays a full turn, then Player 2, then the enemies. Watch whose portrait each enemy is aiming at.</span></li>` : ''}
      </ol>
      <div class="m-actions">${mbtn('Chart the first realm', () => { G.S.intro = false; G.save(); U.closeModal(); }, 'gold')}</div></div>`);
  };

  /* =========================================================
     ACTIONS
     ========================================================= */
  const nextBiome = () => Math.max(0, G.BIOMES.findIndex((b, i) => G.biomeUnlocked(i) && !G.hasKey(b.key)));
  const A = {
    m: el => { const f = U.mfn[el.dataset.k]; if (f) f(); },
    newgame: () => { const go = () => { U.draft = { mode: 'solo', picks: [] }; U.go('patron'); }; if (G.hasSave()) U.confirm('Start a new Ascent?', 'This erases your current progress for good.', 'Erase and begin', () => { G.wipe(); go(); }); else go(); },
    continue: () => { G.load(); U.tab = 'map'; U.ap = 0; U.sel = nextBiome(); if (G.S.combat) { U.go('combat'); if (!G.S.combat.ps[G.S.combat.active].hand.length) G.startTurn(); } else if (G.S.exp) U.go('expedition'); else U.go('sanctum'); },
    mode: el => { U.draft = { mode: el.dataset.k, picks: [] }; U.render(); },
    undopick: () => { U.draft.picks.pop(); U.render(); },
    pickpatron: el => {
      const D = U.draft; if (D.picks.includes(el.dataset.k)) return;
      D.picks.push(el.dataset.k);
      if (D.picks.length < (D.mode === 'coop' ? 2 : 1)) { U.render(); window.scrollTo(0, 0); return; }
      G.newGame(D.picks); U.tab = 'map'; U.sel = 0; U.ap = 0; U.go('sanctum'); showIntro();
    },
    totitle: () => U.go('title'),
    tab: el => { U.tab = el.dataset.k; U.render(); },
    armoryplayer: el => { U.ap = +el.dataset.i; U.render(); },
    selbiome: el => { U.sel = +el.dataset.i; U.render(); },
    launch: () => { if (!G.biomeUnlocked(U.sel)) return; G.startExpedition(U.sel); U.go('expedition'); U.toast(`Entering ${G.BIOMES[U.sel].n}`, 'big'); },
    build: el => { const s = G.STRUCTURES[el.dataset.k]; if (!G.canAfford(s.cost)) return; G.pay(s.cost); G.S.structures.push(el.dataset.k); G.save(); U.render(); U.toast(`${s.n} raised in the Sanctum`, 'big'); },
    craft: el => {
      const r = G.RECIPES.find(x => x.id === el.dataset.id); if (!r || !G.canAfford(r.cost)) return;
      if (r.kind === 'card') return giveCard(r.id, () => { G.pay(r.cost); G.save(); U.render(); }, `Forge ${G.CARDS[r.id].n} for whom?`);
      U.choosePlayer(`Forge ${G.GEAR[r.id].n} for whom?`, 'It installs right away if that vessel has a free slot.', i => {
        G.pay(r.cost); G.S.gear.push(r.id);
        const pl = G.S.players[i];
        if (pl.equipped.length < G.gearSlots() && !pl.equipped.includes(r.id)) { pl.equipped.push(r.id); U.toast(`Forged and installed ${G.GEAR[r.id].n}${G.coop() ? ' on ' + pName(i) : ''}`); }
        else U.toast(`Forged ${G.GEAR[r.id].n}. Install it in the Armory.`);
        G.save(); U.render();
      });
    },
    equip: el => { const pl = G.S.players[U.ap]; if (pl.equipped.length >= G.gearSlots() || pl.equipped.includes(el.dataset.id) || G.gearFree(el.dataset.id) <= 0) return; pl.equipped.push(el.dataset.id); G.save(); U.render(); },
    unequip: el => { const pl = G.S.players[U.ap]; pl.equipped = pl.equipped.filter(x => x !== el.dataset.id); G.save(); U.render(); },
    cardmenu: el => cardMenu(+el.dataset.uid),
    fast: el => { G.fast = el.checked; try { localStorage.setItem('gotc_fast', G.fast ? '1' : '0'); } catch (e) {} },
    abandon: () => U.confirm('Abandon this Ascent?', 'Everything you have built and gathered will be erased.', 'Abandon', () => { G.wipe(); U.go('title'); }),
    tile: el => {
      const i = +el.dataset.i, E = G.S.exp, t = E.tiles[i];
      if (t.done) { if (t.type === 'altar') showAltar(); else if (t.type === 'merchant') showMerchant(i); return; }
      if (!G.reachable(i)) return U.toast('Out of reach. Clear an adjacent sector first.');
      if (E.supply <= 0) return U.toast('Out of supply. Return to the Sanctum.');
      U.justFlipped = i;
      tileResult(G.enterTile(i), i);
    },
    viewdeck: showDeck,
    return: () => {
      const E = G.S.exp;
      const doIt = () => { const haul = G.returnToSanctum(); U.sel = nextBiome(); U.go('sanctum'); U.toast(Object.keys(haul).length ? 'Haul banked in the vault' : 'Back at the Sanctum', 'big'); };
      if (E.supply > 0 && !E.bossDown) U.confirm('Head home?', `Your haul is banked and ${G.coop() ? 'both hulls are' : 'your hull is'} fully repaired. This expedition ends.`, 'Return', doIt); else doIt();
    },
    pile: el => showPile(el.dataset.k),
    play: el => {
      if (G.busy) return;
      const C = G.S.combat, P = C.ps[C.active], uid = +el.dataset.uid, c = P.hand.find(x => x.u === uid); if (!c) return;
      G.pi = C.active;
      if (U.targeting === uid) { U.targeting = null; return U.render(); }
      if (!G.canPlay(c)) return U.toast(G.CARDS[c.id].t === 'hazard' ? 'Purging a Hazard costs 1 Aether' : 'Not enough Aether');
      const d = G.CARDS[c.id];
      if (d.t !== 'hazard' && G.needsTarget(d) && G.targetable().length > 1) { U.targeting = uid; return U.render(); }
      if (d.t !== 'hazard' && G.needsTarget(d) && G.targetable().length === 0) return U.toast('No valid target — they have phased out');
      U.targeting = null;
      G.playCard(uid, d.t !== 'hazard' && G.needsTarget(d) ? G.targetable()[0].i : undefined);
    },
    target: el => { const uid = U.targeting; if (!uid) return; U.targeting = null; G.playCard(uid, +el.dataset.i); },
    endturn: () => { if (G.busy) return; U.targeting = null; G.endTurn(); },
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) { if (U.targeting && !e.target.closest('.modal')) { U.targeting = null; U.render(); } return; }
    if (el.disabled) return;
    const f = A[el.dataset.act]; if (f) { if (el.tagName === 'INPUT') return; f(el); }
  });
  document.addEventListener('change', e => { const el = e.target.closest('[data-act="fast"]'); if (el) A.fast(el); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (U.targeting) { U.targeting = null; U.render(); } else if ($('#modal').classList.contains('on') && !$('#modal .rewards') && !$('#modal .pick') && !$('#modal .defeat') && !$('#modal .event')) U.closeModal(); }
    if ((e.key === 'e' || e.key === 'E') && U.screen === 'combat' && !$('#modal').classList.contains('on')) A.endturn();
  });

  /* ---------- starfield ---------- */
  const cv = document.getElementById('stars'), cx = cv.getContext('2d');
  let stars = [];
  const resize = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; stars = Array.from({ length: Math.floor(innerWidth * innerHeight / 5200) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, z: Math.random(), t: Math.random() * 6.28 })); };
  resize(); addEventListener('resize', resize);
  const tick = (now) => {
    cx.clearRect(0, 0, cv.width, cv.height);
    for (const s of stars) {
      s.y += (0.03 + s.z * 0.12) * devicePixelRatio; if (s.y > cv.height) { s.y = 0; s.x = Math.random() * cv.width; }
      const a = 0.25 + 0.6 * s.z * (0.6 + 0.4 * Math.sin(now / 900 + s.t));
      cx.fillStyle = `rgba(${230 + s.z * 25},${220 + s.z * 20},255,${a})`;
      const r = (0.4 + s.z * 1.1) * devicePixelRatio; cx.fillRect(s.x, s.y, r, r);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  /* ---------- boot ---------- */
  try { G.fast = localStorage.getItem('gotc_fast') === '1'; } catch (e) {}
  U.render();
})();
