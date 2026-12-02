// Generative ambient score. Pure Web Audio: no files.
// Each screen sets a mood; the score drifts between moods with slow crossfades.
(() => {
  const SCALES = {
    major:    [0, 2, 4, 5, 7, 9, 11],
    lydian:   [0, 2, 4, 6, 7, 9, 11],
    dorian:   [0, 2, 3, 5, 7, 9, 10],
    aeolian:  [0, 2, 3, 5, 7, 8, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11],
  };
  // root = MIDI note of the pad's bass, prog = scale-degree roots, bar = seconds per chord
  const MOODS = {
    sanctum:  { root: 50, scale: 'major',    prog: [0, 5, 3, 4], bar: 9,  cut: 1400, bell: .28 },
    realm0:   { root: 50, scale: 'dorian',   prog: [0, 3, 6, 0], bar: 9,  cut: 1300, bell: .24 }, // Rootlands: warm, woody
    realm1:   { root: 52, scale: 'lydian',   prog: [0, 1, 4, 1], bar: 8,  cut: 1700, bell: .3  }, // Stormcrown: airy, bright
    realm2:   { root: 45, scale: 'phrygian', prog: [0, 1, 5, 0], bar: 10, cut: 1000, bell: .18 }, // Derelict Reach: cold
    realm3:   { root: 48, scale: 'harmonic', prog: [0, 5, 3, 4], bar: 9,  cut: 1100, bell: .2  }, // Crimson Deep: uneasy
    realm4:   { root: 53, scale: 'lydian',   prog: [0, 4, 2, 5], bar: 11, cut: 1600, bell: .32 }, // Firmament: vast
  };

  const M = window.Music = { on: true, vol: 0.5, started: false, mood: null, mode: 'calm' };
  try { M.on = localStorage.getItem('gotc_music') !== '0'; const v = parseFloat(localStorage.getItem('gotc_vol')); if (v >= 0 && v <= 1) M.vol = v; } catch (e) {}

  let ac, master, bus, verb, delay, droneA = null, nextChord = 0, nextBeat = 0, step = 0, beatN = 0, timer;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const note = (md, deg, oct = 0) => { const sc = SCALES[md.scale], n = sc.length; const o = Math.floor(deg / n); return md.root + sc[((deg % n) + n) % n] + 12 * (o + oct); };
  const cur = () => MOODS[M.mood] || MOODS.sanctum;

  function impulse(sec) {
    const len = ac.sampleRate * sec, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    return b;
  }

  function init() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0; master.connect(comp);
    bus = ac.createGain(); bus.gain.value = .6; bus.connect(master);
    verb = ac.createConvolver(); verb.buffer = impulse(5);
    const wet = ac.createGain(); wet.gain.value = .9; verb.connect(wet); wet.connect(master);
    delay = ac.createDelay(2); delay.delayTime.value = .55;
    const fb = ac.createGain(); fb.gain.value = .38; const dl = ac.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 2400;
    delay.connect(dl); dl.connect(fb); fb.connect(delay); dl.connect(verb); dl.connect(bus);
    nextChord = ac.currentTime + .2; nextBeat = ac.currentTime + .5;
    timer = setInterval(schedule, 200);
    document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : (M.on && ac.resume()); });
  }

  function out(node, dry, wet) { const d = ac.createGain(); d.gain.value = dry; node.connect(d); d.connect(bus); const w = ac.createGain(); w.gain.value = wet; node.connect(w); w.connect(verb); }

  // soft detuned pad note
  function pad(m, t, dur, cut, lvl) {
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .4;
    f.frequency.setValueAtTime(cut * .5, t); f.frequency.linearRampToValueAtTime(cut, t + dur * .5); f.frequency.linearRampToValueAtTime(cut * .6, t + dur + 3);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + 2.8); g.gain.setValueAtTime(lvl, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 4);
    f.connect(g); out(g, .5, .8);
    [-7, 6].forEach((dt, i) => { const o = ac.createOscillator(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = hz(m); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + 4.2); });
  }

  // glassy bell
  function bell(m, t, lvl) {
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 3.5);
    out(g, .25, 1); g.connect(delay);
    [[1, 1], [2.76, .25], [5.4, .08]].forEach(([r, a]) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.value = hz(m) * r; og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + 3.6); });
  }

  // low heartbeat for fights
  function thump(t, lvl, f0) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f0 * 1.8, t); o.frequency.exponentialRampToValueAtTime(f0, t + .12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
    o.connect(g); out(g, .9, .15); o.start(t); o.stop(t + .75);
  }

  // continuous root drone, crossfaded on mood change
  function drone() {
    const md = cur(), t = ac.currentTime;
    if (droneA) { const old = droneA; old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(old.g.gain.value, t); old.g.gain.linearRampToValueAtTime(0, t + 4); old.os.forEach(o => o.stop(t + 4.2)); }
    const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = M.mode === 'boss' ? 260 : 380;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(M.mode === 'calm' ? .09 : .13, t + 5);
    f.connect(g); out(g, .7, .5);
    const os = [md.root - 12, md.root - 5].map((m, i) => { const o = ac.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = hz(m); o.detune.value = i ? 3 : -3; o.connect(f); o.start(t); return o; });
    if (M.mode === 'boss') { // slow tremble under guardians
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .35; lg.gain.value = 120; l.connect(lg); lg.connect(f.frequency); l.start(t); os.push(l);
    }
    droneA = { g, os };
  }

  function schedule() {
    if (!ac || ac.state !== 'running') return;
    const md = cur(), horizon = ac.currentTime + 1.2;
    const fight = M.mode !== 'calm', boss = M.mode === 'boss';
    const bar = fight ? md.bar * .75 : md.bar;
    while (nextChord < horizon) {
      const deg = md.prog[step++ % md.prog.length];
      const cut = md.cut * (fight ? .75 : 1) * (boss ? .8 : 1);
      [0, 2, 4, 6].forEach((k, i) => pad(note(md, deg + k, i === 0 ? 0 : 1), nextChord + i * .12, bar, cut, i === 0 ? .045 : .032));
      nextChord += bar;
    }
    const beat = fight ? (boss ? .68 : .82) : 1.5;
    while (nextBeat < horizon) {
      const b = beatN++;
      if (fight && b % 2 === 0) thump(nextBeat, boss ? .32 : .22, hz(md.root - 24));
      if (boss && b % 4 === 3) thump(nextBeat + beat * .5, .14, hz(md.root - 24));
      if (Math.random() < md.bell * (fight ? .6 : 1)) bell(note(md, Math.floor(Math.random() * 9), 2), nextBeat + Math.random() * .2, .05 + Math.random() * .03);
      nextBeat += beat;
    }
  }

  const applyVol = (fade = 2) => { if (!ac) return; const t = ac.currentTime, v = M.on ? M.vol * .55 : 0; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(v, t + fade); };

  M.start = () => {
    if (!M.on) return;
    if (!ac) init();
    ac.resume().then(() => { if (!M.started) { M.started = true; drone(); } applyVol(4); });
  };
  M.set = (mood, mode = 'calm') => {
    if (mood === M.mood && mode === M.mode) return;
    const big = mood !== M.mood;
    M.mood = mood; M.mode = mode;
    if (!ac || !M.started) return;
    drone();
    if (big) { step = 0; nextChord = Math.min(nextChord, ac.currentTime + 1.5); }
  };
  M.toggle = () => {
    M.on = !M.on; try { localStorage.setItem('gotc_music', M.on ? '1' : '0'); } catch (e) {}
    if (M.on) M.start(); else applyVol(1.2);
    paintBtn();
  };
  M.volume = v => { M.vol = v; try { localStorage.setItem('gotc_vol', String(v)); } catch (e) {} applyVol(.3); };

  // browsers only allow audio after a gesture
  const kick = () => { M.start(); if (M.started || !M.on) { removeEventListener('pointerdown', kick); removeEventListener('keydown', kick); } };
  addEventListener('pointerdown', kick); addEventListener('keydown', kick);

  // floating sound control
  let btn;
  function paintBtn() { if (!btn) return; btn.classList.toggle('off', !M.on); btn.title = M.on ? 'Music on (M to mute)' : 'Music off (M to play)'; btn.setAttribute('aria-pressed', M.on); }
  addEventListener('DOMContentLoaded', mount); if (document.readyState !== 'loading') mount();
  function mount() {
    if (btn) return;
    btn = document.createElement('button'); btn.className = 'music-btn'; btn.setAttribute('aria-label', 'Toggle music');
    btn.innerHTML = '<span class="mb-bars"><i></i><i></i><i></i><i></i></span><span class="mb-lbl">Score</span>';
    btn.addEventListener('click', e => { e.stopPropagation(); M.toggle(); });
    document.body.appendChild(btn); paintBtn();
  }
  M.place = slot => { mount(); const host = slot || document.body; if (btn.parentNode !== host) host.appendChild(btn); btn.classList.toggle('docked', !!slot); };
  addEventListener('keydown', e => { if ((e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey && !/INPUT|TEXTAREA/.test(e.target.tagName)) M.toggle(); });
})();
