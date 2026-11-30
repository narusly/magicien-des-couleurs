// Les trois boss : chacun incarne le côté négatif de sa couleur.
// Règle commune : on ne peut les toucher que lorsqu'ils faiblissent (ils brillent alors).
'use strict';
(() => {
  const T = MC.T, E = MC.ENT;

  // ---------- Projectiles des boss ----------
  E.vague = class extends MC.Ent {
    constructor(d) { super(d, 34, 30); this.vx = d.vx; this.harm = true; this.life = 4; }
    update(dt, G) {
      this.x += this.vx * dt; this.t += dt; this.life -= dt;
      if (this.life <= 0 || G.level.rectSolid(this.x, this.y, this.w, this.h - 4)) this.alive = false;
    }
    draw(ctx, G) {
      const x = this.cx, by = this.y + this.h, d = Math.sign(this.vx);
      ctx.fillStyle = MC.alpha('#3b6fd0', 0.85);
      ctx.beginPath(); ctx.moveTo(x - 20 * d, by); ctx.quadraticCurveTo(x - 6 * d, by - 34, x + 14 * d, by - 26 + Math.sin(this.t * 12) * 3);
      ctx.quadraticCurveTo(x + 6 * d, by - 18, x + 18 * d, by); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(x + 12 * d, by - 26, 4, 0, 7); ctx.fill();
    }
  };
  E.flammeche = class extends MC.Ent {
    constructor(d) { super(d, 22, 22); this.vx = d.vx; this.vy = d.vy; this.harm = true; this.bounces = 1; this.shootable = true; }
    update(dt, G) {
      this.t += dt; this.vy += 900 * dt; this.x += this.vx * dt; this.y += this.vy * dt;
      if (G.level.rectSolid(this.x, this.y, this.w, this.h)) {
        if (this.bounces-- > 0 && this.vy > 0) { this.y -= this.vy * dt; this.vy = -this.vy * 0.55; MC.audio.sfx('boule', { v: 0.3 }); }
        else { this.alive = false; G.poof(this.cx, this.cy, '#ffb020', 8); }
      }
      if (Math.random() < 0.5) G.parts.push({ x: this.cx, y: this.cy, vx: MC.rand(-20, 20), vy: MC.rand(-40, 0), life: 0.4, max: 0.4, size: 5, color: '#ffd04a', kind: 'glow' });
      if (this.y > G.level.h * T) this.alive = false;
    }
    hit(G) { this.alive = false; G.poof(this.cx, this.cy, '#ffd04a', 8); }
    draw(ctx) {
      ctx.fillStyle = 'rgba(255,200,60,0.4)'; ctx.beginPath(); ctx.arc(this.cx, this.cy, 16, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.arc(this.cx, this.cy, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff2a8'; ctx.beginPath(); ctx.arc(this.cx, this.cy, 5, 0, 7); ctx.fill();
    }
  };
  E.eclair = class extends MC.Ent { // colonne d'éclair (annoncée, puis frappe)
    constructor(d) { super(d, 44, 10); this.top = d.top; this.bot = d.bot; this.y = this.top; this.h = this.bot - this.top; this.warn = d.warn || 0.9; this.strike = 0.3; this.harm = false; }
    update(dt, G) {
      if (this.warn > 0) { this.warn -= dt; if (this.warn <= 0) { MC.audio.sfx('eclair'); G.shake(6); G.flashScreen('#e8f0ff', 0.5); } return; }
      this.harm = true; this.strike -= dt; if (this.strike <= 0) this.alive = false;
    }
    draw(ctx, G) {
      const x = this.cx;
      if (this.warn > 0) {
        ctx.fillStyle = 'rgba(180,210,255,' + (0.12 + 0.2 * Math.abs(Math.sin(G.time * 18))) + ')'; ctx.fillRect(x - 18, this.top, 36, this.h);
        return;
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.shadowColor = '#9cc4ff';
      ctx.beginPath(); ctx.moveTo(x, this.top);
      for (let y = this.top; y < this.bot; y += 30) ctx.lineTo(x + MC.rand(-14, 14), y + 30);
      ctx.stroke(); ctx.strokeStyle = '#9cc4ff'; ctx.lineWidth = 14; ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
    }
  };
  E.feuSol = class extends MC.Ent {
    constructor(d) { super(d, 40, 18); this.life = d.life || 2.2; this.harm = true; }
    update(dt) { this.life -= dt; this.t += dt; if (this.life <= 0) this.alive = false; }
    draw(ctx) {
      const a = Math.min(1, this.life * 2);
      ctx.fillStyle = 'rgba(255,110,20,' + 0.85 * a + ')';
      ctx.beginPath(); ctx.moveTo(this.x, this.y + this.h);
      for (let i = 0; i <= 4; i++) ctx.lineTo(this.x + i * 10, this.y + this.h - 10 - Math.abs(Math.sin(this.t * 12 + i * 1.7 + this.x)) * 12);
      ctx.lineTo(this.x + this.w, this.y + this.h); ctx.fill();
    }
  };
  E.onde = class extends MC.Ent { // onde de choc au sol
    constructor(d) { super(d, 30, 22); this.vx = d.vx; this.harm = true; this.life = 2.4; }
    update(dt, G) { this.x += this.vx * dt; this.t += dt; this.life -= dt; if (this.life <= 0 || G.level.rectSolid(this.x, this.y, this.w, this.h - 4)) this.alive = false; }
    draw(ctx) {
      ctx.fillStyle = '#c0392b'; const x = this.cx, by = this.y + this.h;
      ctx.beginPath(); ctx.moveTo(x - 16, by); ctx.lineTo(x - 6, by - 22); ctx.lineTo(x, by - 12); ctx.lineTo(x + 7, by - 24); ctx.lineTo(x + 16, by); ctx.fill();
    }
  };

  // ---------- Base commune ----------
  class Boss {
    constructor(G, arena, opts) {
      this.alive = true; this.dead = false; this.deadT = 0;
      this.x0 = arena.de * T; this.x1 = arena.a * T;
      this.floor = G.level.solidBelow((this.x0 + this.x1) / 2, 0) || G.level.h * T;
      this.hp = this.maxHp = opts.hp; this.name = opts.name;
      this.state = 'intro'; this.st = 0; this.t = 0; this.flash = 0; this.vuln = false; this.cycle = 0;
    }
    get phase() { return this.hp > this.maxHp * 0.66 ? 1 : this.hp > this.maxHp * 0.33 ? 2 : 3; }
    set(s) { this.state = s; this.st = 0; }
    hitTest(o) { const b = this.box(); return MC.overlap(o, b); }
    onOrb(G, o) { this.damage(G, o.cx); }
    damage(G, srcX) {
      if (this.dead) return;
      if (!this.vuln) { MC.audio.sfx('tink'); G.sparkle(srcX, this.box().y + this.box().h / 2, '#ffffff', 5); return; }
      this.hp--; this.flash = 0.18; MC.audio.sfx('coupBoss'); MC.input.rumble(0.6, 0.9, 160); G.shake(4);
      G.sparkle(srcX, this.box().y + this.box().h / 2, G.color, 12);
      if (this.hp <= 0) { this.dead = true; this.vuln = false; this.deadT = 0; MC.audio.sfx('rugir', { f: this.roarF || 80 }); MC.music.stop(1.5); }
    }
    common(dt, G) {
      this.t += dt; this.st += dt; this.flash = Math.max(0, this.flash - dt);
      const p = G.player;
      if (this.dead) {
        this.deadT += dt;
        if (Math.random() < 0.5) { const b = this.box(); G.sparkle(b.x + Math.random() * b.w, b.y + Math.random() * b.h, MC.pick([G.color, '#ffffff']), 3); }
        if (this.deadT > 0.2 && Math.floor(this.deadT * 4) !== Math.floor((this.deadT - dt) * 4)) { MC.audio.sfx('pouf'); G.shake(3); }
        if (this.deadT > 2.6 && this.alive) { this.alive = false; const b = this.box(); G.poof(b.x + b.w / 2, b.y + b.h / 2, G.color, 50); G.bossDefeated(); }
        return true;
      }
      // contact et piétinement
      if (!p.dead) {
        const b = this.box();
        if (MC.overlap(p, b)) {
          if (this.vuln && p.vy > 50 && p.feet - b.y < 24) { this.damage(G, p.cx); p.vy = MC.input.held.jump ? -760 : -560; p.jumping = false; }
          else if (!this.vuln && this.harmful()) p.hurt(G, b.x + b.w / 2);
        }
      }
      return false;
    }
    harmful() { return true; }
    flashFill(ctx, col) { return this.flash > 0 ? '#ffffff' : col; }
  }

  // ================= BLEU : LE GRAND CHAGRIN =================
  class Chagrin extends Boss {
    constructor(G, arena) {
      super(G, arena, { hp: 12, name: 'Le Grand Chagrin' });
      this.cx = (this.x0 + this.x1) / 2; this.high = this.floor - 8 * T; this.cy = this.high - 200; this.roarF = 70;
      this.tearT = 0;
    }
    box() { return { x: this.cx - 100, y: this.cy - 50, w: 200, h: 100 }; }
    harmful() { return this.state === 'plonge' || this.state === 'remonte'; }
    update(dt, G) {
      if (this.common(dt, G)) return;
      const p = G.player, ph = this.phase, sp = ph === 3 ? 1.35 : 1;
      this.vuln = this.state === 'epuise';
      const follow = (k) => { this.cx = MC.lerp(this.cx, MC.clamp(p.cx, this.x0 + 120, this.x1 - 120), Math.min(1, dt * k)); };
      const tears = (rate) => {
        this.tearT -= dt;
        if (this.tearT <= 0) { this.tearT = rate; G.spawn(new E.larmeChute({ x: this.cx + MC.rand(-95, 95), y: this.cy + 50 })); }
      };
      switch (this.state) {
        case 'intro': this.cy = MC.lerp(this.cy, this.high, dt * 2); if (this.st > 1.6) { MC.audio.sfx('rugir', { f: 70 }); this.set('flotte'); } break;
        case 'flotte': follow(1.2); this.cy = this.high + Math.sin(this.t * 1.5) * 10; tears(0.6 / sp);
          if (this.st > 2 / sp) { this.cycle++; this.set(ph >= 2 && this.cycle % 2 === 0 ? 'orage' : 'pluie'); } break;
        case 'pluie': follow(0.6); tears(ph === 3 ? 0.07 : 0.1); if (this.st > 2.6) this.set('sanglot'); break;
        case 'orage':
          if (this.st < dt * 1.5) {
            const xs = [p.cx, MC.rand(this.x0 + 60, this.x1 - 60)]; if (ph === 3) xs.push(MC.rand(this.x0 + 60, this.x1 - 60));
            xs.forEach((x, i) => G.spawn(new E.eclair({ x, y: 0, top: this.cy + 40, bot: this.floor, warn: 0.9 + i * 0.25 })));
          }
          tears(0.3);
          if (this.st > 2) this.set('sanglot'); break;
        case 'sanglot': follow(2.5); this.shakeX = Math.sin(this.t * 50) * 4; if (this.st > 0.8 / sp) { this.set('plonge'); this.vy = 0; } break;
        case 'plonge':
          this.shakeX = 0; this.vy += 2600 * dt; this.cy += this.vy * dt;
          if (this.cy + 50 >= this.floor - 4) {
            this.cy = this.floor - 54; G.shake(10); MC.audio.sfx('plouf'); MC.audio.sfx('choc');
            const n = ph === 3 ? 2 : 1;
            for (let i = 0; i < n; i++) [-1, 1].forEach(d => G.spawn(new E.vague({ x: this.cx + d * (110 + i * 60), y: this.floor, vx: d * (260 + i * 40) })));
            G.splash(this.cx, this.floor, 20);
            this.set('epuise');
          }
          break;
        case 'epuise': this.cy = this.floor - 54 + Math.sin(this.t * 3) * 3; if (this.st > 2.6) this.set('remonte'); break;
        case 'remonte': this.cy = MC.lerp(this.cy, this.high, dt * 2.2); if (this.st > 1.2) this.set('flotte'); break;
      }
    }
    draw(ctx, G) {
      const x = this.cx + (this.shakeX || 0), y = this.cy, t = this.t, low = this.state === 'epuise';
      const col = this.flashFill(ctx, this.dead ? '#a9bcdc' : ['', '#6a82ad', '#5a719c', '#4b5f88'][this.phase]);
      if (this.vuln) { ctx.strokeStyle = 'rgba(220,235,255,' + (0.5 + 0.4 * Math.sin(t * 10)) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y + 6, 128, 76, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = col;
      ctx.beginPath();
      [[-70, 12, 48, 34], [-30, -14, 56, 44], [22, -18, 58, 46], [70, 10, 46, 34], [0, 18, 90, 34]].forEach(([dx, dy, rx, ry]) => {
        ctx.ellipse(x + dx, y + dy + Math.sin(t * 2 + dx) * 2, rx, ry, 0, 0, 7);
      });
      ctx.fill();
      ctx.strokeStyle = '#1c2740'; ctx.lineWidth = 3; ctx.stroke();
      // visage
      const ey = y - 4;
      for (const s of [-1, 1]) {
        const ex = x + s * 32;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.ellipse(ex, ey, 15, low ? 3 : 17, 0, 0, 7); ctx.fill();
        if (!low) { ctx.fillStyle = '#10182a'; ctx.beginPath(); ctx.arc(ex + MC.clamp((G.player.cx - x) / 60, -5, 5), ey + 5, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 2, ey + 2, 2.5, 0, 7); ctx.fill(); }
        ctx.strokeStyle = '#10182a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ex - 16 * s, ey - 22); ctx.lineTo(ex + 14 * s, ey - 30); ctx.stroke();
        // ruisseaux de larmes
        ctx.fillStyle = 'rgba(140,190,255,0.85)';
        ctx.fillRect(ex - 4, ey + 12, 8, 40 + Math.sin(t * 6 + s) * 6);
        ctx.beginPath(); ctx.arc(ex, ey + 54 + Math.sin(t * 6 + s) * 6, 6, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = '#10182a'; ctx.lineWidth = 4; ctx.beginPath();
      for (let i = 0; i <= 8; i++) ctx.lineTo(x - 26 + i * 6.5, y + 34 + (i % 2 ? 3 : -3) * (this.state === 'sanglot' ? 2 : 1));
      ctx.stroke();
    }
  }

  // ================= JAUNE : LE SOLEIL BRÛLANT =================
  class Soleil extends Boss {
    constructor(G, arena) {
      super(G, arena, { hp: 12, name: 'Le Soleil Brûlant' });
      this.cx = (this.x0 + this.x1) / 2; this.high = this.floor - 8.5 * T; this.cy = this.high - 220; this.r = 62; this.roarF = 110;
      this.glow = 0; this.beamA = 0; this.throwT = 0;
      G.sunSource = this;
    }
    box() { return { x: this.cx - this.r + 8, y: this.cy - this.r + 8, w: this.r * 2 - 16, h: this.r * 2 - 16 }; }
    harmful() { return this.state !== 'epuise'; }
    update(dt, G) {
      if (this.common(dt, G)) { this.glow = Math.max(0, this.glow - dt); return; }
      const p = G.player, ph = this.phase;
      this.vuln = this.state === 'epuise';
      const throwAt = (n) => {
        for (let i = 0; i < n; i++) {
          const tx = p.cx + MC.rand(-80, 80), dx = tx - this.cx, tt = 1.1;
          G.spawn(new E.flammeche({ x: this.cx, y: this.cy + 20, vx: dx / tt, vy: ((this.floor - this.cy) - 0.5 * 900 * tt * tt) / tt }));
        }
        MC.audio.sfx('boule');
      };
      switch (this.state) {
        case 'intro': this.cy = MC.lerp(this.cy, this.high, dt * 1.6); if (this.st > 1.8) { MC.audio.sfx('rugir', { f: 110 }); this.set('tourne'); } break;
        case 'tourne':
          this.cx = (this.x0 + this.x1) / 2 + Math.sin(this.t * 0.8) * 260; this.cy = this.high + Math.sin(this.t * 1.6) * 14;
          this.throwT -= dt;
          if (this.throwT <= 0) { this.throwT = ph === 3 ? 0.8 : 1.1; throwAt(ph === 1 ? 1 : 2); }
          if (this.st > 3.2) { this.cycle++; this.set(this.cycle % 2 ? 'rayon' : 'charge'); if (this.state === 'charge') MC.audio.sfx('charge'); }
          break;
        case 'rayon': {
          const dur = 3.4;
          const k = MC.clamp((this.st - 0.7) / (dur - 0.7), 0, 1);
          const dir = this.cycle % 4 === 1 ? 1 : -1;
          this.beamA = Math.PI / 2 + dir * MC.lerp(0.95, -0.95, k);
          this.beamOn = this.st > 0.7;
          if (this.beamOn) this.checkBeam(dt, G, this.beamA);
          if (ph >= 2) { this.beam2 = Math.PI - this.beamA; if (this.beamOn) this.checkBeam(dt, G, this.beam2); } else this.beam2 = null;
          if (this.st > dur) { this.beamOn = false; this.beam2 = null; this.set('tourne'); }
          break;
        }
        case 'charge':
          this.glow = Math.min(1, this.st / 1.4);
          this.cy = MC.lerp(this.cy, this.high - 30, dt * 2);
          if (this.st > 1.45) {
            G.flashScreen('#fffbe8', 1.1); MC.audio.sfx('flash'); G.shake(6);
            if (!G.inShadeFrom(this.cx, this.cy)) { p.hurt(G, this.cx); G.addHeat(0.3); }
            this.set('epuise'); this.glow = 0;
          }
          break;
        case 'epuise': this.cy = MC.lerp(this.cy, this.floor - 1.7 * T, dt * 3); if (this.st > 2.8) this.set('remonte'); break;
        case 'remonte': this.cy = MC.lerp(this.cy, this.high, dt * 2); if (this.st > 1.1) this.set('tourne'); break;
      }
    }
    checkBeam(dt, G, ang) {
      const p = G.player; if (p.dead) return;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      let reach = 1400;
      for (let s = this.r; s < 1400; s += 10) { if (MC.isSolid(G.level.at(this.cx + dx * s, this.cy + dy * s)) || G.level.at(this.cx + dx * s, this.cy + dy * s) === MC.TILE.PLANCHE) { reach = s; break; } }
      if (ang === this.beamA) this.reach = reach; else this.reach2 = reach;
      const px = p.cx - this.cx, py = p.cy - this.cy, d = Math.hypot(px, py);
      if (d < reach && Math.abs(Math.atan2(py, px) - ang) < 0.05 + 16 / d) { G.addHeat(dt * 1.6, true); }
    }
    drawBeam(ctx, ang, reach) {
      const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, w = Math.tan(0.05) * reach + 10;
      ctx.fillStyle = 'rgba(255,250,200,0.55)';
      ctx.beginPath(); ctx.moveTo(this.cx + nx * 14, this.cy + ny * 14); ctx.lineTo(this.cx + dx * reach + nx * w, this.cy + dy * reach + ny * w);
      ctx.lineTo(this.cx + dx * reach - nx * w, this.cy + dy * reach - ny * w); ctx.lineTo(this.cx - nx * 14, this.cy - ny * 14); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(this.cx + dx * reach, this.cy + dy * reach, 12, 0, 7); ctx.fill();
    }
    draw(ctx, G) {
      const x = this.cx, y = this.cy, t = this.t, r = this.r, tired = this.state === 'epuise';
      if (this.state === 'rayon' && this.st < 0.7) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(this.beamA) * 900, y + Math.sin(this.beamA) * 900); ctx.stroke(); ctx.setLineDash([]); }
      if (this.beamOn) { this.drawBeam(ctx, this.beamA, this.reach || 900); if (this.beam2 != null) this.drawBeam(ctx, this.beam2, this.reach2 || 900); }
      const core = tired ? '#f08a24' : this.glow > 0 ? MC.mixHex('#ffd23a', '#ffffff', this.glow) : '#ffd23a';
      ctx.fillStyle = MC.alpha(tired ? '#f08a24' : '#fff3a0', 0.25 + this.glow * 0.4); ctx.beginPath(); ctx.arc(x, y, r * (1.6 + this.glow * 0.8), 0, 7); ctx.fill();
      ctx.fillStyle = this.flashFill(ctx, tired ? '#e0701c' : '#ffb21e');
      for (let i = 0; i < 14; i++) {
        const a = t * (tired ? 0.3 : 1) + (i / 14) * Math.PI * 2, rr = r + 22 + Math.sin(t * 6 + i) * 6;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.12) * (r - 4), y + Math.sin(a - 0.12) * (r - 4)); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); ctx.lineTo(x + Math.cos(a + 0.12) * (r - 4), y + Math.sin(a + 0.12) * (r - 4)); ctx.fill();
      }
      ctx.fillStyle = this.flashFill(ctx, core); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      if (this.vuln) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 10)) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r + 8, 0, 7); ctx.stroke(); }
      // visage
      ctx.fillStyle = '#7a3a00';
      for (const s of [-1, 1]) {
        if (tired) { ctx.strokeStyle = '#7a3a00'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + s * 22, y - 8, 9, 0.2, Math.PI - 0.2); ctx.stroke(); }
        else {
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + s * 22, y - 8, 11, 12, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(x + s * 22 + MC.clamp((G.player.cx - x) / 80, -4, 4), y - 5, 6, 0, 7); ctx.fill();
          ctx.strokeStyle = '#7a3a00'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + s * 8, y - 18); ctx.lineTo(x + s * 34, y - 26); ctx.stroke();
        }
      }
      ctx.strokeStyle = '#7a3a00'; ctx.lineWidth = 5; ctx.beginPath();
      if (tired) { ctx.arc(x, y + 30, 10, Math.PI + 0.5, -0.5); } else { ctx.moveTo(x - 22, y + 22); ctx.quadraticCurveTo(x, y + 12 + Math.sin(t * 4) * 3, x + 22, y + 22); }
      ctx.stroke();
      if (tired) { ctx.fillStyle = '#9fd4ff'; ctx.beginPath(); ctx.ellipse(x + 40, y - 20 + (t * 30) % 20, 3, 5, 0, 0, 7); ctx.fill(); }
    }
  }

  // ================= ROUGE : LE TAUREAU DE LA COLÈRE =================
  class Colere extends Boss {
    constructor(G, arena) {
      super(G, arena, { hp: 12, name: 'Le Taureau de la Colère' });
      this.w = 150; this.h = 104; this.x = this.x1 - 4 * T - this.w; this.y = this.floor - this.h; this.dir = -1; this.vx = 0; this.vy = 0; this.roarF = 55;
      this.trailT = 0;
    }
    box() { return { x: this.x + 10, y: this.y + 8, w: this.w - 20, h: this.h - 8 }; }
    harmful() { return this.state !== 'sonne'; }
    update(dt, G) {
      if (this.common(dt, G)) return;
      const p = G.player, ph = this.phase;
      this.vuln = this.state === 'sonne';
      // gravité
      this.vy += 2200 * dt; this.y += this.vy * dt;
      if (this.y + this.h >= this.floor) { if (this.vy > 600 && this.state === 'saut') this.land(G); this.y = this.floor - this.h; this.vy = 0; }
      switch (this.state) {
        case 'intro': if (this.st > 1.2) { MC.audio.sfx('rugir', { f: 55 }); G.shake(8); this.set('observe'); } break;
        case 'observe': this.dir = p.cx < this.x + this.w / 2 ? -1 : 1; if (this.st > (ph === 3 ? 0.5 : 0.9)) this.set('gratte'); break;
        case 'gratte':
          if (Math.random() < 0.5) G.dust(this.x + this.w / 2 + this.dir * 40, this.floor, 2);
          if (Math.floor(this.st * 5) !== Math.floor((this.st - dt) * 5)) MC.audio.sfx('sabot', { v: 0.6 });
          if (this.st > 0.9) { this.set('charge'); MC.audio.sfx('rugir', { f: 65, v: 0.6 }); }
          break;
        case 'charge': {
          const v = ph === 3 ? 640 : ph === 2 ? 560 : 500;
          this.x += this.dir * v * dt;
          if (Math.floor(this.st * 7) !== Math.floor((this.st - dt) * 7)) { MC.audio.sfx('sabot', { v: 0.7 }); G.shake(2); }
          if (ph >= 2) { this.trailT -= dt; if (this.trailT <= 0) { this.trailT = 0.07; G.spawn(new E.feuSol({ x: this.x + this.w / 2 - this.dir * 60, y: this.floor, life: 2.4 })); } }
          const wallL = this.x0 + T, wallR = this.x1 - T;
          if (this.x < wallL || this.x + this.w > wallR) {
            this.x = MC.clamp(this.x, wallL, wallR - this.w);
            G.shake(12); MC.audio.sfx('choc'); MC.input.rumble(1, 1, 300);
            for (let i = 0; i < (ph === 3 ? 5 : 3); i++) G.spawn(new E.rocher({ x: MC.rand(this.x0 + 2 * T, this.x1 - 2 * T), y: G.cam.y - 20 }));
            this.set('sonne');
          }
          break;
        }
        case 'sonne': if (this.st > (ph === 3 ? 2.2 : 2.6)) this.set(ph === 3 ? 'prepSaut' : 'observe'); break;
        case 'prepSaut': if (this.st > 0.5) { this.set('saut'); this.vy = -1200; this.dir = p.cx < this.x + this.w / 2 ? -1 : 1; this.jumpVx = MC.clamp((p.cx - (this.x + this.w / 2)) / 1.1, -400, 400); } break;
        case 'saut': this.x = MC.clamp(this.x + this.jumpVx * dt, this.x0 + T, this.x1 - T - this.w); break;
        case 'atterri': if (this.st > 0.7) this.set('observe'); break;
      }
    }
    land(G) {
      G.shake(14); MC.audio.sfx('choc');
      [-1, 1].forEach(d => G.spawn(new E.onde({ x: this.x + this.w / 2 + d * 80, y: this.floor, vx: d * 330 })));
      this.set('atterri');
    }
    draw(ctx, G) {
      const x = this.x + this.w / 2, by = this.y + this.h, d = this.dir, t = this.t, st = this.state;
      const charging = st === 'charge', dazed = st === 'sonne';
      const legA = charging ? Math.sin(t * 28) * 12 : st === 'gratte' ? 0 : Math.sin(t * 3) * 2;
      ctx.save(); ctx.translate(x, by); ctx.scale(d, 1);
      if (charging) ctx.rotate(0.05);
      // aura de colère
      if (!dazed && !this.dead) { ctx.fillStyle = 'rgba(255,80,20,' + (0.15 + 0.08 * Math.sin(t * 12)) + ')'; ctx.beginPath(); ctx.ellipse(0, -55, 95, 66, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#4a0f0a';
      const paw = st === 'gratte' ? Math.sin(t * 22) * 10 : 0;
      [[-55, legA], [-28, -legA], [22, legA + paw], [48, -legA]].forEach(([lx, o]) => { ctx.fillRect(lx + o * 0.4, -34, 16, 34); ctx.fillStyle = '#1e0604'; ctx.fillRect(lx + o * 0.4, -6, 16, 6); ctx.fillStyle = '#4a0f0a'; });
      const body = this.flashFill(ctx, dazed ? '#8e3a2f' : ['', '#b3261e', '#a01c15', '#8a120c'][this.phase]);
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(-8, -58, 66, 34, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-30, -64, 40, 30, 0, 0, 7); ctx.fill(); // garrot
      ctx.beginPath(); ctx.ellipse(48, -66, 30, 28, 0.2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(70, -48, 18, 15, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(40, -90); ctx.quadraticCurveTo(26, -120, 8, -112); ctx.moveTo(60, -90); ctx.quadraticCurveTo(76, -122, 92, -110); ctx.stroke();
      ctx.strokeStyle = '#4a0f0a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-72, -62); ctx.quadraticCurveTo(-92, -54 + Math.sin(t * 7) * 10, -84, -30); ctx.stroke();
      // œil
      ctx.fillStyle = dazed ? '#ddd' : '#ffef9a'; ctx.beginPath(); ctx.ellipse(52, -74, 8, dazed ? 3 : 7, 0, 0, 7); ctx.fill();
      if (!dazed) { ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(55, -73, 3.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, -88); ctx.lineTo(62, -80); ctx.stroke(); }
      ctx.fillStyle = '#2a0806'; ctx.beginPath(); ctx.arc(80, -46, 3.5, 0, 7); ctx.arc(70, -45, 3.5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e8c860'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(76, -38, 7, 0, 7); ctx.stroke(); // anneau
      ctx.restore();
      if (!dazed && Math.random() < 0.5) G.parts.push({ x: x + d * 86, y: by - 50, vx: d * 80, vy: -20, life: 0.6, max: 0.6, size: 8, color: '#eeeeee', kind: 'smoke' });
      if (this.vuln) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 10)) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, by - 55, 92, 64, 0, 0, 7); ctx.stroke(); }
      if (dazed) { ctx.fillStyle = '#ffe066'; for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; MC.star(ctx, x + d * 40 + Math.cos(a) * 34, by - 128 + Math.sin(a) * 8, 7); ctx.fill(); } }
    }
  }

  MC.BossBase = Boss;
  MC.BOSS = { chagrin: Chagrin, soleil: Soleil, colere: Colere };
})();
