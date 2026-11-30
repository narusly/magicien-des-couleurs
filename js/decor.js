// Arrière-plans en couches (parallaxe) et météo, générés une fois par niveau puis teintés selon l'humeur.
'use strict';
(() => {
  const D = MC.DECOR = {};

  // Ligne de collines (points), répétée en boucle
  const hills = (rnd, n, amp, base, wave) => {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(base - amp * (0.5 + 0.5 * Math.sin(i * wave + rnd() * 0.8)) - rnd() * amp * 0.3);
    return pts;
  };
  const drawHills = (ctx, pts, cx, par, color, spacing, yOff = 0) => {
    const off = -(cx * par) % (spacing * (pts.length - 1));
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(-10, MC.H + 10);
    for (let rep = 0; rep < 3; rep++) {
      for (let i = 0; i < pts.length; i++) {
        const x = off + rep * spacing * (pts.length - 1) + i * spacing;
        if (x < -spacing * 2 || x > MC.W + spacing * 2) continue;
        ctx.lineTo(x, pts[i] + yOff);
      }
    }
    ctx.lineTo(MC.W + 10, MC.H + 10); ctx.fill();
  };
  D.drawHills = drawHills;

  D.sky = (ctx, top, bot) => {
    const g = ctx.createLinearGradient(0, 0, 0, MC.H);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, MC.W, MC.H);
  };

  // Objets répartis le long du niveau (maisons, arbres…) dessinés avec parallaxe
  D.scatter = (rnd, levelW, every, jitter, make) => {
    const out = [];
    for (let x = 0; x < levelW; x += every + rnd() * jitter) out.push(make(x, rnd));
    return out;
  };
  D.drawLayer = (ctx, items, camX, camY, par, parY, drawFn) => {
    const sx = camX * par;
    for (const it of items) {
      const x = it.x * 1 - sx;
      if (x < -300 || x > MC.W + 300) continue;
      drawFn(ctx, it, x, it.y - camY * parY);
    }
  };

  // ---------- Formes réutilisables ----------
  D.house = (ctx, x, by, w, h, wall, roof, win, chimney) => {
    ctx.fillStyle = wall; ctx.fillRect(x, by - h, w, h);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - 8, by - h); ctx.lineTo(x + w / 2, by - h - w * 0.55); ctx.lineTo(x + w + 8, by - h); ctx.fill();
    if (chimney) ctx.fillRect(x + w * 0.68, by - h - w * 0.45, 9, 22);
    ctx.fillStyle = win;
    ctx.fillRect(x + w * 0.18, by - h * 0.7, w * 0.22, h * 0.25); ctx.fillRect(x + w * 0.6, by - h * 0.7, w * 0.22, h * 0.25);
    ctx.fillRect(x + w * 0.42, by - h * 0.38, w * 0.18, h * 0.38);
  };
  D.tree = (ctx, x, by, s, trunk, leaf, shape) => {
    ctx.fillStyle = trunk; ctx.fillRect(x - 4 * s, by - 30 * s, 8 * s, 30 * s);
    ctx.fillStyle = leaf;
    if (shape === 'sapin') { ctx.beginPath(); ctx.moveTo(x - 26 * s, by - 24 * s); ctx.lineTo(x, by - 90 * s); ctx.lineTo(x + 26 * s, by - 24 * s); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(x, by - 50 * s, 28 * s, 0, 7); ctx.arc(x - 18 * s, by - 36 * s, 18 * s, 0, 7); ctx.arc(x + 18 * s, by - 38 * s, 20 * s, 0, 7); ctx.fill(); }
  };
  D.cloud = (ctx, x, y, s, col) => {
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(x, y, 50 * s, 18 * s, 0, 0, 7); ctx.ellipse(x - 26 * s, y + 4 * s, 28 * s, 14 * s, 0, 0, 7);
    ctx.ellipse(x + 10 * s, y - 12 * s, 30 * s, 20 * s, 0, 0, 7); ctx.ellipse(x + 34 * s, y + 2 * s, 26 * s, 14 * s, 0, 0, 7); ctx.fill();
  };

  // ---------- Météo / particules d'ambiance (coordonnées écran) ----------
  D.weather = {
    rain(ctx, n, t, col, slant = 0.25, speed = 900) {
      if (n <= 0) return;
      ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const sx = (MC.hash(i, 3) % 1200) - 120, ph = (MC.hash(i, 5) % 1000) / 1000;
        const y = ((t * speed / MC.H + ph) % 1) * (MC.H + 40) - 20, x = (sx + y * slant + t * 40) % (MC.W + 120) - 60;
        ctx.moveTo(x, y); ctx.lineTo(x - 14 * slant, y - 14);
      }
      ctx.stroke();
    },
    motes(ctx, n, t, col, size = 2, rise = -12) { // poussière, pollen, braises
      if (n <= 0) return;
      ctx.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const bx = MC.hash(i, 11) % MC.W, by = MC.hash(i, 13) % MC.H, ph = (MC.hash(i, 17) % 628) / 100;
        const x = (bx + Math.sin(t * 0.7 + ph) * 30 + MC.W) % MC.W;
        const y = ((by + t * rise) % MC.H + MC.H) % MC.H;
        ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + ph);
        ctx.fillRect(x, y, size, size);
      }
      ctx.globalAlpha = 1;
    },
    butterflies(ctx, n, t, cols) {
      for (let i = 0; i < n; i++) {
        const ph = i * 2.4, x = (MC.hash(i, 21) % MC.W + Math.sin(t * 0.5 + ph) * 120 + MC.W) % MC.W, y = 120 + (MC.hash(i, 23) % 260) + Math.sin(t * 1.3 + ph) * 30;
        const flap = Math.abs(Math.sin(t * 12 + ph));
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.ellipse(x - 4 * flap, y, 5 * flap + 1, 4, -0.5, 0, 7); ctx.ellipse(x + 4 * flap, y, 5 * flap + 1, 4, 0.5, 0, 7); ctx.fill();
      }
    },
  };

  // Grain de vieux film (niveau gris) : quelques textures précalculées
  let grain = null;
  D.grain = (ctx, amount, t) => {
    if (amount <= 0) return;
    if (!grain) {
      grain = [];
      for (let k = 0; k < 4; k++) {
        const c = document.createElement('canvas'); c.width = c.height = 200;
        const g = c.getContext('2d'), img = g.createImageData(200, 200);
        for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = Math.random() < 0.5 ? 40 : 0; }
        g.putImageData(img, 0, 0); grain.push(c);
      }
    }
    const c = grain[Math.floor(t * 24) % 4];
    ctx.save(); ctx.globalAlpha = amount;
    for (let x = 0; x < MC.W; x += 200) for (let y = 0; y < MC.H; y += 200) ctx.drawImage(c, x, y);
    // rayures verticales
    ctx.globalAlpha = amount * 0.8; ctx.fillStyle = '#ffffff';
    const s = Math.floor(t * 8);
    for (let i = 0; i < 2; i++) { const x = MC.hash(s, i) % MC.W; if (MC.hash(s, i + 9) % 3 === 0) ctx.fillRect(x, 0, 1.2, MC.H); }
    ctx.restore();
  };
  let vign = null;
  D.vignette = (ctx, amount, color = '0,0,0') => {
    if (amount <= 0) return;
    const g = ctx.createRadialGradient(MC.W / 2, MC.H / 2, MC.H * 0.35, MC.W / 2, MC.H / 2, MC.H * 0.95);
    g.addColorStop(0, 'rgba(' + color + ',0)'); g.addColorStop(1, 'rgba(' + color + ',' + amount + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, MC.W, MC.H);
  };
})();
