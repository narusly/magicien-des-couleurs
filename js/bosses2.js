// Boss des couleurs du mélange : l'Envie (vert), le Diable à Ressort (orange), le Cauchemar (violet).
'use strict';
(() => {
  const T = MC.T, E = MC.ENT;
  const Boss = MC.BossBase;

  // ================= VERT : L'ENVIE (plante carnivore jalouse) =================
  class Envie extends Boss {
    constructor(G, arena) {
      super(G, arena, { hp: 12, name: 'L\'Envie' });
      this.bx = this.x1 - 3 * T; // racine
      this.rest = { x: this.bx - 170, y: this.floor - 210 };
      this.hx = this.rest.x; this.hy = this.floor + 80; this.roarF = 85; this.seedT = 1; this.bites = 0;
    }
    box() { return { x: this.hx - 40, y: this.hy - 34, w: 80, h: 68 }; }
    harmful() { return this.state !== 'coince' && this.state !== 'intro'; }
    update(dt, G) {
      if (this.common(dt, G)) return;
      const p = G.player, ph = this.phase, sp = ph === 3 ? 1.3 : 1;
      this.vuln = this.state === 'coince';
      const toward = (x, y, k) => { this.hx = MC.lerp(this.hx, x, Math.min(1, dt * k)); this.hy = MC.lerp(this.hy, y, Math.min(1, dt * k)); };
      switch (this.state) {
        case 'intro': toward(this.rest.x, this.rest.y, 2); if (this.st > 1.8) { MC.audio.sfx('rugir', { f: 85 }); this.set('guette'); } break;
        case 'guette': {
          const tx = MC.clamp(p.cx, this.x0 + 120, this.bx - 80);
          toward(MC.lerp(this.rest.x, tx, 0.35) + Math.sin(this.t * 2) * 30, this.rest.y + Math.sin(this.t * 3) * 14, 2);
          if (ph >= 2) {
            this.seedT -= dt;
            if (this.seedT <= 0) {
              this.seedT = ph === 3 ? 0.9 : 1.3;
              for (let i = 0; i < (ph === 3 ? 3 : 2); i++) {
                const tx2 = p.cx + MC.rand(-110, 110), tt = 1;
                G.spawn(new E.graine({ x: this.hx, y: this.hy, vx: (tx2 - this.hx) / tt, vy: ((this.floor - this.hy) - 0.5 * 900 * tt * tt) / tt }));
              }
              MC.audio.sfx('boule', { v: 0.6 });
            }
          }
          if (this.st > 2.2 / sp) { this.cycle++; this.set(ph >= 2 && this.cycle % 3 === 0 ? 'racines' : 'vise'); }
          break;
        }
        case 'vise':
          if (this.st < dt * 1.5) { this.target = { x: MC.clamp(p.cx, this.x0 + 60, this.bx - 60), y: this.floor - 30 }; MC.audio.sfx('rugir', { f: 140, v: 0.4 }); }
          toward(this.rest.x + 60, this.rest.y - 50, 3);
          this.shakeX = Math.sin(this.t * 60) * 3;
          if (this.st > 0.75 / sp) { this.set('mord'); this.shakeX = 0; }
          break;
        case 'mord': {
          const dx = this.target.x - this.hx, dy = this.target.y - this.hy, d = Math.hypot(dx, dy);
          const v = 1150 * dt;
          if (d <= v) {
            this.hx = this.target.x; this.hy = this.target.y;
            G.shake(9); MC.audio.sfx('choc'); G.dust(this.hx, this.floor, 10); MC.input.rumble(0.7, 0.5, 200);
            this.set('coince');
          } else { this.hx += dx / d * v; this.hy += dy / d * v; }
          break;
        }
        case 'coince': this.shakeX = Math.sin(this.t * 30) * 2; if (this.st > 2.4) { this.shakeX = 0; this.set('retour'); } break;
        case 'retour': toward(this.rest.x, this.rest.y, 4); if (this.st > 0.7) { this.bites++; this.set(ph === 3 && this.bites % 2 === 1 ? 'vise' : 'guette'); } break;
        case 'racines':
          if (this.st < dt * 1.5) [-130, 0, 130].forEach(o => G.spawn(new E.mainOmbre({ x: MC.clamp(p.cx + o, this.x0 + 40, this.x1 - 40), y: this.floor, once: true, racine: true })));
          toward(this.rest.x, this.rest.y + 20, 2);
          if (this.st > 1.8) this.set('guette');
          break;
      }
    }
    draw(ctx, G) {
      const hx = this.hx + (this.shakeX || 0), hy = this.hy, bx = this.bx, fy = this.floor, t = this.t;
      const stuck = this.state === 'coince', aim = this.state === 'vise';
      // feuilles de la base
      ctx.fillStyle = '#2f6b2a';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(bx + s * 40, fy - 14, 50, 14, s * -0.3, 0, 7); ctx.fill(); }
      // tige
      ctx.strokeStyle = '#3f8a2a'; ctx.lineWidth = 16; ctx.lineCap = 'round';
      const c1x = bx, c1y = fy - 160, c2x = MC.lerp(bx, hx, 0.5) + 60, c2y = MC.lerp(fy, hy, 0.5) - 120;
      ctx.beginPath(); ctx.moveTo(bx, fy); ctx.bezierCurveTo(c1x, c1y, c2x, c2y, hx, hy + 20); ctx.stroke();
      ctx.strokeStyle = '#5fae3a'; ctx.lineWidth = 5; ctx.stroke();
      // tête : mâchoires
      const open = stuck ? 0.15 : aim ? 0.7 : 0.35 + Math.sin(t * 4) * 0.15;
      const body = this.flashFill(ctx, ['', '#4caf3a', '#3f9a30', '#348526'][this.phase]);
      const face = hx < bx ? -1 : 1;
      ctx.save(); ctx.translate(hx, hy);
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.ellipse(-face * 6, 0, 40, 22 * open + 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, -10 - 16 * open, 46, 24, -face * 0.15, Math.PI, 0); ctx.fill(); // mâchoire haute
      ctx.beginPath(); ctx.ellipse(0, 10 + 16 * open, 46, 22, face * 0.15, 0, Math.PI); ctx.fill(); // mâchoire basse
      ctx.fillStyle = '#f3ead2';
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(i * 9 - 4, -10 - 16 * open); ctx.lineTo(i * 9, -10 - 16 * open + 10); ctx.lineTo(i * 9 + 4, -10 - 16 * open); ctx.fill();
        ctx.beginPath(); ctx.moveTo(i * 9 - 4, 10 + 16 * open); ctx.lineTo(i * 9, 10 + 16 * open - 10); ctx.lineTo(i * 9 + 4, 10 + 16 * open); ctx.fill();
      }
      // yeux jaloux
      for (const s of [-1, 1]) {
        const ex = s * 16, ey = -30 - 16 * open;
        ctx.fillStyle = '#f7ffcf'; ctx.beginPath(); ctx.ellipse(ex, ey, 10, 11, 0, 0, 7); ctx.fill();
        if (stuck) { ctx.strokeStyle = '#1a3a12'; ctx.lineWidth = 2; ctx.beginPath(); for (let a = 0; a < 10; a += 0.5) ctx.lineTo(ex + Math.cos(a + t * 6) * a * 0.8, ey + Math.sin(a + t * 6) * a * 0.8); ctx.stroke(); }
        else {
          ctx.fillStyle = '#3cb44b'; ctx.beginPath(); ctx.ellipse(ex + MC.clamp((G.player.cx - hx) / 60, -4, 4), ey + 2, 6, 8, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#0d1f0a'; ctx.beginPath(); ctx.ellipse(ex + MC.clamp((G.player.cx - hx) / 60, -4, 4), ey + 2, 1.8, 6, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = '#1a3a12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex - 11, ey - 13 + s * 3); ctx.lineTo(ex + 11, ey - 13 - s * 3); ctx.stroke();
        }
      }
      ctx.restore();
      if (this.vuln) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 10)) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(hx, hy, 58, 48, 0, 0, 7); ctx.stroke(); }
    }
  }

  // ================= ORANGE : LE DIABLE À RESSORT =================
  class Diable extends Boss {
    constructor(G, arena) {
      super(G, arena, { hp: 12, name: 'Le Diable à Ressort' });
      this.w = 104; this.h = 86; this.x = this.x1 - 5 * T - this.w; this.y = this.floor - this.h; this.vx = 0; this.vy = 0; this.dir = -1;
      this.hops = 0; this.head = 0; this.roarF = 140; this.throwT = 0; this.landed = true;
    }
    get bx() { return this.x + this.w / 2; }
    headPos() {
      if (this.state === 'sonne' || this.state === 'remballe') return { x: this.bx + this.dir * 95 * (this.state === 'remballe' ? 1 - this.st / 0.6 : 1), y: this.floor - 30 };
      return { x: this.bx + Math.sin(this.t * 5) * 6 * this.head, y: this.y - 20 - 46 * this.head };
    }
    box() {
      if (this.state === 'sonne') { const hp = this.headPos(); return { x: hp.x - 32, y: hp.y - 30, w: 64, h: 60 }; }
      return { x: this.x + 6, y: this.y - 50 * this.head, w: this.w - 12, h: this.h + 50 * this.head };
    }
    harmful() { return !['sonne', 'remballe', 'intro', 'enlair'].includes(this.state); }
    update(dt, G) {
      if (this.common(dt, G)) return;
      const p = G.player, ph = this.phase;
      this.vuln = this.state === 'sonne';
      // gravité
      if (this.state !== 'enlair') {
        this.vy += 2400 * dt; this.y += this.vy * dt; this.x += this.vx * dt;
        this.x = MC.clamp(this.x, this.x0 + T, this.x1 - T - this.w);
        if (this.y + this.h >= this.floor) {
          if (!this.landed) this.land(G);
          this.y = this.floor - this.h; this.vy = 0; this.vx = 0; this.landed = true;
        }
      }
      switch (this.state) {
        case 'intro': this.head = Math.min(1, this.st); if (this.st > 1.3) { MC.audio.sfx('rugir', { f: 140 }); this.set('hop'); } break;
        case 'hop':
          this.head = 0.9;
          if (this.landed && this.st > (ph === 3 ? 0.25 : 0.4)) {
            if (this.hops >= (ph === 3 ? 4 : 3)) { this.hops = 0; this.cycle++; this.set(this.cycle % 2 ? 'jongle' : 'accroupi'); break; }
            this.dir = p.cx < this.bx ? -1 : 1;
            this.vy = -760; this.vx = this.dir * (ph === 3 ? 300 : 230); this.landed = false; this.hops++; this.st = 0;
            MC.audio.sfx('ressort', { v: 0.6 });
          }
          break;
        case 'jongle':
          this.head = 1;
          this.throwT -= dt;
          if (this.throwT <= 0 && this.st < 1.4) { this.throwT = 0.42; const d = p.cx < this.bx ? -1 : 1; G.spawn(new E.balle({ x: this.bx, y: this.y - 40, vx: d * MC.rand(180, 300), vy: -MC.rand(500, 700) })); MC.audio.sfx('boule'); }
          if (this.st > 1.9) this.set('hop');
          break;
        case 'accroupi': this.head = 0.2; this.squash = 1 - Math.min(0.3, this.st * 0.5); if (this.st > 0.6) { this.squash = 1; this.set('envol'); this.vy = -1700; this.landed = false; MC.audio.sfx('ressort'); } break;
        case 'envol': this.head = 1; if (this.y + this.h < G.cam.y - 60) { this.set('enlair'); this.targetX = MC.clamp(p.cx - this.w / 2, this.x0 + T, this.x1 - T - this.w); } break;
        case 'enlair': if (this.st > 0.9) { this.x = this.targetX; this.y = G.cam.y - this.h - 40; this.vy = 1100; this.vx = 0; this.set('chute'); } break;
        case 'chute': this.head = 1; break;
        case 'sonne': if (this.st > 2.6) this.set('remballe'); break;
        case 'remballe': if (this.st > 0.6) { this.head = 0.9; this.set('hop'); } break;
      }
    }
    land(G) {
      if (this.state === 'chute') {
        G.shake(14); MC.audio.sfx('choc'); MC.input.rumble(1, 0.8, 300);
        [-1, 1].forEach(d => G.spawn(new E.onde({ x: this.bx + d * 70, y: this.floor, vx: d * 340 })));
        this.dir = G.player.cx < this.bx ? -1 : 1;
        this.set('sonne'); MC.audio.sfx('ressort');
      } else {
        G.shake(4); MC.audio.sfx('sabot', { v: 0.6 });
        if (this.phase >= 2) [-1, 1].forEach(d => G.spawn(new E.onde({ x: this.bx + d * 60, y: this.floor, vx: d * 280 })));
      }
    }
    draw(ctx, G) {
      if (this.state === 'enlair') { // ombre au sol pour annoncer la chute
        const k = Math.min(1, this.st / 0.9);
        ctx.fillStyle = 'rgba(60,20,0,' + (0.2 + k * 0.4) + ')'; ctx.beginPath(); ctx.ellipse(this.targetX + this.w / 2, this.floor - 3, 30 + k * 40, 8, 0, 0, 7); ctx.fill();
        return;
      }
      const x = this.x, y = this.y, w = this.w, h = this.h, t = this.t, hp = this.headPos();
      const dazed = this.state === 'sonne' || this.state === 'remballe';
      // ressort
      ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = 4; ctx.beginPath();
      const sx = this.bx, sy = y + 4, n = 9;
      for (let i = 0; i <= n; i++) { const k = i / n; ctx.lineTo(MC.lerp(sx, hp.x, k) + (i % 2 ? 9 : -9) * (1 - Math.abs(k - 0.5)), MC.lerp(sy, hp.y + 22, k)); }
      ctx.stroke();
      // boîte
      ctx.fillStyle = this.flashFill(ctx, ['', '#ff8c1a', '#f07a10', '#e06a08'][this.phase]);
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#7b3fb8'; const dw = w / 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * dw + 3, y + h / 2); ctx.lineTo(x + (i + 0.5) * dw, y + 22); ctx.lineTo(x + (i + 1) * dw - 3, y + h / 2); ctx.lineTo(x + (i + 0.5) * dw, y + h - 22); ctx.fill(); }
      ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 4, y - 6, w + 8, 10);
      ctx.save(); ctx.translate(x + w, y - 2); ctx.rotate(-1.1); ctx.fillStyle = '#ff8c1a'; ctx.fillRect(0, -8, w * 0.9, 10); ctx.restore(); // couvercle
      // tête
      ctx.save(); ctx.translate(hp.x, hp.y); if (dazed) ctx.rotate(this.dir * 1.2);
      ctx.fillStyle = '#ffe2c0'; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 7); ctx.fill();
      ctx.fillStyle = '#7b3fb8'; ctx.beginPath(); ctx.moveTo(-28, -10); ctx.quadraticCurveTo(-40, -50, -10, -40); ctx.lineTo(0, -22); ctx.lineTo(10, -40); ctx.quadraticCurveTo(40, -50, 28, -10); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(-12, -42, 5, 0, 7); ctx.arc(12, -42, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff4f6a'; ctx.beginPath(); ctx.arc(0, 3, 6, 0, 7); ctx.fill();
      if (dazed) { ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 10 - 4, -8); ctx.lineTo(s * 10 + 4, -2); ctx.moveTo(s * 10 + 4, -8); ctx.lineTo(s * 10 - 4, -2); ctx.stroke(); } }
      else { ctx.fillStyle = '#1a1a1a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 10, -6, 4, 0, 7); ctx.fill(); } }
      ctx.strokeStyle = '#8a1f18'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 8, 14, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.restore();
      if (dazed) { ctx.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; MC.star(ctx, hp.x + Math.cos(a) * 30, hp.y - 40 + Math.sin(a) * 6, 6); ctx.fill(); } }
      if (this.vuln) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 10)) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hp.x, hp.y, 42, 0, 7); ctx.stroke(); }
    }
  }

  // ================= VIOLET : LE CAUCHEMAR =================
  class Cauchemar extends Boss {
    constructor(G, arena) {
      super(G, arena, { hp: 12, name: 'Le Cauchemar' });
      const mid = (this.x0 + this.x1) / 2;
      this.lamps = [this.x0 + 2.5 * T, mid, this.x1 - 2.5 * T].map(x => G.spawn(new E.lampe({ x, y: this.floor })));
      this.cx = mid; this.high = this.floor - 6.5 * T; this.cy = this.high; this.roarF = 50; this.eyesShown = 0; this.handT = 0;
      this.lightsNeeded = true;
    }
    box() { return { x: this.cx - 95, y: this.cy - 60, w: 190, h: 120 }; }
    hitTest(o) { return this.vuln && MC.overlap(o, this.box()); } // les sorts traversent l'ombre et vont allumer les lampes
    harmful() { return this.state === 'plonge' || this.state === 'rode'; }
    targets() { return this.state === 'expose' ? null : this.lamps.filter(l => !l.on); }
    update(dt, G) {
      if (this.common(dt, G)) return;
      const p = G.player, ph = this.phase;
      this.vuln = this.state === 'expose';
      const lit = this.lamps.filter(l => l.on);
      if (lit.length === 3 && this.state !== 'expose' && this.state !== 'rugit') { this.set('expose'); MC.audio.sfx('rugir', { f: 220, v: 0.7 }); }
      switch (this.state) {
        case 'intro': this.eyesShown = Math.min(1, this.st / 1.8); if (this.st > 2) { MC.audio.sfx('rugir', { f: 50 }); this.set('rode'); } break;
        case 'rode':
          this.cx = MC.lerp(this.cx, MC.clamp(p.cx, this.x0 + 120, this.x1 - 120), Math.min(1, dt * 0.8));
          this.cy = this.high + Math.sin(this.t * 1.7) * 20;
          if (ph >= 2) { this.handT -= dt; if (this.handT <= 0) { this.handT = ph === 3 ? 1.8 : 2.6; G.spawn(new E.mainOmbre({ x: p.cx, y: this.floor, once: true })); } }
          if (this.st > (ph === 3 ? 2 : 2.6)) {
            const target = lit.length >= 2 ? lit[(Math.random() * lit.length) | 0] : null;
            if (target) { this.blow = target; this.set('souffle'); } else { this.dive = { x0: this.cx, y0: this.cy, x1: p.cx, y1: p.cy }; this.set('plonge'); MC.audio.sfx('rugir', { f: 70, v: 0.5 }); }
          }
          break;
        case 'plonge': {
          const k = Math.min(1, this.st / 1.1), d = this.dive;
          this.cx = MC.lerp(d.x0, d.x1 + (d.x1 - d.x0) * 0.4, k);
          this.cy = MC.lerp(d.y0, d.y1, Math.sin(k * Math.PI)) ;
          if (k >= 1) this.set('rode');
          break;
        }
        case 'souffle': {
          const L = this.blow;
          this.cx = MC.lerp(this.cx, L.cx, Math.min(1, dt * 2)); this.cy = MC.lerp(this.cy, this.floor - 4.5 * T, Math.min(1, dt * 2));
          if (Math.random() < 0.5) G.parts.push({ x: this.cx + MC.rand(-40, 40), y: this.cy + 50, vx: (L.cx - this.cx) * 0.5, vy: 160, life: 0.5, max: 0.5, size: 8, color: '#2a0f40', kind: 'smoke' });
          if (this.st > (ph === 3 ? 1 : 1.3)) { if (L.on) { L.on = false; MC.audio.sfx('tink'); G.poof(L.cx, L.y + 10, '#3a1a5a', 10); } this.set('rode'); }
          break;
        }
        case 'expose':
          this.cx = MC.lerp(this.cx, MC.clamp(this.cx, this.x0 + 140, this.x1 - 140), Math.min(1, dt * 2));
          this.cy = MC.lerp(this.cy, this.floor - 1.9 * T, Math.min(1, dt * 4));
          this.shakeX = Math.sin(this.t * 45) * 3;
          if (this.st > 3.6) { this.shakeX = 0; this.set('rugit'); }
          break;
        case 'rugit':
          if (this.st < dt * 1.5) { this.lamps.forEach(l => { l.on = false; }); G.shake(10); MC.audio.sfx('rugir', { f: 45 }); G.flashScreen('#1a0626', 0.6); }
          this.cy = MC.lerp(this.cy, this.high, Math.min(1, dt * 2));
          if (this.st > 1.2) this.set('rode');
          break;
      }
    }
    draw(ctx, G) {
      const x = this.cx + (this.shakeX || 0), y = this.cy, t = this.t, exp = this.state === 'expose';
      ctx.fillStyle = exp ? this.flashFill(ctx, '#6a3a9a') : 'rgba(18,6,30,0.85)';
      ctx.beginPath();
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = (i % 2 ? 80 : 98) + Math.sin(t * 4 + i * 1.3) * 10; ctx.lineTo(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 0.68); }
      ctx.fill();
      // vrilles
      ctx.strokeStyle = exp ? '#6a3a9a' : 'rgba(18,6,30,0.85)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const bx = x - 60 + i * 30; ctx.beginPath(); ctx.moveTo(bx, y + 50); ctx.quadraticCurveTo(bx + Math.sin(t * 3 + i) * 20, y + 90, bx + Math.sin(t * 2 + i * 2) * 14, y + 120); ctx.stroke(); }
      if (this.vuln) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(t * 10)) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y, 120, 80, 0, 0, 7); ctx.stroke(); }
    }
    drawGlow(ctx) {
      const x = this.cx + (this.shakeX || 0), y = this.cy, t = this.t, exp = this.state === 'expose';
      const eyes = [[-40, -14, 12], [40, -14, 12], [0, -34, 8], [-70, 10, 6], [70, 10, 6], [-18, 18, 5], [22, 22, 5]];
      eyes.forEach(([ex, ey, r], i) => {
        if (i / eyes.length > this.eyesShown && this.state === 'intro') return;
        const blink = Math.sin(t * 1.1 + i * 2.3) > 0.97 ? 0.15 : 1;
        ctx.fillStyle = exp ? '#ffffff' : '#e070ff';
        ctx.beginPath(); ctx.ellipse(x + ex, y + ey, r * (exp ? 1.3 : 1.1), r * blink * (exp ? 1.4 : 0.7), 0, 0, 7); ctx.fill();
        if (exp) { ctx.fillStyle = '#2a0a40'; ctx.beginPath(); ctx.arc(x + ex, y + ey, r * 0.35, 0, 7); ctx.fill(); }
      });
      if (!exp) { ctx.strokeStyle = 'rgba(224,112,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y + 30, 26, 0.2, Math.PI - 0.2); ctx.stroke(); }
    }
  }

  Object.assign(MC.BOSS, { envie: Envie, diable: Diable, cauchemar: Cauchemar });
})();
