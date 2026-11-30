// Instruments des couleurs du mélange :
//   vert   : pipeau, kalimba, clarinette (le double jaloux), bodhrán, grenouilles
//   orange : accordéon, tuba, glockenspiel, bloc de bois, tambourin
//   violet : cloches, chœur, thérémine, battements de cœur
'use strict';
(() => {
  const A = MC.audio, I = A.inst, H = A.h, mtof = A.mtof;
  const { osc, gain, filt, noise, perc, adsr } = H;
  ['bodhran', 'croa', 'bloc', 'tambourin', 'coeur'].forEach(n => MC.music.DRUMS.add(n));

  // ---------- Vert ----------
  I.pipeau = (t, m, dur, vel, out, o) => { // flûte irlandaise : son clair, souffle, petite ornementation
    const f = mtof(m), end = t + dur + 0.3;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.18, 0.02, 0.8, 0.12);
    const a = osc('sine', f, t, end, g, o.detune || 0);
    a.frequency.setValueAtTime(f * 1.06, t); a.frequency.exponentialRampToValueAtTime(f, t + 0.04);
    osc('triangle', f * 2, t, end, gain(0.18, g), o.detune || 0);
    const ng = gain(0, out); adsr(ng, t, dur * 0.4, vel * 0.04, 0.01, 0.3, 0.05);
    noise(t, end, filt('bandpass', f * 3, 2, ng));
  };
  I.kalimba = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + 1.4;
    const g = gain(0, out); perc(g, t, vel * 0.28, 0.002, 0.28);
    osc('sine', f, t, end, g, o.detune || 0);
    const g2 = gain(0, out); perc(g2, t, vel * 0.09, 0.002, 0.05);
    osc('sine', f * 5.95, t, t + 0.3, g2);
    const g3 = gain(0, out); perc(g3, t, vel * 0.05, 0.001, 0.012); noise(t, t + 0.05, filt('bandpass', 3000, 2, g3));
  };
  I.clarinette = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 0.4;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.12, 0.06, 0.85, 0.15);
    const lp = filt('lowpass', f * 4, 0.8, g);
    const a = osc('square', f, t, end, lp, o.detune || 0);
    const lfo = A.ctx.createOscillator(); lfo.frequency.value = 4.6;
    const lg = A.ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + 0.5);
    lfo.connect(lg); lg.connect(a.detune); lfo.start(t); lfo.stop(end);
  };
  I.bodhran = (t, m, dur, vel, out, o, ch) => {
    const big = ch === 'X', rim = ch === 'o';
    const f = rim ? 210 : big ? 85 : 110;
    const g = gain(0, out); perc(g, t, vel * (big ? 0.8 : 0.5), 0.002, rim ? 0.04 : 0.14);
    const a = osc('sine', f * 1.5, t, t + 0.8, g); a.frequency.setValueAtTime(f * 1.5, t); a.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    const ng = gain(0, out); perc(ng, t, vel * 0.15, 0.001, 0.03); noise(t, t + 0.2, filt('lowpass', rim ? 3000 : 900, 0.7, ng));
  };
  I.croa = (t, m, dur, vel, out) => { // grenouille : deux impulsions râpeuses
    [0, 0.07].forEach((d, i) => {
      const g = gain(0, out); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(vel * 0.16, t + d + 0.01); g.gain.setTargetAtTime(0, t + d + 0.03, 0.02);
      const a = osc('sawtooth', 180 + i * 40, t + d, t + d + 0.2, filt('bandpass', 700, 3, g));
      a.frequency.setValueAtTime(180 + i * 40, t + d); a.frequency.linearRampToValueAtTime(130, t + d + 0.08);
    });
  };

  // ---------- Orange ----------
  I.accordeon = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 0.25;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.075, 0.025, 0.9, 0.08);
    const lp = filt('lowpass', 2600, 0.7, g);
    osc('sawtooth', f, t, end, lp, -7 + (o.detune || 0));
    osc('square', f, t, end, gain(0.6, lp), 7 + (o.detune || 0));
    osc('sawtooth', f * 2, t, end, gain(0.25, lp), 3 + (o.detune || 0));
  };
  I.tuba = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 0.25;
    const g = gain(0, out); adsr(g, t, dur * 0.8, vel * 0.22, 0.03, 0.7, 0.08);
    const lp = filt('lowpass', f * 3, 1, g);
    lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(f * 4, t + 0.05);
    osc('sawtooth', f, t, end, lp, o.detune || 0);
    osc('sine', f * 2, t, end, gain(0.3, g));
  };
  I.glock = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + 1.6;
    const g = gain(0, out); perc(g, t, vel * 0.16, 0.001, 0.35);
    osc('sine', f, t, end, g, o.detune || 0);
    const g2 = gain(0, out); perc(g2, t, vel * 0.06, 0.001, 0.12); osc('sine', f * 2.76, t, t + 0.6, g2);
    const g3 = gain(0, out); perc(g3, t, vel * 0.03, 0.001, 0.05); osc('sine', f * 5.4, t, t + 0.3, g3);
  };
  I.bloc = (t, m, dur, vel, out, o, ch) => {
    const f = ch === 'o' ? 900 : 1250;
    const g = gain(0, out); perc(g, t, vel * 0.3, 0.001, 0.025); osc('sine', f, t, t + 0.12, g);
    const ng = gain(0, out); perc(ng, t, vel * 0.08, 0.001, 0.008); noise(t, t + 0.04, filt('bandpass', 2500, 2, ng));
  };
  I.tambourin = (t, m, dur, vel, out) => {
    const g = gain(0, out); perc(g, t, vel * 0.12, 0.002, 0.06); noise(t, t + 0.3, filt('highpass', 6500, 0.8, g));
    const g2 = gain(0, out); perc(g2, t, vel * 0.03, 0.001, 0.08); osc('square', 5300, t, t + 0.2, filt('highpass', 4000, 1, g2));
  };

  // ---------- Violet ----------
  I.cloche = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + 4.5;
    const g = gain(0, out); perc(g, t, vel * 0.2, 0.003, 1.1);
    const c = osc('sine', f, t, end, g, o.detune || 0);
    const mg = gain(0, c.frequency); mg.gain.setValueAtTime(f * 1.8, t); mg.gain.setTargetAtTime(f * 0.3, t, 0.5);
    osc('sine', f * 1.41, t, end, mg);
    const g2 = gain(0, out); perc(g2, t, vel * 0.05, 0.003, 0.6); osc('sine', f * 2.92, t, end, g2);
  };
  I.choeur = (t, m, dur, vel, out, o) => { // « aah » : deux scies filtrées par les formants de la voyelle a
    const f = mtof(m), end = t + dur + 1.2;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.09, o.attack || 0.35, 0.9, 0.9);
    const sum = gain(1, g);
    [[750, 6, 1], [1150, 8, 0.6], [2800, 10, 0.25]].forEach(([ff, q, a]) => { const bp = filt('bandpass', ff, q, gain(a * 3, sum)); osc('sawtooth', f, t, end, bp, -6 + (o.detune || 0)); osc('sawtooth', f, t, end, bp, 6 + (o.detune || 0)); });
    const lfo = A.ctx.createOscillator(); lfo.frequency.value = 0.3;
    const lg = A.ctx.createGain(); lg.gain.value = 0.15; lfo.connect(lg); lg.connect(sum.gain); lfo.start(t); lfo.stop(end);
  };
  I.theremine = (t, m, dur, vel, out, o) => {
    const f = mtof(m), end = t + dur + 0.5;
    const g = gain(0, out); adsr(g, t, dur, vel * 0.16, 0.12, 0.9, 0.3);
    const a = osc('sine', f, t, end, g, o.detune || 0);
    a.frequency.setValueAtTime(f * (o.glisse || 0.94), t); a.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    osc('triangle', f, t, end, gain(0.15, g), o.detune || 0);
    const lfo = A.ctx.createOscillator(); lfo.frequency.value = 6.2;
    const lg = A.ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vibrato || 22, t + 0.3);
    lfo.connect(lg); lg.connect(a.detune); lfo.start(t); lfo.stop(end);
  };
  I.coeur = (t, m, dur, vel, out) => { // boum-boum
    [0, 0.17].forEach((d, i) => {
      const g = gain(0, out); perc(g, t + d, vel * (i ? 0.55 : 0.85), 0.004, 0.09);
      const a = osc('sine', 75, t + d, t + d + 0.5, g); a.frequency.setValueAtTime(75, t + d); a.frequency.exponentialRampToValueAtTime(42, t + d + 0.15);
    });
  };
})();
