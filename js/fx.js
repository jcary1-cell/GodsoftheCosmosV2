// Visual effects layer: 3D dice, card casts, projectiles, impacts, enemy lunges, kill shatters, tilt and parallax.
// Everything here draws into a fixed overlay (#fx), so it survives the UI's full re-renders.
(() => {
  const U = G.UI;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NS = 'http://www.w3.org/2000/svg';

  const layer = document.createElement('div'); layer.id = 'fx'; document.body.appendChild(layer);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'fx-svg');
  svg.innerHTML = '<defs><filter id="fxglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>';
  layer.appendChild(svg);
  const sizeSvg = () => svg.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  sizeSvg(); addEventListener('resize', sizeSvg);

  /* ---------- helpers ---------- */
  const T = ms => G.fast ? ms * .45 : ms;
  const wait = ms => new Promise(r => setTimeout(r, T(ms)));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ctr = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
  const div = (cls, css) => { const d = document.createElement('div'); d.className = cls; if (css) Object.assign(d.style, css); layer.appendChild(d); return d; };
  const at = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; return el; };
  const play = (el, kf, dur, o = {}) => {
    const a = el.animate(kf, { duration: T(dur), easing: o.ease || 'cubic-bezier(.2,.8,.2,1)', delay: T(o.delay || 0), fill: 'both' });
    if (!o.keep) a.onfinish = () => el.remove();
    return a;
  };
  const enemyCard = i => $(`.enemy[data-ei="${i}"] .e-card`);
  const shipBox = i => $(`.ship-panel[data-pi="${i}"]`) || $(`[data-fid="p${i}"]`);
  const shipSrc = i => { const el = $(`.ship-panel[data-pi="${i}"] .sp-art`) || shipBox(i); return el ? ctr(el) : { x: innerWidth / 2, y: innerHeight - 120 }; };
  const idOf = (() => { const m = new Map(); return d => { if (!m.size) Object.entries(G.CARDS).forEach(([k, v]) => m.set(v, k)); return m.get(d); }; })();
  const V3 = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };

  /* ---------- primitives ---------- */
  function sparks(x, y, color, n = 12, dist = 90, len = 22) {
    for (let k = 0; k < n; k++) {
      const a = rnd(0, 360), d = rnd(dist * .45, dist);
      const s = at(div('fx-spark', { background: `linear-gradient(to top, transparent, ${color}, #fff)`, height: rnd(len * .5, len) + 'px' }), x, y);
      play(s, [{ transform: `translate(-50%,-50%) rotate(${a}deg) translateY(0) scaleY(1)`, opacity: 1 },
               { transform: `translate(-50%,-50%) rotate(${a}deg) translateY(${-d}px) scaleY(.15)`, opacity: 0 }], rnd(380, 640), { ease: 'cubic-bezier(.1,.7,.3,1)' });
    }
  }
  function burst(x, y, color, size = 140, ring = true) {
    const f = at(div('fx-flash', { width: size + 'px', height: size + 'px', background: `radial-gradient(circle, #fff 0%, ${color} 28%, transparent 68%)` }), x, y);
    play(f, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0 }], 420);
    if (ring) {
      const r = at(div('fx-ring', { width: size + 'px', height: size + 'px', borderColor: color, boxShadow: `0 0 24px ${color}, inset 0 0 18px ${color}` }), x, y);
      play(r, [{ transform: 'translate(-50%,-50%) scale(.15)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.7)', opacity: 0 }], 580);
    }
  }
  function mote(x, y, color, size) {
    const m = at(div('fx-mote', { width: size + 'px', height: size + 'px', background: color, boxShadow: `0 0 ${size * 3}px ${color}` }), x, y);
    play(m, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 }], 460, { ease: 'linear' });
  }
  function quake(p = 6, dur = 320) {
    const app = document.getElementById('app'); if (!app) return;
    const kf = []; for (let k = 0; k < 7; k++) { const s = (1 - k / 7) * p; kf.push({ translate: `${rnd(-s, s)}px ${rnd(-s, s)}px` }); }
    kf.push({ translate: '0 0' });
    app.animate(kf, { duration: T(dur), easing: 'linear' });
  }
  function flashOn(el, color) {
    const r = el.getBoundingClientRect();
    const f = div('fx-hit', { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', background: `radial-gradient(70% 60% at 50% 45%, ${color}, transparent 75%)` });
    play(f, [{ opacity: 1 }, { opacity: 0 }], 300, { ease: 'ease-out' });
  }
  function screenTint(color, dur = 500) { const v = div('fx-tint', { background: color }); play(v, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], dur, { ease: 'ease-out' }); }
  function vignette(n) { const v = div('fx-vig'); play(v, [{ opacity: 0 }, { opacity: Math.min(1, .45 + n / 16), offset: .15 }, { opacity: 0 }], 650, { ease: 'ease-out' }); }
  const impact = (x, y, color, big) => { burst(x, y, color, big ? 230 : 150); sparks(x, y, color, big ? 20 : 12, big ? 150 : 100); if (big) quake(9); };

  function line(a, b, col, w, op = 1, glow = false) {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', a.x); l.setAttribute('y1', a.y); l.setAttribute('x2', b.x); l.setAttribute('y2', b.y);
    l.setAttribute('stroke', col); l.setAttribute('stroke-linecap', 'round'); l.style.strokeWidth = w + 'px'; l.style.opacity = op;
    if (glow) l.setAttribute('filter', 'url(#fxglow)');
    svg.appendChild(l); return l;
  }
  function poly(col, w, op = 1, glow = false) {
    const p = document.createElementNS(NS, 'polyline'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', col);
    p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('stroke-linecap', 'round'); p.style.strokeWidth = w + 'px'; p.style.opacity = op;
    if (glow) p.setAttribute('filter', 'url(#fxglow)');
    svg.appendChild(p); return p;
  }
  // a short bright segment that races along a→b
  function comet(a, b, col, w, dur, delay = 0) {
    const L = Math.hypot(b.x - a.x, b.y - a.y), seg = Math.min(L * .45, 220);
    [[col, w * 3.2, .55, true], ['#fff', w, 1, false]].forEach(([c, ww, op, gl]) => {
      const l = line(a, b, c, ww, op, gl); l.style.strokeDasharray = `${seg} ${L * 2}`;
      const an = l.animate([{ strokeDashoffset: seg }, { strokeDashoffset: -L + seg * .2 }], { duration: T(dur), delay: T(delay), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' });
      an.onfinish = () => l.remove();
    });
  }
  // move an element along a quadratic curve, leaving a trail
  function travel(el, a, c, b, dur, col, trail, done) {
    const t0 = performance.now(), D = T(dur); let last = 0;
    const f = now => {
      const t = Math.min(1, (now - t0) / D), e = t * t * (1.6 - .6 * t);
      const x = (1 - e) * (1 - e) * a.x + 2 * (1 - e) * e * c.x + e * e * b.x;
      const y = (1 - e) * (1 - e) * a.y + 2 * (1 - e) * e * c.y + e * e * b.y;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%)`;
      if (trail && now - last > 14) { last = now; mote(x + rnd(-2, 2), y + rnd(-2, 2), col, trail); }
      if (t < 1) requestAnimationFrame(f); else done();
    };
    requestAnimationFrame(f);
  }

  /* ---------- weapon styles ---------- */
  const STYLE = {
    laser_cannon: ['beam', '#ff4f86'], godspark_lance: ['beam', '#fff0b0'], neutron_blaster: ['beam', '#6dffb0'], thornlance: ['beam', '#a6ff5c'],
    missile_barrage: ['missile', '#ffae42'], salvo_protocol: ['missile', '#62ffe0'],
    plasma_torpedo: ['orb', '#ff6be6'], ichor_siphon: ['orb', '#ff3b5c'], psy_lash: ['orb', '#c48bff'],
    ion_pulse: ['bolt', '#8fd8ff'], arc_repeater: ['bolt', '#ffe27a'], emp_wave: ['bolt', '#7fb0ff'],
    quantum_bomb: ['nova', '#b38cff'], starfall_edict: ['starfall', '#ffe6a3'],
    gravity_well: ['vortex', '#9a6bff'], warp_drive: ['warp', '#76f0ff'],
  };
  const TYPEC = { weapon: '#e88cff', tactic: '#5de4d0', hazard: '#4aa3ff', loot: '#ffd27a', divine: '#ffc2d6' };

  const FX = {
    beam(a, b, col, land) {
      const L = Math.hypot(b.x - a.x, b.y - a.y);
      [[col, 18, .6, true], [col, 7, .9, false], ['#fff', 2.6, 1, false]].forEach(([c, w, op, gl]) => {
        const l = line(a, b, c, w, op, gl); l.style.strokeDasharray = L;
        l.animate([{ strokeDashoffset: L, strokeWidth: w + 'px' }, { strokeDashoffset: 0, strokeWidth: w + 'px', offset: .25 },
                   { strokeDashoffset: 0, strokeWidth: w * 1.5 + 'px', offset: .4 }, { strokeDashoffset: 0, strokeWidth: '0px' }],
                  { duration: T(420), fill: 'both', easing: 'ease-out' }).onfinish = () => l.remove();
      });
      setTimeout(land, T(105));
    },
    bolt(a, b, col, land) {
      const g = poly(col, 14, .6, true), m = poly(col, 5, .9), c = poly('#fff', 2);
      const zig = () => {
        const n = 10, nx = -(b.y - a.y), ny = b.x - a.x, L = Math.hypot(nx, ny) || 1, out = [];
        for (let k = 0; k <= n; k++) { const t = k / n, j = k && k < n ? 30 * Math.sin(Math.PI * t) + 6 : 0, o = rnd(-j, j); out.push(`${a.x + (b.x - a.x) * t + nx / L * o},${a.y + (b.y - a.y) * t + ny / L * o}`); }
        return out.join(' ');
      };
      let k = 0;
      const step = () => { const p = zig(); [g, m, c].forEach(e => e.setAttribute('points', p)); if (++k < 6) setTimeout(step, T(50)); else [g, m, c].forEach(e => e.remove()); };
      step(); setTimeout(land, T(60));
    },
    orb(a, b, col, land, o = {}) {
      const s = o.size || 30;
      const el = div('fx-orb', { width: s + 'px', height: s + 'px', background: `radial-gradient(circle, #fff 0 20%, ${col} 42%, transparent 70%)`, boxShadow: `0 0 ${s}px ${s / 4}px ${col}` });
      const c = { x: (a.x + b.x) / 2 + rnd(-90, 90), y: Math.min(a.y, b.y) - rnd(40, 150) * (o.arc ?? 1) };
      travel(el, a, c, b, o.dur || 430, col, o.trail ?? Math.round(s / 3), () => { el.remove(); land(); });
    },
    missile(a, b, col, land) {
      let n = 0;
      for (let k = 0; k < 3; k++) setTimeout(() => FX.orb(a, { x: b.x + rnd(-28, 28), y: b.y + rnd(-28, 28) }, col,
        () => { if (++n === 1) land(); else { burst(b.x + rnd(-30, 30), b.y + rnd(-30, 30), col, 90); } }, { size: 13, dur: rnd(440, 580), arc: 2.4, trail: 5 }), T(k * 75));
    },
    vortex(a, b, col, land) {
      FX.orb(a, b, col, () => {
        const r = at(div('fx-vortex', { borderColor: col, boxShadow: `0 0 50px ${col}, inset 0 0 40px ${col}` }), b.x, b.y);
        play(r, [{ transform: 'translate(-50%,-50%) scale(2.6) rotate(0deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.2) rotate(220deg)', opacity: 1, offset: .5 },
                 { transform: 'translate(-50%,-50%) scale(.08) rotate(560deg)', opacity: 1 }], 400, { ease: 'cubic-bezier(.5,0,.8,.4)' });
        setTimeout(land, T(380));
      }, { size: 42 });
    },
    warp(a, b, col, land) {
      for (let k = 0; k < 6; k++) { const o = { x: rnd(-34, 34), y: rnd(-34, 34) }; comet({ x: a.x + o.x, y: a.y + o.y }, { x: b.x + o.x * .25, y: b.y + o.y * .25 }, k ? col : '#fff', k ? 1.6 : 2.6, 220, k * 22); }
      setTimeout(land, T(210));
    },
    starfall(a, b, col, land) {
      const from = { x: b.x - rnd(180, 320), y: -60 };
      comet(from, b, col, 4.5, 360);
      setTimeout(land, T(330));
    },
  };
  function shoot(style, a, b, col, delay, big) {
    return new Promise(res => setTimeout(() => {
      (FX[style] || FX.orb)(a, b, col, () => { impact(b.x + rnd(-8, 8), b.y + rnd(-8, 8), col, big); res(); });
    }, T(delay)));
  }

  /* ---------- casting a card ---------- */
  let cast = null;
  function endCast(instant, color) {
    if (!cast) return;
    const { el, t, x, y } = cast; cast = null;
    if (instant) { el.remove(); return; }
    el.getAnimations().forEach(a => a.cancel());
    el.style.transform = t;
    el.animate([{ filter: 'brightness(1.3) blur(0px)', opacity: 1, transform: t }, { filter: 'brightness(3.2) blur(8px)', opacity: 0, transform: t + ' scale(1.3)' }],
      { duration: T(300), easing: 'ease-out', fill: 'forwards' }).onfinish = () => el.remove();
    sparks(x, y, color || '#fff', 14, 130, 16);
  }
  U.cast = (uid, d) => {
    endCast(true);
    const slot = $(`.hand-slot[data-uid="${uid}"]`), card = slot && slot.querySelector('.card'); if (!card) return;
    const r = card.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    const c = card.cloneNode(true); c.classList.add('fx-card'); c.classList.remove('playable', 'unaffordable', 'tilting');
    c.style.setProperty('--cw', w + 'px');
    Object.assign(c.style, { left: sx - w / 2 + 'px', top: sy - h / 2 + 'px' });
    layer.appendChild(c);
    const roll = G.isRoll(d), wide = innerWidth > 1000;
    const tx = roll && wide ? innerWidth / 2 - 400 : innerWidth / 2, ty = roll && !wide ? innerHeight * .2 : innerHeight * .46;
    const rot = parseFloat(slot.style.getPropertyValue('--r')) || 0, dx = tx - sx, dy = ty - sy;
    const end = `translate(${dx}px, ${dy}px) perspective(900px) rotateX(8deg) rotateY(${roll ? 16 : -10}deg) scale(1.06)`;
    const fly = c.animate([
      { transform: `translate(0,0) perspective(900px) rotate(${rot}deg)`, filter: 'brightness(1)' },
      { transform: `translate(${dx * .55}px, ${dy * .8}px) perspective(900px) rotateX(24deg) rotateY(${roll ? 30 : -26}deg) rotate(${rot / 2}deg) scale(1.16)`, filter: 'brightness(1.6)', offset: .55 },
      { transform: end, filter: 'brightness(1.1)' },
    ], { duration: T(roll ? 480 : 340), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    const me = cast = { el: c, t: end, x: tx, y: ty, arrived: fly.finished.catch(() => {}) };
    const col = TYPEC[d.t] || '#fff';
    fly.finished.then(() => {
      if (cast !== me) return;
      // a slow levitating hover while the die rolls
      c.animate([{ transform: end }, { transform: end + ' translateY(-7px)' }], { duration: 1300, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
      if (d.t === 'hazard') { burst(tx, ty, col, 220); endCast(false, col); }
    }).catch(() => {});
    setTimeout(() => { if (cast === me) endCast(false, col); }, 5000);
  };

  /* ---------- a card resolving ---------- */
  U.strike = async (d, ops, target, pi, o = {}) => {
    const [style, col] = STYLE[idOf(d)] || [d.t === 'weapon' ? 'orb' : 'mote', TYPEC[d.t] || '#e88cff'];
    if (cast) await cast.arrived;
    const src = cast ? { x: cast.x, y: cast.y } : shipSrc(pi);
    ops = ops || [];
    const dmg = ops.filter(x => x.op === 'dmg');
    if (o.miss) {
      endCast(false, col);
      await new Promise(r => FX.orb(src, { x: src.x + rnd(-260, 260), y: -80 }, col, r, { size: 24, dur: 420 }));
      return;
    }
    if (!dmg.length) {
      // support card: its light streams into the vessel it helps
      endCast(false, col);
      const dst = shipSrc(G.coop() && ops.some(x => x.ally) ? 1 - pi : pi);
      for (let k = 0; k < 9; k++) setTimeout(() => { const el = div('fx-orb', { width: '9px', height: '9px', background: '#fff', boxShadow: `0 0 14px 4px ${col}` });
        travel(el, { x: src.x + rnd(-40, 40), y: src.y + rnd(-50, 50) }, { x: (src.x + dst.x) / 2 + rnd(-160, 160), y: Math.min(src.y, dst.y) - rnd(0, 120) }, dst, rnd(380, 520), col, 3, () => el.remove()); }, T(k * 28));
      await wait(430);
      burst(dst.x, dst.y, col, 120);
      return;
    }
    const all = dmg.some(x => x.all), hits = Math.min(3, Math.max(...dmg.map(x => x.x || 1)));
    const tg = all ? G.targetable() : [target && !target.dead ? target : G.targetable()[0]].filter(Boolean);
    const pts = tg.map(e => enemyCard(e.i)).filter(Boolean).map(ctr);
    endCast(false, col);
    if (!pts.length) return;
    burst(src.x, src.y, col, 110, false);
    const big = dmg.some(x => x.n * (x.x || 1) >= 9);
    if (style === 'nova') {
      const m = { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length };
      await new Promise(r => FX.orb(src, m, col, r, { size: 46, dur: 480 }));
      const n = at(div('fx-nova', { background: `radial-gradient(circle, #fff 0 8%, ${col} 30%, transparent 66%)` }), m.x, m.y);
      play(n, [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: .9, offset: .4 }, { transform: 'translate(-50%,-50%) scale(1.3)', opacity: 0 }], 650);
      screenTint('rgba(180,140,255,.18)', 500); quake(10, 380);
      pts.forEach(p => impact(p.x, p.y, col, false));
      return;
    }
    const lands = [];
    for (let h = 0; h < hits; h++) pts.forEach((p, j) => lands.push(shoot(style, src, p, col, h * 150 + j * 60, big && h === hits - 1)));
    await Promise.all(lands);
  };

  /* ---------- enemies ---------- */
  const baseBanner = U.banner;
  U.banner = (i, name, special) => {
    if (!special) return baseBanner(i, name, special);
    const C = G.S.combat, e = C && C.enemies[i];
    const band = div('fx-band'); band.innerHTML = `<small>${e ? esc(e.n) : ''}</small><b>${esc(name)}</b>`;
    play(band, [{ opacity: 0, transform: 'translateY(-50%) scaleY(0)' }, { opacity: 1, transform: 'translateY(-50%) scaleY(1)', offset: .14 },
                { opacity: 1, transform: 'translateY(-50%) scaleY(1)', offset: .78 }, { opacity: 0, transform: 'translateY(-50%) scaleY(.4)' }], 1150);
    screenTint('rgba(255,110,60,.16)', 700); quake(5, 260);
  };
  function claw(p, col, big) {
    const b = p.r, w = Math.min(b.width * .8, 220);
    for (let k = 0; k < 3; k++) {
      const s = at(div('fx-claw', { width: w + 'px', background: `linear-gradient(90deg, transparent, ${col} 25%, #fff 55%, ${col} 80%, transparent)`, boxShadow: `0 0 14px ${col}`, height: (big ? 5 : 3.5) + 'px' }), p.x, p.y + (k - 1) * 16);
      play(s, [{ transform: 'translate(-50%,-50%) rotate(-24deg) scaleX(0)', opacity: 1 }, { transform: 'translate(-50%,-50%) rotate(-24deg) scaleX(1)', opacity: 1, offset: .35 },
               { transform: 'translate(-50%,-50%) rotate(-24deg) scaleX(1.05)', opacity: 0 }], 420, { delay: k * 40, ease: 'cubic-bezier(.2,.9,.3,1)' });
    }
  }
  U.lunge = async (e, victims, m, k) => {
    const el = enemyCard(e.i); if (!el) return;
    if (m.special && !k) await wait(480);
    const a = ctr(el), quick = k > 0, dur = quick ? 300 : 460;
    const col = m.special ? '#ffab4a' : '#ff4d6d';
    el.animate([{ transform: 'none' }, { transform: 'translateY(-18px) scale(.96) rotate(-1.5deg)', offset: quick ? .2 : .38 },
                { transform: 'translateY(58px) scale(1.12) rotate(1deg)', offset: .62 }, { transform: 'none' }], { duration: T(dur), easing: 'cubic-bezier(.3,.6,.2,1)' });
    await wait(dur * .48);
    victims.forEach(v => {
      const box = shipBox(v); if (!box) return; const b = ctr(box);
      comet({ x: a.x, y: a.r.bottom - 30 }, b, col, m.special ? 6 : 3.5, 150);
      setTimeout(() => claw(b, col, m.special), T(120));
    });
    await wait(dur * .52);
  };
  U.kill = e => {
    const card = enemyCard(e.i); if (!card) return;
    const r = card.getBoundingClientRect();
    const wrap = div('fx-shatter', { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    const C = 3, R = 4, P = [];
    for (let y = 0; y <= R; y++) { P.push([]); for (let x = 0; x <= C; x++) P[y].push([x / C * 100 + (x % C ? rnd(-10, 10) : 0), y / R * 100 + (y % R ? rnd(-8, 8) : 0)]); }
    const tris = [];
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const a = P[y][x], b = P[y][x + 1], c = P[y + 1][x], d = P[y + 1][x + 1]; tris.push([a, b, d], [a, d, c]); }
    tris.forEach(t => {
      const s = card.cloneNode(true); s.classList.add('fx-shard'); s.classList.remove('tilting');
      s.style.clipPath = `polygon(${t.map(p => p[0] + '% ' + p[1] + '%').join(',')})`;
      wrap.appendChild(s);
      const cx = (t[0][0] + t[1][0] + t[2][0]) / 3 - 50, cy = (t[0][1] + t[1][1] + t[2][1]) / 3 - 50, k = rnd(1.8, 3.4);
      s.animate([{ transform: 'translate3d(0,0,0)', filter: 'brightness(2.8) saturate(1.4)', opacity: 1 },
                 { transform: `translate3d(${cx * k * .6}px, ${cy * k * .6 - 10}px, ${rnd(0, 120)}px) rotateX(${rnd(-60, 60)}deg) rotateY(${rnd(-60, 60)}deg)`, filter: 'brightness(1.4)', opacity: 1, offset: .25 },
                 { transform: `translate3d(${cx * k}px, ${cy * k + rnd(60, 140)}px, ${rnd(-140, 180)}px) rotateX(${rnd(-200, 200)}deg) rotateY(${rnd(-200, 200)}deg) rotateZ(${rnd(-90, 90)}deg)`, filter: 'brightness(.5)', opacity: 0 }],
                { duration: T(rnd(850, 1200)), easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
    });
    card.style.visibility = 'hidden';
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, col = e.boss ? '#ff4d6d' : '#ffd28a';
    burst(cx, cy, col, Math.max(r.width, r.height) * 1.4); sparks(cx, cy, '#ffe6b0', 24, 220, 30);
    if (e.boss) { quake(16, 700); screenTint('rgba(255,240,220,.35)', 600); }
    setTimeout(() => wrap.remove(), T(1300));
  };

  /* ---------- floating numbers + reactions ---------- */
  const baseFloat = U.float;
  function shield(el) {
    const r = el.getBoundingClientRect();
    const s = div('fx-shield', { left: r.left - 8 + 'px', top: r.top - 8 + 'px', width: r.width + 16 + 'px', height: r.height + 16 + 'px' });
    play(s, [{ opacity: 0, transform: 'scale(.92)', backgroundPosition: '0% 0' }, { opacity: 1, transform: 'scale(1.03)', offset: .3 }, { opacity: 0, transform: 'scale(1)', backgroundPosition: '200% 0' }], 760);
  }
  function rise(el, col, n) {
    const r = el.getBoundingClientRect();
    flashOn(el, col.replace(')', ',.35)').replace('rgb', 'rgba'));
    for (let k = 0; k < n; k++) {
      const m = at(div('fx-mote', { width: '6px', height: '6px', background: '#fff', boxShadow: `0 0 12px 3px ${col}` }), r.left + rnd(.1, .9) * r.width, r.bottom - rnd(0, r.height * .4));
      play(m, [{ transform: 'translate(-50%,-50%) translateY(0) scale(1)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(-50%,-50%) translateY(${-rnd(50, 110)}px) scale(.3)`, opacity: 0 }], rnd(600, 950), { delay: k * 35, ease: 'ease-out' });
    }
  }
  U.float = (fid, txt, kind) => {
    const isE = fid[0] === 'e', idx = +fid.slice(1);
    const tgt = isE ? enemyCard(idx) : shipBox(idx);
    if (kind === 'dmg' && tgt) {
      const n = Math.abs(parseInt(txt, 10)) || 0, b = tgt.getBoundingClientRect();
      const el = div('fx-num ' + (isE ? (n >= 10 ? 'crit' : 'hit') : 'hurt'));
      el.textContent = txt; el.style.fontSize = Math.round(32 + Math.min(n, 24) * 1.8) + 'px';
      const tilt = rnd(-9, 9);
      at(el, b.left + b.width / 2 + rnd(-38, 38), b.top + b.height * (isE ? .4 : .15) + rnd(-12, 12));
      play(el, [
        { transform: `translate(-50%,-50%) scale(2.8) rotate(${tilt * 2}deg)`, opacity: 0 },
        { transform: `translate(-50%,-50%) scale(.9) rotate(${tilt}deg)`, opacity: 1, offset: .1 },
        { transform: `translate(-50%,-50%) scale(1.06) rotate(${tilt}deg)`, opacity: 1, offset: .2 },
        { transform: `translate(-50%,-140%) scale(1) rotate(${tilt}deg)`, opacity: 1, offset: .72 },
        { transform: `translate(-50%,-200%) scale(.88) rotate(${tilt}deg)`, opacity: 0 }], 1300, { ease: 'cubic-bezier(.2,.7,.3,1)' });
      flashOn(tgt, isE ? 'rgba(255,255,255,.8)' : 'rgba(255,50,80,.75)');
      if (!isE) { vignette(n); if (n >= 8) quake(Math.min(14, 4 + n / 2)); }
      return;
    }
    baseFloat(fid, txt, kind);
    if (!tgt) return;
    if (kind === 'guard') shield(tgt);
    else if (kind === 'heal') rise(tgt, 'rgb(109,255,168)', 12);
    else if (kind === 'buff') rise(tgt, 'rgb(158,245,230)', 6);
    else if (kind === 'status') { const c = ctr(tgt); burst(c.x, c.y, 'rgba(255,226,138,.8)', 110); }
  };

  /* ---------- 3D dice ---------- */
  const FACE = { 1: 'rotateY(0deg)', 6: 'rotateY(180deg)', 3: 'rotateY(90deg)', 4: 'rotateY(-90deg)', 2: 'rotateX(90deg)', 5: 'rotateX(-90deg)' };
  const ORIENT = { 1: 'rotateY(0deg)', 6: 'rotateY(-180deg)', 3: 'rotateY(-90deg)', 4: 'rotateY(90deg)', 2: 'rotateX(-90deg)', 5: 'rotateX(90deg)' };
  const cube = v => `<div class="d3 d6x"><div class="d3-spin"><div class="d3-orient" style="transform:${ORIENT[v]}">
    ${['rotateY(0deg)', 'rotateY(90deg)', 'rotateX(90deg)'].map(t => `<div class="d3-core" style="transform:${t}"></div>`).join('')}
    ${[1, 2, 3, 4, 5, 6].map(f => `<div class="d3-face${f === v ? ' top' : ''}" style="transform:${FACE[f]} translateZ(var(--h))">${U.dieFace(f)}</div>`).join('')}
  </div></div></div>`;

  const PHI = (1 + Math.sqrt(5)) / 2;
  const ICO = (() => {
    const V = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]];
    const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2, e = (p, q) => Math.abs(d2(p, q) - 4) < 1e-6;
    const F = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (e(V[i], V[j]) && e(V[j], V[k]) && e(V[i], V[k])) F.push([V[i], V[j], V[k]]);
    const cen = f => [0, 1, 2].map(a => (f[0][a] + f[1][a] + f[2][a]) / 3);
    const num = []; let next = 1;
    F.forEach((f, i) => {
      if (num[i]) return; const c = cen(f);
      const j = F.findIndex(g => { const h = cen(g); return Math.abs(h[0] + c[0]) + Math.abs(h[1] + c[1]) + Math.abs(h[2] + c[2]) < 1e-6; });
      num[i] = next; num[j] = 21 - next; next++;
    });
    return F.map((v, i) => ({ v, n: num[i] }));
  })();
  const m3 = (c1, c2, c3, t) => `matrix3d(${c1[0]},${c1[1]},${c1[2]},0,${c2[0]},${c2[1]},${c2[2]},0,${c3[0]},${c3[1]},${c3[2]},0,${t[0]},${t[1]},${t[2]},1)`;
  function d20html(result, rad) {
    const s = rad / Math.sqrt(1 + PHI * PHI);
    const faces = ICO.map(({ v, n }) => {
      let [A, B, C] = v.map(p => V3.mul(p, s));
      const g = V3.mul(V3.add(V3.add(A, B), C), 1 / 3);
      let N = V3.norm(V3.cross(V3.sub(B, A), V3.sub(C, A)));
      if (V3.dot(N, g) < 0) { [B, C] = [C, B]; N = V3.mul(N, -1); }
      const Vd = V3.norm(V3.sub(g, A)), Ud = V3.cross(Vd, N);
      return { A, B, C, g, N, U: Ud, V: Vd, n };
    });
    const tf = faces.find(f => f.n === result) || faces[0];
    const rot = p => [V3.dot(tf.U, p), V3.dot(tf.V, p), V3.dot(tf.N, p)];
    const L = V3.norm([-.35, -.6, .75]);
    const orient = `matrix3d(${tf.U[0]},${tf.V[0]},${tf.N[0]},0,${tf.U[1]},${tf.V[1]},${tf.N[1]},0,${tf.U[2]},${tf.V[2]},${tf.N[2]},0,0,0,0,1)`;
    const html = faces.map(f => {
      const lit = Math.max(0, V3.dot(rot(f.N), L)), l = Math.round(14 + lit * 50);
      const fm = m3(V3.mul(V3.sub(f.B, f.A), .01), V3.mul(V3.sub(f.C, f.A), .01), f.N, f.A);
      const lm = m3(f.U, f.V, f.N, V3.add(f.g, V3.mul(f.N, .6)));
      const top = f === tf ? ' top' : '';
      return `<i class="d20-f${top}" style="transform:${fm};--l:${l}%"></i><b class="d20-n${top}" style="transform:${lm}"><span>${f.n}</span></b>`;
    }).join('');
    return `<div class="d3 d20x"><div class="d3-spin"><div class="d3-orient" style="transform:${orient}">${html}</div></div></div>`;
  }

  function tumble(spin, shadow, dur) {
    const sg = Math.random() < .5 ? -1 : 1;
    const a = 360 * (2 + (Math.random() * 2 | 0)) * sg, b = 360 * (1 + (Math.random() * 2 | 0)) * -sg, c = 360 * sg;
    const IN = 'cubic-bezier(.55,0,1,.55)', OUT = 'cubic-bezier(0,.45,.45,1)';
    const k = (t, x, y, f, ease) => ({ offset: t, easing: ease, transform: `translate3d(${x}px, ${y}px, 0) rotateX(${a * f}deg) rotateY(${b * f}deg) rotateZ(${c * f}deg)` });
    spin.animate([k(0, -190, -280, 1, IN), k(.5, -44, 0, .3, OUT), k(.68, -20, -52, .13, IN), k(.82, -7, 0, .05, OUT), k(.91, -2, -11, .015, IN), k(1, 0, 0, 0)],
      { duration: dur, fill: 'both' });
    const sk = (t, x, s, o) => ({ offset: t, transform: `translateX(${x}px) scale(${s})`, opacity: o });
    shadow.animate([sk(0, -190, .25, .1), sk(.5, -44, 1, .75), sk(.68, -20, .72, .45), sk(.82, -7, 1, .75), sk(.91, -2, .93, .7), sk(1, 0, 1, .75)], { duration: dur, fill: 'both' });
  }
  function roll3d(ov, html, readHTML, dur, hold, onLand) {
    return new Promise(res => {
      ov.innerHTML = `<div class="d3-stage"><div class="d3-shadow"></div>${html}</div>${readHTML}`;
      const die = ov.querySelector('.d3');
      tumble(ov.querySelector('.d3-spin'), ov.querySelector('.d3-shadow'), dur);
      setTimeout(() => { const c = ctr(die); burst(c.x, c.r.bottom - 6, 'rgba(255,255,255,.35)', 130); }, dur * .5);
      setTimeout(() => { ov.classList.add('settled'); onLand(die); }, dur);
      setTimeout(() => { ov.className = 'dice-ov'; ov.innerHTML = ''; res(); }, dur + hold);
    });
  }
  U.showRoll = (r, d, branch, fear) => {
    const ov = $('#dice'); ov.className = 'dice-ov on d3ov';
    const label = fear ? 'Fear Factor — miss' : branch === 'p' ? '1–3 · Primary' : `4–6 · ${esc(d.sn)}`;
    const face = Math.max(1, Math.min(6, r.raw || r.val));
    const read = `<div class="roll-read"><div class="rr-card">${esc(d.n)}</div><div class="rr-math">${r.parts && r.parts.length ? `Rolled ${r.raw} ${r.parts.map(esc).join(' ')} = <b>${r.val}</b>` : `Rolled <b>${r.val}</b>`}</div><div class="rr-out ${fear ? 'fear' : branch}">${label}</div></div>`;
    const kind = fear ? 'fear' : branch === 'p' ? 'lo' : 'hi', col = { fear: '#ff4d6d', lo: '#8fc4ff', hi: '#ffd27a' }[kind];
    return roll3d(ov, cube(face), read, G.fast ? 520 : 960, G.fast ? 320 : 640, die => {
      die.classList.add('landed', kind); die.parentNode.classList.add(kind);
      const c = ctr(die); burst(c.x, c.y, col, 230);
      if (kind === 'hi') { sparks(c.x, c.y, '#ffe6a3', 18, 150); quake(4, 220); }
    });
  };
  U.showD20 = (r, title, text) => {
    const ov = $('#dice'); ov.className = 'dice-ov on d20ov d3ov';
    const who = G.coop() && G.S.combat ? ' · ' + esc(G.patronOf(G.pi).n) : '';
    const read = `<div class="roll-read"><div class="rr-card">${esc(title)}</div><div class="rr-math">d20 · rolled <b>${r}</b>${who}</div><div class="rr-out">${esc(text)}</div></div>`;
    const good = r >= 11, col = good ? '#ffd27a' : '#ff4d6d';
    return roll3d(ov, d20html(r, 78), read, G.fast ? 600 : 1150, G.fast ? 380 : 1100, die => {
      die.classList.add('landed', good ? 'hi' : 'bad'); die.parentNode.classList.add(good ? 'hi' : 'bad');
      const c = ctr(die); burst(c.x, c.y, col, 260); sparks(c.x, c.y, col, 20, 170);
      if (!good) { screenTint('rgba(255,40,80,.14)', 600); quake(6, 300); }
    });
  };

  /* ---------- tilt + parallax ---------- */
  let raf = 0, mx = .5, my = .5, lastT = null;
  const root = document.documentElement;
  document.addEventListener('pointermove', ev => {
    mx = ev.clientX / innerWidth; my = ev.clientY / innerHeight;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; root.style.setProperty('--px', (mx - .5).toFixed(3)); root.style.setProperty('--py', (my - .5).toFixed(3)); });
    const c = ev.target.closest && ev.target.closest('.hand-slot .card, .e-card, .pick-slot .card, .shop-item .card, .patron');
    if (lastT && lastT !== c) { lastT.classList.remove('tilting'); ['--rx', '--ry'].forEach(p => lastT.style.removeProperty(p)); }
    if (c) {
      const r = c.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width - .5, py = (ev.clientY - r.top) / r.height - .5;
      c.style.setProperty('--rx', (-py * 14).toFixed(2) + 'deg'); c.style.setProperty('--ry', (px * 18).toFixed(2) + 'deg');
      c.style.setProperty('--mx', ((px + .5) * 100).toFixed(1) + '%'); c.style.setProperty('--my', ((py + .5) * 100).toFixed(1) + '%');
      c.classList.add('tilting');
    }
    lastT = c;
  }, { passive: true });
})();
