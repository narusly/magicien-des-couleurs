// Outils communs : maths, hasard reproductible, couleurs, petites formes.
'use strict';
const MC = window.MC = {};

MC.W = 960;          // largeur logique de l'écran
MC.H = 540;          // hauteur logique
MC.T = 40;           // taille d'une case
MC.DT = 1 / 60;      // pas de simulation

MC.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
MC.lerp = (a, b, t) => a + (b - a) * t;
MC.smooth = t => { t = MC.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
MC.approach = (v, target, step) => (v < target ? Math.min(v + step, target) : Math.max(v - step, target));
MC.rand = (a, b) => a + Math.random() * (b - a);
MC.pick = arr => arr[(Math.random() * arr.length) | 0];
MC.overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// Générateur pseudo-aléatoire à graine (décors identiques à chaque partie)
MC.rng = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Interpolation par morceaux : pts = [[x, v], ...] triés
MC.piecewise = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      const [x0, v0] = pts[i - 1], [x1, v1] = pts[i];
      return v0 + (v1 - v0) * MC.smooth((x - x0) / (x1 - x0));
    }
  }
  return pts[pts.length - 1][1];
};

// ---------- Couleurs ----------
const hexCache = {};
MC.rgb = h => {
  if (hexCache[h]) return hexCache[h];
  const n = parseInt(h.slice(1), 16);
  return (hexCache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
};
MC.mix = (a, b, t) => {
  const A = MC.rgb(a), B = MC.rgb(b);
  t = MC.clamp(t, 0, 1);
  return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
};
MC.mixHex = (a, b, t) => {
  const A = MC.rgb(a), B = MC.rgb(b);
  t = MC.clamp(t, 0, 1);
  const h = v => Math.round(v).toString(16).padStart(2, '0');
  return '#' + h(A[0] + (B[0] - A[0]) * t) + h(A[1] + (B[1] - A[1]) * t) + h(A[2] + (B[2] - A[2]) * t);
};
MC.alpha = (h, a) => { const c = MC.rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
// Palette : deux jeux de couleurs (côté positif, côté négatif) mélangés selon l'humeur
MC.palette = (pos, neg, t) => {
  const out = {};
  for (const k in pos) out[k] = MC.mixHex(pos[k], neg[k] || pos[k], t);
  return out;
};

// ---------- Formes ----------
MC.roundRect = (ctx, x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
MC.heart = (ctx, x, y, s) => {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.62, x - s * 0.15, y + s * 0.78, x, y + s * 0.95);
  ctx.bezierCurveTo(x + s * 0.15, y + s * 0.78, x + s * 0.5, y + s * 0.62, x + s * 0.5, y + s * 0.35);
  ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.35);
  ctx.closePath();
};
MC.star = (ctx, x, y, r, n = 5, inner = 0.45, rot = -Math.PI / 2) => {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n, rr = i % 2 ? r * inner : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
};
MC.drop = (ctx, x, y, s) => { // goutte (pointe en haut)
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.bezierCurveTo(x + s * 0.2, y - s * 0.55, x + s * 0.62, y - s * 0.1, x + s * 0.62, y + s * 0.25);
  ctx.arc(x, y + s * 0.25, s * 0.62, 0, Math.PI);
  ctx.bezierCurveTo(x - s * 0.62, y - s * 0.1, x - s * 0.2, y - s * 0.55, x, y - s);
  ctx.closePath();
};
MC.text = (ctx, str, x, y, size, color, align = 'center', outline = null, weight = '700') => {
  ctx.font = weight + ' ' + size + 'px "Georgia", "Palatino Linotype", serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) { ctx.lineWidth = Math.max(3, size / 7); ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
};
// Coupe un texte en lignes qui tiennent dans maxW
MC.wrap = (ctx, str, maxW) => {
  const words = str.split(' '), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
};

// Sauvegarde (le jeu marche aussi sans)
MC.save = {
  load() { try { return JSON.parse(localStorage.getItem('magicien-couleurs') || '{}'); } catch (e) { return {}; } },
  write(d) { try { localStorage.setItem('magicien-couleurs', JSON.stringify(d)); } catch (e) { /* rien */ } },
};

MC.params = new URLSearchParams(location.search);
