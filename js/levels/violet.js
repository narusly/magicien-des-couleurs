// Niveau 6 : le pays violet (rouge + bleu). Côté positif : le rêve, la magie, la légèreté. Côté négatif : le cauchemar et le noir.
'use strict';
MC.LEVELS = MC.LEVELS || {};
(() => {
  const T = MC.T, D = MC.DECOR;
  const POS = {
    ciel1: '#2a1a5e', ciel2: '#8a6ac8', loin: '#5a3f9a', milieu: '#7a5ab8', proche: '#4a2f80', soleil: '#fff6d8',
    sol: '#5a3a9a', solHaut: '#b48cff', solFonce: '#432a78', pierre: '#6a4aa8', pierreJoint: '#432a78',
    plat: '#e9dcff', platBord: '#a888e0', pique: '#2a1a4a', eau: '#9a7ad8', eauSombre: '#3a2a6a', eauHaut: '#fff',
    lave: '#333', laveHaut: '#444', habitant: '#8a6ac8', peau: '#f0d6c0', chapeauHab: '#4a2f80', deco: '#ffe6a0', ennemi: '#7b3fb8',
  };
  const NEG = {
    ciel1: '#05010c', ciel2: '#1e0a30', loin: '#140824', milieu: '#1c0c30', proche: '#10061c', soleil: '#3a2a5a',
    sol: '#2a1446', solHaut: '#7a4ac0', solFonce: '#180a2a', pierre: '#34195a', pierreJoint: '#180a2a',
    plat: '#8a6ab8', platBord: '#4a2a7a', pique: '#0a0414', eau: '#3a2a5a', eauSombre: '#140a24', eauHaut: '#7a6a9a',
    lave: '#333', laveHaut: '#444', habitant: '#4a2f6a', peau: '#b8a8b8', chapeauHab: '#1e0a30', deco: '#6a5a8a', ennemi: '#4a1a7a',
  };
  const HERO = { robe: '#7b3fb8', robeFonce: '#4e2480', chapeau: '#6a32a8', etoile: '#ffe27a', barbe: '#f7f7f7', peau: '#f1cfa8', nez: '#e8a98a', bottes: '#2a1a20', baton: '#7a5534', gemme: '#e0a8ff' };

  MC.LEVELS.violet = {
    id: 'violet', nom: 'Le Pays Violet', sous: 'Le rêve… puis le cauchemar', color: '#b36bff', note: 65,
    music: 'violet', bossMusic: 'bossViolet', next: null, dash: true,
    hero: () => HERO,
    palette: m => MC.palette(POS, NEG, m),
    mood: x => MC.piecewise([[0, 0], [84 * T, 0.06], [120 * T, 0.42], [160 * T, 0.72], [170 * T, 1]], x),
    lowGrav: x => x < 100 * T,

    build() {
      const L = new MC.Level(242, 20), B = MC.builder(L);
      L.style = { herbe: 'touffes', plat: 'nuage', pique: 'ronces' };
      B.depart(3, 4);
      // Le pays des songes (gravité légère)
      B.sol(0, 48, 4);
      B.e('habitant', 8, 4, { kind: 'violet', humeur: 'pos', dit: 'Chut… ici, tout le monde rêve. Les sauts sont si légers !' });
      B.e('panneau', 11, 4, { texte: 'Dans le rêve, tu flottes : tes sauts vont plus haut' });
      B.bloc(16, 7, 4, 1); B.bloc(22, 10, 4, 1); B.bloc(29, 8, 4, 1);
      B.e('goutte', 17, 8); B.e('goutte', 24, 11); B.e('goutte', 30, 9);
      // marcher au plafond
      B.e('panneau', 38, 4, { texte: 'Les anneaux d\'étoiles inversent la gravité !' });
      B.bloc(40, 16, 20, 2);
      B.e('anneau', 44, 4);
      B.sol(56, 70, 4);
      B.e('anneau', 58, 15);
      B.e('goutte', 50, 15); B.e('goutte', 53, 15);
      // moutons volants
      B.e('plateforme', 71, 6, { l: 2, dx: 6, periode: 5, kind: 'mouton' });
      B.e('goutte', 75, 9);
      B.sol(80, 108, 4);
      B.e('lanterne', 84, 4);
      B.e('habitant', 90, 4, { kind: 'violet', humeur: 'pos', dit: 'Compte les moutons… un, deux, trois… zzz…' });
      // Le rêve se trouble
      B.e('panneau', 97, 4, { texte: 'Le rêve devient lourd… et la nuit tombe' });
      B.bloc(100, 13, 20, 2);
      B.e('anneau', 105, 4);
      B.e('mainOmbre', 102, 4, { periode: 3 });
      B.e('ombre', 112, 6, { haut: 2 });
      B.sol(116, 134, 4);
      B.e('anneau', 118, 12);
      B.e('goutte', 111, 12);
      B.e('lanterne', 122, 4);
      B.e('habitant', 126, 4, { kind: 'violet', humeur: 'neg', dit: 'J\'ai peur du noir… et le noir est partout.' });
      B.e('plateforme', 135, 6, { l: 2, dx: 4, periode: 4.5, kind: 'mouton' });
      B.sol(142, 170, 4);
      B.e('mainOmbre', 146, 4, { periode: 2.8 }); B.e('mainOmbre', 151, 4, { periode: 2.8, phase: 0.5 });
      B.e('ombre', 148, 4, { haut: 3 }); B.e('ombre', 158, 4, { haut: 2 });
      B.e('habitant', 155, 4, { kind: 'violet', humeur: 'neg', dit: 'Ce n\'est qu\'un mauvais rêve… n\'est-ce pas ?' });
      B.e('goutte', 138, 9);
      B.e('lanterne', 163, 4);
      // Le cauchemar : le gouffre, le plafond, les ombres
      B.bloc(166, 16, 15, 3);
      B.e('anneau', 168, 4);
      B.e('ombre', 176, 10, { haut: 1 });
      B.e('anneau', 180, 15);
      B.sol(179, 187, 7);
      B.e('anneau', 188, 8);
      B.bloc(187, 16, 14, 3);
      B.e('ombre', 193, 10, { haut: 1 });
      B.e('anneau', 199, 15);
      B.e('goutte', 173, 15); B.e('goutte', 183, 7); B.e('goutte', 195, 15);
      B.sol(198, 242, 4);
      B.e('lanterne', 203, 4);
      B.e('habitant', 206, 4, { kind: 'violet', humeur: 'neg', dit: 'Les ombres… elles me regardent…' });
      B.e('mainOmbre', 209, 4, { periode: 2.5 });
      B.e('lanterne', 213, 4);
      // L'arène du Cauchemar
      B.e('panneau', 215, 4, { texte: 'Le Cauchemar se cache dans le noir : allume les trois lampes avec tes sorts !' });
      B.e('arene', 0, 0, { de: 218, a: 242, boss: 'cauchemar' });
      return L;
    },

    setup(G) {
      const rnd = MC.rng(67);
      this.stars = Array.from({ length: 90 }, () => ({ x: rnd() * MC.W, y: rnd() * MC.H * 0.7, s: 0.6 + rnd() * 1.6, ph: rnd() * 6 }));
      this.isles = D.scatter(rnd, G.level.w * T * 0.15 + 1000, 240, 200, (x, r) => ({ x, y: 120 + r() * 160, w: 60 + r() * 80 }));
      this.hills = Array.from({ length: 14 }, (_, i) => 420 - 50 * (0.5 + 0.5 * Math.sin(i * 1.3)) - rnd() * 25);
      this.trees = D.scatter(rnd, G.level.w * T * 0.6 + 1000, 160, 180, (x, r) => ({ x, y: 690, s: 0.8 + r() * 0.6, ph: r() * 6 }));
      this.shoot = 0;
      if (!this.dark) { this.dark = document.createElement('canvas'); this.dark.width = MC.W; this.dark.height = MC.H; }
    },

    drawBg(ctx, G) {
      const p = G.pal, cam = G.cam, m = G.mood, t = G.time;
      D.sky(ctx, p.ciel1, p.ciel2);
      for (const s of this.stars) { ctx.fillStyle = 'rgba(255,250,230,' + (0.4 + 0.4 * Math.sin(t * 2 + s.ph)) * (1 - m * 0.7) + ')'; ctx.fillRect(s.x, s.y, s.s, s.s); }
      if (m < 0.8) { // lune
        const a = 1 - m / 0.8;
        ctx.fillStyle = MC.alpha('#fff6d8', 0.15 * a); ctx.beginPath(); ctx.arc(760, 110, 80, 0, 7); ctx.fill();
        ctx.fillStyle = MC.alpha('#fff6d8', a); ctx.beginPath(); ctx.arc(760, 110, 44, 0, 7); ctx.fill();
        ctx.fillStyle = p.ciel1; ctx.beginPath(); ctx.arc(778, 98, 40, 0, 7); ctx.fill();
      }
      this.shoot -= 1 / 60;
      if (m < 0.5 && this.shoot < -1) this.shoot = MC.rand(2, 5);
      if (this.shoot > 0 && this.shoot < 0.6) { const k = 1 - this.shoot / 0.6; ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(200 + k * 400, 60 + k * 120); ctx.lineTo(170 + k * 400, 45 + k * 120); ctx.stroke(); }
      D.drawLayer(ctx, this.isles, cam.x, cam.y, 0.12, 0.05, (c, it, x, y) => {
        c.fillStyle = p.loin; c.beginPath(); c.ellipse(x, y, it.w / 2, 12, 0, 0, 7); c.fill();
        c.beginPath(); c.moveTo(x - it.w / 2, y); c.quadraticCurveTo(x, y + it.w * 0.8, x + it.w / 2, y); c.fill();
      });
      D.drawHills(ctx, this.hills, cam.x, 0.3, p.milieu, 120, 40 - cam.y * 0.25);
      D.drawLayer(ctx, this.trees, cam.x, cam.y, 0.6, 0.6, (c, it, x, y) => {
        c.strokeStyle = p.proche; c.lineWidth = 7 * it.s; c.lineCap = 'round';
        const bend = 10 + m * 30;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(it.ph) * bend, y - 50 * it.s, x + Math.sin(it.ph + t * 0.3) * bend, y - 90 * it.s); c.stroke();
        c.lineWidth = 3 * it.s;
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + Math.sin(it.ph) * bend * 0.6, y - 60 * it.s); c.quadraticCurveTo(x + s * 30 * it.s, y - 80 * it.s, x + s * (40 + m * 20) * it.s, y - (70 + m * 30) * it.s); c.stroke(); }
        if (m < 0.6) { c.fillStyle = MC.alpha('#e9c8ff', 0.7 * (1 - m / 0.6)); c.beginPath(); c.arc(x + Math.sin(it.ph + t * 0.3) * bend, y - 96 * it.s, 14 * it.s, 0, 7); c.fill(); }
      });
    },

    drawFx(ctx, G) {
      const m = G.mood, t = G.time, p = G.player, cam = G.cam;
      if (m < 0.5) D.weather.motes(ctx, 40, t, MC.alpha('#fff2c0', 1 - m * 2), 2, -8);
      // L'obscurité : seules la lueur du bâton et les lumières percent le noir
      const dark = MC.smooth((m - 0.3) / 0.4) * 0.94;
      G.darkness = dark;
      if (dark > 0.01) {
        const c = this.dark, g = c.getContext('2d');
        g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, MC.W, MC.H);
        g.fillStyle = 'rgba(6,0,14,' + dark + ')'; g.fillRect(0, 0, MC.W, MC.H);
        g.globalCompositeOperation = 'destination-out';
        const hole = (x, y, r) => { const gr = g.createRadialGradient(x, y, r * 0.3, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
        const R = MC.lerp(560, 165, MC.smooth((m - 0.35) / 0.55)) * (1 + Math.sin(t * 9) * 0.02);
        if (!p.dead) hole(p.cx - cam.x, p.cy - cam.y - 8, R);
        for (const e of G.ents) {
          if (!e.alive) continue;
          let r = e.light || 0;
          if (e instanceof MC.ENT.orbe) r = 95;
          else if (e instanceof MC.ENT.lanterne && e.on) r = 120;
          if (r > 0) { const x = e.cx - cam.x, y = e.cy - cam.y; if (x > -r && x < MC.W + r && y > -r && y < MC.H + r) hole(x, y, r); }
        }
        ctx.drawImage(c, 0, 0);
      }
      if (m > 0.6) D.vignette(ctx, (m - 0.6) * 0.6, '40,0,60');
    },

    update(dt, G) {
      const m = G.mood;
      MC.audio.setAmb({ vent: 0.1 + m * 0.45 });
      MC.audio.ambTick(0, 0);
    },
  };
})();
