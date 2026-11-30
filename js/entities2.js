// Entités des couleurs du mélange.
//   vert   : liane, bourgeon (feuille qui pousse sous un sort), ronces vives, double jaloux, graine
//   orange : ballon, fusée de feu d'artifice, grande roue (décor), balle de jongleur
//   violet : anneau qui inverse la gravité, ombre, main d'ombre, lampe
'use strict';
(() => {
  const T = MC.T, E = MC.ENT, Ent = MC.Ent;

  // ================= VERT =================
  E.liane = class extends Ent {
    constructor(d) { super(d, 16, (d.haut || 6) * T); this.vx = d.x; this.top = this.y; this.bot = this.y + this.h; }
    draw(ctx, G) {
      const x = this.vx, t = G.time;
      ctx.strokeStyle = G.pal.liane || '#3b7a2a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, this.top - 6);
      for (let y = this.top; y <= this.bot; y += 12) ctx.lineTo(x + Math.sin(y * 0.08 + t * 1.5) * 3, y);
      ctx.stroke();
      ctx.fillStyle = G.pal.feuilleLiane || '#5fae3a';
      for (let y = this.top + 10, i = 0; y < this.bot; y += 26, i++) {
        const s = i % 2 ? 1 : -1, ox = x + Math.sin(y * 0.08 + t * 1.5) * 3;
        ctx.beginPath(); ctx.ellipse(ox + s * 8, y, 8, 4, s * 0.5, 0, 7); ctx.fill();
      }
    }
  };

  E.bourgeon = class extends Ent { // un sort sur le bourgeon fait pousser une feuille-plateforme
    constructor(d) {
      super(d, (d.l || 3) * T, 14);
      this.budX = d.x; this.budY = d.y;
      const lx = d.x + (d.fx || 0) * T;
      this.x = lx - this.w / 2; this.y = d.y - (d.haut || 2) * T; this.x0 = this.x; this.y0 = this.y;
      this.solid = false; this.dx = 0; this.dy = 0; this.grow = 0; this.timer = 0; this.shootable = true;
    }
    hitBox() { return { x: this.budX - 15, y: this.budY - 46, w: 30, h: 46 }; }
    hit(G) {
      if (this.timer > 1.5) return false;
      this.timer = 8; MC.audio.sfx('magie', { note: 67 }); G.sparkle(this.budX, this.budY - 24, G.color, 10);
      return true;
    }
    update(dt) {
      this.dx = 0; this.dy = 0; this.t += dt;
      if (this.timer > 0) { this.timer -= dt; this.grow = Math.min(1, this.grow + dt * 3); } else this.grow = Math.max(0, this.grow - dt * 2.5);
      this.solid = this.grow > 0.8;
    }
    onRespawn() { this.timer = 0; this.grow = 0; this.solid = false; }
    draw(ctx, G) {
      const bx = this.budX, by = this.budY, g = this.grow, lx = this.x + this.w / 2, ly = this.y;
      // tige
      if (g > 0) {
        ctx.strokeStyle = G.pal.liane || '#3b7a2a'; ctx.lineWidth = 4;
        const ex = MC.lerp(bx, lx, g), ey = MC.lerp(by - 20, ly + 6, g);
        ctx.beginPath(); ctx.moveTo(bx, by - 14); ctx.quadraticCurveTo(bx, MC.lerp(by, ly, 0.5), ex, ey); ctx.stroke();
      }
      // bourgeon
      ctx.fillStyle = '#2f6b2a'; ctx.fillRect(bx - 2, by - 16, 4, 16);
      ctx.fillStyle = this.timer > 0 ? '#ffe680' : '#8fd14f';
      ctx.beginPath(); ctx.ellipse(bx, by - 24, 9, 12 + Math.sin(this.t * 3) * 1.5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2f6b2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx, by - 35); ctx.lineTo(bx, by - 14); ctx.stroke();
      if (this.timer <= 0 && g === 0) { ctx.fillStyle = MC.alpha('#fff6a0', 0.35 + 0.25 * Math.sin(this.t * 4)); ctx.beginPath(); ctx.arc(bx, by - 24, 17, 0, 7); ctx.fill(); }
      // feuille
      if (g > 0.05) {
        const blink = this.timer > 0 && this.timer < 1.5 && Math.floor(this.timer * 8) % 2 === 0;
        ctx.save(); ctx.globalAlpha = blink ? 0.35 : 1;
        ctx.translate(lx, ly + 7); ctx.scale(g, g);
        ctx.fillStyle = G.pal.plat || '#6ccf4a';
        ctx.beginPath(); ctx.moveTo(-this.w / 2 - 6, 0); ctx.quadraticCurveTo(0, -18, this.w / 2 + 8, 0); ctx.quadraticCurveTo(0, 14, -this.w / 2 - 6, 0); ctx.fill();
        ctx.strokeStyle = G.pal.platBord || '#2f6b2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-this.w / 2, 0); ctx.lineTo(this.w / 2 + 4, 0); ctx.stroke();
        ctx.restore();
      }
    }
  };

  E.roncesVives = class extends Ent { // ronces qui jaillissent régulièrement du sol
    constructor(d) { super(d, (d.l || 3) * T, 10); this.x = d.x - T / 2; this.ground = d.y; this.per = d.periode || 3.2; this.ph = d.phase || 0; this.hh = 0; }
    update(dt, G) {
      const k = ((G.time / this.per) + this.ph) % 1;
      this.k = k;
      const target = k < 0.45 ? 8 : k < 0.6 ? 14 : k < 0.9 ? 2 * T : 8;
      this.hh = MC.approach(this.hh, target, dt * (target > this.hh ? 600 : 160));
      this.y = this.ground - this.hh; this.h = this.hh;
      this.harm = this.hh > 30;
      if (k >= 0.6 && k < 0.62 && Math.abs(G.player.cx - this.cx) < 500) MC.audio.sfx('miette', { v: 0.4 });
    }
    draw(ctx, G) {
      const tele = this.k >= 0.45 && this.k < 0.6, x0 = this.x, gy = this.ground;
      ctx.strokeStyle = G.pal.ronce || '#3d5a1e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < this.w / 12; i++) {
        const x = x0 + 6 + i * 12 + (tele ? Math.sin(G.time * 40 + i) * 2 : 0), h = this.hh * (0.75 + 0.25 * Math.sin(i * 2.3));
        ctx.beginPath(); ctx.moveTo(x, gy); ctx.quadraticCurveTo(x + (i % 2 ? 8 : -8), gy - h * 0.5, x + (i % 2 ? -3 : 3), gy - h); ctx.stroke();
        if (h > 20) { ctx.fillStyle = G.pal.ronce || '#3d5a1e'; for (let k = 1; k < 4; k++) { const yy = gy - h * k / 4; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + (k % 2 ? 7 : -7), yy - 4); ctx.lineTo(x, yy - 6); ctx.fill(); } }
      }
    }
  };

  const GHOST = { robe: '#1f3d22', robeFonce: '#12261a', chapeau: '#1a3320', etoile: '#7dff6a', barbe: '#3d6b3d', peau: '#2f5a32', nez: '#2a4d2c', bottes: '#0f1f12', baton: '#1d331f', gemme: '#7dff6a' };
  E.jaloux = class extends Ent { // le double jaloux refait exactement tes gestes, un peu plus tard
    constructor(d) { super(d, 22, 38); this.zone = [d.de * T, d.a * T]; this.hist = []; this.active = false; this.delay = 72; this.ghost = new MC.Player(0, 0); this.dispel = 0; this.visible = false; }
    update(dt, G) {
      const p = G.player;
      const inZone = p.cx > this.zone[0] && p.cx < this.zone[1] && !p.dead;
      if (!inZone) { if (this.visible) G.poof(this.cx, this.cy, '#2f5a32', 10); this.active = false; this.hist.length = 0; this.visible = false; this.harm = false; this.shootable = false; return; }
      if (!this.active) { this.active = true; MC.audio.sfx('rugir', { f: 160, v: 0.4 }); }
      this.hist.push({ x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing, anim: p.anim, onGround: p.onGround, castT: p.castT, squash: p.squash, gdir: p.gdir, climb: p.climb, balloon: null });
      if (this.hist.length > this.delay) {
        const s = this.hist.shift();
        Object.assign(this.ghost, s);
        this.x = s.x; this.y = s.y; this.visible = true;
      }
      this.dispel -= dt;
      this.harm = this.visible && this.dispel <= 0; this.shootable = this.harm;
    }
    hit(G) { this.dispel = 2.5; G.poof(this.cx, this.cy, '#3cb44b', 12); MC.audio.sfx('pouf'); }
    onRespawn() { this.active = false; this.hist.length = 0; this.visible = false; this.harm = false; this.dispel = 0; }
    draw(ctx, G) {
      if (!this.visible) return;
      ctx.save(); ctx.globalAlpha = this.dispel > 0 ? 0.15 : 0.8;
      this.ghost.draw(ctx, { time: G.time, heroColors: GHOST });
      ctx.restore();
    }
    drawGlow(ctx) {
      if (!this.visible || this.dispel > 0) return;
      const f = this.ghost.facing;
      ctx.fillStyle = '#9dff8a'; ctx.beginPath(); ctx.arc(this.x + 11 + 4.5 * f, this.y + 1, 2, 0, 7); ctx.fill();
    }
  };

  E.graine = class extends Ent { // graine crachée par l'Envie : devient un buisson épineux
    constructor(d) { super(d, 14, 14); this.vx = d.vx; this.vy = d.vy; this.harm = true; this.shootable = true; }
    update(dt, G) {
      this.vy += 900 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.t += dt;
      if (G.level.rectSolid(this.x, this.y, this.w, this.h)) {
        this.alive = false;
        const gy = G.level.solidBelow(this.cx, this.y - 20);
        if (gy != null) G.spawn(new E.buisson({ x: this.cx, y: gy }));
      }
      if (this.y > G.level.h * T) this.alive = false;
    }
    hit(G) { this.alive = false; G.poof(this.cx, this.cy, '#6b8e23', 6); }
    draw(ctx) { ctx.fillStyle = '#6b4a1e'; ctx.beginPath(); ctx.ellipse(this.cx, this.cy, 7, 5, this.t * 8, 0, 7); ctx.fill(); ctx.fillStyle = '#9acd32'; ctx.fillRect(this.cx - 1, this.cy - 8, 2, 5); }
  };
  E.buisson = class extends Ent {
    constructor(d) { super(d, 34, 22); this.life = 4; this.harm = true; this.shootable = true; }
    update(dt) { this.life -= dt; this.t += dt; if (this.life <= 0) this.alive = false; }
    hit(G) { this.alive = false; G.poof(this.cx, this.cy, '#4f7a28', 8); MC.audio.sfx('pouf'); }
    draw(ctx) {
      const a = Math.min(1, this.life * 2), x = this.cx, by = this.y + this.h, s = Math.min(1, this.t * 4);
      ctx.globalAlpha = a; ctx.fillStyle = '#3d5a1e';
      ctx.beginPath(); ctx.ellipse(x, by - 9 * s, 17 * s, 11 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a3d14';
      for (let i = 0; i < 6; i++) { const a2 = Math.PI + (i / 5) * Math.PI; ctx.beginPath(); ctx.moveTo(x + Math.cos(a2) * 12 * s, by - 9 * s + Math.sin(a2) * 8 * s); ctx.lineTo(x + Math.cos(a2) * 22 * s, by - 9 * s + Math.sin(a2) * 16 * s); ctx.lineTo(x + Math.cos(a2 + 0.25) * 12 * s, by - 9 * s + Math.sin(a2 + 0.25) * 8 * s); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  };

  // ================= ORANGE =================
  const BALLOON_COLS = ['#ff8c1a', '#ffb347', '#ff6a3d', '#ffd166'];
  E.ballon = class extends Ent {
    constructor(d) {
      super(d, 34, 40);
      this.y = d.y - (d.haut || 2.4) * T - this.h; this.x0 = this.x; this.y0 = this.y;
      this.state = 'flotte'; this.timer = 0; this.col = BALLOON_COLS[MC.hash(d.x | 0, 5) % BALLOON_COLS.length];
    }
    grabBox() { return { x: this.cx - 16, y: this.y, w: 32, h: this.h + 56 }; }
    carry(p) { this.state = 'porte'; this.timer = 7; this.p = p; }
    release() { this.state = 'parti'; this.timer = 1.6; this.p = null; }
    pop(G) { this.state = 'cache'; this.timer = 2.5; G.poof(this.cx, this.cy, this.col, 10); MC.audio.sfx('pouf'); if (this.p && this.p.balloon === this) this.p.balloon = null; this.p = null; }
    update(dt, G) {
      this.t += dt;
      if (this.state === 'flotte') { this.x = this.x0 + Math.sin(this.t * 1.3) * 3; this.y = this.y0 + Math.sin(this.t * 2) * 5; }
      else if (this.state === 'porte') {
        const p = this.p; this.timer -= dt;
        this.x = p.cx - this.w / 2 + Math.sin(this.t * 3) * 2; this.y = p.y - 66;
        if (this.timer <= 0) this.pop(G);
      } else if (this.state === 'parti') { this.y -= 140 * dt; this.timer -= dt; if (this.timer <= 0) { this.state = 'cache'; this.timer = 2; } }
      else if (this.state === 'cache') { this.timer -= dt; if (this.timer <= 0) { this.state = 'flotte'; this.x = this.x0; this.y = this.y0; } }
    }
    onRespawn() { this.state = 'flotte'; this.x = this.x0; this.y = this.y0; this.p = null; }
    draw(ctx, G) {
      if (this.state === 'cache') return;
      const x = this.cx, y = this.y + 18;
      const end = this.state === 'porte' ? { x: this.p.cx + this.p.facing * 2, y: this.p.y + 2 } : { x: x + Math.sin(this.t * 2) * 4, y: y + 70 };
      ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + 22); ctx.quadraticCurveTo(x + 6, (y + end.y) / 2, end.x, end.y); ctx.stroke();
      if (this.state === 'porte' && this.timer < 1.5 && Math.floor(this.timer * 8) % 2 === 0) ctx.globalAlpha = 0.6;
      ctx.fillStyle = this.col; ctx.beginPath(); ctx.ellipse(x, y, 17, 21, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 4, y + 22); ctx.lineTo(x + 4, y + 22); ctx.lineTo(x, y + 18); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - 6, y - 8, 4, 7, -0.4, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
  };

  E.fusee = class extends Ent { // fusée de feu d'artifice : mèche, montée, explosion
    constructor(d) { super(d, 12, 24); this.base = d.y; this.burstY = d.y - (d.haut || 5) * T; this.per = d.periode || 3.2; this.timer = (d.phase || 0) * this.per; this.state = 'attente'; this.col = MC.pick(['#ff8c1a', '#ffd166', '#ff4f8b', '#7bd3ff']); }
    update(dt, G) {
      this.timer -= dt; this.harm = false;
      const p = G.player;
      if (this.state === 'attente') { if (this.timer <= 0) { this.state = 'meche'; this.timer = 0.9; } }
      else if (this.state === 'meche') { if (Math.random() < 0.6) G.parts.push({ x: this.cx, y: this.base - 4, vx: MC.rand(-40, 40), vy: MC.rand(-80, -20), life: 0.3, max: 0.3, size: 3, color: '#ffe066', kind: 'spark', g: 300 }); if (this.timer <= 0) { this.state = 'vol'; this.y = this.base - this.h; MC.audio.sfx('elan', { v: 0.6 }); } }
      else if (this.state === 'vol') {
        this.y -= 560 * dt; this.harm = true;
        G.parts.push({ x: this.cx, y: this.y + this.h, vx: MC.rand(-20, 20), vy: 60, life: 0.4, max: 0.4, size: 4, color: '#ffb347', kind: 'glow' });
        if (this.y <= this.burstY) { this.state = 'boum'; this.timer = 0.3; MC.audio.sfx('choc', { v: 0.5 }); G.shake(2); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; G.parts.push({ x: this.cx, y: this.burstY, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, life: 0.7, max: 0.7, size: 4, color: this.col, kind: 'spark', g: 200 }); } }
      } else if (this.state === 'boum') {
        if (!p.dead && Math.hypot(p.cx - this.cx, p.cy - this.burstY) < 72) p.hurt(G, this.cx);
        if (this.timer <= 0) { this.state = 'attente'; this.timer = this.per - 1.2; this.y = this.base - this.h; this.col = MC.pick(['#ff8c1a', '#ffd166', '#ff4f8b', '#7bd3ff']); }
      }
    }
    draw(ctx, G) {
      const x = this.cx;
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 8, this.base - 6, 16, 6); // socle
      if (this.state === 'vol' || this.state === 'meche') {
        ctx.setLineDash([6, 6]); ctx.strokeStyle = MC.alpha(this.col, 0.6); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, this.burstY, 72, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      }
      if (this.state !== 'boum') {
        const y = this.state === 'vol' ? this.y : this.base - this.h;
        ctx.fillStyle = this.col; ctx.fillRect(x - 5, y + 6, 10, 16);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 6, y + 7); ctx.lineTo(x, y - 2); ctx.lineTo(x + 6, y + 7); ctx.fill();
        ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 5, y + 22); ctx.lineTo(x + 5, y + 34); ctx.stroke();
      } else { ctx.fillStyle = MC.alpha(this.col, this.timer * 2); ctx.beginPath(); ctx.arc(x, this.burstY, 72 * (1 - this.timer), 0, 7); ctx.fill(); }
    }
  };

  E.roue = class extends Ent { // grande roue (décor) : les nacelles sont des plateformes
    constructor(d) { super(d, 10, 10); this.cx0 = d.x; this.cy0 = d.y; this.r = (d.rayon || 4) * T; this.per = d.periode || 10; }
    draw(ctx, G) {
      const x = this.cx0, y = this.cy0, r = this.r, a0 = (G.time / this.per) * Math.PI * 2;
      ctx.strokeStyle = '#7a4a28'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x - r * 0.6, y + r + 3 * T); ctx.lineTo(x, y); ctx.lineTo(x + r * 0.6, y + r + 3 * T); ctx.stroke();
      ctx.strokeStyle = '#c86a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); }
      for (let i = 0; i < 16; i++) { const a = a0 + i * Math.PI / 8; ctx.fillStyle = (i + Math.floor(G.time * 3)) % 2 ? '#ffe066' : '#ff6a3d'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 3, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#7a4a28'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
    }
  };

  E.balle = class extends Ent { // balle de jongleur qui rebondit
    constructor(d) { super(d, 22, 22); this.vx = d.vx; this.vy = d.vy; this.bounces = 3; this.harm = true; this.shootable = true; this.col = MC.pick(['#ff4f8b', '#7bd3ff', '#ffd166', '#7ddc6a']); }
    update(dt, G) {
      this.t += dt; this.vy += 1400 * dt; this.x += this.vx * dt;
      if (G.level.rectSolid(this.x, this.y, this.w, this.h)) { this.x -= this.vx * dt; this.vx = -this.vx; }
      this.y += this.vy * dt;
      if (G.level.rectSolid(this.x, this.y, this.w, this.h)) {
        this.y -= this.vy * dt;
        if (this.vy > 0 && this.bounces-- > 0) { this.vy = -Math.max(520, this.vy * 0.8); MC.audio.sfx('ressort', { v: 0.25 }); } else if (this.vy > 0) { this.alive = false; G.poof(this.cx, this.cy, this.col, 6); } else this.vy = 0;
      }
      if (this.y > G.level.h * T) this.alive = false;
    }
    hit(G) { this.alive = false; G.poof(this.cx, this.cy, this.col, 8); MC.audio.sfx('pouf'); }
    draw(ctx) {
      ctx.fillStyle = this.col; ctx.beginPath(); ctx.arc(this.cx, this.cy, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(this.cx, this.cy, 11, this.t * 6, this.t * 6 + 1.6); ctx.stroke();
    }
  };

  // ================= VIOLET =================
  E.anneau = class extends Ent { // anneau d'étoiles : inverse la gravité
    constructor(d) { super(d, 48, 48); this.cd = 0; this.light = 70; }
    update(dt, G) {
      this.t += dt; this.cd -= dt;
      const p = G.player;
      if (this.cd <= 0 && !p.dead && MC.overlap(this, p)) { p.flip(G); this.cd = 0.7; MC.audio.sfx('magie', { note: 70 }); G.sparkle(this.cx, this.cy, '#d9b3ff', 12); }
    }
    draw(ctx, G) {
      const x = this.cx, y = this.cy, t = this.t;
      ctx.fillStyle = 'rgba(190,140,255,0.18)'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
      ctx.fillStyle = '#e9d8ff';
      for (let i = 0; i < 8; i++) { const a = t * 1.5 + i * Math.PI / 4; MC.star(ctx, x + Math.cos(a) * 22, y + Math.sin(a) * 22, 4); ctx.fill(); }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x, y - 10); ctx.lineTo(x + 5, y - 5);
      ctx.moveTo(x - 5, y + 5); ctx.lineTo(x, y + 10); ctx.lineTo(x + 5, y + 5); ctx.stroke();
    }
    drawGlow(ctx, G) { if (G.darkness > 0.3) this.draw(ctx, G); }
  };

  E.ombre = class extends Ent { // créature d'ombre : dans le noir, on ne voit que ses yeux
    constructor(d) { super(d, 30, 30); this.y = d.y - 30 - (d.haut || 2) * T; this.harm = true; this.shootable = true; this.ph = MC.rand(0, 6); }
    update(dt, G) {
      this.t += dt;
      const p = G.player, dx = p.cx - this.cx, dy = p.cy - this.cy, d = Math.hypot(dx, dy) || 1;
      if (d < 520 && !p.dead) { this.x += (dx / d) * 62 * dt; this.y += (dy / d) * 62 * dt + Math.sin(this.t * 3 + this.ph) * 0.6; }
      else this.y += Math.sin(this.t * 2 + this.ph) * 0.4;
    }
    hit(G) { this.alive = false; G.poof(this.cx, this.cy, '#5a2a8a', 14); MC.audio.sfx('pouf'); G.kills++; }
    draw(ctx) {
      const x = this.cx, y = this.cy, t = this.t;
      ctx.fillStyle = 'rgba(25,8,40,0.9)';
      ctx.beginPath();
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 15 + Math.sin(t * 6 + i * 1.7) * 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.fill();
    }
    drawGlow(ctx) {
      const x = this.cx, y = this.cy, blink = Math.sin(this.t * 1.3 + this.ph) > 0.96 ? 0.2 : 1;
      ctx.fillStyle = '#d07bff';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 6, y - 2, 3.5, 4.5 * blink, s * 0.3, 0, 7); ctx.fill(); }
    }
  };

  E.mainOmbre = class extends Ent { // main d'ombre qui surgit du sol (annoncée par une lueur)
    constructor(d) { super(d, 34, 10); this.ground = d.y; this.per = d.periode || 3; this.ph = d.phase || 0; this.once = !!d.once; this.st = 0; this.hh = 0; this.sound = false; }
    update(dt, G) {
      let k;
      if (this.once) { this.st += dt; k = 0.45 + this.st / 3.2; if (k >= 1) { this.alive = false; return; } }
      else k = ((G.time / this.per) + this.ph) % 1;
      this.k = k;
      const target = k < 0.45 ? 0 : k < 0.7 ? 4 : k < 0.88 ? 76 : 0;
      this.hh = MC.approach(this.hh, target, dt * (target > this.hh ? 700 : 260));
      this.y = this.ground - this.hh; this.h = Math.max(1, this.hh);
      this.harm = this.hh > 24;
      if (k >= 0.7 && !this.sound) { this.sound = true; if (Math.abs(G.player.cx - this.cx) < 500) MC.audio.sfx('rugir', { f: 120, v: 0.25 }); }
      if (k < 0.7) this.sound = false;
    }
    draw(ctx) {
      if (this.hh < 2) return;
      const x = this.cx, gy = this.ground, h = this.hh;
      ctx.fillStyle = this.racine ? '#4a3a1a' : '#1e0a30';
      ctx.beginPath(); ctx.moveTo(x - 12, gy); ctx.lineTo(x - 10, gy - h * 0.7); ctx.lineTo(x + 10, gy - h * 0.7); ctx.lineTo(x + 12, gy); ctx.fill();
      for (let i = 0; i < 4; i++) { const fx = x - 12 + i * 8; ctx.beginPath(); ctx.moveTo(fx, gy - h * 0.7); ctx.quadraticCurveTo(fx - 3 + i * 2, gy - h, fx + 3, gy - h * (0.92 + i % 2 * 0.06)); ctx.lineTo(fx + 6, gy - h * 0.7); ctx.fill(); }
    }
    drawGlow(ctx) {
      if (this.k >= 0.45 && this.k < 0.9) {
        ctx.fillStyle = (this.racine ? 'rgba(150,220,60,' : 'rgba(190,90,255,') + (0.25 + 0.25 * Math.sin(this.k * 80)) + ')';
        ctx.beginPath(); ctx.ellipse(this.cx, this.ground - 2, 26, 7, 0, 0, 7); ctx.fill();
      }
    }
  };

  E.lampe = class extends Ent { // lampe à allumer d'un sort (arène du Cauchemar)
    constructor(d) { super(d, 26, 84); this.on = false; this.shootable = true; this.light = 0; }
    hit(G) {
      if (this.on) return false;
      this.on = true; MC.audio.sfx('lanterne', { note: 77 }); G.sparkle(this.cx, this.y + 14, '#e9c8ff', 14);
      return true;
    }
    update(dt) { this.t += dt; this.light = this.on ? 210 + Math.sin(this.t * 7) * 6 : 0; }
    draw(ctx) {
      const x = this.cx, by = this.y + this.h;
      ctx.fillStyle = '#2a2236'; ctx.fillRect(x - 3, by - 70, 6, 70); ctx.fillRect(x - 10, by - 5, 20, 5);
      ctx.fillStyle = this.on ? '#f3e0ff' : '#4a3a5a';
      MC.roundRect(ctx, x - 11, by - 86, 22, 22, 5); ctx.fill();
      ctx.strokeStyle = '#2a2236'; ctx.lineWidth = 3; ctx.stroke();
    }
    drawGlow(ctx) {
      const x = this.cx, by = this.y + this.h;
      if (this.on) { ctx.fillStyle = 'rgba(230,200,255,0.25)'; ctx.beginPath(); ctx.arc(x, by - 75, 30 + Math.sin(this.t * 7) * 2, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, by - 75, 6, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(200,160,255,' + (0.35 + 0.25 * Math.sin(this.t * 4)) + ')'; ctx.lineWidth = 2; MC.roundRect(ctx, x - 11, by - 86, 22, 22, 5); ctx.stroke(); }
    }
  };
})();
