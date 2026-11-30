// Pages de conte entre les niveaux (texte original, d'après l'idée de l'album d'Arnold Lobel).
'use strict';
(() => {
  // ---------- Illustrations ----------
  const I = {};
  const ground = (ctx, x, y, w, h, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.72); ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.6, x + w * 0.55, y + h * 0.7); ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.78, x + w, y + h * 0.66); ctx.lineTo(x + w, y + h); ctx.fill(); };
  const houses = (ctx, x, y, w, h, cols, n = 5) => {
    for (let i = 0; i < n; i++) {
      const c = cols[i % cols.length], hx = x + w * 0.1 + i * (w * 0.8 / n), hw = 46 + (i % 2) * 14, hh = 40 + ((i * 7) % 3) * 10;
      MC.DECOR.house(ctx, hx, y + h * 0.76, hw, hh, c[0], c[1], c[2], i % 2);
    }
  };
  I.village = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#cfcfcf', '#b9b9b9');
    ctx.fillStyle = '#e6e6e6'; ctx.beginPath(); ctx.arc(x + w * 0.8, y + 60, 30, 0, 7); ctx.fill();
    MC.DECOR.cloud(ctx, x + w * 0.25 + Math.sin(t * 0.3) * 10, y + 60, 0.8, '#dedede');
    ground(ctx, x, y, w, h, '#8f8f8f');
    houses(ctx, x, y, w, h, [['#a3a3a3', '#6d6d6d', '#5a5a5a'], ['#b0b0b0', '#777', '#5a5a5a']]);
  };
  I.baille = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#c4c4c4', '#aaaaaa');
    ground(ctx, x, y, w, h, '#888');
    const cx = x + w / 2, by = y + h * 0.82;
    ctx.fillStyle = '#777'; ctx.beginPath(); ctx.moveTo(cx - 40, by); ctx.quadraticCurveTo(cx - 46, by - 80, cx - 20, by - 100); ctx.lineTo(cx + 20, by - 100); ctx.quadraticCurveTo(cx + 46, by - 80, cx + 40, by); ctx.fill();
    ctx.fillStyle = '#cfcfcf'; ctx.beginPath(); ctx.arc(cx, by - 128, 34, 0, 7); ctx.fill();
    const yawn = 8 + Math.abs(Math.sin(t * 0.8)) * 10;
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.ellipse(cx, by - 114, 10, yawn, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 18, by - 136); ctx.lineTo(cx - 6, by - 134); ctx.moveTo(cx + 6, by - 134); ctx.lineTo(cx + 18, by - 136); ctx.stroke();
    for (let i = 0; i < 3; i++) MC.text(ctx, 'z', cx + 50 + i * 18, by - 150 - i * 18 - (t * 10) % 10, 18 + i * 6, '#555');
  };
  I.tour = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#bdbdbd', '#a2a2a2');
    ground(ctx, x, y, w, h, '#7e7e7e');
    const cx = x + w * 0.62, by = y + h * 0.74;
    ctx.fillStyle = '#6e6e6e'; ctx.fillRect(cx - 34, by - 120, 68, 120);
    ctx.fillStyle = '#4d4d4d'; ctx.beginPath(); ctx.moveTo(cx - 48, by - 118); ctx.lineTo(cx, by - 178); ctx.lineTo(cx + 48, by - 118); ctx.fill();
    ctx.fillStyle = '#e8e8e8'; MC.roundRect(ctx, cx - 14, by - 98, 28, 34, 14); ctx.fill();
    ctx.fillStyle = '#4d4d4d'; MC.star(ctx, cx, by - 182, 9); ctx.fill();
    // le magicien à la fenêtre, avec une étincelle d'idée
    ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(cx, by - 74, 7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 8, by - 78); ctx.lineTo(cx, by - 96); ctx.lineTo(cx + 8, by - 78); ctx.fill();
    const a = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; MC.star(ctx, cx + 30, by - 120, 10 + a * 4); ctx.fill();
  };
  I.chaudron = (col, burst) => (ctx, x, y, w, h, t) => {
    ctx.fillStyle = '#2a2420'; ctx.fillRect(x, y, w, h);
    const cx = x + w / 2, by = y + h * 0.9;
    if (burst) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + t * 0.2;
        ctx.fillStyle = MC.alpha(col, i % 2 ? 0.25 : 0.45);
        ctx.beginPath(); ctx.moveTo(cx, by - 100); ctx.lineTo(cx + Math.cos(a) * 600, by - 100 + Math.sin(a) * 600); ctx.lineTo(cx + Math.cos(a + 0.2) * 600, by - 100 + Math.sin(a + 0.2) * 600); ctx.fill();
      }
    }
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#ff9a3a' : '#ffd04a'; ctx.beginPath(); ctx.moveTo(cx - 60 + i * 30, by); ctx.quadraticCurveTo(cx - 50 + i * 30, by - 40 - Math.sin(t * 8 + i) * 10, cx - 40 + i * 30, by); ctx.fill(); }
    ctx.fillStyle = '#1a1614'; ctx.beginPath(); ctx.ellipse(cx, by - 70, 90, 62, 0, 0, Math.PI); ctx.fill();
    ctx.fillRect(cx - 95, by - 82, 190, 14);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, by - 80, 84, 12, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const ph = (t * 0.7 + i / 7) % 1;
      ctx.fillStyle = MC.alpha(col, 1 - ph); ctx.beginPath(); ctx.arc(cx - 60 + ((i * 37) % 120), by - 86 - ph * 90, 6 + i % 3 * 3, 0, 7); ctx.fill();
    }
  };
  I.pluie = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#2c3e5c', '#4b5d78');
    ground(ctx, x, y, w, h, '#1f2f4a');
    houses(ctx, x, y, w, h, [['#3b5378', '#26395a', '#7fa6d8']]);
    MC.DECOR.cloud(ctx, x + w * 0.5, y + 60, 1.4, '#3d5378');
    MC.DECOR.weather.rain(ctx, 120, t, 'rgba(160,200,255,0.6)');
  };
  I.soleil = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#fff7d8', '#fffef4');
    ctx.fillStyle = 'rgba(255,220,80,0.35)'; ctx.beginPath(); ctx.arc(x + w / 2, y + 90, 130 + Math.sin(t * 2) * 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffcf2a'; ctx.beginPath(); ctx.arc(x + w / 2, y + 90, 80, 0, 7); ctx.fill();
    ground(ctx, x, y, w, h, '#e7c16a');
    ctx.strokeStyle = '#b8903a'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const sx = x + 40 + i * 60; ctx.beginPath(); ctx.moveTo(sx, y + h * 0.85); ctx.lineTo(sx + 12, y + h * 0.92); ctx.lineTo(sx + 4, y + h); ctx.stroke(); }
  };
  I.colere = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#4a0c06', '#a8240f');
    ground(ctx, x, y, w, h, '#2a0805');
    const cx = x + w / 2, by = y + h * 0.84, j = Math.sin(t * 20) * 2;
    ctx.fillStyle = '#c0261b';
    ctx.beginPath(); ctx.ellipse(cx - 10 + j, by - 50, 80, 40, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 70 + j, by - 64, 34, 32, 0.2, 0, 7); ctx.fill();
    ctx.fillRect(cx - 70, by - 30, 16, 30); ctx.fillRect(cx - 40, by - 30, 16, 30); ctx.fillRect(cx + 20, by - 30, 16, 30); ctx.fillRect(cx + 45, by - 30, 16, 30);
    ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + 58, by - 92); ctx.quadraticCurveTo(cx + 44, by - 126, cx + 26, by - 118); ctx.moveTo(cx + 82, by - 92); ctx.quadraticCurveTo(cx + 98, by - 126, cx + 114, by - 114); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(230,230,230,' + (0.6 - i * 0.18) + ')'; ctx.beginPath(); ctx.arc(cx + 112 + i * 18 + (t * 30) % 18, by - 56 - i * 6, 8 + i * 4, 0, 7); ctx.fill(); }
  };
  I.melange = (ctx, x, y, w, h, t) => {
    ctx.fillStyle = '#f6efdc'; ctx.fillRect(x, y, w, h);
    const cx = x + w / 2, cy = y + h / 2 + 10, r = 78, d = 46 + Math.sin(t) * 4;
    const P = [[cx, cy - d * 0.9, '#2f6fe0'], [cx - d, cy + d * 0.6, '#ffd21f'], [cx + d, cy + d * 0.6, '#e8322b']];
    ctx.globalCompositeOperation = 'multiply';
    P.forEach(([px, py, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); });
    ctx.globalCompositeOperation = 'source-over';
  };
  I.arcenciel = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#9fd8ff', '#fff3d6');
    const cols = ['#e8322b', '#ff8c1a', '#ffd21f', '#3cb44b', '#2f6fe0', '#7b3fb8'];
    cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.9, 220 - i * 12, Math.PI, 0); ctx.stroke(); });
    ground(ctx, x, y, w, h, '#4caf50');
    houses(ctx, x, y, w, h, [['#ffcf2a', '#e8322b', '#2f6fe0'], ['#7b3fb8', '#ff8c1a', '#fff'], ['#3cb44b', '#2f6fe0', '#ffd21f'], ['#e8322b', '#7b3fb8', '#fff3a0']]);
  };

  // Deux couleurs versées dans le chaudron donnent la troisième
  I.versement = (c1, c2, res) => (ctx, x, y, w, h, t) => {
    I.chaudron(res, true)(ctx, x, y, w, h, t);
    const cx = x + w / 2, top = y + 20;
    [[c1, -70], [c2, 70]].forEach(([c, dx], i) => {
      ctx.save(); ctx.translate(cx + dx, top + 30); ctx.rotate(dx > 0 ? -0.6 : 0.6);
      ctx.fillStyle = '#e9dfc8'; MC.roundRect(ctx, -16, -26, 32, 40, 6); ctx.fill();
      ctx.fillStyle = c; ctx.fillRect(-13, -6, 26, 18);
      ctx.restore();
      for (let k = 0; k < 4; k++) { const ph = (t * 1.2 + k / 4 + i * 0.5) % 1; ctx.fillStyle = c; MC.drop(ctx, cx + dx * (1 - ph * 0.85), top + 50 + ph * 110, 7); ctx.fill(); }
    });
  };
  I.ronces = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#3a4a22', '#6a7a3a');
    ground(ctx, x, y, w, h, '#2e3a18');
    houses(ctx, x, y, w, h, [['#4a6a2a', '#2e4a1a', '#8aaa4a']]);
    ctx.strokeStyle = '#2a4a12'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const bx = x + 30 + i * (w / 14); ctx.beginPath(); ctx.moveTo(bx, y + h); ctx.bezierCurveTo(bx + 40, y + h * 0.6, bx - 30, y + h * 0.4, bx + Math.sin(t + i) * 20, y + h * (0.15 + (i % 3) * 0.1)); ctx.stroke(); }
  };
  I.fete = (ctx, x, y, w, h, t) => {
    MC.DECOR.sky(ctx, '#5a1a3a', '#ff7a2a');
    ground(ctx, x, y, w, h, '#7a2a10');
    ctx.save(); ctx.translate(x + w / 2, y + h * 0.55); ctx.rotate(Math.sin(t * 2) * 0.12);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#ffd166' : '#ff4f6a'; ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(-90 + i * 30, 40); ctx.lineTo(-60 + i * 30, 40); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 5; i++) { const bx = x + 80 + i * 150, by = y + 60 + (i % 2) * 30, r = 20 + ((t * 40 + i * 13) % 40); ctx.strokeStyle = ['#ffd166', '#7bd3ff', '#ff4f8b', '#7ddc6a', '#fff'][i]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.stroke(); }
  };
  I.cauchemar = (ctx, x, y, w, h, t) => {
    ctx.fillStyle = '#0a0414'; ctx.fillRect(x, y, w, h);
    ground(ctx, x, y, w, h, '#1a0a2a');
    for (let i = 0; i < 9; i++) { const ex = x + 60 + (i * 83) % (w - 100), ey = y + 40 + (i * 47) % (h * 0.5), b = Math.sin(t * 1.3 + i * 2) > 0.95 ? 0.2 : 1; ctx.fillStyle = '#e070ff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ex + s * 9, ey, 4, 5 * b, 0, 0, 7); ctx.fill(); } }
    ctx.fillStyle = 'rgba(255,240,200,0.8)'; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.78, 10, 0, 7); ctx.fill();
  };
  I.palette = (ctx, x, y, w, h, t) => {
    ctx.fillStyle = '#f6efdc'; ctx.fillRect(x, y, w, h);
    const cols = ['#2f6fe0', '#ffd21f', '#e8322b', '#3cc84b', '#ff8c1a', '#9b4fe0'];
    cols.forEach((c, i) => { const a = i / 6 * Math.PI * 2 + t * 0.3, r = 80; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + w / 2 + Math.cos(a) * r, y + h / 2 + Math.sin(a) * r * 0.75, 34, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#ffffff'; MC.star(ctx, x + w / 2, y + h / 2, 26); ctx.fill();
  };

  MC.STORY = {
    intro: [
      { texte: "Il y a très, très longtemps, le monde n'avait pas de couleurs.", dessin: I.village },
      { texte: "Le ciel était gris, l'herbe était grise, les maisons étaient grises… et les gens trouvaient le temps bien long.", dessin: I.baille },
      { texte: "Tout au bout du village, dans une haute tour, vivait un vieux magicien. Un matin, il eut une idée.", dessin: I.tour },
    ],
    bleu: [
      { texte: "Il versa dans son chaudron un morceau de ciel, une goutte de mer et une pincée de rêve.", dessin: I.chaudron('#9a9a9a', false) },
      { texte: "Pouf ! Une couleur venait de naître : le bleu. Ravi, le magicien en mit partout.", dessin: I.chaudron('#3a7bff', true) },
    ],
    jaune: [
      { texte: "Mais tant de bleu rendit le monde triste. Si triste que le ciel lui-même se mit à pleurer.", dessin: I.pluie },
      { texte: "Pour réchauffer les cœurs, le magicien inventa une nouvelle couleur, chaude comme le soleil : le jaune.", dessin: I.chaudron('#ffd21f', true) },
    ],
    rouge: [
      { texte: "Hélas, tant de jaune finit par brûler les yeux et dessécher la terre.", dessin: I.soleil },
      { texte: "Alors le magicien créa une couleur pleine d'élan et de passion : le rouge.", dessin: I.chaudron('#e8322b', true) },
    ],
    vert: [
      { texte: "Mais tant de rouge mit tout le monde en colère.", dessin: I.colere },
      { texte: "Le magicien regarda ses pots presque vides. Et s'il mélangeait les couleurs ? Il versa un peu de bleu dans le jaune… et le vert apparut !", dessin: I.versement('#2f6fe0', '#ffd21f', '#3cc84b') },
    ],
    orange: [
      { texte: "Hélas, tant de vert fit tout pousser de travers : les plantes envahirent tout, et chacun devint jaloux des feuilles du voisin.", dessin: I.ronces },
      { texte: "Le magicien mélangea alors le jaune et le rouge. Voici l'orange, la couleur de la fête !", dessin: I.versement('#ffd21f', '#e8322b', '#ff8c1a') },
    ],
    violet: [
      { texte: "Mais tant d'orange mit le monde dans une telle agitation que plus personne ne pouvait s'arrêter… ni dormir.", dessin: I.fete },
      { texte: "Pour apaiser tout le monde, le magicien mêla le rouge et le bleu. Le violet, couleur des rêves, enveloppa le pays.", dessin: I.versement('#e8322b', '#2f6fe0', '#9b4fe0') },
    ],
    fin: [
      { texte: "Mais tant de violet changea les beaux rêves en cauchemars.", dessin: I.cauchemar },
      { texte: "Le magicien comprit enfin : une couleur toute seule finit toujours par prendre trop de place.", dessin: I.melange },
      { texte: "Alors il les laissa vivre toutes ensemble : le bleu, le jaune, le rouge, le vert, l'orange et le violet.", dessin: I.palette },
      { texte: "Depuis ce jour, le monde a toutes les couleurs. Aucune ne prend toute la place, et chacune est belle à sa façon.", dessin: I.arcenciel },
    ],
  };

  class Story {
    constructor(pages, onDone) { this.pages = pages; this.i = 0; this.chars = 0; this.t = 0; this.onDone = onDone; this.fade = 0; this.leaving = false; }
    update(dt) {
      this.t += dt;
      const p = this.pages[this.i];
      this.chars = Math.min(p.texte.length, this.chars + dt * 42);
      this.fade = Math.min(1, this.fade + dt * 3);
      const I2 = MC.input;
      if (I2.pressed('confirm') || I2.pressed('jump') || I2.pressed('fire')) {
        if (this.chars < p.texte.length) this.chars = p.texte.length;
        else {
          MC.audio.sfx('page');
          if (this.i < this.pages.length - 1) { this.i++; this.chars = 0; this.fade = 0; }
          else if (!this.leaving) { this.leaving = true; this.onDone(); }
        }
      }
      if (I2.pressed('back') && !this.leaving) { this.leaving = true; this.onDone(); }
    }
    draw(ctx) {
      const p = this.pages[this.i];
      ctx.fillStyle = '#1b1712'; ctx.fillRect(0, 0, MC.W, MC.H);
      const pw = 820, ph = 480, px = (MC.W - pw) / 2, py = (MC.H - ph) / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; MC.roundRect(ctx, px + 8, py + 10, pw, ph, 14); ctx.fill();
      ctx.fillStyle = '#f3ead2'; MC.roundRect(ctx, px, py, pw, ph, 14); ctx.fill();
      ctx.strokeStyle = '#c9b98f'; ctx.lineWidth = 2; MC.roundRect(ctx, px + 10, py + 10, pw - 20, ph - 20, 10); ctx.stroke();
      // illustration
      const ix = px + 40, iy = py + 30, iw = pw - 80, ih = 270;
      ctx.save(); ctx.globalAlpha = this.fade;
      MC.roundRect(ctx, ix, iy, iw, ih, 10); ctx.clip();
      p.dessin(ctx, ix, iy, iw, ih, this.t);
      ctx.restore();
      ctx.strokeStyle = '#7d6a48'; ctx.lineWidth = 3; MC.roundRect(ctx, ix, iy, iw, ih, 10); ctx.stroke();
      // texte
      ctx.font = '400 25px Georgia, "Palatino Linotype", serif';
      const lines = MC.wrap(ctx, p.texte, iw - 20);
      let shown = Math.floor(this.chars);
      ctx.fillStyle = '#3a2f22'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      lines.forEach((ln, k) => {
        const part = ln.slice(0, Math.max(0, shown));
        shown -= ln.length + 1;
        ctx.fillText(part, ix + 10, iy + ih + 42 + k * 34);
      });
      // indication
      if (this.chars >= p.texte.length) {
        const a = 0.6 + 0.4 * Math.sin(this.t * 4);
        ctx.globalAlpha = a;
        const w = MC.input.glyph(ctx, 'confirm', px + pw - 150, py + ph - 34, 26);
        MC.text(ctx, 'suite', px + pw - 150 + w + 34, py + ph - 33, 18, '#5a4a32', 'center', null, '400');
        ctx.globalAlpha = 1;
      }
      // numéro de page
      MC.text(ctx, '~ ' + (this.i + 1) + ' ~', MC.W / 2, py + ph - 22, 15, '#9a8763', 'center', null, '400');
    }
  }
  MC.Story = Story;
  MC.ILLUS = I;
})();
