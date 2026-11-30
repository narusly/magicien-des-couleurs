// Moteur sonore : instruments synthétisés, réverbération, bruitages et ambiances (Web Audio, aucun fichier).
'use strict';
(() => {
  const A = MC.audio = { ctx: null, ready: false, vol: { musique: 0.8, effets: 0.9 } };
  const amb = {};
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  A.mtof = mtof;
  let ctx, noiseBuf;

  A.init = (custom) => {
    if (ctx && !custom) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC && !custom) return;
    ctx = A.ctx = custom || new AC();
    for (const k in amb) delete amb[k];
    const sr = ctx.sampleRate;
    // Chaîne : bus musique / effets / ambiances → filtre (sous l'eau) → compresseur → sortie
    A.comp = ctx.createDynamicsCompressor();
    A.comp.threshold.value = -16; A.comp.knee.value = 12; A.comp.ratio.value = 4;
    A.comp.attack.value = 0.005; A.comp.release.value = 0.2;
    A.master = ctx.createGain(); A.master.gain.value = 0.9;
    A.master.connect(A.comp); A.comp.connect(ctx.destination);
    A.muffle = ctx.createBiquadFilter(); A.muffle.type = 'lowpass'; A.muffle.frequency.value = 20000; A.muffle.Q.value = 0.5;
    A.muffle.connect(A.master);
    A.musicBus = ctx.createGain(); A.musicBus.connect(A.muffle);
    A.ambBus = ctx.createGain(); A.ambBus.connect(A.muffle);
    A.sfxBus = ctx.createGain(); A.sfxBus.connect(A.master);
    // Réverbération (impulsion générée)
    A.revIn = ctx.createGain();
    const conv = ctx.createConvolver();
    const len = Math.floor(sr * 2.6), ir = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const k = i / len;
        lp += (Math.random() * 2 - 1 - lp) * (0.6 - 0.45 * k);
        d[i] = lp * Math.pow(1 - k, 2.6) * (i < sr * 0.01 ? i / (sr * 0.01) : 1);
      }
    }
    conv.buffer = ir;
    A.revOut = ctx.createGain(); A.revOut.gain.value = 0.55;
    A.revIn.connect(conv); conv.connect(A.revOut); A.revOut.connect(A.muffle);
    // Bruit blanc partagé
    noiseBuf = ctx.createBuffer(1, sr * 2, sr);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    A.applyVolumes();
    A.ready = true;
  };
  A.unlock = () => {
    A.init();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  };
  A.now = () => (ctx ? ctx.currentTime : 0);
  A.applyVolumes = () => {
    if (!ctx) return;
    A.musicBus.gain.setTargetAtTime(0.6 * A.vol.musique, ctx.currentTime, 0.05);
    A.ambBus.gain.setTargetAtTime(0.7 * Math.max(A.vol.musique, A.vol.effets) * 0.8, ctx.currentTime, 0.05);
    A.sfxBus.gain.setTargetAtTime(0.75 * A.vol.effets, ctx.currentTime, 0.05);
  };
  A.setMuffle = (on) => { if (ctx) A.muffle.frequency.setTargetAtTime(on ? 700 : 20000, ctx.currentTime, 0.08); };

  // ---------- Canaux de musique (un par partie de morceau) ----------
  A.channel = (o = {}) => {
    const input = ctx.createGain(); input.gain.value = o.gain == null ? 1 : o.gain;
    const pan = ctx.createStereoPanner(); pan.pan.value = o.pan || 0;
    const send = ctx.createGain(); send.gain.value = o.rev == null ? 0.25 : o.rev;
    input.connect(pan); pan.connect(A.musicBus); pan.connect(send); send.connect(A.revIn);
    return { input, pan, send, dispose() { try { input.disconnect(); pan.disconnect(); send.disconnect(); } catch (e) { /* déjà fait */ } } };
  };

  // ---------- Briques ----------
  const osc = (type, f, t, end, out, detune = 0) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune;
    o.connect(out); o.start(t); o.stop(end); return o;
  };
  const gain = (v, out) => { const g = ctx.createGain(); g.gain.value = v; if (out) g.connect(out); return g; };
  const filt = (type, f, q, out) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(out); return b; };
  const noise = (t, end, out, rate = 1) => {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.playbackRate.value = rate;
    s.connect(out); s.start(t, Math.random() * 1.5); s.stop(end); return s;
  };
  // Enveloppe percussive : attaque a, puis descente exponentielle (constante de temps tau)
  const perc = (g, t, peak, a, tau) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(0, t + a, tau);
  };
  // Enveloppe tenue : attaque, maintien jusqu'à t+dur, relâche
  const adsr = (g, t, dur, peak, a, sus, rel) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(peak * sus, t + a, 0.15);
    g.gain.setTargetAtTime(0, t + Math.max(dur, a), rel / 3);
  };
  const shaperCurve = (k) => {
    const n = 1024, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
    return c;
  };
  let softCurve = null, hardCurve = null;
  A.h = { osc, gain, filt, noise, perc, adsr, shaperCurve, now: () => ctx };

  // Corde pincée (Karplus-Strong) pré-calculée et mise en cache
  const ksCache = new Map();
  const ksBuffer = (m, bright, decay, secs) => {
    const key = m + ':' + bright + ':' + decay;
    if (ksCache.has(key)) return ksCache.get(key);
    const sr = ctx.sampleRate, f = mtof(m);
    const N = Math.max(2, Math.round(sr / f - 0.5));
    const len = Math.floor(sr * secs), b = ctx.createBuffer(1, len, sr), y = b.getChannelData(0);
    let lp = 0, peak = 0;
    for (let i = 0; i < N; i++) { lp += (Math.random() * 2 - 1 - lp) * bright; y[i] = lp; }
    for (let i = N; i < len; i++) y[i] = decay * 0.5 * (y[i - N] + y[i - N - 1 < 0 ? 0 : i - N - 1]);
    for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(y[i]));
    const fade = Math.floor(sr * 0.05);
    for (let i = 0; i < len; i++) y[i] = (y[i] / (peak || 1)) * (i > len - fade ? (len - i) / fade : 1);
    const rate = f / (sr / (N + 0.5));
    const res = { b, rate };
    ksCache.set(key, res);
    return res;
  };
  const pluckWith = (bright, decay, secs, level) => (t, m, dur, vel, out, o) => {
    const k = ksBuffer(m, bright, decay, secs);
    const s = ctx.createBufferSource(); s.buffer = k.b; s.playbackRate.value = k.rate * Math.pow(2, (o.detune || 0) / 1200);
    const g = gain(vel * level, out);
    if (o.mute) { g.gain.setValueAtTime(vel * level, t); g.gain.setTargetAtTime(0, t + Math.max(0.05, dur), 0.04); }
    s.connect(g); s.start(t); s.stop(t + secs);
  };
  A.prewarm = (inst, notes) => {
    const p = { harpe: [0.35, 0.997, 2.4], guitare: [0.55, 0.994, 1.6], ukulele: [0.7, 0.99, 1.0] }[inst];
    if (!p || !ctx) return;
    notes.forEach(m => ksBuffer(m, p[0], p[1], p[2]));
  };

  // ---------- Instruments ----------
  const I = A.inst = {};
  I.boite = (t, m, dur, vel, out, o) => { // boîte à musique
    const f = mtof(m), det = o.detune || 0, end = t + 2.2;
    const g = gain(0, out); perc(g, t, vel * 0.32, 0.002, 0.45);
    const c = osc('sine', f, t, end, g, det);
    const mg = gain(0, c.frequency); mg.gain.setValueAtTime(f * 2.2, t); mg.gain.setTargetAtTime(f * 0.15, t, 0.03);
    osc('sine', f * 5.4, t, end, mg, det);
    const g2 = gain(0, out); perc(g2, t, vel * 0.06, 0.002, 0.12);
    osc('sine', f * 3, t, t + 0.6, g2, det);
  };
  I.celesta = (t, m, dur, vel, out, o) => {
    const f = mtof(m), det = o.detune || 0, end = t + 2.6;
    const g = gain(0, out); perc(g, t, vel * 0.3, 0.003, 0.55);
    const c = osc('sine', f, t, end, g, det);
    const mg = gain(0, c.frequency); mg.gain.setValueAtTime(f * 1.2, t); mg.gain.setTargetAtTime(f * 0.08, t, 0.06);
    osc('sine', f * 4, t, end, mg, det);
    const g2 = gain(0, out); perc(g2, t, vel * 0.08, 0.003, 0.3);
    osc('sine', f * 2, t, end, g2, det);
  };
  I.harpe = pluckWith(0.35, 0.997, 2.4, 0.35);
  I.guitare = pluckWith(0.55, 0.994, 1.6, 0.32);
  I.ukulele = pluckWith(0.7, 0.99, 1.0, 0.28);
  I.nappe = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 1.6;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.09, 0.45, 0.85, 1.2);
    const lp = filt('lowpass', o.cut || 1100, 0.4, g);
    osc('sawtooth', f, t, end, lp, -8 + (o.detune || 0));
    osc('sawtooth', f, t, end, lp, 8 + (o.detune || 0));
    osc('triangle', f / 2, t, end, lp, 0);
  };
  I.cordes = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 0.8;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.08, o.attack || 0.12, 0.9, 0.5);
    const lp = filt('lowpass', o.cut || 2400, 0.5, g);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 5.3;
    const lg = gain(0, null); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(7, t + 0.35);
    lfo.connect(lg); lfo.start(t); lfo.stop(end);
    [-9, 0, 10].forEach(d => { const o2 = osc('sawtooth', f, t, end, lp, d + (o.detune || 0)); lg.connect(o2.detune); });
  };
  I.flute = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 0.4;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.22, 0.06, 0.85, 0.2);
    const a = osc('sine', f, t, end, g, o.detune || 0);
    const g3 = gain(0.25, g); const b = osc('triangle', f * 2, t, end, g3, o.detune || 0);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 5;
    const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(12, t + 0.4);
    lfo.connect(lg); lg.connect(a.detune); lg.connect(b.detune); lfo.start(t); lfo.stop(end);
    const ng = gain(0, out); adsr(ng, t, dur * 0.5, vel * 0.05, 0.03, 0.4, 0.1);
    noise(t, end, filt('bandpass', f * 2, 3, ng));
  };
  I.basse = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 0.3;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.3, 0.008, 0.7, 0.12);
    osc('triangle', f, t, end, g);
    osc('sine', f * 2, t, end, gain(0.35, g));
    osc('sawtooth', f, t, end, filt('lowpass', f * 5, 0.7, gain(0.18, g)));
  };
  I.bourdon = (t, m, dur, vel, out, o) => { // son « brûlé » qui grésille
    const f = mtof(m), end = t + dur + 0.3;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.08, 0.01, 0.8, 0.1);
    if (!softCurve) softCurve = shaperCurve(4);
    const sh = ctx.createWaveShaper(); sh.curve = softCurve;
    sh.connect(filt('lowpass', 3800, 0.8, g));
    const hp = filt('highpass', 250, 0.7, sh);
    osc('sawtooth', f, t, end, hp, o.detune || 0);
    osc('square', f, t, end, gain(0.5, hp), 14);
  };
  I.cuivres = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 0.4;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.11, 0.04, 0.8, 0.18);
    const lp = filt('lowpass', f * 1.5, 1.2, g);
    lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(f * 7, t + 0.07); lp.frequency.setTargetAtTime(f * 3.5, t + 0.07, 0.2);
    osc('sawtooth', f, t, end, lp, -6); osc('sawtooth', f, t, end, lp, 6);
  };
  I.saturee = (t, m, dur, vel, out, o) => { // basse saturée de la colère
    const f = mtof(m), end = t + dur + 0.2;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.16, 0.005, 0.8, 0.08);
    if (!hardCurve) hardCurve = shaperCurve(14);
    const sh = ctx.createWaveShaper(); sh.curve = hardCurve; sh.connect(filt('lowpass', 1500, 1, g));
    osc('sawtooth', f, t, end, sh); osc('sawtooth', f * 2, t, end, gain(0.4, sh), 5);
  };
  I.timbale = (t, m, dur, vel, out) => {
    const f = mtof(m), end = t + 1.6;
    const g = gain(0, out); perc(g, t, vel * 0.55, 0.004, 0.4);
    const o1 = osc('sine', f * 1.2, t, end, g); o1.frequency.setTargetAtTime(f, t, 0.03);
    osc('sine', f * 1.5, t, end, gain(0.3, g));
    const ng = gain(0, out); perc(ng, t, vel * 0.25, 0.002, 0.05);
    noise(t, t + 0.3, filt('lowpass', 500, 0.7, ng));
  };
  // Percussions (le caractère du motif choisit parfois la variante)
  I.grosse = (t, m, dur, vel, out) => {
    const g = gain(0, out); perc(g, t, vel * 0.9, 0.002, 0.11);
    const o1 = osc('sine', 160, t, t + 0.5, g); o1.frequency.setValueAtTime(160, t); o1.frequency.exponentialRampToValueAtTime(48, t + 0.13);
    const ng = gain(0, out); perc(ng, t, vel * 0.2, 0.001, 0.008); noise(t, t + 0.05, filt('highpass', 2000, 0.7, ng));
  };
  I.caisse = (t, m, dur, vel, out) => {
    const g = gain(0, out); perc(g, t, vel * 0.45, 0.001, 0.06); noise(t, t + 0.4, filt('highpass', 1400, 0.7, g));
    const g2 = gain(0, out); perc(g2, t, vel * 0.35, 0.001, 0.04); osc('triangle', 190, t, t + 0.2, g2);
  };
  I.charley = (t, m, dur, vel, out, o, ch) => {
    const g = gain(0, out); perc(g, t, vel * 0.18, 0.001, ch === 'o' ? 0.09 : 0.018); noise(t, t + 0.4, filt('highpass', 7500, 0.7, g));
  };
  I.mains = (t, m, dur, vel, out) => { // palmas
    const bp = filt('bandpass', 1300, 1.1, out);
    [0, 0.011, 0.022].forEach((d, i) => {
      const g = gain(0, bp); perc(g, t + d, vel * (i === 2 ? 0.8 : 0.5), 0.001, i === 2 ? 0.05 : 0.006);
      noise(t + d, t + d + 0.25, g);
    });
  };
  I.castagnettes = (t, m, dur, vel, out) => {
    const bp = filt('bandpass', 2900, 3, out);
    [0, 0.018].forEach(d => { const g = gain(0, bp); perc(g, t + d, vel * 0.7, 0.0008, 0.01); noise(t + d, t + d + 0.08, g); });
    const g = gain(0, out); perc(g, t, vel * 0.12, 0.001, 0.012); osc('sine', 2300, t, t + 0.08, g);
  };
  I.maracas = (t, m, dur, vel, out) => {
    const g = gain(0, out); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * 0.13, t + 0.012); g.gain.setTargetAtTime(0, t + 0.014, 0.025);
    noise(t, t + 0.2, filt('bandpass', 5500, 1.4, g));
  };
  I.horloge = (t, m, dur, vel, out, o, ch) => { // tic (x) / tac (o)
    const f = ch === 'o' ? 1500 : 2300;
    const g = gain(0, out); perc(g, t, vel * 0.25, 0.001, 0.012); osc('sine', f, t, t + 0.1, g);
    const ng = gain(0, out); perc(ng, t, vel * 0.12, 0.001, 0.006); noise(t, t + 0.05, filt('bandpass', f * 1.6, 2, ng));
  };
  I.tambour = (t, m, dur, vel, out, o, ch) => { // toms graves / taiko (X)
    const big = ch === 'X', f = m ? mtof(m) : big ? 62 : 105;
    const g = gain(0, out); perc(g, t, vel * (big ? 0.95 : 0.6), 0.002, big ? 0.22 : 0.12);
    const o1 = osc('sine', f * 1.8, t, t + 1.2, g); o1.frequency.setValueAtTime(f * 1.8, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    const ng = gain(0, out); perc(ng, t, vel * (big ? 0.4 : 0.2), 0.001, 0.04); noise(t, t + 0.3, filt('lowpass', big ? 600 : 1200, 0.8, ng));
  };
  I.cymbale = (t, m, dur, vel, out) => {
    const g = gain(0, out); perc(g, t, vel * 0.12, 0.002, 0.6); noise(t, t + 2.5, filt('highpass', 5200, 0.6, g));
  };
  I.triangle = (t, m, dur, vel, out) => {
    const g = gain(0, out); perc(g, t, vel * 0.1, 0.001, 0.5);
    osc('sine', 3400, t, t + 2, g); osc('sine', 5100, t, t + 2, gain(0.5, g));
  };

  // ---------- Bruitages ----------
  const S = {};
  const sfxOut = (v, pan = 0) => { const g = gain(v, null); const p = ctx.createStereoPanner(); p.pan.value = MC.clamp(pan, -1, 1); g.connect(p); p.connect(A.sfxBus); return g; };
  const sweep = (type, f0, f1, t, d, v, out) => {
    const g = gain(0, out); perc(g, t, v, 0.005, d / 3);
    const o = osc(type, f0, t, t + d * 1.5, g); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    return o;
  };
  S.saut = (t, o) => { sweep('triangle', 330, 640, t, 0.12, 0.22, o); sweep('sine', 660, 1280, t, 0.1, 0.06, o); };
  S.atterrir = (t, o) => { const g = gain(0, o); perc(g, t, 0.25, 0.002, 0.03); noise(t, t + 0.12, filt('lowpass', 420, 0.7, g)); };
  S.sort = (t, o, p) => {
    const base = p.note || 76;
    [0, 4, 7].forEach((d, i) => I.celesta(t + i * 0.025, base + d + 12, 0.1, 0.6, o, {}));
    const g = gain(0, o); perc(g, t, 0.12, 0.004, 0.05); noise(t, t + 0.25, filt('bandpass', 4200, 2, g));
  };
  S.touche = (t, o) => { sweep('square', 520, 120, t, 0.14, 0.09, filt('lowpass', 2200, 0.7, o)); const g = gain(0, o); perc(g, t, 0.2, 0.001, 0.03); noise(t, t + 0.1, filt('bandpass', 1500, 1, g)); };
  S.pouf = (t, o) => { const g = gain(0, o); perc(g, t, 0.3, 0.004, 0.08); const n = noise(t, t + 0.5, filt('lowpass', 1600, 0.8, g)); n.playbackRate.setValueAtTime(1, t); n.playbackRate.linearRampToValueAtTime(0.4, t + 0.3); sweep('sine', 700, 1400, t, 0.08, 0.1, o); };
  S.aie = (t, o) => { sweep('square', 600, 180, t, 0.25, 0.12, filt('lowpass', 1800, 0.7, o)); sweep('triangle', 300, 90, t + 0.03, 0.3, 0.2, o); };
  S.mort = (t, o) => { [79, 74, 71, 67, 62].forEach((m, i) => I.celesta(t + i * 0.09, m, 0.2, 0.8, o, {})); };
  S.goutte = (t, o, p) => { const m = p.note || 84; I.celesta(t, m, 0.1, 0.8, o, {}); I.celesta(t + 0.06, m + 7, 0.1, 0.6, o, {}); };
  S.lanterne = (t, o, p) => { const m = p.note || 72; [0, 4, 7, 12].forEach((d, i) => I.celesta(t + i * 0.07, m + d, 0.3, 0.7, o, {})); };
  S.elan = (t, o) => { const g = gain(0, o); perc(g, t, 0.3, 0.01, 0.07); const f = filt('bandpass', 800, 1.5, g); f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(3500, t + 0.18); noise(t, t + 0.4, f); };
  S.plouf = (t, o) => { const g = gain(0, o); perc(g, t, 0.35, 0.003, 0.1); const f = filt('lowpass', 1800, 0.8, g); f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.3); noise(t, t + 0.6, f); sweep('sine', 300, 900, t + 0.02, 0.12, 0.08, o); };
  S.nage = (t, o) => { const g = gain(0, o); perc(g, t, 0.12, 0.02, 0.06); noise(t, t + 0.3, filt('lowpass', 700, 0.8, g)); };
  S.ressort = (t, o) => { sweep('sine', 200, 900, t, 0.22, 0.25, o); sweep('triangle', 400, 1500, t + 0.02, 0.2, 0.08, o); };
  S.coupBoss = (t, o) => { I.grosse(t, 0, 0, 0.9, o); sweep('square', 900, 200, t, 0.2, 0.08, filt('lowpass', 2500, 0.7, o)); I.triangle(t, 0, 0, 1.5, o); };
  S.tink = (t, o) => { const g = gain(0, o); perc(g, t, 0.12, 0.001, 0.08); osc('sine', 2900, t, t + 0.4, g); osc('sine', 4300, t, t + 0.4, gain(0.6, g)); };
  S.rugir = (t, o, p) => {
    const g = gain(0, o); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.4, t + 0.15); g.gain.setTargetAtTime(0, t + 0.7, 0.2);
    const f0 = p.f || 90;
    const lp = filt('lowpass', 900, 2, g);
    const a = osc('sawtooth', f0, t, t + 1.8, lp); a.frequency.setValueAtTime(f0, t); a.frequency.linearRampToValueAtTime(f0 * 0.7, t + 1.2);
    const b = osc('sawtooth', f0 * 1.5, t, t + 1.8, lp, 20); b.frequency.setValueAtTime(f0 * 1.5, t); b.frequency.linearRampToValueAtTime(f0, t + 1.2);
    noise(t, t + 1.4, filt('bandpass', 500, 1, gain(0.6, g)));
  };
  S.tonnerre = (t, o) => {
    const g = gain(0, o); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7, t + 0.02); g.gain.setTargetAtTime(0.25, t + 0.05, 0.1); g.gain.setTargetAtTime(0, t + 0.4, 0.6);
    const n = noise(t, t + 3, filt('lowpass', 500, 0.7, g), 0.6); n.playbackRate.setValueAtTime(0.6, t); n.playbackRate.linearRampToValueAtTime(0.25, t + 2);
  };
  S.eclair = (t, o) => { const g = gain(0, o); perc(g, t, 0.35, 0.001, 0.05); noise(t, t + 0.3, filt('highpass', 2500, 0.7, g)); S.tonnerre(t + 0.05, o); };
  S.charge = (t, o) => { // éblouissement qui se prépare
    const g = gain(0, o); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 1.3); g.gain.setTargetAtTime(0, t + 1.4, 0.05);
    const a = osc('sawtooth', 200, t, t + 1.6, filt('lowpass', 3000, 1, g)); a.frequency.setValueAtTime(200, t); a.frequency.exponentialRampToValueAtTime(1800, t + 1.4);
  };
  S.flash = (t, o) => { const g = gain(0, o); perc(g, t, 0.4, 0.002, 0.25); noise(t, t + 1.2, filt('highpass', 1200, 0.5, g)); I.cymbale(t, 0, 0, 2, o); };
  S.boule = (t, o) => { const g = gain(0, o); perc(g, t, 0.18, 0.01, 0.1); noise(t, t + 0.4, filt('bandpass', 700, 1, g)); };
  S.sabot = (t, o) => { I.tambour(t, 0, 0, 0.6, o, {}, 'x'); const g = gain(0, o); perc(g, t, 0.15, 0.001, 0.03); noise(t, t + 0.1, filt('lowpass', 1200, 0.7, g)); };
  S.choc = (t, o) => { I.tambour(t, 0, 0, 1, o, {}, 'X'); I.grosse(t, 0, 0, 1, o); const g = gain(0, o); perc(g, t, 0.3, 0.002, 0.15); noise(t, t + 0.8, filt('lowpass', 900, 0.7, g)); };
  S.miette = (t, o) => { const g = gain(0, o); perc(g, t, 0.15, 0.002, 0.05); noise(t, t + 0.3, filt('bandpass', 900, 1.2, g)); };
  S.menu = (t, o) => { I.boite(t, 0 + 84, 0.1, 0.4, o, {}); };
  S.valider = (t, o) => { I.boite(t, 79, 0.1, 0.5, o, {}); I.boite(t + 0.07, 84, 0.1, 0.5, o, {}); };
  S.page = (t, o) => { const g = gain(0, o); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.08); g.gain.setTargetAtTime(0, t + 0.12, 0.08); const f = filt('bandpass', 2000, 0.8, g); f.frequency.setValueAtTime(2000, t); f.frequency.linearRampToValueAtTime(5000, t + 0.25); noise(t, t + 0.6, f); };
  S.magie = (t, o, p) => { const root = p.note || 62; [0, 4, 7, 11, 14, 19, 24].forEach((d, i) => I.celesta(t + i * 0.08, root + d, 0.4, 0.7, o, {})); I.triangle(t + 0.5, 0, 0, 1.2, o); };
  S.chaleur = (t, o) => { const g = gain(0, o); perc(g, t, 0.07, 0.005, 0.05); osc('square', 1760, t, t + 0.15, filt('lowpass', 3000, 0.7, g)); };
  S.victoire = (t, o, p) => { const r = p.note || 72; [[0, 0], [4, 0.12], [7, 0.24], [12, 0.36], [7, 0.6], [12, 0.72]].forEach(([d, w]) => I.celesta(t + w, r + d, 0.4, 0.8, o, {})); };
  S.bulle = (t, o) => { sweep('sine', 500, 1100, t, 0.07, 0.06, o); };

  // certains bruitages sont naturellement discrets : on les remonte
  const BOOST = { saut: 3, elan: 4, plouf: 2.5, tink: 3, pouf: 3, aie: 2, ressort: 2.5, atterrir: 2, nage: 2.5, miette: 2, sabot: 1.5, boule: 2, chaleur: 2, page: 2, menu: 1.5, touche: 2, bulle: 2 };
  A.sfx = (name, p = {}) => {
    if (!ctx || !S[name] || (ctx.state !== 'running' && !(ctx instanceof OfflineAudioContext))) return;
    const out = sfxOut((p.v == null ? 1 : p.v) * (BOOST[name] || 1), p.pan || 0);
    S[name](ctx.currentTime + 0.005 + (p.delay || 0), out, p);
  };

  // ---------- Ambiances continues ----------
  const AMB = {
    pluie: () => { const g = gain(0, A.ambBus); noise(ctx.currentTime, 1e9, filt('lowpass', 5000, 0.4, filt('highpass', 900, 0.4, g)), 1); return g; },
    vagues: () => {
      const g = gain(0, A.ambBus); const lfoG = ctx.createGain(); lfoG.gain.value = 0.5; lfoG.connect(g.gain);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.12; lfo.connect(lfoG); lfo.start();
      const g2 = gain(1, g); noise(ctx.currentTime, 1e9, filt('lowpass', 700, 0.5, g2), 0.7); return { gain: g.gain, base: g, lfoG };
    },
    vent: () => {
      const g = gain(0, A.ambBus); const bp = filt('bandpass', 420, 0.8, g);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 220; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
      noise(ctx.currentTime, 1e9, bp, 0.8); return g;
    },
    cigales: () => {
      const g = gain(0, A.ambBus); const am = ctx.createGain(); am.gain.value = 0.5; am.connect(g);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 31; const lg = ctx.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain); lfo.start();
      noise(ctx.currentTime, 1e9, filt('bandpass', 4800, 7, filt('bandpass', 4800, 7, am)), 1);
      return g;
    },
    feu: () => { const g = gain(0, A.ambBus); noise(ctx.currentTime, 1e9, filt('lowpass', 700, 0.7, g), 0.5); return g; },
  };
  A.setAmb = (levels) => {
    if (!ctx) return;
    for (const k in AMB) {
      const v = (levels && levels[k]) || 0;
      if (!amb[k] && v > 0.001) amb[k] = AMB[k]();
      if (amb[k]) {
        const target = { pluie: 0.22, vagues: 0.18, vent: 0.3, cigales: 0.09, feu: 0.35 }[k] * v;
        (amb[k].base ? amb[k].base.gain : amb[k].gain).setTargetAtTime(target, ctx.currentTime, 0.4);
        if (amb[k].lfoG) amb[k].lfoG.gain.setTargetAtTime(target * 0.7, ctx.currentTime, 0.4);
      }
    }
  };
  // Petits sons aléatoires d'ambiance (oiseaux, crépitements), appelés à chaque image
  let nextBird = 0, nextCrack = 0;
  A.ambTick = (birds, crackle) => {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (birds > 0 && t > nextBird) {
      nextBird = t + MC.rand(0.8, 3.5) / birds;
      const o = sfxOut(0.5 * birds, MC.rand(-0.7, 0.7));
      const f = MC.rand(2600, 4200), n = 2 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++) sweep('sine', f, f * MC.rand(1.15, 1.4), t + i * 0.09, 0.06, 0.05, o);
    }
    if (crackle > 0 && t > nextCrack) {
      nextCrack = t + MC.rand(0.03, 0.25) / crackle;
      const o = sfxOut(0.4 * crackle, MC.rand(-0.8, 0.8));
      const g = gain(0, o); perc(g, t, MC.rand(0.05, 0.2), 0.001, 0.006); noise(t, t + 0.05, filt('highpass', MC.rand(1500, 4000), 0.7, g));
    }
  };

  A.init();
})();
