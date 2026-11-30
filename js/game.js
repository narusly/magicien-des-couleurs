// Cœur du jeu : états (titre, histoire, jeu, fin), boucle, caméra, effets, interface, menus.
'use strict';
(() => {
  const T = MC.T, W = MC.W, H = MC.H, TILE = MC.TILE;
  const canvas = document.getElementById('ecran');
  const ctx = canvas.getContext('2d');
  let scale = 1, offX = 0, offY = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
    scale = Math.min(canvas.width / W, canvas.height / H);
    offX = (canvas.width - W * scale) / 2; offY = (canvas.height - H * scale) / 2;
  };
  addEventListener('resize', resize); resize();

  const ORDER = ['tuto', 'bleu', 'jaune', 'rouge', 'vert', 'orange', 'violet'];
  const save = MC.save.load();
  // ancienne sauvegarde (le jeu s'arrêtait au rouge) : on ouvre la suite
  if (save.fini && ORDER.indexOf(save.niveau || 'tuto') < ORDER.indexOf('vert')) { save.niveau = 'vert'; delete save.fini; MC.save.write(save); }
  if (save.vol) Object.assign(MC.audio.vol, save.vol);
  MC.audio.applyVolumes();

  const G = MC.G = {
    state: 'titre', time: 0, cam: { x: 0, y: 0 }, parts: [], ents: [], platforms: [], shades: [], bubbleQueue: [],
    mood: 0, moodS: 0, shakeA: 0, flash: null, god: MC.params.has('god'), heat: 0, look: 0, toast: null,
    totals: { drops: 0, deaths: 0, time: 0 },
  };

  // ---------------- Effets ----------------
  G.spawn = e => { G.ents.push(e); return e; };
  G.shake = a => { G.shakeA = Math.max(G.shakeA, a); };
  G.flashScreen = (color, dur) => { G.flash = { color, t: dur, dur }; };
  const P = (o) => { if (G.parts.length < 700) G.parts.push(o); };
  G.poof = (x, y, color, n = 12) => {
    for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = MC.rand(40, 160); P({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: MC.rand(0.4, 0.8), max: 0.8, size: MC.rand(6, 12), color, kind: 'smoke' }); }
    G.sparkle(x, y, '#ffffff', Math.floor(n / 3));
  };
  G.sparkle = (x, y, color, n = 8) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = MC.rand(60, 220); P({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: MC.rand(0.3, 0.6), max: 0.6, size: MC.rand(3, 6), color, kind: 'spark', g: 300 }); } };
  G.dust = (x, y, n = 4) => { for (let i = 0; i < n; i++) P({ x: x + MC.rand(-8, 8), y: y - 3, vx: MC.rand(-70, 70), vy: MC.rand(-50, -10), life: MC.rand(0.3, 0.5), max: 0.5, size: MC.rand(4, 7), color: (G.pal && G.pal.solHaut) || '#999', kind: 'smoke' }); };
  G.splash = (x, y, n = 10) => { for (let i = 0; i < n; i++) P({ x: x + MC.rand(-10, 10), y, vx: MC.rand(-110, 110), vy: MC.rand(-320, -120), life: MC.rand(0.4, 0.7), max: 0.7, size: MC.rand(2.5, 4.5), color: (G.pal && G.pal.eauHaut) || '#cfe', kind: 'drop', g: 1100 }); };
  G.bubbles = (x, y, n = 3) => { for (let i = 0; i < n; i++) P({ x: x + MC.rand(-6, 6), y, vx: MC.rand(-15, 15), vy: MC.rand(-70, -40), life: MC.rand(0.6, 1.1), max: 1.1, size: MC.rand(2, 4), color: '#ffffff', kind: 'bubble' }); };
  G.dashTrail = p => P({ x: p.cx + MC.rand(-6, 6), y: p.cy + MC.rand(-14, 14), vx: -p.vx * 0.1, vy: 0, life: 0.3, max: 0.3, size: MC.rand(6, 10), color: G.color, kind: 'glow' });

  G.castOrb = p => {
    G.spawn(new MC.ENT.orbe({ x: p.cx + p.facing * 22, y: p.y + 24, vx: p.facing * 560 + p.vx * 0.25, color: G.color }));
    MC.audio.sfx('sort', { note: (G.def.note || 72) });
  };
  G.orbCount = () => G.ents.reduce((n, e) => n + (e.alive && e instanceof MC.ENT.orbe ? 1 : 0), 0);
  G.setCheckpoint = (x, y) => { G.checkpoint = { x, y }; G.player.hearts = G.player.maxHearts; };
  G.addHeat = (v, direct) => {
    if (G.god) return;
    G.heat += v;
    if (direct && Math.random() < 0.15) MC.audio.sfx('chaleur', { v: 0.5 });
    if (G.heat >= 1) { G.heat = 0.5; G.player.hurt(G, G.player.cx - G.player.facing * 10); }
  };
  G.inShadeFrom = (sx, sy) => {
    const p = G.player, x = p.cx, y = p.y + 8;
    const dx = sx - x, dy = sy - y, d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d, maxD = Math.min(d, 560);
    if (G.level.rayBlocked(x, y, ux, uy, maxD)) return true;
    for (const s of G.shades) {
      for (let k = 16; k < maxD; k += 12) { const px = x + ux * k, py = y + uy * k; if (px > s.x && px < s.x + s.w && py > s.y && py < s.y + s.h) return true; }
    }
    return false;
  };

  // ---------------- Niveaux ----------------
  const loadLevel = (id, opts = {}) => {
    const def = MC.LEVELS[id];
    G.def = G.levelDef = def;
    G.level = def.build();
    G.ents = G.level.ents.map(MC.makeEnt);
    G.platforms = G.ents.filter(e => 'solid' in e);
    G.totalDrops = G.ents.filter(e => e instanceof MC.ENT.goutte).length;
    const sp = G.level.spawn;
    G.player = new MC.Player(sp.x, sp.y);
    G.player.canDash = !!def.dash;
    G.checkpoint = { x: sp.x, y: sp.y };
    if (opts.x != null) { // départ de débogage
      const x = opts.x * T + T / 2, gy = G.level.groundBelow(x, 0) || sp.y;
      G.player.reset(x, gy); G.checkpoint = { x, y: gy };
    }
    Object.assign(G, { drops: 0, deaths: 0, kills: 0, levelTime: 0, parts: [], boss: null, flood: null, fireWall: null, heat: 0, heatOn: false, flash: null, shakeA: 0, complete: null, paused: false, sunSource: null, wallCells: null, arena: null, inShade: false });
    G.color = def.color; G.heroColors = def.hero(); G.slippery = def.slippery || null;
    G.lowGrav = def.lowGrav || null; G.autorun = def.autorun || null; G.tilt = 0; G.darkness = 0;
    G.vines = G.ents.filter(e => e instanceof MC.ENT.liane); G.balloons = G.ents.filter(e => e instanceof MC.ENT.ballon);
    G.moodS = G.mood = def.mood(G.player.cx); G.pal = def.palette(G.mood);
    def.setup(G);
    MC.audio.setMuffle(false);
    MC.music.play(def.music, 0.6);
    MC.music.mood = G.mood;
    G.banner = opts.noBanner ? 0 : 3.6;
    G.state = 'jeu';
    updateCam(0, true);
    const i = ORDER.indexOf(id);
    if (!save.niveau || ORDER.indexOf(save.niveau) < i) { save.niveau = id; MC.save.write(save); }
  };
  G.loadLevel = loadLevel;

  G.startBoss = (arena) => {
    const L = G.level, col = arena.de - 1;
    G.arena = arena; G.wallCells = [];
    for (let ty = 0; ty < L.h; ty++) if (L.get(col, ty) === TILE.VIDE) { L.set(col, ty, TILE.PIERRE); G.wallCells.push(ty); }
    G.boss = new MC.BOSS[arena.boss](G, arena);
    MC.music.play(G.def.bossMusic, 0.8);
    G.bossBanner = 3;
    G.poof(col * T + T / 2, G.player.cy, '#777', 10);
  };
  const endBoss = () => {
    if (G.wallCells) { const col = G.arena.de - 1; G.wallCells.forEach(ty => G.level.set(col, ty, TILE.VIDE)); }
    G.wallCells = null; G.boss = null; G.sunSource = null;
  };
  G.bossDefeated = () => { const a = G.arena; endBoss(); G.arena = a; levelComplete(); };
  G.finishLevel = () => levelComplete();
  const levelComplete = () => {
    MC.audio.sfx('victoire', { note: G.def.note || 72 });
    G.complete = { t: 0 };
    G.totals.drops += G.drops; G.totals.deaths += G.deaths; G.totals.time += G.levelTime;
    save.gouttes = save.gouttes || {};
    save.gouttes[G.def.id] = Math.max(save.gouttes[G.def.id] || 0, G.drops);
    const next = G.def.next || null;
    if (next && ORDER.indexOf(save.niveau || 'tuto') < ORDER.indexOf(next)) save.niveau = next;
    if (!next) save.finiTout = true;
    MC.save.write(save);
  };
  const afterComplete = () => {
    const next = G.def.next;
    if (next) startStory(next, () => loadLevel(next));
    else startStory('fin', () => { G.state = 'fin'; G.finT = 0; MC.music.play('fin', 1); });
  };

  const respawn = () => {
    const p = G.player, cp = G.checkpoint;
    G.deaths++;
    if (G.boss) { endBoss(); MC.music.play(G.def.music, 0.5); }
    G.ents = G.ents.filter(e => e.alive && e.def && e.def.type);
    G.ents.forEach(e => e.onRespawn && e.onRespawn(G));
    G.platforms = G.ents.filter(e => 'solid' in e);
    G.flood = null; G.fireWall = null;
    p.reset(cp.x, cp.y); p.hearts = p.maxHearts; p.muffled = false;
    MC.audio.setMuffle(false);
    G.heat = 0;
    updateCam(0, true);
  };

  // ---------------- Simulation ----------------
  const step = (dt) => {
    const p = G.player, def = G.def;
    G.time += dt; if (!G.complete) G.levelTime += dt;
    G.shades.length = 0;
    for (const e of G.platforms) if (e.alive) e.update(dt, G);
    p.update(dt, G);
    const n = G.ents.length;
    for (let i = 0; i < n; i++) { const e = G.ents[i]; if (e.alive && !('solid' in e)) e.update(dt, G); }
    if (G.boss) G.boss.update(dt, G);
    // contacts avec les ennemis et dangers
    if (!p.dead) {
      for (const e of G.ents) {
        if (!e.alive || !e.harm || !MC.overlap(p, e)) continue;
        if (e.stomp && p.gdir > 0 && p.vy > 40 && p.feet - e.y < 18) {
          e.hit(G, 1, p); p.vy = MC.input.held.jump ? -720 : -500; p.jumping = false; p.airDash = false;
          MC.audio.sfx('touche'); continue;
        }
        p.hurt(G, e.cx);
      }
    }
    def.update(dt, G);
    // particules
    for (const q of G.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.g) q.vy += q.g * dt; if (q.kind === 'smoke') { q.vx *= 0.96; q.vy *= 0.96; } }
    G.parts = G.parts.filter(q => q.life > 0);
    if (G.ents.length > n || G.ents.some(e => !e.alive)) G.ents = G.ents.filter(e => e.alive || 'solid' in e || (e.def && e.def.type && e.onRespawn));
    // humeur : de 0 (côté positif) à 1 (côté négatif)
    const target = G.boss ? 1 : def.mood(p.cx);
    G.moodS = MC.approach(G.moodS, target, dt * (Math.abs(target - G.moodS) > 0.3 ? 0.5 : 0.15));
    G.mood = G.moodS;
    MC.music.mood = G.mood;
    G.pal = def.palette(G.mood);
    if (p.dead && p.deadT <= 0) respawn();
    G.shakeA = Math.max(0, G.shakeA - dt * 30);
    if (G.flash) { G.flash.t -= dt; if (G.flash.t <= 0) G.flash = null; }
    updateCam(dt, false);
  };
  G.step = step;

  const updateCam = (dt, snap) => {
    const L = G.level, p = G.player, c = G.cam;
    let tx, ty;
    if (G.boss) {
      tx = G.arena.de * T;
      ty = G.boss.floor - (H - 80);
    } else {
      G.look = MC.approach(G.look, p.facing * 70, (dt || 1) * 160);
      tx = p.cx - W / 2 + G.look; ty = p.cy - H * 0.56;
    }
    tx = MC.clamp(tx, 0, L.w * T - W); ty = MC.clamp(ty, 0, Math.max(0, L.h * T - H));
    if (snap) { c.x = tx; c.y = ty; return; }
    c.x += (tx - c.x) * Math.min(1, dt * (G.boss ? 3 : 7));
    c.y += (ty - c.y) * Math.min(1, dt * 5);
  };

  // ---------------- Bulles de texte (panneaux, habitants) ----------------
  const BTN = ['jump', 'fire', 'dash', 'confirm', 'back'];
  const glyphW = (a, s) => {
    if (MC.input.device === 'manette' && BTN.includes(a)) return s;
    ctx.font = '700 ' + Math.round(s * 0.55) + 'px Georgia, serif';
    return Math.max(s, ctx.measureText(MC.input.label(a)).width + s * 0.6);
  };
  const drawBubble = (b) => {
    const fs = 16, gs = 22, maxW = 330;
    ctx.font = '400 ' + fs + 'px Georgia, serif';
    const words = [];
    b.text.split(/(\{\w+\})/).forEach(seg => {
      const m = /^\{(\w+)\}$/.exec(seg);
      if (m) words.push({ g: m[1], w: glyphW(m[1], gs) });
      else seg.split(' ').filter(Boolean).forEach(w => { ctx.font = '400 ' + fs + 'px Georgia, serif'; words.push({ s: w, w: ctx.measureText(w).width }); });
    });
    ctx.font = '400 ' + fs + 'px Georgia, serif';
    const sp = ctx.measureText(' ').width;
    const lines = [[]]; let lw = 0;
    words.forEach(w => { if (lw + w.w > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(w); lw += w.w + sp; });
    const widths = lines.map(l => l.reduce((a, w) => a + w.w + sp, -sp));
    const bw = Math.max(...widths) + 24, lh = 27, bh = lines.length * lh + 14;
    let x = b.x - bw / 2; const y = b.y - bh;
    x = MC.clamp(x, G.cam.x + 8, G.cam.x + W - bw - 8);
    ctx.save(); ctx.globalAlpha = b.a;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; MC.roundRect(ctx, x + 3, y + 4, bw, bh, 10); ctx.fill();
    ctx.fillStyle = b.sign ? '#f3ead2' : '#ffffff'; MC.roundRect(ctx, x, y, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = b.sign ? '#8a7350' : '#555'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = b.sign ? '#f3ead2' : '#ffffff';
    const tx = MC.clamp(b.x, x + 14, x + bw - 14);
    ctx.beginPath(); ctx.moveTo(tx - 8, y + bh - 1); ctx.lineTo(tx, y + bh + 9); ctx.lineTo(tx + 8, y + bh - 1); ctx.fill();
    lines.forEach((l, i) => {
      let cx = x + (bw - widths[i]) / 2; const cy = y + 7 + lh / 2 + i * lh;
      l.forEach(w => {
        if (w.g) MC.input.glyph(ctx, w.g, cx, cy, gs);
        else { ctx.font = '400 ' + fs + 'px Georgia, serif'; ctx.fillStyle = '#2e2618'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(w.s, cx, cy + 1); }
        cx += w.w + sp;
      });
    });
    ctx.restore();
  };

  // ---------------- Rendu du jeu ----------------
  const drawParticles = () => {
    for (const q of G.parts) {
      const k = Math.max(0, q.life / q.max);
      ctx.globalAlpha = k;
      ctx.fillStyle = q.color;
      if (q.kind === 'spark') { MC.star(ctx, q.x, q.y, q.size * (0.5 + k * 0.5), 4, 0.4); ctx.fill(); }
      else if (q.kind === 'smoke') { ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (1.6 - k * 0.6), 0, 7); ctx.fill(); }
      else if (q.kind === 'bubble') { ctx.strokeStyle = q.color; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, 7); ctx.stroke(); }
      else if (q.kind === 'drop') { ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, 7); ctx.fill(); }
      else { ctx.globalAlpha = k * 0.8; ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (0.5 + k * 0.5), 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  };

  const renderGame = () => {
    const def = G.def, cam = G.cam, pal = G.pal;
    def.drawBg(ctx, G);
    ctx.save();
    const sx = G.shakeA ? MC.rand(-G.shakeA, G.shakeA) : 0, sy = G.shakeA ? MC.rand(-G.shakeA, G.shakeA) : 0;
    if (G.tilt) { ctx.translate(W / 2, H / 2); ctx.rotate(G.tilt); ctx.translate(-W / 2, -H / 2); }
    ctx.translate(Math.round(-cam.x + sx), Math.round(-cam.y + sy));
    if (def.drawWorld) def.drawWorld(ctx, G);
    G.level.draw(ctx, cam, pal, G.time);
    const vis = e => e.x + (e.w || 0) > cam.x - 200 && e.x < cam.x + W + 200;
    for (const e of G.platforms) if (e.alive && vis(e)) e.draw(ctx, G);
    for (const e of G.ents) if (e.alive && !('solid' in e) && !(e instanceof MC.ENT.orbe) && (vis(e) || e.def.type === 'murDeFeu' || e.def.type === 'rayon')) e.draw(ctx, G);
    if (G.boss) G.boss.draw(ctx, G);
    G.player.draw(ctx, G);
    for (const e of G.ents) if (e.alive && e instanceof MC.ENT.orbe) e.draw(ctx, G);
    drawParticles();
    G.level.drawLiquids(ctx, cam, pal, G.time);
    if (G.flood) {
      const y = G.flood.top;
      ctx.fillStyle = MC.alpha(pal.eauSombre, 0.8);
      ctx.beginPath(); ctx.moveTo(cam.x - 20, cam.y + H + 20);
      for (let x = cam.x - 20; x <= cam.x + W + 20; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.03 + G.time * 3) * 5);
      ctx.lineTo(cam.x + W + 20, cam.y + H + 20); ctx.fill();
      ctx.strokeStyle = MC.alpha(pal.eauHaut, 0.7); ctx.lineWidth = 3; ctx.beginPath();
      for (let x = cam.x - 20; x <= cam.x + W + 20; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.03 + G.time * 3) * 5);
      ctx.stroke();
    }
    // une seule bulle à la fois : celle qui est le plus près du magicien
    if (G.bubbleQueue.length) {
      const px = G.player.cx;
      const b = G.bubbleQueue.reduce((m, q) => (Math.abs(q.x - px) < Math.abs(m.x - px) ? q : m));
      drawBubble(b);
    }
    G.bubbleQueue.length = 0;
    ctx.restore();
    def.drawFx(ctx, G);
    // lueurs (yeux dans le noir, lampes…) : par-dessus l'obscurité
    ctx.save();
    if (G.tilt) { ctx.translate(W / 2, H / 2); ctx.rotate(G.tilt); ctx.translate(-W / 2, -H / 2); }
    ctx.translate(Math.round(-cam.x + sx), Math.round(-cam.y + sy));
    for (const e of G.ents) if (e.alive && e.drawGlow && vis(e)) e.drawGlow(ctx, G);
    if (G.boss && G.boss.drawGlow) G.boss.drawGlow(ctx, G);
    if (G.darkness > 0.3 && !G.player.dead) { const p = G.player, c = G.heroColors; ctx.fillStyle = MC.alpha(c.gemme, 0.9); ctx.beginPath(); ctx.arc(p.cx + p.facing * 11, p.gdir > 0 ? p.y - 4 : p.y + p.h + 4, 3.5, 0, 7); ctx.fill(); }
    ctx.restore();
    if (G.flash) { ctx.fillStyle = G.flash.color; ctx.globalAlpha = MC.clamp(G.flash.t / G.flash.dur, 0, 1) * 0.85; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    drawHud();
  };

  const bar = (x, y, w, h, k, col, back = 'rgba(0,0,0,0.35)') => {
    ctx.fillStyle = back; MC.roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
    if (k > 0) { ctx.fillStyle = col; MC.roundRect(ctx, x, y, Math.max(h, w * k), h, h / 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; MC.roundRect(ctx, x, y, w, h, h / 2); ctx.stroke();
  };
  const drawHud = () => {
    const p = G.player, gray = G.def.id === 'tuto';
    for (let i = 0; i < p.maxHearts; i++) {
      MC.heart(ctx, 30 + i * 34, 14, 28);
      ctx.fillStyle = i < p.hearts ? (gray ? '#efefef' : '#ff4a5a') : 'rgba(0,0,0,0.3)'; ctx.fill();
      ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.fillStyle = G.color; MC.drop(ctx, 30, 66, 12); ctx.fill(); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; ctx.stroke();
    MC.text(ctx, G.drops + ' / ' + G.totalDrops, 48, 66, 20, '#ffffff', 'left', '#2a2a2a');
    let hy = 22;
    if (G.heatOn) {
      const k = MC.clamp(G.heat, 0, 1), blink = k > 0.75 && Math.floor(G.time * 6) % 2;
      MC.text(ctx, 'Chaleur', W / 2 - 120, hy + 7, 16, '#fff', 'right', '#7a4a00');
      bar(W / 2 - 110, hy, 220, 14, k, blink ? '#ffffff' : MC.mix('#ffd23f', '#ff3b1f', k));
      MC.text(ctx, G.inShade ? 'à l\'ombre' : 'au soleil', W / 2 + 120, hy + 7, 14, G.inShade ? '#bfe4ff' : '#ffe9a0', 'left', '#5a3a00', '400');
      hy += 26;
    }
    if (p.sorrow > 0.01) {
      MC.text(ctx, 'Chagrin', W / 2 - 120, hy + 7, 16, '#fff', 'right', '#10203a');
      bar(W / 2 - 110, hy, 220, 14, p.sorrow, '#6f8fd8');
    }
    if (G.boss && G.boss.alive) {
      const b = G.boss;
      MC.text(ctx, b.name, W / 2, H - 46, 20, '#ffffff', 'center', '#1a1a1a');
      bar(W / 2 - 220, H - 32, 440, 16, b.hp / b.maxHp, G.color);
    }
    // bannière de début de niveau
    if (G.banner > 0) {
      const a = MC.clamp(Math.min(G.banner, 3.6 - G.banner) * 1.5, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, H * 0.3, W, 110);
      MC.text(ctx, G.def.nom, W / 2, H * 0.3 + 42, 46, '#ffffff', 'center', '#1a1a1a');
      MC.text(ctx, G.def.sous, W / 2, H * 0.3 + 86, 20, '#f0f0f0', 'center', '#1a1a1a', '400');
      MC.text(ctx, (MC.input.device === 'manette' ? 'OPTIONS' : 'Échap') + ' : pause et commandes', W / 2, H * 0.3 + 130, 15, '#ffffff', 'center', '#1a1a1a', '400');
      ctx.globalAlpha = 1;
    }
    if (G.bossBanner > 0 && G.boss) {
      const a = MC.clamp(Math.min(G.bossBanner, 3 - G.bossBanner) * 1.5, 0, 1);
      ctx.globalAlpha = a; MC.text(ctx, G.boss.name, W / 2, H * 0.22, 40, G.color, 'center', '#1a1a1a'); ctx.globalAlpha = 1;
    }
    if (G.toast) { ctx.globalAlpha = MC.clamp(G.toast.t, 0, 1); MC.text(ctx, G.toast.s, W - 20, H - 24, 16, '#fff', 'right', '#1a1a1a', '400'); ctx.globalAlpha = 1; }
  };

  const fmtTime = s => Math.floor(s / 60) + ' min ' + String(Math.floor(s % 60)).padStart(2, '0') + ' s';
  const drawComplete = () => {
    const c = G.complete, a = MC.clamp(c.t * 2, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f3ead2'; MC.roundRect(ctx, W / 2 - 230, H / 2 - 130, 460, 260, 16); ctx.fill();
    ctx.strokeStyle = G.def.id === 'tuto' ? '#888' : G.color; ctx.lineWidth = 5; ctx.stroke();
    MC.text(ctx, G.def.nom, W / 2, H / 2 - 90, 32, '#3a2f22');
    MC.text(ctx, G.def.id === 'tuto' ? 'Le magicien est arrivé à sa tour !' : 'Couleur apaisée !', W / 2, H / 2 - 52, 20, '#5a4a32', 'center', null, '400');
    MC.text(ctx, 'Gouttes de couleur : ' + G.drops + ' / ' + G.totalDrops, W / 2, H / 2 - 6, 20, '#3a2f22', 'center', null, '400');
    MC.text(ctx, 'Temps : ' + fmtTime(G.levelTime), W / 2, H / 2 + 26, 20, '#3a2f22', 'center', null, '400');
    MC.text(ctx, 'Retours à la lanterne : ' + G.deaths, W / 2, H / 2 + 58, 20, '#3a2f22', 'center', null, '400');
    if (c.t > 1.2) { const w = MC.input.glyph(ctx, 'confirm', W / 2 - 60, H / 2 + 102, 26); MC.text(ctx, 'continuer', W / 2 - 60 + w + 50, H / 2 + 103, 18, '#5a4a32', 'center', null, '400'); }
    ctx.globalAlpha = 1;
  };

  // ---------------- Menus ----------------
  const menu = { items: [], i: 0, rep: 0 };
  const navMenu = (dt) => {
    const I = MC.input;
    let d = 0;
    if (I.pressed('down')) { d = 1; menu.rep = 0.4; } else if (I.pressed('up')) { d = -1; menu.rep = 0.4; }
    else if (I.held.down || I.held.up) { menu.rep -= dt; if (menu.rep <= 0) { menu.rep = 0.12; d = I.held.down ? 1 : -1; } }
    if (d) { menu.i = (menu.i + d + menu.items.length) % menu.items.length; MC.audio.sfx('menu'); }
    const it = menu.items[menu.i];
    if (it && it.adj) {
      if (I.pressed('left')) { it.adj(-1); MC.audio.sfx('menu'); }
      if (I.pressed('right')) { it.adj(1); MC.audio.sfx('menu'); }
    }
    if (it && (I.pressed('confirm') || (I.pressed('jump') && !I.held.up)) && it.go) { MC.audio.sfx('valider'); it.go(); }
  };
  const drawMenu = (x, y, w, opts = {}) => {
    menu.items.forEach((it, i) => {
      const sel = i === menu.i, yy = y + i * 46;
      if (sel) { ctx.fillStyle = opts.selBg || 'rgba(255,255,255,0.85)'; MC.roundRect(ctx, x - w / 2, yy - 19, w, 38, 19); ctx.fill(); }
      const label = typeof it.label === 'function' ? it.label() : it.label;
      MC.text(ctx, label, x, yy, sel ? 24 : 22, sel ? '#2a2420' : (opts.col || '#ffffff'), 'center', sel ? null : (opts.outline || '#2a2420'), sel ? '700' : '400');
    });
  };
  const volItem = (name, key) => ({
    label: () => name + ' : ' + '●'.repeat(Math.round(MC.audio.vol[key] * 10)) + '○'.repeat(10 - Math.round(MC.audio.vol[key] * 10)),
    adj: d => { MC.audio.vol[key] = MC.clamp(Math.round(MC.audio.vol[key] * 10 + d) / 10, 0, 1); MC.audio.applyVolumes(); save.vol = MC.audio.vol; MC.save.write(save); },
  });
  const fsItem = { label: () => (document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'), go: () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* refusé */ } } };

  const LEVEL_NAMES = { tuto: 'Le Monde Gris', bleu: 'Le Pays Bleu', jaune: 'Le Pays Jaune', rouge: 'Le Pays Rouge', vert: 'Le Pays Vert', orange: 'Le Pays Orange', violet: 'Le Pays Violet' };
  const titleMenu = () => {
    G.state = 'titre'; G.titleMode = 'main';
    MC.music.play('titre', 1);
    const items = [{ label: 'Commencer l\'histoire', go: () => { G.totals = { drops: 0, deaths: 0, time: 0 }; startStory('intro', () => loadLevel('tuto')); } }];
    if (save.niveau && save.niveau !== 'tuto') items.push({ label: 'Continuer : ' + LEVEL_NAMES[save.niveau], go: () => loadLevel(save.niveau) });
    if (save.niveau) items.push({ label: 'Choisir un niveau', go: levelMenu });
    items.push({ label: 'Commandes', go: () => { G.showControls = true; } });
    items.push({ label: 'Options', go: optionsMenu });
    menu.items = items; menu.i = 0;
  };
  const levelMenu = () => {
    G.titleMode = 'niveaux';
    const max = save.finiTout ? ORDER.length - 1 : Math.max(0, ORDER.indexOf(save.niveau || 'tuto'));
    menu.items = ORDER.slice(0, max + 1).map(id => ({ label: LEVEL_NAMES[id] + (save.gouttes && save.gouttes[id] != null ? '   (' + save.gouttes[id] + ' gouttes)' : ''), go: () => loadLevel(id) }));
    menu.items.push({ label: 'Retour', go: titleMenu });
    menu.i = 0;
  };
  const optionsMenu = () => {
    G.titleMode = 'options';
    menu.items = [volItem('Musique', 'musique'), volItem('Effets', 'effets'), fsItem, { label: 'Retour', go: titleMenu }];
    menu.i = 0;
  };
  const pauseMenu = () => {
    G.paused = true; MC.audio.sfx('menu');
    menu.items = [
      { label: 'Reprendre', go: () => { G.paused = false; } },
      { label: 'Revenir à la lanterne', go: () => { G.paused = false; G.player.dead = true; G.player.deadT = 0; G.deaths--; } },
      { label: 'Commandes', go: () => { G.showControls = true; } },
      volItem('Musique', 'musique'), volItem('Effets', 'effets'), fsItem,
      { label: 'Retour au titre', go: () => { G.paused = false; MC.audio.setAmb({}); MC.audio.setMuffle(false); titleMenu(); } },
    ];
    menu.i = 0;
  };

  // ---------------- Histoire ----------------
  const startStory = (key, done) => {
    G.state = 'histoire';
    MC.audio.setAmb({}); MC.audio.setMuffle(false);
    if (MC.music.name !== 'titre') MC.music.play('titre', 1.5);
    G.story = new MC.Story(MC.STORY[key], done);
  };

  // ---------------- Écran titre ----------------
  const title = { hills: null };
  const drawTitle = () => {
    const t = G.time;
    if (!title.hills) { const r = MC.rng(3); title.hills = [0, 1].map(k => Array.from({ length: 12 }, (_, i) => 360 + k * 60 - 70 * (0.5 + 0.5 * Math.sin(i * 1.4 + k * 2)) - r() * 30)); }
    MC.DECOR.sky(ctx, '#c9c9c9', '#efefef');
    MC.DECOR.drawHills(ctx, title.hills[0], t * 20, 1, '#a9a9a9', 120);
    for (let i = 0; i < 6; i++) MC.DECOR.house(ctx, 80 + i * 150 - ((t * 12) % 150), 470, 70, 56, '#b3b3b3', '#7d7d7d', '#666', i % 2);
    MC.DECOR.drawHills(ctx, title.hills[1], t * 40, 1, '#8c8c8c', 140, 40);
    ctx.fillStyle = '#7a7a7a'; ctx.fillRect(0, 470, W, 70);
    // les couleurs se posent sur le monde gris
    ctx.save(); ctx.globalCompositeOperation = 'color';
    [['#2f6fe0', 0], ['#ffd21f', 2.1], ['#e8322b', 4.2], ['#3cc84b', 1.05], ['#ff8c1a', 3.15], ['#9b4fe0', 5.25]].forEach(([c, ph]) => {
      const x = W / 2 + Math.sin(t * 0.35 + ph) * 380, y = 300 + Math.cos(t * 0.5 + ph) * 120;
      const g = ctx.createRadialGradient(x, y, 10, x, y, 260); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    });
    ctx.restore();
    // le magicien
    const fake = { time: t, heroColors: { robe: '#5a3fb0', robeFonce: '#3a2780', chapeau: '#4a32a0', etoile: '#ffe27a', barbe: '#f7f7f7', peau: '#f1cfa8', nez: '#e8a98a', bottes: '#3a2a20', baton: '#7a5534', gemme: MC.mixHex('#2f6fe0', '#e8322b', 0.5 + 0.5 * Math.sin(t)) } };
    const hero = title.hero || (title.hero = new MC.Player(0, 0));
    hero.x = 150; hero.y = 470 - hero.h; hero.vx = 0; hero.vy = 0; hero.onGround = true; hero.facing = 1; hero.castT = Math.sin(t * 2) > 0.9 ? 0.1 : 0;
    ctx.save(); ctx.translate(161, 470); ctx.scale(2.2, 2.2); ctx.translate(-161, -470); hero.draw(ctx, fake); ctx.restore();
    // titre
    const cols = ['#2f6fe0', '#ffc61a', '#e8322b', '#3cb44b', '#ff8c1a', '#7b3fb8'];
    MC.text(ctx, 'Le Magicien des', W / 2 + 60, 92, 46, '#f6f6f6', 'center', '#3a3a3a');
    ctx.font = '700 70px Georgia, "Palatino Linotype", serif';
    const word = 'Couleurs', total = ctx.measureText(word).width;
    let x = W / 2 + 60 - total / 2;
    [...word].forEach((ch, i) => {
      const w = ctx.measureText(ch).width;
      MC.text(ctx, ch, x + w / 2, 152 + Math.sin(t * 2 + i * 0.6) * 4, 70, cols[i % cols.length], 'center', '#2a2a2a');
      x += w;
    });
    MC.text(ctx, 'd\'après l\'album d\'Arnold Lobel', W / 2 + 60, 198, 16, '#3a3a3a', 'center', null, '400');
    ctx.fillStyle = 'rgba(30,25,20,0.55)'; MC.roundRect(ctx, W / 2 - 130 + 100, 238, 360, menu.items.length * 46 + 20, 16); ctx.fill();
    drawMenu(W / 2 + 150, 268, 330);
    if (MC.audio.ctx && MC.audio.ctx.state !== 'running') MC.text(ctx, 'Appuie sur une touche du clavier pour activer le son', W / 2, H - 16, 15, '#2a2a2a', 'center', null, '400');
    else MC.text(ctx, MC.input.device === 'manette' ? 'Manette : ✕ valider, ○ retour' : 'Clavier : flèches (ou Z Q S D) pour choisir, Entrée pour valider', W / 2, H - 16, 15, '#2a2a2a', 'center', null, '400');
  };

  // Écran des commandes (clavier et manette PS5)
  const CONTROLS = [
    ['Se déplacer', '← →  ou  Q D', 'stick ou croix'],
    ['Sauter (garder = plus haut)', 'Espace  (ou ↑ / Z)', 'Croix ✕'],
    ['Lancer un sort', 'X  ou  J', 'Carré'],
    ['Élan (dès le pays rouge)', 'C  ou  L', 'Rond, R1 ou R2'],
    ['Grimper aux lianes', '↑ ↓  ou  Z S', '▲ ▼'],
    ['Lâcher une liane', 'Espace', 'Croix ✕'],
    ['Descendre d\'une planche', '↓ + Espace', '▼ + ✕'],
    ['Pause', 'Échap', 'OPTIONS'],
    ['Plein écran', 'F11', '—'],
  ];
  const drawControls = () => {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
    const px = 90, py = 40, pw = W - 180, ph = H - 80;
    ctx.fillStyle = '#f3ead2'; MC.roundRect(ctx, px, py, pw, ph, 16); ctx.fill();
    ctx.strokeStyle = '#8a7350'; ctx.lineWidth = 3; ctx.stroke();
    MC.text(ctx, 'Commandes', W / 2, py + 34, 30, '#3a2f22');
    const c1 = px + 30, c2 = px + 380, c3 = px + 600, top = py + 82;
    MC.text(ctx, 'Clavier', c2, top - 12, 18, '#7a5a2a', 'left');
    MC.text(ctx, 'Manette PS5', c3, top - 12, 18, '#7a5a2a', 'left');
    CONTROLS.forEach(([a, k, p], i) => {
      const y = top + 18 + i * 37;
      if (i % 2 === 0) { ctx.fillStyle = 'rgba(138,115,80,0.12)'; ctx.fillRect(px + 14, y - 17, pw - 28, 34); }
      MC.text(ctx, a, c1, y, 18, '#3a2f22', 'left', null, '400');
      MC.text(ctx, k, c2, y, 18, '#2a2018', 'left');
      MC.text(ctx, p, c3, y, 18, '#2a2018', 'left');
    });
    MC.text(ctx, 'Entrée, Espace ou Échap pour revenir', W / 2, py + ph - 20, 15, '#7a6a4a', 'center', null, '400');
  };

  const drawEnd = () => {
    const t = G.finT;
    MC.ILLUS.arcenciel(ctx, 0, 0, W, H, G.time);
    ctx.fillStyle = 'rgba(255,250,240,0.8)'; MC.roundRect(ctx, W / 2 - 300, 60, 600, 300, 18); ctx.fill();
    MC.text(ctx, 'Fin', W / 2, 110, 56, '#7b3fb8', 'center', '#2a2a2a');
    MC.text(ctx, 'Merci d\'avoir joué !', W / 2, 160, 24, '#2a2a2a', 'center', null, '400');
    MC.text(ctx, 'Gouttes de couleur ramassées : ' + G.totals.drops, W / 2, 210, 19, '#2a2a2a', 'center', null, '400');
    MC.text(ctx, 'Retours à la lanterne : ' + G.totals.deaths + '   ·   Temps : ' + fmtTime(G.totals.time), W / 2, 240, 19, '#2a2a2a', 'center', null, '400');
    MC.text(ctx, 'D\'après « Le Magicien des couleurs » d\'Arnold Lobel', W / 2, 290, 16, '#5a4a32', 'center', null, '400');
    MC.text(ctx, 'Images et musiques fabriquées par le jeu lui-même', W / 2, 316, 16, '#5a4a32', 'center', null, '400');
    if (t > 2) { const w = MC.input.glyph(ctx, 'confirm', W / 2 - 70, 340, 24); MC.text(ctx, 'retour au titre', W / 2 - 70 + w + 64, 341, 16, '#5a4a32', 'center', null, '400'); }
  };

  // ---------------- Boucle ----------------
  let last = performance.now(), acc = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    MC.input.update();
    if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; }
    if (G.showControls) {
      G.time += dt;
      if (G.ctlT > 0.2 && (MC.input.pressed('confirm') || MC.input.pressed('back') || MC.input.pressed('pause') || MC.input.pressed('jump'))) { G.showControls = false; G.ctlT = 0; MC.audio.sfx('menu'); }
      G.ctlT = (G.ctlT || 0) + dt;
    } else if (G.state === 'titre') { G.time += dt; navMenu(dt); if (MC.input.pressed('back') && G.titleMode !== 'main') titleMenu(); }
    else if (G.state === 'histoire') { G.time += dt; G.story.update(dt); }
    else if (G.state === 'fin') { G.time += dt; G.finT += dt; if (G.finT > 2 && MC.input.pressed('confirm')) titleMenu(); }
    else if (G.state === 'jeu') {
      if (G.complete) {
        G.complete.t += dt; G.time += dt;
        for (const q of G.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; }
        if (G.complete.t > 1.2 && (MC.input.pressed('confirm') || MC.input.pressed('jump') || G.complete.t > 12)) { G.complete = null; afterComplete(); }
      } else if (G.paused) {
        navMenu(dt);
        if (MC.input.pressed('pause') || MC.input.pressed('back')) G.paused = false;
      } else {
        if (MC.input.pressed('pause')) pauseMenu();
        else {
          if (G.banner > 0) G.banner -= dt;
          if (G.bossBanner > 0) G.bossBanner -= dt;
          acc += dt; let first = true, guard = 0;
          while (acc >= MC.DT && guard++ < 4) { step(MC.DT); acc -= MC.DT; if (first) { MC.input.clearEdges(); first = false; } }
          if (guard >= 4) acc = 0;
        }
      }
    }
    MC.music.update();
    render();
    requestAnimationFrame(frame);
  };

  const render = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offX, offY);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    if (G.state === 'titre') drawTitle();
    else if (G.state === 'histoire') G.story.draw(ctx);
    else if (G.state === 'fin') drawEnd();
    else if (G.state === 'jeu') {
      renderGame();
      if (G.complete) drawComplete();
      if (G.paused) {
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
        MC.text(ctx, 'Pause', W / 2, 90, 44, '#ffffff', 'center', '#1a1a1a');
        drawMenu(W / 2, 150, 380);
      }
    }
    if (G.showControls) drawControls();
    ctx.restore();
  };
  G.render = render;

  addEventListener('gamepadconnected', () => { G.toast = { s: 'Manette connectée', t: 3 }; MC.input.device = 'manette'; });
  addEventListener('blur', () => { if (G.state === 'jeu' && !G.paused && !G.complete && !MC.params.has('shot')) pauseMenu(); });

  // Image figée pour les captures d'écran (on redessine si la fenêtre change de taille)
  const still = () => { render(); document.title = 'PRET'; requestAnimationFrame(still); };

  // ---------------- Démarrage ----------------
  if (MC.params.has('test')) return; // test.js prend la main
  const lv = MC.params.get('niveau');
  if (lv && MC.LEVELS[lv]) {
    loadLevel(lv, { x: MC.params.has('x') ? +MC.params.get('x') : null, noBanner: MC.params.has('shot') });
    if (MC.params.has('boss')) { const a = G.ents.find(e => e.def.type === 'arene'); if (a) { const x = (a.de + 3) * T; G.player.reset(x, G.level.groundBelow(x, 0)); G.checkpoint = { x, y: G.player.feet }; } }
    if (MC.params.has('shot')) {
      const n = +(MC.params.get('shot') || 60);
      for (let i = 0; i < n; i++) step(MC.DT);
      return still();
    }
  } else if (MC.params.get('ecran') === 'histoire') {
    startStory(MC.params.get('page') || 'intro', titleMenu);
    if (MC.params.has('shot')) { for (let i = 0; i < 200; i++) G.story.update(MC.DT); return still(); }
  } else {
    titleMenu();
    if (MC.params.has('commandes')) G.showControls = true;
    if (MC.params.has('shot')) { G.time = 2; return still(); }
  }
  requestAnimationFrame(frame);
})();
