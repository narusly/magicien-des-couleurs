// Banc de test (index.html?test=1) : vérifie musiques, niveaux, sauts possibles, boss battables, dessin.
'use strict';
(() => {
  if (!MC.params.has('test')) return;
  const T = MC.T, TILE = MC.TILE, out = [];
  let fail = 0;
  const log = (ok, msg) => { out.push((ok ? 'OK    ' : 'ECHEC ') + msg); if (!ok) fail++; };
  const info = msg => out.push('      ' + msg);
  const only = MC.params.get('test');

  // On coupe le son et les vibrations pendant les simulations
  const sfx = MC.audio.sfx, muf = MC.audio.setMuffle, rum = MC.input.rumble;
  const quiet = () => { MC.audio.sfx = () => {}; MC.audio.setMuffle = () => {}; MC.input.rumble = () => {}; };
  const loud = () => { MC.audio.sfx = sfx; MC.audio.setMuffle = muf; MC.input.rumble = rum; };

  // ---------- 1. Musiques ----------
  if (only === '1' || only === 'musique') {
    const pb = MC.music.check();
    log(pb.length === 0, 'musiques : ' + Object.keys(MC.songs).length + ' morceaux analysés' + (pb.length ? ' — ' + pb.length + ' problème(s)' : ''));
    pb.slice(0, 30).forEach(info);
  }

  // ---------- 2. Analyse des sauts (avec la vraie physique du magicien) ----------
  const analyse = (id) => {
    const def = MC.LEVELS[id];
    const L = def.build();
    const ents = L.ents;
    const edges = new Map(); // nœud → nœuds reliés par une plateforme mobile
    const addEdge = (a, b) => { (edges.get(a) || edges.set(a, []).get(a)).push(b); };
    // plateformes mobiles et friables → planches virtuelles
    const nodeAt = (px, feet, g = 1) => Math.floor(px / T) + ',' + (g > 0 ? Math.floor((feet - 1) / T) : Math.floor((feet + 1) / T)) + ',' + g;
    ents.forEach(d => {
      if (d.type === 'plateforme' || d.type === 'friable') {
        const tx = Math.floor(d.x / T), row = Math.floor(d.y / T), l = d.l || (d.type === 'friable' ? 2 : 3);
        const ex = tx + (d.dx || 0), erow = row - (d.dy || 0);
        if (!d.rayon) for (let i = 0; i < l; i++) { if (L.get(tx + i, row) === TILE.VIDE) L.set(tx + i, row, TILE.PLANCHE); if (L.get(ex + i, erow) === TILE.VIDE) L.set(ex + i, erow, TILE.PLANCHE); }
        if (d.rayon) { // nacelles de grande roue : 4 positions reliées entre elles
          const cx = d.x, cy = d.y, r = d.rayon * T, pts = [[r, 0], [0, r], [-r, 0], [0, -r]].map(([ox, oy]) => [Math.floor((cx + ox - T) / T), Math.floor((cy + oy) / T)]);
          pts.forEach(([px2, pr]) => { for (let i = 0; i < 2; i++) if (L.get(px2 + i, pr) === TILE.VIDE) L.set(px2 + i, pr, TILE.PLANCHE); });
          pts.forEach(([a1, r1]) => pts.forEach(([a2, r2]) => { if (a1 !== a2 || r1 !== r2) addEdge(a1 + ',' + (r1 - 1) + ',1', a2 + ',' + (r2 - 1) + ',1'); }));
        } else if (d.dx || d.dy) for (let i = 0; i < l; i++) { const a = (tx + i) + ',' + (row - 1) + ',1', b = (ex + i) + ',' + (erow - 1) + ',1'; addEdge(a, b); addEdge(b, a); }
      }
      if (d.type === 'bourgeon') { // feuille poussée : planche virtuelle
        const lx = d.x + (d.fx || 0) * T, w = (d.l || 3) * T, row = Math.floor((d.y - (d.haut || 2) * T) / T);
        for (let x = Math.floor((lx - w / 2) / T); x <= Math.floor((lx + w / 2 - 1) / T); x++) if (L.get(x, row) === TILE.VIDE) L.set(x, row, TILE.PLANCHE);
      }
    });
    const springs = ents.filter(d => ['ressort', 'anneau', 'ballon', 'liane'].includes(d.type)).map(MC.makeEnt);
    const G = {
      level: L, ents: springs, platforms: [], parts: [], time: 0, god: false, flood: null, slippery: def.slippery || null, color: '#fff',
      lowGrav: def.lowGrav || null, autorun: def.autorun || null,
      vines: springs.filter(e => e instanceof MC.ENT.liane), balloons: springs.filter(e => e instanceof MC.ENT.ballon),
      castOrb() {}, orbCount: () => 9, dashTrail() {}, dust() {}, splash() {}, bubbles() {}, sparkle() {}, poof() {}, shake() {},
    };
    const p = new MC.Player(0, 0); p.canDash = !!def.dash; p.canFire = false;
    p.hurt = function () { this.dead = true; return true; };
    p.kill = function () { this.dead = true; };
    G.player = p;
    const visited = new Set(), queue = [], reach = new Set();
    const start = nodeAt(L.spawn.x, L.spawn.y, 1);
    visited.add(start); queue.push(start);
    const S = (o) => o; // programmes d'entrées
    const progs = [{ n: 160, f: s => ({ jump: s < 30 || (s > 60 && s < 64) }) }]; // saut sur place (ressorts)
    for (const d of [-1, 1]) {
      const k = d < 0 ? 'left' : 'right';
      progs.push(S({ n: 40, f: () => ({ [k]: true }) }));                                   // marcher
      progs.push(S({ n: 60, f: s => ({ [k]: true, jump: true }) }));                        // saut long
      progs.push(S({ n: 60, f: s => ({ [k]: true, jump: s < 7 }) }));                       // petit saut
      progs.push(S({ n: 70, f: s => ({ [k]: true, jump: s >= 9 }) }));                      // élan puis saut
      progs.push(S({ n: 70, f: s => ({ [k]: s >= 15, jump: true }) }));                     // saut vertical puis côté
      progs.push(S({ n: 70, f: s => ({ [k]: s < 20, [d < 0 ? 'right' : 'left']: s >= 20, jump: true }) })); // demi-tour en l'air
      progs.push(S({ n: 40, f: s => ({ down: s < 3, jump: s < 3, [k]: s >= 3 }) }));        // descendre d'une planche
      progs.push(S({ n: 180, f: s => ({ [k]: true, jump: s % 14 < 2 }) }));                // nager / sauts répétés
      if (G.vines.length) {
        progs.push(S({ n: 90, f: s => ({ [k]: true, jump: s < 20, up: s < 40, leap: s === 60 || s === 61 }) }));   // attraper une liane en vol puis sauter
        progs.push(S({ n: 120, f: s => ({ up: s < 80, [k]: s >= 80, leap: s === 82 || s === 83, jump: s === 82 || s === 83 }) })); // grimper puis sauter
      }
      if (G.balloons.length) for (const r of [90, 130, 170, 220]) progs.push(S({ n: r + 60, f: s => ({ [k]: true, jump: s === r || s === r + 1 }) }));
      if (p.canDash) {
        progs.push(S({ n: 70, f: s => ({ [k]: true, jump: s >= 6, dash: s >= 22 && s < 24 }) }));
        progs.push(S({ n: 70, f: s => ({ [k]: true, jump: s >= 6, dash: s >= 30 && s < 32 }) }));
        progs.push(S({ n: 60, f: s => ({ [k]: true, dash: s < 2, jump: s >= 10 }) }));
      }
    }
    const cells = new Set();
    let sims = 0;
    while (queue.length) {
      const node = queue.shift();
      reach.add(node);
      (edges.get(node) || []).forEach(n2 => { if (!visited.has(n2)) { visited.add(n2); queue.push(n2); } });
      const [tx, ty, gd] = node.split(',').map(Number);
      for (const pr of progs) {
        p.reset(tx * T + T / 2, (ty + 1) * T); p.onGround = true; p.wasGround = true;
        if (gd < 0) { p.gdir = -1; p.y = ty * T + 0.01; }
        springs.forEach(e => e.onRespawn && e.onRespawn(G));
        MC.input.setFake({}); MC.input.setFake({});
        sims++;
        for (let s = 0; s < pr.n; s++) {
          MC.input.setFake(pr.f(s));
          G.time += MC.DT;
          p.update(MC.DT, G);
          for (const e of springs) e.update(MC.DT, G); // même ordre que dans le jeu
          if (p.dead) break;
          cells.add(Math.round(p.cx / 10) + ',' + Math.round(p.cy / 10));
          if ((p.onGround || p.bounced) && !p.climb && !p.balloon) {
            const n2 = nodeAt(p.cx, p.gdir > 0 ? p.feet : p.y, p.gdir);
            if (!visited.has(n2)) { visited.add(n2); queue.push(n2); }
          }
        }
      }
    }
    MC.input.setFake({});
    const res = { reach, cells, sims };
    const has = (px, feet) => reach.has(nodeAt(px, feet, 1));
    const near = (x, y, rx, ry) => {
      for (let dx = -rx; dx <= rx; dx += 10) for (let dy = -ry; dy <= ry; dy += 10) if (cells.has(Math.round((x + dx) / 10) + ',' + Math.round((y + dy) / 10))) return true;
      return false;
    };
    res.goal = (() => {
      const porte = ents.find(d => d.type === 'porte'), arene = ents.find(d => d.type === 'arene');
      if (porte) return { ok: has(porte.x, porte.y) || has(porte.x - T, porte.y), what: 'porte de la tour' };
      const x = (arene.de + 1) * T + T / 2, gy = L.groundBelow(x, 0);
      return { ok: has(x, gy), what: 'arène du boss' };
    })();
    res.lanternes = ents.filter(d => d.type === 'lanterne').map(d => ({ x: d.x, ok: has(d.x, d.y) || has(d.x + T, d.y) || has(d.x - T, d.y) }));
    res.gouttes = ents.filter(d => d.type === 'goutte').map(d => ({ tx: Math.floor(d.x / T), ty: (L.h - d.y / T).toFixed(1), ok: near(d.x, d.y - 19, 20, 30) }));
    return res;
  };

  if (only === '1' || only === 'sauts') {
    quiet();
    for (const id of (MC.params.get('niveaux') || 'tuto,bleu,jaune,rouge,vert,orange,violet').split(',')) {
      const t0 = performance.now();
      let r;
      try { r = analyse(id); } catch (e) { log(false, id + ' : analyse impossible — ' + e.message + ' ' + (e.stack || '').split('\n')[1]); continue; }
      const dt = ((performance.now() - t0) / 1000).toFixed(1);
      log(r.goal.ok, id + ' : ' + r.goal.what + ' atteignable (' + r.reach.size + ' positions, ' + r.sims + ' simulations, ' + dt + ' s)');
      if (!r.goal.ok) { const ns = [...r.reach].map(n => n.split(',').map(Number)).sort((a, b) => b[0] - a[0]); info('positions les plus lointaines : ' + ns.slice(0, 8).map(n => '(' + n[0] + ',' + n[1] + ')').join(' ')); }
      const lb = r.lanternes.filter(l => !l.ok);
      log(lb.length === 0, id + ' : lanternes atteignables ' + (r.lanternes.length - lb.length) + '/' + r.lanternes.length + (lb.length ? ' — manquent en x=' + lb.map(l => Math.floor(l.x / T)).join(', ') : ''));
      const gb = r.gouttes.filter(g => !g.ok);
      log(gb.length === 0, id + ' : gouttes atteignables ' + (r.gouttes.length - gb.length) + '/' + r.gouttes.length + (gb.length ? ' — manquent : ' + gb.map(g => '(' + g.tx + ',' + g.ty + ')').join(' ') : ''));
    }
    loud();
  }

  // ---------- 3. Parcours rapide + dessin de chaque niveau ----------
  if (only === '1' || only === 'dessin') {
    quiet();
    for (const id of ['tuto', 'bleu', 'jaune', 'rouge', 'vert', 'orange', 'violet']) {
      try {
        MC.G.god = true;
        MC.G.loadLevel(id, { noBanner: true });
        const L = MC.G.level, rt = [];
        let steps = 0;
        for (let x = 2; x < L.w - 2; x += 9) {
          const px = x * T + T / 2, gy = L.groundBelow(px, 0);
          if (gy == null) continue;
          MC.G.player.reset(px, gy);
          for (let s = 0; s < 40; s++) { MC.input.setFake({ right: true, jump: s % 20 < 8, fire: s % 10 === 0 }); MC.G.step(MC.DT); steps++; }
          const t0 = performance.now(); MC.G.render(); rt.push(performance.now() - t0);
        }
        rt.sort((a, b) => a - b);
        log(true, id + ' : parcours et dessin sans erreur (' + steps + ' pas) — dessin par image : médiane ' + rt[rt.length >> 1].toFixed(1) + ' ms, pire ' + rt[rt.length - 1].toFixed(1) + ' ms');
      } catch (e) { log(false, id + ' : erreur — ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')); }
    }
    MC.input.setFake({});
    loud();
  }

  // ---------- 4. Boss : un robot invincible doit pouvoir les battre ----------
  if (only === '1' || only === 'boss') {
    quiet();
    for (const id of ['bleu', 'jaune', 'rouge', 'vert', 'orange', 'violet']) {
      try {
        const G = MC.G;
        G.god = true;
        G.loadLevel(id, { noBanner: true });
        const a = G.ents.find(e => e.def.type === 'arene');
        const x = (a.de + 3) * T; G.player.reset(x, G.level.groundBelow(x, 0));
        let t = 0, won = false, started = false, cycles = 0;
        const done = () => G.complete != null;
        for (let s = 0; s < 60 * 300 && !done(); s++) {
          const p = G.player, b = G.boss;
          let st = {};
          if (b && b.alive) {
            started = true;
            const tg = b.targets ? b.targets() : null;
            const bx = tg && tg.length ? { x: tg[0].x, y: tg[0].y, w: tg[0].w, h: tg[0].h } : b.box(), cx = bx.x + bx.w / 2;
            const dx = cx - p.cx;
            if (Math.abs(dx) > 170) st[dx > 0 ? 'right' : 'left'] = true;
            else if (Math.abs(dx) < 60) st[dx > 0 ? 'left' : 'right'] = true;
            else p.facing = dx > 0 ? 1 : -1;
            st.fire = s % 16 < 2;
            if (b.vuln && bx.y + bx.h < p.y + 10) st.jump = s % 30 < 12;
          }
          MC.input.setFake(st);
          G.step(MC.DT); t += MC.DT;
          if (s % 600 === 0) G.render();
        }
        won = done();
        log(won && started, id + ' : boss battu par le robot en ' + t.toFixed(0) + ' s de jeu' + (started ? '' : ' (le combat n\'a pas démarré)'));
      } catch (e) { log(false, id + ' : erreur pendant le boss — ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')); }
    }
    MC.input.setFake({});
    MC.G.god = false;
    loud();
  }

  // ---------- 5. Pages de conte ----------
  if (only === '1' || only === 'histoire') {
    try {
      const c = document.getElementById('ecran').getContext('2d');
      for (const k in MC.STORY) { const s = new MC.Story(MC.STORY[k], () => {}); MC.STORY[k].forEach((_, i) => { s.i = i; s.chars = 999; s.draw(c); }); }
      log(true, 'pages de conte dessinées');
    } catch (e) { log(false, 'pages de conte — ' + e.message); }
  }
  if (MC.music.errors.length) log(false, 'erreurs musique : ' + MC.music.errors.slice(0, 5).join(' / '));

  // ---------- 6. Son (rendu hors ligne, envoyé au serveur de test) ----------
  if (only === 'son') {
    const SR = 22050, DUR = +(MC.params.get('duree') || 12);
    const wav = (data) => {
      const n = data.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
      const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 32767, true);
      let bin = ''; const u = new Uint8Array(buf);
      for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
      return btoa(bin);
    };
    const jobs = [];
    for (const name in MC.songs) {
      const tiers = MC.songs[name].tiers ? MC.songs[name].tiers.length : 1;
      const moods = tiers === 3 ? [0, 0.5, 1] : [0];
      moods.forEach(m => jobs.push({ name, m }));
    }
    (async () => {
      const res = [];
      for (const j of jobs) {
        try {
          const off = new OfflineAudioContext(1, SR * DUR, SR);
          MC.audio.init(off);
          MC.music.name = ''; MC.music.chans = {};
          MC.music.play(j.name, 0);
          MC.music.mood = j.m;
          for (let t = 0; t < DUR; t += 0.05) MC.music.update(t);
          const buf = await off.startRendering();
          const d = buf.getChannelData(0);
          let peak = 0, sum = 0, nan = 0; const win = [];
          for (let i = 0; i < d.length; i++) { const x = d[i]; if (x !== x) { nan++; continue; } peak = Math.max(peak, Math.abs(x)); sum += x * x; }
          for (let s0 = 0; s0 + SR <= d.length; s0 += SR) { let q = 0; for (let i = s0; i < s0 + SR; i++) q += d[i] * d[i]; win.push(Math.sqrt(q / SR)); }
          res.push({ name: j.name, mood: j.m, peak, rms: Math.sqrt(sum / d.length), minWin: Math.min(...win), maxWin: Math.max(...win), nan, wav: wav(d) });
        } catch (e) { res.push({ name: j.name, mood: j.m, error: e.message }); }
      }
      const sres = [];
      for (const n of ['saut', 'sort', 'goutte', 'lanterne', 'aie', 'mort', 'plouf', 'elan', 'coupBoss', 'rugir', 'tonnerre', 'flash', 'choc', 'victoire', 'magie', 'tink', 'ressort', 'pouf']) {
        const off = new OfflineAudioContext(1, SR * 3, SR);
        MC.audio.init(off); MC.audio.sfx(n, { note: 74 });
        const d = (await off.startRendering()).getChannelData(0);
        let peak = 0, sum = 0; for (let i = 0; i < d.length; i++) { peak = Math.max(peak, Math.abs(d[i])); sum += d[i] * d[i]; }
        sres.push({ name: n, peak, rms: Math.sqrt(sum / d.length) });
      }
      await fetch('/resultat', { method: 'POST', body: JSON.stringify({ songs: res, sfx: sres, errors: MC.music.errors }) });
    })();
  }

  const el = document.getElementById('test');
  el.textContent = out.join('\n');
  el.style.background = 'rgba(0,0,0,0.85)';
  document.title = fail ? 'TEST:ECHEC' : 'TEST:OK';
})();
