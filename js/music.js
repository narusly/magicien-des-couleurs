// Séquenceur : lit les morceaux écrits en notation texte (songs.js) et les joue en suivant « l'humeur »
// du niveau (0 = côté positif de la couleur, 1 = côté négatif).
'use strict';
(() => {
  const DRUMS = new Set(['grosse', 'caisse', 'charley', 'mains', 'castagnettes', 'maracas', 'horloge', 'tambour', 'cymbale', 'triangle']);
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const QUAL = {
    '': [0, 4, 7, 12], m: [0, 3, 7, 12], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11],
    dim: [0, 3, 6, 9], sus4: [0, 5, 7, 12], 5: [0, 7, 12], add9: [0, 4, 7, 14], m9: [0, 3, 7, 14],
  };
  const note = s => {
    const m = /^([A-G])(#|b)?(-?\d)$/.exec(s);
    if (!m) throw new Error('note inconnue : ' + s);
    return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  };
  const chord = s => { // @Am7  @G:2
    const m = /^@([A-G])(#|b)?(maj7|m7|m9|m|7|dim|sus4|5|add9)?(?::(\d))?$/.exec(s);
    if (!m) throw new Error('accord inconnu : ' + s);
    let root = PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    root = (root + 12) % 12;
    const base = m[4] ? 12 * (+m[4] + 1) + root : 48 + root;
    return QUAL[m[3] || ''].map(i => base + i);
  };
  MC.noteNum = note;

  // Transforme une partie texte en évènements {tick, notes, dur, vel, ch}
  const parsePart = (part, phraseTicks, where) => {
    const d = part.d || 2, vel = part.v == null ? 0.7 : part.v, tr = part.t || 0;
    const ev = [];
    let last = null;
    if (DRUMS.has(part.i)) {
      const chars = part.p.replace(/[\s|]/g, '');
      [...chars].forEach((c, i) => {
        if (c === '.' || c === '-') return;
        ev.push({ tick: i * d, notes: [part.n || 0], dur: d, vel: c === 'X' ? Math.min(1, vel * 1.35) : vel, ch: c });
      });
      if (chars.length * d !== phraseTicks) console.warn('[musique] longueur', where, chars.length * d, '≠', phraseTicks);
      return ev;
    }
    const toks = part.p.replace(/\|/g, ' ').trim().split(/\s+/);
    toks.forEach((tok, i) => {
      if (tok === '.') { if (last) last.dur += d; return; }
      if (tok === '-') { last = null; return; }
      let v = vel;
      if (tok[0] === '^') { v = Math.min(1, vel * 1.3); tok = tok.slice(1); }
      const notes = [];
      tok.split('+').forEach(x => (x[0] === '@' ? chord(x) : [note(x)]).forEach(n => notes.push(n + tr)));
      last = { tick: i * d, notes, dur: d, vel: v, ch: '' };
      ev.push(last);
    });
    if (toks.length * d !== phraseTicks) console.warn('[musique] longueur', where, toks.length * d, '≠', phraseTicks);
    return ev;
  };

  // Prépare un morceau : index des évènements par tick
  const prepare = (song, name) => {
    if (song.ready) return song;
    song.tiers = song.tiers || [song.loop];
    song.partNames = new Set();
    song.tiers.forEach((tier, ti) => tier.forEach((ph, pi) => {
      const len = ph.bars * song.barTicks;
      ph.len = len;
      ph.idx = {};
      for (const pname in ph.parts) {
        song.partNames.add(pname);
        const part = ph.parts[pname];
        const evs = parsePart(part, len, name + ' niveau ' + ti + ' phrase ' + pi + ' ' + pname);
        const arr = new Array(len);
        evs.forEach(e => { (arr[e.tick] = arr[e.tick] || []).push(e); });
        ph.idx[pname] = { inst: part.i, arr, opts: part.o || {}, strum: part.s || 0 };
      }
    }));
    song.ready = true;
    return song;
  };

  const M = MC.music = { song: null, name: '', mood: 0, chans: {}, errors: [], DRUMS };

  M.prewarm = (song) => {
    const A = MC.audio;
    if (!A.ctx) return;
    const want = {};
    song.tiers.forEach(t => t.forEach(ph => {
      for (const p in ph.idx) {
        const inst = ph.idx[p].inst;
        if (!['harpe', 'guitare', 'ukulele'].includes(inst)) continue;
        want[inst] = want[inst] || new Set();
        ph.idx[p].arr.forEach(list => list && list.forEach(e => e.notes.forEach(n => want[inst].add(n))));
      }
    }));
    for (const i in want) A.prewarm(i, [...want[i]]);
  };

  M.play = (name, fadeOld = 1.2) => {
    if (M.name === name) return;
    M.stop(fadeOld);
    const A = MC.audio;
    M.name = name;
    if (!name) return;
    let song;
    try { song = prepare(MC.songs[name], name); } catch (e) { M.errors.push(name + ': ' + e.message); console.error(e); M.name = ''; return; }
    M.song = song;
    if (!A.ctx) return;
    M.prewarm(song);
    M.chans = {};
    song.partNames.forEach(p => { M.chans[p] = A.channel((song.mix && song.mix[p]) || {}); });
    M.phraseCount = 0; M.phrase = null; M.tick = 0;
    M.nextTime = A.ctx.currentTime + 0.12;
    M.startTime = M.nextTime;
  };

  M.stop = (fade = 1.2) => {
    const A = MC.audio;
    if (A.ctx) {
      const t = A.ctx.currentTime;
      for (const p in M.chans) {
        const c = M.chans[p];
        c.input.gain.cancelScheduledValues(t);
        c.input.gain.setValueAtTime(c.input.gain.value, t);
        c.input.gain.linearRampToValueAtTime(0, t + Math.max(0.02, fade));
        setTimeout(() => c.dispose(), (fade + 3) * 1000);
      }
    }
    M.chans = {}; M.song = null; M.name = '';
  };

  const tierOf = (song, mood) => {
    const th = song.seuils || [0.34, 0.67];
    let t = 0;
    while (t < th.length && mood >= th[t]) t++;
    return Math.min(t, song.tiers.length - 1);
  };

  M.update = (forceNow) => {
    const A = MC.audio, song = M.song;
    if (!song || !A.ctx || (forceNow == null && A.ctx.state !== 'running')) return;
    const now = forceNow != null ? forceNow : A.ctx.currentTime;
    if (M.nextTime < now - 0.5) M.nextTime = now + 0.05; // l'onglet a dormi : on se recale
    let guard = 0;
    while (M.nextTime < now + 0.15 && guard++ < 64) {
      if (!M.phrase || M.tick >= M.phrase.len) {
        const tier = song.tiers[tierOf(song, M.mood)];
        M.phrase = tier[M.phraseCount % tier.length];
        M.phraseCount++;
        M.tick = 0;
      }
      const mood = M.mood;
      const bpm = Array.isArray(song.bpm) ? MC.lerp(song.bpm[0], song.bpm[1], mood) : song.bpm;
      const tickDur = 60 / (bpm * song.tpb);
      const wob = song.wobble ? song.wobble(mood) : 0;
      for (const pname in M.phrase.idx) {
        const P = M.phrase.idx[pname], list = P.arr[M.tick], chan = M.chans[pname];
        if (!list || !chan) continue;
        const fn = A.inst[P.inst];
        if (!fn) continue;
        for (const e of list) {
          e.notes.forEach((n, k) => {
            const det = wob ? (Math.random() * 2 - 1) * wob : 0;
            const swing = song.swing && M.tick % (song.tpb / 2 * 2) === song.tpb / 2 ? song.swing * tickDur : 0;
            const t = M.nextTime + swing + k * P.strum + (P.inst === 'guitare' || P.inst === 'ukulele' || P.inst === 'harpe' ? Math.random() * 0.006 : 0);
            try { fn(t, n, e.dur * tickDur * 0.95, e.vel * (0.94 + Math.random() * 0.12), chan.input, Object.assign({ detune: det }, P.opts), e.ch); } catch (err) { M.errors.push(err.message); }
          });
        }
      }
      M.nextTime += tickDur;
      M.tick++;
    }
  };

  // Vérification (mode test) : prépare tous les morceaux et renvoie les problèmes
  M.check = () => {
    const out = [];
    const warn = console.warn;
    console.warn = (...a) => out.push(a.join(' '));
    for (const n in MC.songs) { try { prepare(MC.songs[n], n); } catch (e) { out.push(n + ': ' + e.message); } }
    console.warn = warn;
    return out;
  };
})();
