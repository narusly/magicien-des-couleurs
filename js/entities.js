// Entités : sort du magicien, ennemis, dangers, objets, plateformes, habitants, déclencheurs.
'use strict';
(() => {
  const T = MC.T, TILE = MC.TILE;
  const E = MC.ENT = {};

  class Ent {
    constructor(d, w, h) {
      Object.assign(this, d);
      this.def = d; this.alive = true; this.w = w; this.h = h;
      this.x = d.x - w / 2; this.y = d.y - h;          // d.x = centre, d.y = pieds
      this.x0 = this.x; this.y0 = this.y; this.t = MC.rand(0, 10);
    }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }
    update() {}
    draw() {}
  }
  MC.Ent = Ent;
  const eyes = (ctx, x, y, dir, r = 3.2, sad = 0, angry = 0) => {
    for (const s of [-1, 1]) {
      const ex = x + s * r * 1.9 + dir * 2;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, y, r, r * 1.2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(ex + dir * r * 0.35, y + r * 0.2, r * 0.55, 0, 7); ctx.fill();
      if (sad > 0 || angry > 0) {
        ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.6; ctx.beginPath();
        const tilt = (angry - sad) * s;
        ctx.moveTo(ex - r * 1.1, y - r * 1.4 - tilt * 2); ctx.lineTo(ex + r * 1.1, y - r * 1.4 + tilt * 2); ctx.stroke();
      }
    }
  };
  MC.eyes = eyes;

  // ---------- Sort du magicien ----------
  E.orbe = class extends Ent {
    constructor(d) { super(d, 18, 18); this.life = 0.75; this.harm = false; }
    update(dt, G) {
      this.life -= dt; this.x += this.vx * dt; this.t += dt;
      if (this.life <= 0 || G.level.solidAt(this.cx, this.cy)) { this.alive = false; G.sparkle(this.cx, this.cy, this.color, 6); return; }
      if (Math.random() < 0.8) G.parts.push({ x: this.cx, y: this.cy + MC.rand(-4, 4), vx: -this.vx * 0.05, vy: MC.rand(-20, 20), life: 0.35, max: 0.35, size: 4, color: this.color, kind: 'glow' });
      for (const e of G.ents) {
        if (e.alive && e.shootable && MC.overlap(this, e.hitBox ? e.hitBox() : e)) { if (e.hit(G, 1, this) !== false) { this.alive = false; return; } }
      }
      if (G.boss && G.boss.alive && G.boss.hitTest(this)) { G.boss.onOrb(G, this); this.alive = false; }
    }
    draw(ctx) {
      const x = this.cx, y = this.cy, p = 1 + Math.sin(this.t * 30) * 0.12;
      ctx.fillStyle = MC.alpha(this.color, 0.28); ctx.beginPath(); ctx.arc(x, y, 14 * p, 0, 7); ctx.fill();
      ctx.fillStyle = this.color; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; MC.star(ctx, x, y, 5 * p, 4, 0.4, this.t * 8); ctx.fill();
    }
  };

  // ---------- Ennemis qui marchent ----------
  const WALK = {
    poussiere: { w: 28, h: 22, v: 40 }, larme: { w: 24, h: 30, v: 52 }, flaque: { w: 36, h: 16, v: 34 },
    scarabee: { w: 30, h: 22, v: 72 }, coccinelle: { w: 30, h: 22, v: 58 }, chenille: { w: 40, h: 20, v: 30 }, toupie: { w: 30, h: 30, v: 95 },
  };
  E.marcheur = class extends Ent {
    constructor(d) {
      const k = WALK[d.kind] || WALK.poussiere;
      super(d, k.w, k.h);
      this.speed = d.v || k.v; this.dir = d.dir || -1; this.vy = 0;
      this.harm = true; this.stomp = true; this.shootable = true;
    }
    update(dt, G) {
      const L = G.level; this.t += dt;
      this.vy = Math.min(this.vy + 2000 * dt, 800);
      this.y += this.vy * dt;
      if (L.rectSolid(this.x, this.y, this.w, this.h) || this.onPlank(L)) { this.y = Math.floor((this.y + this.h) / T) * T - this.h; this.vy = 0; this.ground = true; } else this.ground = false;
      if (this.ground) {
        const nx = this.x + this.dir * this.speed * dt;
        const ahead = this.dir > 0 ? nx + this.w : nx;
        const wall = L.rectSolid(nx, this.y, this.w, this.h - 2);
        const below = L.get(Math.floor(ahead / T), Math.floor((this.y + this.h + 4) / T));
        const edge = !(MC.isSolid(below) || below === TILE.PLANCHE);
        if (wall || edge) this.dir = -this.dir; else this.x = nx;
      }
      if (this.y > L.h * T + 100) this.alive = false;
    }
    onPlank(L) {
      if (this.vy < 0) return false;
      const feet = this.y + this.h, row = Math.floor(feet / T);
      return L.get(Math.floor(this.cx / T), row) === TILE.PLANCHE && feet - row * T < 12;
    }
    hit(G) {
      this.alive = false; MC.audio.sfx('pouf');
      G.poof(this.cx, this.cy, this.kind === 'poussiere' ? '#bdbdbd' : G.color, 14);
      G.kills++;
    }
    draw(ctx, G) {
      const x = this.cx, by = this.y + this.h, d = this.dir, k = this.kind, t = this.t;
      const sq = 1 + Math.sin(t * 10) * 0.06;
      if (k === 'poussiere') {
        ctx.fillStyle = '#8d8d8d';
        ctx.beginPath();
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = 14 + ((i * 7) % 3) * 2 + Math.sin(t * 8 + i) * 1.2; ctx.lineTo(x + Math.cos(a) * r, by - 12 + Math.sin(a) * r * 0.8 * sq); }
        ctx.fill();
        eyes(ctx, x, by - 14, d, 3, 0.6);
      } else if (k === 'larme') {
        ctx.fillStyle = G.pal.ennemi || '#3a6fd8';
        MC.drop(ctx, x, by - 12, 16 * sq); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x - 5, by - 14, 2.5, 5, 0.3, 0, 7); ctx.fill();
        eyes(ctx, x, by - 12, d, 2.8, 1);
        ctx.fillStyle = '#9fd4ff'; ctx.beginPath(); ctx.ellipse(x + d * 8, by - 6 + (t * 20) % 8, 1.5, 2.5, 0, 0, 7); ctx.fill();
      } else if (k === 'flaque') {
        ctx.fillStyle = G.pal.ennemi || '#2f5db8';
        ctx.beginPath(); ctx.ellipse(x, by - 6, 18 * sq, 8 / sq, 0, Math.PI, 0); ctx.lineTo(x + 18, by); ctx.lineTo(x - 18, by); ctx.fill();
        eyes(ctx, x, by - 9, d, 2.5, 1);
      } else if (k === 'chenille') {
        for (let i = 0; i < 5; i++) { const sx = x - d * (i * 8 - 14), sy = by - 9 - Math.abs(Math.sin(t * 6 - i * 0.8)) * 4; ctx.fillStyle = i === 0 ? '#9ad14f' : i % 2 ? '#6cbf3a' : '#7fd147'; ctx.beginPath(); ctx.arc(sx, sy, i === 0 ? 10 : 8, 0, 7); ctx.fill(); }
        eyes(ctx, x + d * 16, by - 13, d, 2.2, 0, G.mood > 0.5 ? 1 : 0);
        ctx.strokeStyle = '#3a6e22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + d * 14, by - 20); ctx.lineTo(x + d * 18, by - 27); ctx.moveTo(x + d * 20, by - 20); ctx.lineTo(x + d * 25, by - 26); ctx.stroke();
      } else if (k === 'toupie') {
        const sp = t * 18;
        ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 2, by - 34, 4, 8);
        ctx.save(); ctx.translate(x, by - 15);
        ctx.fillStyle = '#ff8c1a'; ctx.beginPath(); ctx.moveTo(-15, -6); ctx.lineTo(15, -6); ctx.lineTo(0, 15); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -8, 15, 8, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#7b3fb8'; for (let i = 0; i < 3; i++) { const a = sp + i * 2.1; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 9, -8, 3, 6, 0, 0, 7); ctx.fill(); }
        ctx.restore();
        eyes(ctx, x, by - 22, d, 2.2, 0, G.mood > 0.5 ? 1 : 0);
      } else if (k === 'scarabee') {
        ctx.fillStyle = '#7a5a10'; for (const s of [-1, 0, 1]) { ctx.fillRect(x + s * 9 - 1, by - 5, 2, 5 + Math.sin(t * 20 + s) * 1.5); }
        ctx.fillStyle = '#e0a81e'; ctx.beginPath(); ctx.ellipse(x, by - 11, 15, 10, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 15, by - 11, 30, 5);
        ctx.strokeStyle = '#9b6d0b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, by - 21); ctx.lineTo(x, by - 7); ctx.stroke();
        ctx.fillStyle = '#5a3d06'; ctx.beginPath(); ctx.arc(x + d * 15, by - 10, 6, 0, 7); ctx.fill();
        eyes(ctx, x + d * 16, by - 12, d, 2, 0, 1);
      } else {
        ctx.fillStyle = '#222'; for (const s of [-1, 0, 1]) ctx.fillRect(x + s * 9 - 1, by - 5, 2, 5 + Math.sin(t * 20 + s) * 1.5);
        ctx.fillStyle = '#e8322b'; ctx.beginPath(); ctx.ellipse(x, by - 11, 15, 10, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 15, by - 11, 30, 5);
        ctx.fillStyle = '#1a1a1a'; [[-6, -14], [6, -15], [-9, -8], [9, -8]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(x + a, by + b, 2.6, 0, 7); ctx.fill(); });
        ctx.fillRect(x - 0.8, by - 21, 1.6, 15);
        ctx.beginPath(); ctx.arc(x + d * 15, by - 10, 6, 0, 7); ctx.fill();
        eyes(ctx, x + d * 16, by - 12, d, 2, 0, G.mood > 0.5 ? 1 : 0);
      }
    }
  };

  // ---------- Taureau (rouge) ----------
  E.taureau = class extends Ent {
    constructor(d) { super(d, 56, 42); this.dir = d.dir || -1; this.state = 'marche'; this.st = 0; this.vy = 0; this.hp = 3; this.harm = true; this.stomp = true; this.shootable = true; }
    update(dt, G) {
      const L = G.level, p = G.player; this.t += dt; this.st += dt;
      this.vy = Math.min(this.vy + 2000 * dt, 800); this.y += this.vy * dt;
      if (L.rectSolid(this.x, this.y, this.w, this.h)) { this.y = Math.floor((this.y + this.h) / T) * T - this.h; this.vy = 0; }
      const ahead = (nx) => {
        const fx = this.dir > 0 ? nx + this.w : nx;
        const below = L.get(Math.floor(fx / T), Math.floor((this.y + this.h + 4) / T));
        return { wall: L.rectSolid(nx, this.y, this.w, this.h - 2), edge: !(MC.isSolid(below) || below === TILE.PLANCHE) };
      };
      if (this.state === 'marche') {
        const nx = this.x + this.dir * 30 * dt, a = ahead(nx);
        if (a.wall || a.edge) this.dir = -this.dir; else this.x = nx;
        const dx = p.cx - this.cx;
        if (!p.dead && Math.abs(p.cy - this.cy) < 70 && Math.abs(dx) < 330 && Math.sign(dx) === this.dir) { this.state = 'gratte'; this.st = 0; MC.audio.sfx('rugir', { f: 70, v: 0.5 }); }
      } else if (this.state === 'gratte') {
        if (Math.random() < 0.3) G.dust(this.cx + this.dir * 10, this.y + this.h, 1);
        if (this.st > 0.7) { this.state = 'charge'; this.st = 0; }
      } else if (this.state === 'charge') {
        const nx = this.x + this.dir * 420 * dt, a = ahead(nx);
        if (Math.random() < 0.5) G.dust(this.cx - this.dir * 20, this.y + this.h, 1);
        if (a.wall) { this.state = 'sonne'; this.st = 0; G.shake(5); MC.audio.sfx('choc'); }
        else if (a.edge || this.st > 1.6) { this.state = 'sonne'; this.st = 0.5; }
        else this.x = nx;
        if (Math.floor(this.t * 6) !== Math.floor((this.t - dt) * 6)) MC.audio.sfx('sabot', { v: 0.5 });
      } else if (this.state === 'sonne') {
        if (this.st > 1.3) { this.state = 'marche'; this.st = 0; this.dir = -this.dir; }
      }
    }
    hit(G) {
      this.hp--; G.sparkle(this.cx, this.cy, '#ffd0a0', 8); MC.audio.sfx('touche');
      if (this.hp <= 0) { this.alive = false; MC.audio.sfx('pouf'); G.poof(this.cx, this.cy, '#c0392b', 20); G.kills++; }
      else if (this.state === 'marche') { this.dir = Math.sign(G.player.cx - this.cx) || 1; this.state = 'gratte'; this.st = 0.2; }
    }
    draw(ctx, G) {
      const x = this.cx, by = this.y + this.h, d = this.dir, t = this.t;
      const charging = this.state === 'charge', paw = this.state === 'gratte';
      const legA = charging ? Math.sin(t * 30) * 6 : Math.sin(t * 6) * 2;
      ctx.save(); ctx.translate(x, by); ctx.scale(d, 1);
      if (charging) ctx.rotate(0.06);
      ctx.fillStyle = '#5a1410';
      ctx.fillRect(-20 + legA, -14, 7, 14); ctx.fillRect(-8 - legA, -14, 7, 14);
      ctx.fillRect(8 + legA + (paw ? Math.sin(t * 25) * 4 : 0), -14, 7, 14); ctx.fillRect(16 - legA, -14, 7, 14);
      ctx.fillStyle = this.state === 'sonne' ? '#8e3a2f' : '#b3261e';
      ctx.beginPath(); ctx.ellipse(-2, -24, 26, 14, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -30, 13, 12, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(28, -22, 8, 7, 0, 0, 7); ctx.fill(); // museau
      ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(14, -40); ctx.quadraticCurveTo(10, -52, 2, -50); ctx.moveTo(24, -40); ctx.quadraticCurveTo(30, -52, 36, -48); ctx.stroke();
      ctx.strokeStyle = '#5a1410'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-27, -28); ctx.quadraticCurveTo(-36, -24 + Math.sin(t * 8) * 4, -33, -14); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(20, -33, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = this.state === 'sonne' ? '#555' : '#1a1a1a'; ctx.beginPath(); ctx.arc(21, -33, 1.8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(15, -39); ctx.lineTo(24, -35); ctx.stroke();
      ctx.fillStyle = '#3a0c08'; ctx.beginPath(); ctx.arc(31, -21, 1.6, 0, 7); ctx.arc(27, -21, 1.6, 0, 7); ctx.fill();
      ctx.restore();
      if ((paw || charging) && Math.random() < 0.5) G.parts.push({ x: x + d * 36, y: by - 22, vx: d * 40, vy: -30, life: 0.5, max: 0.5, size: 6, color: '#dddddd', kind: 'smoke' });
      if (this.state === 'sonne') { ctx.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; MC.star(ctx, x + d * 18 + Math.cos(a) * 16, by - 56 + Math.sin(a) * 5, 4); ctx.fill(); } }
    }
  };

  // ---------- Méduse (bleu) ----------
  E.meduse = class extends Ent {
    constructor(d) { super(d, 28, 26); this.amp = d.amp || 50; this.harm = true; this.shootable = true; }
    update(dt) { this.t += dt; this.y = this.y0 + Math.sin(this.t * 1.4) * this.amp; }
    hit(G) { this.alive = false; MC.audio.sfx('pouf'); G.poof(this.cx, this.cy, '#c8a8ff', 12); G.kills++; }
    draw(ctx, G) {
      const x = this.cx, y = this.y + 12, p = Math.sin(this.t * 4);
      ctx.fillStyle = 'rgba(190,160,255,0.85)';
      ctx.beginPath(); ctx.ellipse(x, y, 14 + p, 11 - p, 0, Math.PI, 0); ctx.lineTo(x + 14, y + 2); ctx.lineTo(x - 14, y + 2); ctx.fill();
      ctx.strokeStyle = 'rgba(190,160,255,0.7)'; ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 5, y + 2); ctx.quadraticCurveTo(x + i * 5 + Math.sin(this.t * 5 + i) * 4, y + 10, x + i * 5, y + 18 + p * 2); ctx.stroke(); }
      eyes(ctx, x, y - 4, 0, 2.2, G.mood > 0.5 ? 1 : 0);
    }
  };

  // ---------- Braise qui saute hors de la lave (rouge) ----------
  E.braise = class extends Ent {
    constructor(d) { super(d, 24, 24); this.period = d.period || 2.6; this.timer = d.delay || 0; this.vy = 0; this.out = false; this.harm = false; this.shootable = true; this.jumpH = (d.hauteur || 5) * T; }
    update(dt, G) {
      this.t += dt;
      if (!this.out) { this.timer -= dt; this.harm = false; if (this.timer <= 0) { this.out = true; this.vy = -Math.sqrt(2 * 1800 * this.jumpH); this.y = this.y0; MC.audio.sfx('boule', { v: 0.4 }); } return; }
      this.harm = true;
      this.vy += 1800 * dt; this.y += this.vy * dt;
      if (Math.random() < 0.6) G.parts.push({ x: this.cx + MC.rand(-5, 5), y: this.cy, vx: MC.rand(-20, 20), vy: MC.rand(-30, 10), life: 0.4, max: 0.4, size: 4, color: '#ffb347', kind: 'glow' });
      if (this.vy > 0 && this.y >= this.y0) { this.out = false; this.timer = this.period; this.y = this.y0; }
    }
    hit(G) { if (!this.out) return false; G.poof(this.cx, this.cy, '#ff8c42', 10); MC.audio.sfx('pouf'); this.out = false; this.timer = this.period; this.y = this.y0; }
    draw(ctx) {
      if (!this.out) return;
      const x = this.cx, y = this.cy, up = this.vy < 0;
      ctx.fillStyle = 'rgba(255,120,30,0.35)'; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff7b1c'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 10, y + (up ? 4 : -4)); ctx.quadraticCurveTo(x, y + (up ? 28 : -28), x + 10, y + (up ? 4 : -4)); ctx.fill();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
      eyes(ctx, x, y - 1, 0, 2.2, 0, 1);
    }
  };

  // ---------- Goutte de couleur à ramasser ----------
  E.goutte = class extends Ent {
    constructor(d) { super(d, 18, 22); this.y -= 8; this.y0 = this.y; }
    update(dt, G) {
      this.t += dt; this.y = this.y0 + Math.sin(this.t * 3) * 3;
      if (MC.overlap(this, G.player.box)) {
        this.alive = false; G.drops++;
        G.dropStreak = G.time - (G.lastDrop || -9) < 1.5 ? (G.dropStreak || 0) + 1 : 0; G.lastDrop = G.time;
        const scale = [0, 2, 4, 5, 7, 9, 11, 12];
        MC.audio.sfx('goutte', { note: 79 + scale[Math.min(G.dropStreak, 7)] });
        G.sparkle(this.cx, this.cy, G.color, 10);
      }
    }
    draw(ctx, G) {
      const x = this.cx, y = this.cy + 2;
      ctx.fillStyle = MC.alpha(G.color, 0.25); ctx.beginPath(); ctx.arc(x, y, 14 + Math.sin(this.t * 5) * 2, 0, 7); ctx.fill();
      ctx.fillStyle = G.color; MC.drop(ctx, x, y, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(x - 3, y, 2, 3.5, 0.3, 0, 7); ctx.fill();
    }
  };

  // ---------- Lanterne (point de reprise) ----------
  E.lanterne = class extends Ent {
    constructor(d) { super(d, 20, 56); this.on = false; }
    update(dt, G) {
      this.t += dt;
      if (!this.on && G.player.cx > this.x - 10 && Math.abs(G.player.feet - (this.y + this.h)) < 3 * T) {
        this.on = true; G.setCheckpoint(this.cx, this.y + this.h);
        MC.audio.sfx('lanterne', { note: G.levelDef.note || 72 }); G.sparkle(this.cx, this.y + 10, G.color, 16);
      }
    }
    draw(ctx, G) {
      const x = this.cx, by = this.y + this.h;
      ctx.fillStyle = '#3d3733'; ctx.fillRect(x - 2.5, by - 44, 5, 44); ctx.fillRect(x - 8, by - 4, 16, 4);
      ctx.fillRect(x - 2, by - 48, 14, 3);
      const lx = x + 10, ly = by - 38;
      if (this.on) { ctx.fillStyle = MC.alpha(G.color, 0.22 + Math.sin(this.t * 3) * 0.05); ctx.beginPath(); ctx.arc(lx, ly, 26, 0, 7); ctx.fill(); }
      ctx.fillStyle = this.on ? G.color : '#9a9a9a';
      MC.roundRect(ctx, lx - 6, ly - 8, 12, 16, 3); ctx.fill();
      ctx.strokeStyle = '#3d3733'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx, ly - 8); ctx.lineTo(lx, ly - 11); ctx.stroke();
      if (this.on) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lx, ly + 1, 2.5 + Math.sin(this.t * 9) * 0.6, 0, 7); ctx.fill(); }
    }
  };

  // ---------- Panneau d'aide ----------
  E.panneau = class extends Ent {
    constructor(d) { super(d, 30, 40); this.show = 0; }
    update(dt, G) { this.t += dt; const near = Math.abs(G.player.cx - this.cx) < 150 && Math.abs(G.player.cy - this.cy) < 160; this.show = MC.approach(this.show, near ? 1 : 0, dt * 5); }
    draw(ctx, G) {
      const x = this.cx, by = this.y + this.h;
      ctx.fillStyle = '#6b5640'; ctx.fillRect(x - 2.5, by - 30, 5, 30);
      ctx.fillStyle = '#9c8466'; MC.roundRect(ctx, x - 15, by - 40, 30, 20, 3); ctx.fill();
      ctx.fillStyle = '#6b5640'; ctx.fillRect(x - 10, by - 34, 20, 2); ctx.fillRect(x - 10, by - 28, 14, 2);
      if (this.show > 0.01) G.bubbleQueue.push({ x, y: by - 52, text: this.texte, a: this.show, sign: true });
    }
  };

  // ---------- Ressort (fleur, tournesol, baie…) ----------
  E.ressort = class extends Ent {
    constructor(d) { super(d, 34, 18); this.power = d.force || 1150; this.sq = 0; }
    update(dt, G) {
      this.t += dt; this.sq = MC.approach(this.sq, 0, dt * 4);
      const p = G.player;
      if (!p.dead && p.gdir > 0 && !p.climb && !p.balloon && p.vy > 0 && p.x + p.w > this.x + 3 && p.x < this.x + this.w - 3 && p.feet >= this.y && p.feet - p.vy / 60 <= this.y + 10) {
        p.y = this.y - p.h; p.vy = -this.power; p.jumping = false; p.airDash = false; p.squash = 1.35;
        this.sq = 1; MC.audio.sfx('ressort'); G.sparkle(this.cx, this.y, G.color, 6);
      }
    }
    draw(ctx, G) {
      const x = this.cx, by = this.y + this.h, s = 1 - this.sq * 0.4, k = this.kind;
      if (k === 'clochette') {
        ctx.strokeStyle = '#2f6b3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x - 4, by - 10 * s, x, by - 16 * s); ctx.stroke();
        ctx.fillStyle = G.pal.fleur || '#5a8dee';
        ctx.beginPath(); ctx.moveTo(x - 18, by - 12 * s); ctx.quadraticCurveTo(x - 16, by - 30 * s, x, by - 30 * s); ctx.quadraticCurveTo(x + 16, by - 30 * s, x + 18, by - 12 * s);
        for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(x + 18 - i * 9 - 4.5, by - 18 * s, x + 18 - (i + 1) * 9, by - 12 * s);
        ctx.fill();
      } else if (k === 'tournesol') {
        ctx.strokeStyle = '#4b7a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by - 14 * s); ctx.stroke();
        ctx.fillStyle = '#ffcf26';
        for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + this.t * 0.3; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 13, by - 20 * s + Math.sin(a) * 7 * s, 7, 3.5, a, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#6b3f12'; ctx.beginPath(); ctx.ellipse(x, by - 20 * s, 9, 6 * s, 0, 0, 7); ctx.fill();
      } else if (k === 'trampoline') {
        ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 15, by); ctx.lineTo(x - 12, by - 10 * s); ctx.moveTo(x + 15, by); ctx.lineTo(x + 12, by - 10 * s); ctx.stroke();
        ctx.fillStyle = '#7b3fb8'; MC.roundRect(ctx, x - 18, by - 14 * s, 36, 5, 2); ctx.fill();
        ctx.fillStyle = '#ff8c1a'; ctx.beginPath(); ctx.ellipse(x, by - 13 * s, 16, 3 + this.sq * 3, 0, 0, Math.PI); ctx.fill();
      } else if (k === 'champignon') {
        ctx.fillStyle = '#f3ead2'; ctx.fillRect(x - 5, by - 12 * s, 10, 12 * s);
        ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.ellipse(x, by - 13 * s, 18, 12 * s, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ffffff'; [[-8, -18], [6, -20], [0, -14]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(x + a, by + b * s, 2.8, 0, 7); ctx.fill(); });
      } else if (k === 'baie') {
        ctx.fillStyle = '#2e5e1e'; ctx.beginPath(); ctx.ellipse(x - 10, by - 4, 9, 4, -0.4, 0, 7); ctx.ellipse(x + 10, by - 4, 9, 4, 0.4, 0, 7); ctx.fill();
        ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.ellipse(x, by - 13 * s, 16, 13 * s, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x - 6, by - 18 * s, 4, 3, -0.5, 0, 7); ctx.fill();
      } else {
        ctx.fillStyle = '#e8e8e8'; ctx.fillRect(x - 5, by - 12 * s, 10, 12 * s);
        ctx.fillStyle = '#9c9c9c'; ctx.beginPath(); ctx.ellipse(x, by - 13 * s, 18, 11 * s, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#d0d0d0'; [[-8, -18], [6, -20], [0, -14]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(x + a, by + b * s, 2.6, 0, 7); ctx.fill(); });
      }
    }
  };

  // ---------- Plateformes mobiles et friables ----------
  E.plateforme = class extends Ent {
    constructor(d) {
      super(d, (d.l || 3) * T, 14);
      this.x = d.x - T / 2; this.y = d.y; this.x0 = this.x; this.y0 = this.y; // (tx, ty) = case de gauche, ty = hauteur du dessus
      this.solid = true; this.dx = 0; this.dy = 0; this.per = d.periode || 4; this.ph = d.phase || 0;
      this.mx = (d.dx || 0) * T; this.my = -(d.dy || 0) * T;
      this.rad = (d.rayon || 0) * T;
    }
    update(dt, G) {
      this.t += dt;
      let nx, ny;
      if (this.rad) { // nacelle de grande roue : tourne autour du centre (x0, y0)
        const a = ((G.time / this.per) + this.ph) * Math.PI * 2;
        nx = this.x0 + T / 2 + Math.cos(a) * this.rad - this.w / 2; ny = this.y0 + Math.sin(a) * this.rad;
      } else {
        const k = 0.5 - 0.5 * Math.cos(((G.time / this.per) + this.ph) * Math.PI * 2);
        nx = this.x0 + this.mx * k; ny = this.y0 + this.my * k;
      }
      this.dx = nx - this.x; this.dy = ny - this.y; this.x = nx; this.y = ny;
    }
    draw(ctx, G) { drawPlat(ctx, this, G, this.kind || 'planche'); }
  };
  E.friable = class extends Ent {
    constructor(d) { super(d, (d.l || 2) * T, 14); this.x = d.x - T / 2; this.y = d.y; this.x0 = this.x; this.y0 = this.y; this.solid = true; this.dx = 0; this.dy = 0; this.state = 0; this.st = 0; this.vy = 0; }
    update(dt, G) {
      this.dx = 0; this.dy = 0;
      if (this.state === 0 && this.touched) { this.state = 1; this.st = 0; MC.audio.sfx('miette', { v: 0.6 }); }
      this.touched = false;
      if (this.state === 1) { this.st += dt; if (this.st > 0.5) { this.state = 2; this.st = 0; this.vy = 0; } }
      else if (this.state === 2) { this.st += dt; this.vy += 1500 * dt; this.dy = this.vy * dt; this.y += this.dy; if (this.st > 0.15) this.solid = false; if (this.st > 3) this.respawn(); }
    }
    respawn() { this.state = 0; this.x = this.x0; this.y = this.y0; this.solid = true; this.vy = 0; }
    onRespawn() { this.respawn(); }
    draw(ctx, G) {
      if (this.state === 2 && this.st > 1.2) return;
      ctx.save();
      if (this.state === 1) ctx.translate(Math.sin(this.st * 80) * 2, 0);
      drawPlat(ctx, this, G, this.kind || 'roche', true);
      ctx.restore();
    }
  };
  const drawPlat = (ctx, p, G, kind, cracked) => {
    const x = p.x, y = p.y, w = p.w, pal = G.pal;
    if (kind === 'nuage') {
      ctx.fillStyle = pal.plat;
      ctx.beginPath();
      for (let i = 0; i <= w / 20; i++) ctx.ellipse(x + 10 + i * 20 - (i === Math.floor(w / 20) ? 10 : 0), y + 8, 15, 12, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = pal.platBord; ctx.fillRect(x + 6, y + 15, w - 12, 4);
    } else if (kind === 'feuille') {
      ctx.fillStyle = pal.plat; ctx.beginPath(); ctx.ellipse(x + w / 2, y + 7, w / 2 + 4, 9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = pal.platBord; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 2, y + 7); ctx.lineTo(x + w - 2, y + 7);
      for (let i = 1; i < w / 14; i++) { ctx.moveTo(x + i * 14, y + 7); ctx.lineTo(x + i * 14 + 6, y + 1); }
      ctx.stroke();
    } else if (kind === 'mouton') {
      ctx.fillStyle = '#2a2236'; ctx.fillRect(x + 14, y + 12, 5, 9); ctx.fillRect(x + w - 19, y + 12, 5, 9);
      ctx.fillStyle = '#f4f0ff'; ctx.beginPath();
      for (let i = 0; i <= w / 16; i++) ctx.ellipse(x + 8 + i * 16 - (i === Math.floor(w / 16) ? 8 : 0), y + 6 + (i % 2) * 3, 12, 10, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#2a2236'; ctx.beginPath(); ctx.ellipse(x + w + 2, y + 6, 8, 6, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + w + 4, y + 4, 1.6, 0, 7); ctx.fill();
    } else if (kind === 'nacelle') {
      ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w / 2, y - 26); ctx.lineTo(x + 6, y); ctx.moveTo(x + w / 2, y - 26); ctx.lineTo(x + w - 6, y); ctx.stroke();
      ctx.fillStyle = '#ff8c1a'; MC.roundRect(ctx, x, y, w, 14, 4); ctx.fill();
      ctx.fillStyle = '#fff3c0'; for (let i = 0; i < w / 12; i++) ctx.fillRect(x + 4 + i * 12, y + 5, 6, 4);
    } else if (kind === 'sable') {
      ctx.fillStyle = pal.plat; MC.roundRect(ctx, x, y, w, 16, 6); ctx.fill();
      ctx.fillStyle = pal.platBord; for (let i = 0; i < w / 10; i++) ctx.fillRect(x + 4 + i * 10, y + 6 + (i % 2) * 4, 3, 2);
    } else if (kind === 'radeau') {
      ctx.fillStyle = '#8a6a48'; for (let i = 0; i < w / 14; i++) { MC.roundRect(ctx, x + i * 14, y, 13, 14, 5); ctx.fill(); }
      ctx.fillStyle = '#5b4430'; ctx.fillRect(x + 4, y + 4, w - 8, 3);
    } else if (kind === 'roche') {
      ctx.fillStyle = pal.plat; MC.roundRect(ctx, x, y, w, 18, 6); ctx.fill();
      ctx.fillStyle = pal.platBord; ctx.fillRect(x + 6, y + 13, w - 12, 5);
    } else {
      ctx.fillStyle = pal.plat; ctx.fillRect(x, y, w, 12);
      ctx.fillStyle = pal.platBord; ctx.fillRect(x, y + 9, w, 3);
      for (let i = 1; i < w / T; i++) ctx.fillRect(x + i * T - 1, y, 2, 12);
    }
    if (cracked) { ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + w * 0.3, y); ctx.lineTo(x + w * 0.36, y + 8); ctx.lineTo(x + w * 0.3, y + 14); ctx.moveTo(x + w * 0.7, y); ctx.lineTo(x + w * 0.64, y + 10); ctx.stroke(); }
  };

  // ---------- Mirage (jaune) : ressemble à une plateforme mais n'existe pas ----------
  E.mirage = class extends Ent {
    constructor(d) { super(d, (d.l || 2) * T, 12); this.x = d.x - T / 2; this.y = d.y; this.a = 1; }
    update(dt, G) { this.t += dt; const p = G.player; const near = Math.abs(p.cx - this.cx) < this.w / 2 + 70 && Math.abs(p.cy - this.y) < 110; this.a = MC.approach(this.a, near ? 0 : 1, dt * (near ? 2.5 : 0.8)); }
    draw(ctx, G) {
      if (this.a <= 0.02) return;
      ctx.save(); ctx.globalAlpha = this.a * 0.85;
      for (let i = 0; i < this.w; i += 4) {
        const off = Math.sin(this.t * 6 + i * 0.15) * 2;
        ctx.fillStyle = G.pal.plat; ctx.fillRect(this.x + i, this.y + 2 + off, 4, 10);
        ctx.fillStyle = G.pal.platBord; ctx.fillRect(this.x + i, this.y + 2 + off, 4, 3);
      }
      ctx.restore();
    }
  };

  // ---------- Nuage qui pleure (bleu) ----------
  E.nuagePleureur = class extends Ent {
    constructor(d) { super(d, 90, 40); this.range = (d.portee || 3) * T; this.per = d.periode || 1.3; this.timer = MC.rand(0, 1); this.hp = 3; this.happy = false; this.shootable = true; }
    update(dt, G) {
      this.t += dt;
      this.x = this.x0 + Math.sin(this.t * 0.6) * this.range;
      if (this.happy) return;
      this.timer -= dt;
      if (this.timer <= 0 && Math.abs(G.player.cx - this.cx) < 700) { this.timer = this.per; G.spawn(new E.larmeChute({ x: this.cx + MC.rand(-30, 30), y: this.y + this.h + 10 })); }
    }
    hit(G) {
      if (this.happy) return false;
      this.hp--; G.sparkle(this.cx, this.cy, '#ffffff', 8); MC.audio.sfx('touche');
      if (this.hp <= 0) { this.happy = true; this.shootable = false; MC.audio.sfx('lanterne', { note: 74 }); G.kills++; }
    }
    draw(ctx, G) {
      const x = this.cx, y = this.cy;
      ctx.fillStyle = this.happy ? '#eef4ff' : G.pal.nuageSombre || '#4a5a78';
      ctx.beginPath(); ctx.ellipse(x - 22, y + 4, 24, 16, 0, 0, 7); ctx.ellipse(x + 2, y - 6, 28, 22, 0, 0, 7); ctx.ellipse(x + 26, y + 4, 22, 15, 0, 0, 7); ctx.fill();
      eyes(ctx, x, y + 2, 0, 3.5, this.happy ? 0 : 1);
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2; ctx.beginPath();
      if (this.happy) ctx.arc(x, y + 9, 5, 0.2, Math.PI - 0.2); else ctx.arc(x, y + 16, 5, Math.PI + 0.3, -0.3);
      ctx.stroke();
    }
  };
  E.larmeChute = class extends Ent {
    constructor(d) { super(d, 10, 16); this.vy = 60; this.harm = true; }
    update(dt, G) {
      this.vy += 900 * dt; this.y += this.vy * dt;
      const t = G.level.at(this.cx, this.y + this.h);
      if (MC.isSolid(t) || t === TILE.PLANCHE || t === TILE.EAU || t === TILE.EAU_SOMBRE || this.y > G.level.h * T) { this.alive = false; G.splash(this.cx, this.y + this.h, 4); }
    }
    draw(ctx, G) { ctx.fillStyle = G.pal.larme || '#6fa8ff'; MC.drop(ctx, this.cx, this.cy, 8); ctx.fill(); }
  };

  // ---------- Rayon de soleil qui balaie (jaune) ----------
  E.rayon = class extends Ent {
    constructor(d) { super(d, 10, 10); this.a0 = d.a0 || 1.2; this.a1 = d.a1 || 1.9; this.per = d.periode || 5; this.len = (d.longueur || 16) * T; this.half = 0.07; this.sx = d.x; this.sy = d.y - (d.haut || 12) * T; }
    update(dt, G) {
      this.t += dt;
      this.ang = MC.lerp(this.a0, this.a1, 0.5 - 0.5 * Math.cos((this.t / this.per) * Math.PI * 2));
      const dx = Math.cos(this.ang), dy = Math.sin(this.ang);
      // longueur réelle (le rayon s'arrête sur le premier obstacle)
      let reach = this.len;
      for (let s = 20; s < this.len; s += 12) { const tt = G.level.at(this.sx + dx * s, this.sy + dy * s); if (MC.isSolid(tt) || tt === TILE.PLANCHE) { reach = s; break; } }
      this.reach = reach;
      const p = G.player; if (p.dead) return;
      const px = p.cx - this.sx, py = p.cy - this.sy, dist = Math.hypot(px, py);
      const a = Math.atan2(py, px);
      if (dist < reach && Math.abs(a - this.ang) < this.half + 14 / dist) G.addHeat(dt * 0.9, true);
    }
    draw(ctx) {
      if (this.reach == null) return;
      const dx = Math.cos(this.ang), dy = Math.sin(this.ang), nx = -dy, ny = dx, r = this.reach, w0 = 6, w1 = r * Math.tan(this.half);
      const g = ctx.createLinearGradient(this.sx, this.sy, this.sx + dx * r, this.sy + dy * r);
      g.addColorStop(0, 'rgba(255,255,230,0.75)'); g.addColorStop(1, 'rgba(255,240,150,0.25)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(this.sx + nx * w0, this.sy + ny * w0); ctx.lineTo(this.sx + dx * r + nx * w1, this.sy + dy * r + ny * w1);
      ctx.lineTo(this.sx + dx * r - nx * w1, this.sy + dy * r - ny * w1); ctx.lineTo(this.sx - nx * w0, this.sy - ny * w0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(this.sx + dx * r, this.sy + dy * r, 10 + Math.sin(this.t * 20) * 3, 0, 7); ctx.fill();
    }
  };

  // ---------- Objets qui font de l'ombre (jaune) ----------
  E.parasol = class extends Ent {
    constructor(d) { super(d, 110, 90); }
    update(dt, G) { G.shades.push({ x: this.x, y: this.y, w: this.w, h: 16 }); }
    draw(ctx, G) {
      const x = this.cx, by = this.y + this.h;
      ctx.strokeStyle = '#6b5640'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, this.y + 8); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#fff6d8' : '#e2643a';
        ctx.beginPath(); ctx.moveTo(x, this.y); ctx.lineTo(x - 55 + i * (110 / 6), this.y + 18); ctx.lineTo(x - 55 + (i + 1) * (110 / 6), this.y + 18); ctx.fill();
      }
    }
  };
  E.nuageOmbre = class extends Ent {
    constructor(d) { super(d, (d.l || 4) * T, 40); this.range = (d.portee || 4) * T; this.per = d.periode || 9; }
    update(dt, G) {
      this.t += dt;
      this.x = this.x0 + Math.sin((this.t / this.per) * Math.PI * 2) * this.range;
      G.shades.push({ x: this.x, y: this.y + 8, w: this.w, h: 24 });
    }
    draw(ctx, G) {
      const x = this.x, y = this.y, w = this.w;
      ctx.fillStyle = G.pal.nuage || '#fff8e0';
      ctx.beginPath();
      for (let i = 0; i < w / 30; i++) ctx.ellipse(x + 15 + i * 30, y + 22 + (i % 2) * 4, 22, 16, 0, 0, 7);
      ctx.ellipse(x + w * 0.35, y + 12, 26, 18, 0, 0, 7); ctx.ellipse(x + w * 0.65, y + 10, 24, 18, 0, 0, 7);
      ctx.fill();
    }
  };

  // ---------- Habitants (ils montrent le côté positif puis négatif de la couleur) ----------
  E.habitant = class extends Ent {
    constructor(d) { super(d, 26, 44); this.show = 0; this.seed = MC.hash(d.x | 0, 7); }
    update(dt, G) {
      this.t += dt;
      const p = G.player, near = Math.abs(p.cx - this.cx) < 120 && Math.abs(p.cy - this.cy) < 120;
      this.show = MC.approach(this.show, near ? 1 : 0, dt * 4);
      this.face = p.cx < this.cx ? -1 : 1;
    }
    draw(ctx, G) {
      const x = this.cx, by = this.y + this.h, s = this.seed, sad = this.humeur === 'neg', t = this.t;
      const pal = G.pal, kind = this.kind || 'gris';
      const happyBounce = !sad ? Math.abs(Math.sin(t * 4 + s)) * 4 : 0;
      ctx.save(); ctx.translate(x, by - happyBounce);
      const body = pal.habitant || '#888', skin = pal.peau || '#ccc';
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-12, -22, -6, -28); ctx.lineTo(6, -28); ctx.quadraticCurveTo(12, -22, 10, 0); ctx.fill();
      const armY = sad ? -12 : -30 + Math.sin(t * 6 + s) * 3;
      ctx.strokeStyle = body; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-7, -22); ctx.lineTo(-13, armY); ctx.moveTo(7, -22); ctx.lineTo(13, kind === 'rouge' && sad ? -30 + Math.sin(t * 14) * 3 : armY); ctx.stroke();
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -35, 8, 0, 7); ctx.fill();
      const f = this.face || 1;
      ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(-2.5 + f * 1.5, -36, 1.2, 0, 7); ctx.arc(2.5 + f * 1.5, -36, 1.2, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.4; ctx.beginPath();
      if (sad) ctx.arc(f * 1.5, -29, 3, Math.PI + 0.4, -0.4); else ctx.arc(f * 1.5, -33, 3, 0.3, Math.PI - 0.3);
      ctx.stroke();
      if (kind === 'rouge' && sad) { ctx.beginPath(); ctx.moveTo(-5 + f, -40); ctx.lineTo(-1 + f, -38); ctx.moveTo(5 + f, -40); ctx.lineTo(1 + f, -38); ctx.stroke(); }
      // chapeau / coiffe variable
      ctx.fillStyle = pal.chapeauHab || '#555';
      if (s % 3 === 0) { ctx.fillRect(-9, -44, 18, 3); ctx.fillRect(-6, -50, 12, 7); }
      else if (s % 3 === 1) { ctx.beginPath(); ctx.arc(0, -40, 8, Math.PI, 0); ctx.fill(); }
      // accessoires du côté négatif
      if (sad && kind === 'bleu') {
        ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(13, -12); ctx.lineTo(13, -58); ctx.stroke();
        ctx.fillStyle = '#34495e'; ctx.beginPath(); ctx.arc(13, -56, 22, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#9fd4ff'; ctx.beginPath(); ctx.ellipse(-6 + f, -31 + (t * 15) % 10, 1.4, 2.4, 0, 0, 7); ctx.fill();
      } else if (sad && kind === 'jaune') {
        ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-6 + f * 1.5, -38, 5, 3); ctx.fillRect(1 + f * 1.5, -38, 5, 3);
        ctx.fillStyle = '#9fd4ff'; ctx.beginPath(); ctx.ellipse(7, -40 + (t * 20) % 12, 1.4, 2.4, 0, 0, 7); ctx.fill();
        ctx.save(); ctx.translate(-14, -30); ctx.rotate(Math.sin(t * 12) * 0.5); ctx.fillStyle = '#e2643a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 10, -2.2, -0.9); ctx.fill(); ctx.restore();
      } else if (sad && kind === 'rouge') {
        if (Math.random() < 0.15) G.parts.push({ x: x + MC.rand(-6, 6), y: by - 46, vx: MC.rand(-10, 10), vy: -40, life: 0.6, max: 0.6, size: 5, color: '#dddddd', kind: 'smoke' });
      } else if (sad && kind === 'vert') {
        ctx.strokeStyle = '#3cb44b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, -18); ctx.lineTo(9, -22); ctx.moveTo(-9, -22); ctx.lineTo(9, -18); ctx.stroke();
        ctx.strokeStyle = '#2e8b3a'; ctx.beginPath(); ctx.arc(0, -54, 5 + Math.sin(t * 3) * 1.5, 0, 5); ctx.stroke();
      } else if (sad && kind === 'orange') {
        ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.2;
        for (const s2 of [-1, 1]) { ctx.beginPath(); for (let a = 0; a < 9; a += 0.6) ctx.lineTo(s2 * 3 + Math.cos(a + t * 8) * a * 0.3, -36 + Math.sin(a + t * 8) * a * 0.3); ctx.stroke(); }
        MC.text(ctx, '!!', 12, -52 + Math.sin(t * 12) * 2, 13, '#ff6a00');
      } else if (sad && kind === 'violet') {
        ctx.translate(Math.sin(t * 40) * 1.2, 0);
        ctx.fillStyle = '#7b3fb8'; ctx.beginPath(); ctx.moveTo(-8, -40); ctx.quadraticCurveTo(0, -56, 12, -48); ctx.lineTo(8, -40); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(13, -48, 2.5, 0, 7); ctx.fill();
      } else if (sad && kind === 'gris') {
        ctx.fillStyle = '#ddd'; MC.text(ctx, 'z', 10 + Math.sin(t) * 2, -50 - (t * 8) % 14, 12, '#cfcfcf');
      }
      ctx.restore();
      if (this.show > 0.01 && this.dit) G.bubbleQueue.push({ x, y: by - 62, text: this.dit, a: this.show });
    }
  };

  // ---------- Fin du tutoriel : la porte de la tour ----------
  E.porte = class extends Ent {
    constructor(d) { super(d, 50, 80); this.done = false; }
    update(dt, G) {
      if (!this.done && MC.overlap(this, G.player.box) && G.player.onGround) { this.done = true; G.finishLevel(); }
    }
    draw(ctx) {
      const x = this.x, y = this.y;
      ctx.fillStyle = '#3b3632'; MC.roundRect(ctx, x - 6, y - 6, this.w + 12, this.h + 6, 26); ctx.fill();
      ctx.fillStyle = '#6a5d50'; MC.roundRect(ctx, x, y, this.w, this.h, 22); ctx.fill();
      ctx.strokeStyle = '#4a4038'; ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * this.w / 4, y + 6); ctx.lineTo(x + i * this.w / 4, y + this.h); ctx.stroke(); }
      ctx.fillStyle = '#d8d0b8'; ctx.beginPath(); ctx.arc(x + this.w - 10, y + this.h / 2 + 6, 3, 0, 7); ctx.fill();
    }
  };

  // ---------- Déclencheurs : crue, mur de feu, chutes de pierres, arène du boss ----------
  E.crue = class extends Ent { // eau sombre qui monte (bleu)
    constructor(d) { super(d, 10, 10); this.active = false; this.trig = d.declenche * T; this.ymax = (d.yMax || 0); this.top = d.y; this.speed = d.vitesse || 26; }
    update(dt, G) {
      if (!this.active && G.player.cx > this.trig && G.player.cx < this.fin * T) { this.active = true; G.flood = this; this.top = Math.max(this.top, G.player.feet + 4 * T); MC.audio.sfx('tonnerre'); G.shake(4); }
      if (!this.active) return;
      G.flood = this;
      const limit = (G.level.h - this.ymax) * T;
      if (this.top > limit) this.top = Math.max(limit, this.top - this.speed * dt);
      // pas trop loin sous le joueur : la pression reste constante
      this.top = Math.min(this.top, G.player.feet + 7 * T);
      if (G.player.cx > this.fin * T) { this.top += 60 * dt; if (this.top > G.level.h * T + 40) { this.active = false; G.flood = null; } }
    }
    onRespawn(G) { this.active = false; this.top = G.level.h * T; if (G.flood === this) G.flood = null; }
    draw() {}
  };
  E.murDeFeu = class extends Ent { // la colère qui poursuit (rouge)
    constructor(d) { super(d, 10, 10); this.active = false; this.trig = d.declenche * T; this.end = d.fin * T; this.v0 = d.vitesse || 150; this.wx = 0; }
    update(dt, G) {
      const p = G.player;
      if (!this.active && p.cx > this.trig && p.cx < this.end) { this.active = true; this.wx = p.cx - 9 * T; this.v = this.v0; MC.audio.sfx('rugir', { f: 60 }); G.shake(6); }
      if (!this.active) return;
      G.fireWall = this;
      this.v = Math.min(this.v + dt * 6, this.v0 + 70);
      this.wx += this.v * dt;
      this.wx = Math.max(this.wx, p.cx - 12 * T);
      if (this.wx >= this.end - 60) { this.wx = this.end - 60; this.active = false; G.fireWall = null; return; }
      if (!p.dead && p.x < this.wx + 20) p.kill(G, 'lave');
      if (Math.random() < 0.8) G.parts.push({ x: this.wx + MC.rand(-20, 20), y: G.cam.y + MC.rand(0, MC.H), vx: MC.rand(40, 160), vy: MC.rand(-120, -20), life: 0.8, max: 0.8, size: 4, color: '#ffb347', kind: 'glow' });
    }
    onRespawn(G) { this.active = false; if (G.fireWall === this) G.fireWall = null; }
    draw(ctx, G) {
      if (!this.active) return;
      const x = this.wx, top = G.cam.y - 20, bot = G.cam.y + MC.H + 20;
      const g = ctx.createLinearGradient(x - 260, 0, x + 40, 0);
      g.addColorStop(0, 'rgba(120,10,0,0.95)'); g.addColorStop(0.7, 'rgba(230,70,10,0.9)'); g.addColorStop(1, 'rgba(255,170,40,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 600, top, 640, bot - top);
      ctx.fillStyle = 'rgba(255,140,30,0.9)';
      ctx.beginPath(); ctx.moveTo(x - 30, bot);
      for (let yy = bot; yy > top; yy -= 24) ctx.lineTo(x + 10 + Math.sin(G.time * 9 + yy * 0.05) * 22 + Math.sin(G.time * 23 + yy) * 6, yy - 12);
      ctx.lineTo(x - 30, top); ctx.fill();
    }
  };
  E.eboulis = class extends Ent { // pierres qui tombent dans une zone (rouge)
    constructor(d) { super(d, 10, 10); this.a = d.de * T; this.b = d.a * T; this.timer = 1; this.per = d.periode || 1.1; }
    update(dt, G) {
      const p = G.player;
      if (p.cx < this.a || p.cx > this.b || p.dead || G.boss) return;
      this.timer -= dt;
      if (this.timer <= 0) { this.timer = this.per * MC.rand(0.7, 1.3); G.spawn(new E.rocher({ x: p.cx + MC.rand(-160, 360), y: G.cam.y - 30 })); }
    }
    draw() {}
  };
  E.rocher = class extends Ent {
    constructor(d) { super(d, 26, 26); this.vy = 0; this.warn = 0.7; this.harm = false; this.rot = MC.rand(0, 6); }
    update(dt, G) {
      if (this.warn > 0) { this.warn -= dt; if (this.gy == null) this.gy = G.level.groundBelow(this.cx, Math.max(0, G.cam.y + 20)); return; }
      this.harm = true; this.vy += 1600 * dt; this.y += this.vy * dt; this.rot += dt * 6;
      if (G.level.rectSolid(this.x + 4, this.y + 4, this.w - 8, this.h - 4) || this.y > G.level.h * T) { this.alive = false; G.poof(this.cx, this.y + this.h, '#6b3b2a', 8); MC.audio.sfx('miette'); G.shake(2); }
    }
    draw(ctx) {
      if (this.warn > 0) { if (this.gy != null) { ctx.fillStyle = 'rgba(80,0,0,' + (0.5 - this.warn * 0.5) + ')'; ctx.beginPath(); ctx.ellipse(this.cx, this.gy, 20 - this.warn * 12, 5, 0, 0, 7); ctx.fill(); } return; }
      ctx.save(); ctx.translate(this.cx, this.cy); ctx.rotate(this.rot);
      ctx.fillStyle = '#5b2a1c'; ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(-6, -13); ctx.lineTo(8, -12); ctx.lineTo(14, 0); ctx.lineTo(7, 12); ctx.lineTo(-9, 11); ctx.fill();
      ctx.fillStyle = '#ff7b1c'; ctx.fillRect(-3, -3, 6, 3); ctx.fillRect(3, 4, 4, 2);
      ctx.restore();
    }
  };
  E.arene = class extends Ent {
    constructor(d) { super(d, 10, 10); this.started = false; }
    update(dt, G) {
      if (!this.started && G.player.cx > (this.de + 1.5) * T && G.player.onGround) { this.started = true; G.startBoss(this); }
    }
    onRespawn() { this.started = false; }
    draw() {}
  };

  MC.makeEnt = d => {
    const C = E[d.type];
    if (!C) throw new Error('entité inconnue : ' + d.type);
    return new C(d);
  };
})();
