// Le monde en cases : construction des niveaux, collisions, dessin du terrain, de l'eau et de la lave.
'use strict';
(() => {
  const T = MC.T;
  // Types de case
  const VIDE = 0, SOL = 1, PLANCHE = 2, PIQUES = 3, EAU = 4, EAU_SOMBRE = 5, LAVE = 6, PIERRE = 7, MARAIS = 8;
  MC.TILE = { VIDE, SOL, PLANCHE, PIQUES, EAU, EAU_SOMBRE, LAVE, PIERRE, MARAIS };
  const isSolid = t => t === SOL || t === PIERRE;
  MC.isSolid = isSolid;

  class Level {
    constructor(w, h) {
      this.w = w; this.h = h;
      this.tiles = new Uint8Array(w * h);
      this.ents = [];       // entités placées (ennemis, gouttes, lanternes…)
      this.spawn = { x: 2 * T, y: 0 };
      this.style = {};
    }
    get(tx, ty) {
      if (tx < 0 || tx >= this.w) return SOL;     // murs invisibles aux bords
      if (ty < 0 || ty >= this.h) return VIDE;
      return this.tiles[ty * this.w + tx];
    }
    set(tx, ty, t) { if (tx >= 0 && tx < this.w && ty >= 0 && ty < this.h) this.tiles[ty * this.w + tx] = t; }
    at(px, py) { return this.get(Math.floor(px / T), Math.floor(py / T)); }
    solidAt(px, py) { return isSolid(this.at(px, py)); }
    // Le rectangle touche-t-il une case pleine ?
    rectSolid(x, y, w, h) {
      const x0 = Math.floor(x / T), x1 = Math.floor((x + w - 0.01) / T);
      const y0 = Math.floor(y / T), y1 = Math.floor((y + h - 0.01) / T);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (isSolid(this.get(tx, ty))) return true;
      return false;
    }
    rectHas(x, y, w, h, type) {
      const x0 = Math.floor(x / T), x1 = Math.floor((x + w - 0.01) / T);
      const y0 = Math.floor(y / T), y1 = Math.floor((y + h - 0.01) / T);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.get(tx, ty) === type) return true;
      return false;
    }
    // Un rayon touche-t-il un obstacle ? (pour l'ombre et les rayons de soleil)
    rayBlocked(x, y, dx, dy, dist, step = 10) {
      const n = Math.ceil(dist / step);
      for (let i = 1; i <= n; i++) {
        const px = x + dx * i * step, py = y + dy * i * step;
        if (py < 0) return false;
        const t = this.at(px, py);
        if (isSolid(t) || t === PLANCHE) return true;
      }
      return false;
    }
    solidBelow(px, py) { // premier sol plein (sans les planches) sous un point
      const tx = Math.floor(px / T);
      for (let ty = Math.max(0, Math.floor(py / T)); ty < this.h; ty++) if (isSolid(this.get(tx, ty))) return ty * T;
      return null;
    }
    groundBelow(px, py, maxTiles = 20) { // hauteur (px) du premier sol sous un point
      let ty = Math.floor(py / T);
      const tx = Math.floor(px / T);
      for (let i = 0; i < maxTiles; i++, ty++) { const t = this.get(tx, ty); if (isSolid(t) || t === PLANCHE) return ty * T; }
      return null;
    }
  }
  MC.Level = Level;

  // ---------- Constructeur de niveau (coordonnées en cases, y compté depuis le bas) ----------
  MC.builder = (L) => {
    const row = y => L.h - 1 - y;
    const B = {
      L,
      px: tx => tx * T + T / 2,
      py: ty => (L.h - ty) * T,
      sol(x0, x1, hgt, t = SOL) { for (let x = x0; x < x1; x++) for (let y = 0; y < hgt; y++) L.set(x, row(y), t); },
      bloc(x, y, w, hh, t = SOL) { for (let i = x; i < x + w; i++) for (let j = y; j < y + hh; j++) L.set(i, row(j), t); },
      vide(x, y, w, hh) { B.bloc(x, y, w, hh, VIDE); },
      planche(x, y, w) { for (let i = x; i < x + w; i++) L.set(i, row(y), PLANCHE); },
      piques(x, y, w) { for (let i = x; i < x + w; i++) L.set(i, row(y), PIQUES); },
      lave(x0, x1, top) { for (let x = x0; x < x1; x++) for (let y = 0; y < top; y++) if (L.get(x, row(y)) === VIDE) L.set(x, row(y), LAVE); },
      marais(x0, x1, top) { for (let x = x0; x < x1; x++) for (let y = 0; y < top; y++) if (L.get(x, row(y)) === VIDE) L.set(x, row(y), MARAIS); },
      eau(x0, x1, top, t = EAU) { for (let x = x0; x < x1; x++) for (let y = 0; y < top; y++) if (L.get(x, row(y)) === VIDE) L.set(x, row(y), t); },
      // Ajoute une entité : (tx, ty) = case où se tiennent ses pieds
      e(type, tx, ty, props = {}) { const o = Object.assign({ type, x: B.px(tx), y: B.py(ty) }, props); L.ents.push(o); return o; },
      depart(tx, ty) { L.spawn = { x: B.px(tx), y: B.py(ty) }; },
      // Hauteur du sol (nombre de cases pleines depuis le bas) dans une colonne
      haut(x) { for (let y = L.h - 1; y >= 0; y--) if (isSolid(L.get(x, row(y)))) return y + 1; return 0; },
    };
    return B;
  };

  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return (h ^ (h >>> 16)) >>> 0; };
  MC.hash = hash;

  // ---------- Dessin du terrain ----------
  Level.prototype.draw = function (ctx, cam, pal, time) {
    const st = this.style;
    const x0 = Math.max(0, Math.floor(cam.x / T) - 1), x1 = Math.min(this.w - 1, Math.floor((cam.x + MC.W) / T) + 1);
    const y0 = Math.max(0, Math.floor(cam.y / T) - 1), y1 = Math.min(this.h - 1, Math.floor((cam.y + MC.H) / T) + 1);
    // 1) corps du sol, en bandes horizontales
    ctx.fillStyle = pal.sol;
    for (let ty = y0; ty <= y1; ty++) {
      let run = -1;
      for (let tx = x0; tx <= x1 + 1; tx++) {
        const s = tx <= x1 && this.get(tx, ty) === SOL;
        if (s && run < 0) run = tx;
        if (!s && run >= 0) { ctx.fillRect(run * T, ty * T, (tx - run) * T + 0.5, T + 0.5); run = -1; }
      }
    }
    // 2) détails case par case
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const t = this.get(tx, ty);
        if (t === VIDE || t === EAU || t === EAU_SOMBRE || t === LAVE || t === MARAIS) continue;
        const x = tx * T, y = ty * T, h = hash(tx, ty);
        if (t === SOL) {
          const above = this.get(tx, ty - 1);
          // texture : cailloux
          ctx.fillStyle = pal.solFonce;
          if (h & 1) { ctx.beginPath(); ctx.ellipse(x + 8 + (h % 22), y + 14 + ((h >> 5) % 18), 4, 2.5, 0, 0, 7); ctx.fill(); }
          if (h & 6) { ctx.fillRect(x + ((h >> 8) % 30) + 4, y + ((h >> 12) % 26) + 8, 3, 3); }
          if (!isSolid(this.get(tx - 1, ty))) ctx.fillRect(x, y, 3, T);
          if (!isSolid(this.get(tx + 1, ty))) ctx.fillRect(x + T - 3, y, 3, T);
          if (!isSolid(above)) this.drawTop(ctx, x, y, h, pal, st, time, !isSolid(this.get(tx - 1, ty)), !isSolid(this.get(tx + 1, ty)));
        } else if (t === PIERRE) {
          ctx.fillStyle = pal.pierre; ctx.fillRect(x, y, T + 0.5, T + 0.5);
          ctx.strokeStyle = pal.pierreJoint; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y + T / 2); ctx.lineTo(x + T, y + T / 2);
          const off = ty % 2 ? T / 2 : T / 4;
          ctx.moveTo(x + off, y); ctx.lineTo(x + off, y + T / 2);
          ctx.moveTo(x + (off + T / 2) % T, y + T / 2); ctx.lineTo(x + (off + T / 2) % T, y + T);
          ctx.stroke();
          ctx.strokeRect(x + 1, y + 1, T - 2, T - 2);
        } else if (t === PLANCHE) {
          this.drawPlank(ctx, x, y, tx, ty, pal, st, time);
        } else if (t === PIQUES) {
          this.drawSpikes(ctx, x, y, h, pal, st, time);
        }
      }
    }
  };

  Level.prototype.drawTop = function (ctx, x, y, h, pal, st, time, leftOpen, rightOpen) {
    ctx.fillStyle = pal.solHaut;
    const kind = (st.herbeAt ? st.herbeAt(Math.floor(x / T)) : st.herbe) || 'touffes';
    if (kind === 'sable' || kind === 'craquele') {
      ctx.fillRect(x, y, T + 0.5, 7);
      if (kind === 'craquele') { ctx.strokeStyle = pal.solFonce; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + (h % 30), y + 7); ctx.lineTo(x + (h % 30) + 5, y + 16); ctx.lineTo(x + (h % 30) + 2, y + 24); ctx.stroke(); }
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y + 9);
      ctx.lineTo(x, y - 1);
      for (let i = 0; i < 4; i++) {
        const bx = x + i * 10 + 5;
        ctx.quadraticCurveTo(bx, y - 5 - ((h >> i) & 3), bx + 5, y - 1);
      }
      ctx.lineTo(x + T, y + 9);
      for (let i = 3; i >= 0; i--) ctx.quadraticCurveTo(x + i * 10 + 5, y + 13 + ((h >> (i + 3)) & 3), x + i * 10, y + 9);
      ctx.fill();
      if (leftOpen) { ctx.beginPath(); ctx.arc(x + 2, y + 5, 6, 0, 7); ctx.fill(); }
      if (rightOpen) { ctx.beginPath(); ctx.arc(x + T - 2, y + 5, 6, 0, 7); ctx.fill(); }
      if (kind === 'touffes' && (h & 8)) { // brins d'herbe
        ctx.strokeStyle = pal.solHaut; ctx.lineWidth = 2;
        const bx = x + 6 + ((h >> 4) % 26);
        const sway = Math.sin(time * 2 + tx2(x)) * 2;
        ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx - 3 + sway, y - 9); ctx.moveTo(bx + 3, y); ctx.lineTo(bx + 5 + sway, y - 7); ctx.stroke();
      }
      if (kind === 'feuilles' && (h & 16)) {
        ctx.fillStyle = pal.deco || pal.solHaut;
        ctx.beginPath(); ctx.ellipse(x + 10 + ((h >> 6) % 20), y - 2, 5, 2.5, (h % 6) * 0.5, 0, 7); ctx.fill();
      }
    }
  };
  const tx2 = x => x * 0.05;

  Level.prototype.drawPlank = function (ctx, x, y, tx, ty, pal, st, time) {
    const kind = st.plat || 'planche';
    const lOpen = this.get(tx - 1, ty) !== PLANCHE, rOpen = this.get(tx + 1, ty) !== PLANCHE;
    if (kind === 'feuille') {
      const b = Math.sin(time * 1.2 + tx * 0.8) * 1.2;
      ctx.fillStyle = pal.plat;
      ctx.beginPath(); ctx.ellipse(x + T / 2, y + 6 + b, T * 0.62, 8, (tx % 2 ? 0.08 : -0.08), 0, 7); ctx.fill();
      ctx.strokeStyle = pal.platBord; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 4, y + 6 + b); ctx.lineTo(x + T - 4, y + 6 + b); ctx.stroke();
    } else if (kind === 'nuage') {
      ctx.fillStyle = pal.plat;
      const b = Math.sin(time * 1.5 + tx) * 1.5;
      ctx.beginPath();
      ctx.ellipse(x + T / 2, y + 10 + b, T * 0.62, 11, 0, 0, 7);
      ctx.ellipse(x + T / 2 + 6, y + 4 + b, 12, 9, 0, 0, 7);
      if (lOpen) ctx.ellipse(x + 8, y + 9 + b, 9, 8, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = pal.platBord; ctx.fillRect(x + (lOpen ? 6 : 0), y + 16 + b, T - (lOpen ? 6 : 0) - (rOpen ? 6 : 0), 4);
    } else if (kind === 'lumiere') {
      const a = 0.85 + 0.15 * Math.sin(time * 3 + tx * 0.7);
      ctx.fillStyle = pal.plat; ctx.globalAlpha = a;
      ctx.fillRect(x, y + 2, T + 0.5, 10);
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal.platBord; ctx.fillRect(x, y + 2, T + 0.5, 3);
    } else if (kind === 'roche') {
      ctx.fillStyle = pal.plat;
      MC.roundRect(ctx, x + (lOpen ? 2 : 0), y, T - (lOpen ? 2 : 0) - (rOpen ? 2 : 0), 14, lOpen || rOpen ? 5 : 0); ctx.fill();
      ctx.fillStyle = pal.platBord; ctx.fillRect(x + 4, y + 10, T - 8, 4);
    } else {
      ctx.fillStyle = pal.plat; ctx.fillRect(x, y, T + 0.5, 12);
      ctx.fillStyle = pal.platBord; ctx.fillRect(x, y + 9, T + 0.5, 3);
      ctx.fillRect(x + T - 2, y, 2, 12);
      ctx.fillStyle = pal.platBord;
      if (lOpen) { ctx.fillRect(x + 4, y + 12, 4, 10); }
      if (rOpen) { ctx.fillRect(x + T - 8, y + 12, 4, 10); }
    }
  };

  Level.prototype.drawSpikes = function (ctx, x, y, h, pal, st, time) {
    const kind = st.pique || 'ronces';
    ctx.fillStyle = pal.pique;
    if (kind === 'ronces') {
      ctx.strokeStyle = pal.pique; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y + T - 6); ctx.bezierCurveTo(x + 10, y + 10, x + 30, y + 30, x + T, y + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.bezierCurveTo(x + 14, y + T, x + 26, y + 6, x + T, y + T - 4); ctx.stroke();
      for (let i = 0; i < 5; i++) { const sx = x + 4 + i * 8, sy = y + 14 + ((h >> i) & 7) * 2; ctx.beginPath(); ctx.moveTo(sx - 3, sy); ctx.lineTo(sx, sy - 8); ctx.lineTo(sx + 3, sy); ctx.fill(); }
    } else if (kind === 'oursins') {
      ctx.beginPath(); ctx.arc(x + T / 2, y + T - 10, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = pal.pique; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = Math.PI + (i / 9) * Math.PI; ctx.moveTo(x + T / 2, y + T - 10); ctx.lineTo(x + T / 2 + Math.cos(a) * 20, y + T - 10 + Math.sin(a) * 20); }
      ctx.stroke();
    } else if (kind === 'cactus') {
      MC.roundRect(ctx, x + 14, y + 6, 12, T - 6, 6); ctx.fill();
      MC.roundRect(ctx, x + 4, y + 14, 8, 14, 4); ctx.fill(); MC.roundRect(ctx, x + 28, y + 10, 8, 14, 4); ctx.fill();
      ctx.fillRect(x + 8, y + 24, 8, 5); ctx.fillRect(x + 24, y + 20, 8, 5);
      ctx.strokeStyle = pal.platBord; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const sy = y + 10 + i * 5; ctx.moveTo(x + 12, sy); ctx.lineTo(x + 9, sy - 2); ctx.moveTo(x + 28, sy); ctx.lineTo(x + 31, sy - 2); }
      ctx.stroke();
    } else { // pics de roche brûlants
      for (let i = 0; i < 4; i++) { const sx = x + i * 10; ctx.beginPath(); ctx.moveTo(sx, y + T); ctx.lineTo(sx + 5, y + 8 + ((h >> i) & 7)); ctx.lineTo(sx + 10, y + T); ctx.fill(); }
      ctx.fillStyle = pal.lave; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 4 + x);
      for (let i = 0; i < 4; i++) { const sx = x + i * 10; ctx.beginPath(); ctx.moveTo(sx + 3, y + T); ctx.lineTo(sx + 5, y + 22); ctx.lineTo(sx + 7, y + T); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  };

  // Eau et lave : dessinées par-dessus les personnages (transparence)
  Level.prototype.drawLiquids = function (ctx, cam, pal, time) {
    const x0 = Math.max(0, Math.floor(cam.x / T) - 1), x1 = Math.min(this.w - 1, Math.floor((cam.x + MC.W) / T) + 1);
    const y0 = Math.max(0, Math.floor(cam.y / T) - 1), y1 = Math.min(this.h - 1, Math.floor((cam.y + MC.H) / T) + 1);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const t = this.get(tx, ty);
        if (t !== EAU && t !== EAU_SOMBRE && t !== LAVE && t !== MARAIS) continue;
        const x = tx * T, y = ty * T, top = this.get(tx, ty - 1) !== t;
        if (t === MARAIS) {
          ctx.fillStyle = pal.marais || '#4a6a1a'; ctx.globalAlpha = 0.92; ctx.fillRect(x, y + (top ? 6 : 0), T + 0.5, T + 0.5 - (top ? 6 : 0)); ctx.globalAlpha = 1;
          if (top) {
            ctx.fillStyle = pal.maraisHaut || '#8fbf3a';
            ctx.beginPath(); ctx.moveTo(x, y + 10);
            for (let i = 0; i <= 4; i++) ctx.lineTo(x + i * 10, y + 6 + Math.sin(time * 1.6 + (tx * 4 + i) * 0.8) * 2);
            ctx.lineTo(x + T, y + 10); ctx.fill();
            const b = (time * 0.5 + hash(tx, 3) % 100 / 100) % 1;
            ctx.strokeStyle = pal.maraisHaut || '#8fbf3a'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(x + 8 + hash(tx, 4) % 24, y + 4 - b * 6, 2 + b * 4, 0, 7); ctx.stroke();
          }
          continue;
        }
        if (t === LAVE) {
          ctx.fillStyle = pal.lave; ctx.fillRect(x, y, T + 0.5, T + 0.5);
          if (top) {
            ctx.fillStyle = pal.laveHaut;
            ctx.beginPath(); ctx.moveTo(x, y + 8);
            for (let i = 0; i <= 4; i++) ctx.lineTo(x + i * 10, y + 3 + Math.sin(time * 3 + (tx * 4 + i) * 0.9) * 3);
            ctx.lineTo(x + T, y + 12); ctx.lineTo(x, y + 12); ctx.fill();
            const b = (time * 0.7 + hash(tx, 1) % 100 / 100) % 1;
            ctx.beginPath(); ctx.arc(x + 10 + hash(tx, 2) % 20, y + 6 - b * 10, 3 * (1 - b), 0, 7); ctx.fill();
          }
          continue;
        }
        ctx.fillStyle = t === EAU ? pal.eau : pal.eauSombre;
        ctx.globalAlpha = t === EAU ? 0.5 : 0.72;
        if (top) {
          ctx.beginPath(); ctx.moveTo(x, y + T + 0.5);
          for (let i = 0; i <= 4; i++) ctx.lineTo(x + i * 10, y + 4 + Math.sin(time * 2.2 + (tx * 4 + i) * 0.7) * 3);
          ctx.lineTo(x + T + 0.5, y + T + 0.5); ctx.fill();
          ctx.globalAlpha = 0.8; ctx.strokeStyle = pal.eauHaut; ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 4; i++) ctx.lineTo(x + i * 10, y + 4 + Math.sin(time * 2.2 + (tx * 4 + i) * 0.7) * 3);
          ctx.stroke();
        } else ctx.fillRect(x, y, T + 0.5, T + 0.5);
        ctx.globalAlpha = 1;
      }
    }
  };
})();
