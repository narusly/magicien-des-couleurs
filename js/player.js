// Le magicien : déplacements (course, saut variable, nage, élan, lianes, ballons, gravité inversée),
// sorts, dégâts et dessin.
'use strict';
(() => {
  const T = MC.T, TILE = MC.TILE;
  const P = MC.PHYS = {
    run: 235, acc: 2000, dec: 2400, airAcc: 1500, airDec: 900,
    grav: 2200, fallMult: 1.3, jumpV: 800, jumpCut: 0.45, maxFall: 820,
    coyote: 0.1, buffer: 0.13,
    dashV: 640, dashT: 0.17, dashCd: 0.35,
  };

  class Player {
    constructor(x, y) {
      this.w = 22; this.h = 38;
      this.reset(x, y);
      this.maxHearts = 3; this.hearts = 3;
      this.canDash = false; this.canFire = true;
    }
    reset(x, y) { // x = centre, y = pieds
      this.x = x - this.w / 2; this.y = y - this.h;
      this.vx = 0; this.vy = 0; this.onGround = false; this.facing = 1;
      this.coyote = 0; this.jumpBuf = 0; this.jumping = false;
      this.inv = 0; this.dead = false; this.deadT = 0;
      this.dashT = 0; this.dashCd = 0; this.airDash = false;
      this.fireCd = 0; this.water = 0; this.sorrow = 0; this.heat = 0;
      this.anim = 0; this.squash = 1; this.drop = 0; this.on = null; this.hurtFlash = 0;
      this.castT = 0; this.wasGround = true; this.strokeCd = 0; this.frozen = false;
      this.gdir = 1; this.climb = null; this.climbCd = 0; this.balloon = null; this.balloonCd = 0; this.balloonT = 0;
    }
    get box() { return this; }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }
    get feet() { return this.y + this.h; }
    get standY() { return this.gdir > 0 ? this.y + this.h : this.y; }

    flip(G) {
      this.gdir = -this.gdir; this.vy *= 0.2; this.jumping = false; this.onGround = false; this.climb = null;
      if (this.balloon) { this.balloon.release(G); this.balloon = null; }
      this.squash = 1.25;
    }

    update(dt, G) {
      const I = MC.input, L = G.level;
      if (this.dead) { this.deadT -= dt; return; }
      if (this.frozen) { this.vx = 0; this.applyGravityOnly(dt, L); return; }
      this.inv = Math.max(0, this.inv - dt);
      this.fireCd -= dt; this.dashCd -= dt; this.drop -= dt; this.castT -= dt; this.strokeCd -= dt;
      this.climbCd -= dt; this.balloonCd -= dt; this.balloonT += dt; this.bounced = false;
      this.hurtFlash = Math.max(0, this.hurtFlash - dt);
      const gd = this.gdir;

      // Eau : type de liquide au niveau du torse
      const prevWater = this.water;
      const wt = L.at(this.cx, this.y + 14);
      this.water = gd > 0 && (wt === TILE.EAU || wt === TILE.EAU_SOMBRE) ? wt : 0;
      if (G.flood && this.y + 14 > G.flood.top) this.water = TILE.EAU_SOMBRE;
      if (this.water && !prevWater && this.vy > 150) { MC.audio.sfx('plouf'); G.splash(this.cx, this.y + 14); }
      const muf = !!((this.water && L.at(this.cx, this.y + 4) !== TILE.VIDE) || (G.flood && this.y + 4 > G.flood.top));
      if (muf !== this.muffled) { this.muffled = muf; MC.audio.setMuffle(muf); }

      const ix = I.axisX;
      const auto = !!(G.autorun && gd > 0 && G.autorun(this.cx));
      if (auto) this.facing = 1; else if (ix) this.facing = ix > 0 ? 1 : -1;
      if (I.pressed('jump')) this.jumpBuf = P.buffer; else this.jumpBuf -= dt;

      // Attraper une liane (haut, ou bas en plein vol)
      if (!this.climb && this.climbCd <= 0 && G.vines && !this.balloon && gd > 0 && (I.held.up || (I.held.down && !this.onGround))) {
        for (const v of G.vines) {
          if (Math.abs(this.cx - v.vx) < 18 && this.y + this.h > v.top + 6 && this.y + 8 < v.bot) { this.climb = v; this.dashT = 0; this.jumpBuf = 0; this.jumping = false; break; }
        }
      }
      // Attraper un ballon
      if (!this.balloon && this.balloonCd <= 0 && G.balloons && !this.climb && gd > 0) {
        for (const b of G.balloons) {
          if (b.state === 'flotte' && MC.overlap(this, b.grabBox())) { this.balloon = b; b.carry(this); this.balloonT = 0; this.dashT = 0; this.vy = Math.min(this.vy, 0); MC.audio.sfx('bulle'); break; }
        }
      }
      // Élan
      if (this.canDash && I.pressed('dash') && this.dashCd <= 0 && (this.onGround || !this.airDash) && !this.water && !this.balloon) {
        if (this.climb) { this.climb = null; this.climbCd = 0.3; }
        this.dashT = P.dashT; this.dashCd = P.dashCd; if (!this.onGround) this.airDash = true;
        this.vx = this.facing * P.dashV; this.vy = 0;
        MC.audio.sfx('elan'); G.dashTrail(this);
      }
      // Sort
      if (this.canFire && I.pressed('fire') && this.fireCd <= 0 && G.orbCount() < 3) {
        this.fireCd = 0.26; this.castT = 0.18;
        G.castOrb(this);
      }

      if (this.climb) this.climbUpdate(dt, ix);
      else if (this.balloon) this.balloonUpdate(dt, G, ix);
      else if (this.dashT > 0) {
        this.dashT -= dt;
        this.vy = 0;
        if (Math.random() < 0.7) G.dashTrail(this);
      } else if (this.water) {
        this.swim(dt, ix, G);
      } else {
        const low = !!(G.lowGrav && G.lowGrav(this.cx));
        const run = P.run * (auto ? 1.25 : 1);
        // Course
        const slip = G.slippery ? G.slippery(this.cx) : 1;
        const target = auto ? run : ix * P.run;
        const a = this.onGround ? (Math.abs(target) > Math.abs(this.vx) || Math.sign(target) !== Math.sign(this.vx) ? P.acc : P.dec) : (target ? P.airAcc : P.airDec);
        this.vx = MC.approach(this.vx, target, a * dt * (this.onGround ? slip : 1));
        if (Math.abs(this.vx) > run && this.onGround) this.vx = MC.approach(this.vx, target, P.dec * dt * slip);
        // Saut
        if (this.onGround) { this.coyote = P.coyote; this.airDash = false; } else this.coyote -= dt;
        if (this.jumpBuf > 0 && this.coyote > 0) {
          if (I.held.down && this.on === 'planche' && gd > 0) { this.drop = 0.25; this.jumpBuf = 0; }
          else {
            this.vy = -P.jumpV * (low ? 0.82 : 1) * (G.jumpMult || 1) * gd; this.jumpBuf = 0; this.coyote = 0; this.onGround = false; this.jumping = true;
            this.squash = 1.25; MC.audio.sfx('saut'); G.dust(this.cx, this.standY, 4);
          }
        }
        if (this.jumping && !I.held.jump && this.vy * gd < 0) { this.vy *= P.jumpCut; this.jumping = false; }
        if (this.vy * gd >= 0) this.jumping = false;
        const g = P.grav * (low ? 0.5 : 1) * (this.vy * gd > 0 ? P.fallMult : 1);
        this.vy += g * gd * dt;
        const mf = P.maxFall * (low ? 0.6 : 1);
        if (this.vy * gd > mf) this.vy = mf * gd;
      }

      // Plateforme mobile sous les pieds : on suit son déplacement
      if (this.ride && this.ride.alive) { this.x += this.ride.dx; this.y += this.ride.dy; }
      this.ride = null;

      this.move(dt, L, G);
      if (this.climb && this.onGround && I.held.down) { this.climb = null; this.climbCd = 0.25; }
      // Trop d'excitation : le sol fait rebondir (un saut juste après le rebond = grand saut)
      if (auto && this.onGround && !this.climb) {
        this.vy = -430; this.onGround = false; this.coyote = 0.14; this.jumping = false; this.squash = 1.15; this.bounced = true;
        if (this.landVy > 200) G.dust(this.cx, this.feet, 2);
      }
      if (this.onGround && !this.wasGround) { this.squash = 0.78; if (this.landVy > 300) { MC.audio.sfx('atterrir', { v: Math.min(1, this.landVy / 800) }); G.dust(this.cx, this.standY, 5); } }
      this.wasGround = this.onGround;
      this.squash = MC.lerp(this.squash, 1, Math.min(1, dt * 12));

      // Animation de course
      if (this.onGround && Math.abs(this.vx) > 20) this.anim += Math.abs(this.vx) * dt * 0.045;
      else if (!this.climb) this.anim = MC.lerp(this.anim, Math.round(this.anim / Math.PI) * Math.PI, dt * 8);

      // Chagrin (eau sombre) : se remplit dedans, se vide dehors
      if (this.water === TILE.EAU_SOMBRE) {
        this.sorrow += dt / (G.flood ? 2.2 : 3.2);
        if (this.sorrow >= 1) this.kill(G);
      } else this.sorrow = Math.max(0, this.sorrow - dt * 0.6);

      // Dangers des cases
      if (gd > 0) { // piques : seule leur moitié basse blesse (on peut les frôler en sautant)
        for (const fx of [this.x + 5, this.cx, this.x + this.w - 5]) {
          const ty = Math.floor((this.feet - 2) / T);
          if (L.get(Math.floor(fx / T), ty) === TILE.PIQUES && this.feet - ty * T > 18) { this.hurt(G, this.cx - this.facing * 10, true); break; }
        }
      }
      if (L.rectHas(this.x + 3, this.y + 10, this.w - 6, this.h - 10, TILE.LAVE)) this.kill(G, 'lave');
      if (L.rectHas(this.x + 3, this.y + 14, this.w - 6, this.h - 14, TILE.MARAIS)) this.hurt(G, this.cx - this.facing * 10, true);
      if (gd > 0 ? this.y > L.h * T + 60 : this.y + this.h < -60) this.kill(G);
    }

    climbUpdate(dt, ix) {
      const I = MC.input, v = this.climb;
      this.vx = 0; this.x += (v.vx - this.w / 2 - this.x) * Math.min(1, dt * 14);
      const dir = (I.held.down ? 1 : 0) - (I.held.up ? 1 : 0);
      this.vy = dir * 150; this.airDash = false; this.coyote = 0; this.jumping = false;
      if (dir) this.anim += dt * 9;
      if (this.y < v.top - this.h * 0.35 && this.vy < 0) { this.y = v.top - this.h * 0.35; this.vy = 0; }
      if (I.pressed('leap')) {
        this.climb = null; this.climbCd = 0.3; this.vy = -P.jumpV * 0.82; this.vx = ix * P.run; this.jumping = true; this.jumpBuf = 0;
        MC.audio.sfx('saut'); return;
      }
      if (this.y + 8 > v.bot) { this.climb = null; this.climbCd = 0.2; }
    }

    balloonUpdate(dt, G, ix) {
      const b = this.balloon;
      if (b.state !== 'porte') { this.balloon = null; return; }
      this.vx = MC.approach(this.vx, ix * 150, 700 * dt);
      this.vy = MC.approach(this.vy, -115, 420 * dt);
      this.airDash = false; this.coyote = 0; this.jumping = false;
      if (MC.input.pressed('jump') && this.balloonT > 0.3) {
        b.release(G); this.balloon = null; this.balloonCd = 0.5; this.vy = -520; this.jumping = true; this.jumpBuf = 0;
        MC.audio.sfx('saut');
      }
    }

    applyGravityOnly(dt, L) {
      this.vy = Math.min(this.vy + P.grav * dt, P.maxFall);
      this.move(dt, L, null);
    }

    swim(dt, ix, G) {
      const dark = this.water === TILE.EAU_SOMBRE;
      const maxX = dark ? 110 : 160;
      this.vx = MC.approach(this.vx, ix * maxX, 900 * dt);
      const g = dark ? 620 : 480, maxF = dark ? 190 : 130;
      this.vy = Math.min(this.vy + g * dt, maxF);
      if (MC.input.held.down) this.vy = Math.min(this.vy + 500 * dt, maxF + 60);
      this.vy -= this.vy * 1.5 * dt; // résistance de l'eau
      const nearSurface = MC.input.held.jump && G.level.at(this.cx, this.y - 6) === TILE.VIDE && !(G.flood && this.y - 6 > G.flood.top);
      if (this.jumpBuf > 0 && this.strokeCd <= 0) {
        this.jumpBuf = 0; this.strokeCd = 0.18;
        this.vy = nearSurface ? -P.jumpV * (dark ? 0.62 : 0.82) : (dark ? -200 : -300);
        if (nearSurface) this.jumping = true;
        MC.audio.sfx('nage'); G.bubbles(this.cx, this.y + 10, 3);
      }
      this.onGround = false; this.coyote = 0;
    }

    move(dt, L, G) {
      // Axe horizontal
      this.x += this.vx * dt;
      if (L.rectSolid(this.x, this.y, this.w, this.h)) {
        if (this.vx > 0) this.x = Math.floor((this.x + this.w) / T) * T - this.w - 0.01;
        else if (this.vx < 0) this.x = Math.floor(this.x / T + 1) * T + 0.01;
        if (L.rectSolid(this.x, this.y, this.w, this.h)) this.x -= this.vx * dt; // sécurité
        this.vx = 0; this.dashT = Math.min(this.dashT, 0.02);
      }
      // Axe vertical
      const oldFeet = this.y + this.h, gd = this.gdir;
      this.y += this.vy * dt;
      this.onGround = false; this.on = null;
      if (gd < 0) { // gravité inversée : on « tombe » vers le plafond
        if (this.vy <= 0) {
          if (L.rectSolid(this.x, this.y, this.w, this.h)) { this.y = Math.floor(this.y / T + 1) * T + 0.01; this.landVy = -this.vy; this.vy = 0; this.onGround = true; this.on = 'sol'; }
        } else if (L.rectSolid(this.x, this.y, this.w, this.h)) {
          this.y = Math.floor((this.y + this.h) / T) * T - this.h - 0.01; this.vy = 0; this.jumping = false;
        }
        if (!this.onGround && this.vy === 0 && L.rectSolid(this.x, this.y - 1.5, this.w, 1)) this.onGround = true;
        return;
      }
      if (this.vy >= 0) {
        if (L.rectSolid(this.x, this.y, this.w, this.h)) {
          this.y = Math.floor((this.y + this.h) / T) * T - this.h - 0.01;
          this.landVy = this.vy; this.vy = 0; this.onGround = true; this.on = 'sol';
        } else if (this.drop <= 0) {
          // planches : on ne les traverse que par-dessous
          const feet = this.y + this.h, row = Math.floor(feet / T);
          if (row * T >= oldFeet - 0.5 && feet >= row * T) {
            const xa = Math.floor((this.x + 2) / T), xb = Math.floor((this.x + this.w - 2) / T);
            for (let tx = xa; tx <= xb; tx++) {
              if (L.get(tx, row) === TILE.PLANCHE) { this.y = row * T - this.h - 0.01; this.landVy = this.vy; this.vy = 0; this.onGround = true; this.on = 'planche'; break; }
            }
          }
        }
      } else if (L.rectSolid(this.x, this.y, this.w, this.h)) {
        this.y = Math.floor(this.y / T + 1) * T + 0.01; this.vy = 0; this.jumping = false;
        if (this.balloon && G) { this.balloon.pop(G); this.balloon = null; }
      }
      // Plateformes mobiles (entités) : par-dessus seulement
      if (G && this.vy >= 0 && this.drop <= 0) {
        for (const p of G.platforms) {
          if (!p.alive || !p.solid) continue;
          const top = p.y;
          if (this.x + this.w > p.x + 2 && this.x < p.x + p.w - 2 && oldFeet <= top - (p.dy || 0) + 3 && this.y + this.h >= top) {
            this.y = top - this.h - 0.01; this.landVy = this.vy; this.vy = 0; this.onGround = true; this.on = 'mobile'; this.ride = p; p.touched = true;
            break;
          }
        }
      }
      // Toucher le sol en contact (sans vitesse) : vérifier un pixel sous les pieds
      if (!this.onGround && this.vy === 0 && L.rectSolid(this.x, this.y + this.h + 0.5, this.w, 1)) this.onGround = true;
    }

    hurt(G, srcX, fromTile = false) {
      if (this.inv > 0 || this.dead || this.dashT > 0 || G.god) return false;
      this.hearts--;
      this.inv = 1.4; this.hurtFlash = 0.25;
      this.climb = null; this.climbCd = 0.4;
      if (this.balloon) { this.balloon.pop(G); this.balloon = null; }
      this.vx = (this.cx < srcX ? -1 : 1) * 280; this.vy = (fromTile ? -560 : -420) * this.gdir; this.jumping = false; this.dashT = 0;
      MC.audio.sfx('aie'); MC.input.rumble(0.8, 0.5, 220); G.shake(6);
      if (this.hearts <= 0) this.kill(G);
      return true;
    }
    kill(G, why) {
      if (this.dead || G.god) { if (G.god && (this.y > G.level.h * T + 60 || this.y + this.h < -60)) { this.y = 0; this.vy = 0; this.gdir = 1; } return; }
      this.dead = true; this.deadT = 1.3; this.vx = 0; this.vy = 0; this.climb = null;
      if (this.balloon) { this.balloon.pop(G); this.balloon = null; }
      MC.audio.sfx('mort'); MC.input.rumble(1, 0.7, 350); G.shake(8);
      G.poof(this.cx, this.cy, why === 'lave' ? '#ff7a2a' : '#cfcfcf', 26);
    }

    // ---------- Dessin ----------
    draw(ctx, G) {
      if (this.dead) return;
      if (this.inv > 0 && Math.floor(this.inv * 14) % 2 === 0) return;
      if (this.gdir < 0) { // tête en bas : miroir autour du centre
        ctx.save(); ctx.translate(0, 2 * this.y + this.h); ctx.scale(1, -1);
        this.drawBody(ctx, G);
        ctx.restore();
      } else this.drawBody(ctx, G);
      // Éclat blanc quand il est touché
      if (this.hurtFlash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + this.hurtFlash * 2 + ')'; ctx.beginPath(); ctx.arc(this.cx, this.cy - 10, 26, 0, 7); ctx.fill(); }
    }
    drawBody(ctx, G) {
      const c = G.heroColors;
      const fx = this.cx, fy = this.feet;
      const run = Math.abs(this.vx) > 20 && this.onGround;
      const bob = run ? Math.abs(Math.sin(this.anim)) * 2.5 : 0;
      const sy = this.squash, sx = 1 / Math.sqrt(sy);
      const lean = MC.clamp(this.vx / P.run, -1, 1) * 0.12 + (this.dashT > 0 ? this.facing * 0.3 : 0);
      const climbing = !!this.climb, hanging = !!this.balloon;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(sx, sy);
      ctx.rotate(climbing || hanging ? 0 : lean);
      ctx.translate(0, -bob);
      const f = this.facing;
      // pieds
      const step = run ? Math.sin(this.anim) * 6 : climbing ? Math.sin(this.anim) * 4 : 0;
      ctx.fillStyle = c.bottes;
      ctx.beginPath(); ctx.ellipse(-4 + step, -2, 5.5, 3.2, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5 - step, -2, 5.5, 3.2, 0, 0, 7); ctx.fill();
      // robe
      const flare = run ? Math.sin(this.anim * 2) * 1.5 : 0;
      ctx.fillStyle = c.robe;
      ctx.beginPath();
      ctx.moveTo(-7, -30); ctx.lineTo(7, -30);
      ctx.quadraticCurveTo(10, -14, 13 + flare, -3);
      ctx.quadraticCurveTo(0, 0, -13 - flare, -3);
      ctx.quadraticCurveTo(-10, -14, -7, -30);
      ctx.fill();
      ctx.fillStyle = c.robeFonce; // ceinture et ourlet
      ctx.fillRect(-8.5, -18, 17, 3);
      ctx.beginPath(); ctx.moveTo(13 + flare, -3); ctx.quadraticCurveTo(0, 0, -13 - flare, -3); ctx.quadraticCurveTo(0, -3, 13 + flare, -5); ctx.fill();
      ctx.fillStyle = c.etoile; MC.star(ctx, -3 * f, -9, 2.6); ctx.fill(); MC.star(ctx, 5 * f, -24, 1.8); ctx.fill();
      // bâton (dans la main avant)
      const cast = this.castT > 0;
      const up = climbing || hanging;
      const handX = up ? f * 4 : f * (cast ? 13 : 9), handY = up ? -40 : cast ? -26 : -20;
      ctx.strokeStyle = c.baton; ctx.lineWidth = 3; ctx.lineCap = 'round';
      if (!up) {
        ctx.beginPath(); ctx.moveTo(handX - f * (cast ? -2 : 1), handY + 14); ctx.lineTo(handX + f * (cast ? 6 : 2), handY - 20); ctx.stroke();
        const gx = handX + f * (cast ? 6 : 2), gy = handY - 23;
        ctx.fillStyle = MC.alpha(c.gemme, 0.3); ctx.beginPath(); ctx.arc(gx, gy, cast ? 10 : 7, 0, 7); ctx.fill();
        ctx.fillStyle = c.gemme; ctx.beginPath(); ctx.arc(gx, gy, 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(gx - 1.3, gy - 1.3, 1.3, 0, 7); ctx.fill();
      } else { // bâton dans le dos
        ctx.beginPath(); ctx.moveTo(-f * 10, -6); ctx.lineTo(-f * 4, -44); ctx.stroke();
        ctx.fillStyle = c.gemme; ctx.beginPath(); ctx.arc(-f * 4, -46, 3.5, 0, 7); ctx.fill();
      }
      // bras / manche
      ctx.fillStyle = c.robe;
      ctx.beginPath(); ctx.ellipse(handX * 0.6, handY + (up ? 10 : 4), 5, up ? 7 : 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c.peau; ctx.beginPath(); ctx.arc(handX, handY + 2, 3, 0, 7); ctx.fill();
      // tête
      ctx.fillStyle = c.peau;
      ctx.beginPath(); ctx.arc(1.5 * f, -36, 7.5, 0, 7); ctx.fill();
      ctx.fillStyle = c.nez; ctx.beginPath(); ctx.arc(7 * f, -35, 2.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(4.5 * f, -38, 1.3, 0, 7); ctx.fill();
      // barbe
      ctx.fillStyle = c.barbe;
      const sway = MC.clamp(-this.vx / 120, -3, 3);
      ctx.beginPath(); ctx.moveTo(-3 * f, -34); ctx.quadraticCurveTo(10 * f, -33, 8 * f, -31); ctx.quadraticCurveTo(4 * f + sway, -18, 1 * f + sway, -17); ctx.quadraticCurveTo(-3 * f, -24, -3 * f, -34); ctx.fill();
      // chapeau pointu (la pointe traîne derrière quand il court)
      const tipX = -f * 4 - MC.clamp(this.vx / 30, -9, 9) + Math.sin(G.time * 2) * 1;
      const tipY = -70 + MC.clamp(this.vy * this.gdir / 60, -5, 7);
      ctx.fillStyle = c.chapeau;
      ctx.beginPath(); ctx.ellipse(1 * f, -42, 14, 4, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-8 + f, -43); ctx.quadraticCurveTo(-3, -56, tipX, tipY); ctx.quadraticCurveTo(4, -56, 10 + f, -43); ctx.fill();
      ctx.fillStyle = c.etoile; MC.star(ctx, 1 + f * 0.5 + (tipX + 1) * 0.25, -51, 3.4); ctx.fill();
      ctx.restore();
    }
  }
  MC.Player = Player;
})();
