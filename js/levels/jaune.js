// Niveau 2 : le pays jaune. Côté positif : le soleil, la chaleur, l'été. Côté négatif : la canicule et l'éblouissement.
'use strict';
MC.LEVELS = MC.LEVELS || {};
(() => {
  const T = MC.T, D = MC.DECOR;
  const POS = {
    ciel1: '#ffcf55', ciel2: '#fff4cf', loin: '#f3c75a', milieu: '#e8b43a', proche: '#d99a20', soleil: '#fff2a0',
    sol: '#c98a1c', solHaut: '#ffd23f', solFonce: '#a86e10', pierre: '#d9a441', pierreJoint: '#a87a20',
    plat: '#fff3b0', platBord: '#e0a020', pique: '#8f8a2a', eau: '#ffd86a', eauSombre: '#a07a20', eauHaut: '#fff',
    lave: '#ff9a1a', laveHaut: '#ffe060', nuage: '#fffbe8', habitant: '#d4a020', peau: '#f3d3a6', chapeauHab: '#b5761a', deco: '#ffe680', ble: '#f2c230',
  };
  const NEG = {
    ciel1: '#fffbe6', ciel2: '#ffffff', loin: '#f6e4ae', milieu: '#efd492', proche: '#e4c276', soleil: '#ffffff',
    sol: '#d8b25e', solHaut: '#f6dc8c', solFonce: '#b8904a', pierre: '#e2c27a', pierreJoint: '#b89650',
    plat: '#f0b93a', platBord: '#b07a18', pique: '#a3913f', eau: '#ffe9a0', eauSombre: '#b89650', eauHaut: '#fff',
    lave: '#ffb030', laveHaut: '#fff0a0', nuage: '#ffffff', habitant: '#c49a3a', peau: '#f0c49a', chapeauHab: '#a8782a', deco: '#f6e6b0', ble: '#e2c477',
  };
  const HERO = { robe: '#e0a81a', robeFonce: '#a87510', chapeau: '#d49a14', etoile: '#ffffff', barbe: '#f7f7f7', peau: '#f1cfa8', nez: '#e8a98a', bottes: '#5a3a1a', baton: '#7a5534', gemme: '#ffe14a' };

  MC.LEVELS.jaune = {
    id: 'jaune', nom: 'Le Pays Jaune', sous: 'La chaleur… puis la brûlure', color: '#ffc61a', note: 79,
    music: 'jaune', bossMusic: 'bossJaune', next: 'rouge', dash: false,
    hero: () => HERO,
    palette: m => MC.palette(POS, NEG, m),
    mood: x => MC.piecewise([[0, 0], [70 * T, 0.08], [100 * T, 0.4], [150 * T, 0.68], [175 * T, 1]], x),

    build() {
      const L = new MC.Level(242, 18), B = MC.builder(L);
      L.style = { herbe: 'touffes', herbeAt: tx => (tx >= 158 ? 'craquele' : 'touffes'), plat: 'lumiere', pique: 'cactus' };
      B.depart(3, 4);
      // Les champs dorés
      B.sol(0, 24, 4);
      B.e('habitant', 8, 4, { kind: 'jaune', humeur: 'pos', dit: 'Quel soleil ! Il fait si bon aujourd\'hui.' });
      B.e('ressort', 14, 4, { kind: 'tournesol' });
      B.planche(16, 10, 3);
      B.e('goutte', 17, 11); B.e('goutte', 18, 11);
      B.sol(24, 30, 5); B.sol(30, 36, 6); B.sol(36, 41, 4);
      B.e('marcheur', 27, 5, { kind: 'scarabee' }); B.e('marcheur', 33, 6, { kind: 'scarabee', dir: 1 });
      // ponts de lumière
      B.planche(43, 5, 2); B.planche(47, 6, 2); B.planche(51, 5, 2);
      B.e('goutte', 47, 9);
      B.sol(55, 82, 4);
      B.e('lanterne', 58, 4);
      B.e('ressort', 63, 4, { kind: 'tournesol' });
      B.planche(65, 10, 4);
      B.e('goutte', 66, 11); B.e('goutte', 67, 11); B.e('goutte', 68, 11);
      B.e('marcheur', 70, 4, { kind: 'scarabee' }); B.e('marcheur', 78, 4, { kind: 'scarabee', dir: 1 });
      B.e('habitant', 74, 4, { kind: 'jaune', humeur: 'pos', dit: 'Les tournesols te font sauter jusqu\'au ciel !' });
      // La canicule : il faut chercher l'ombre
      B.sol(82, 100, 4);
      B.e('panneau', 83, 4, { texte: 'Trop de soleil ! Reste à l\'ombre pour te rafraîchir' });
      B.e('parasol', 88, 4); B.e('parasol', 96, 4);
      B.e('habitant', 92, 4, { kind: 'jaune', humeur: 'neg', dit: 'Pfff… quelle chaleur. Je fonds…' });
      B.e('marcheur', 93, 4, { kind: 'scarabee' });
      B.sol(100, 108, 4); B.bloc(102, 8, 4, 1);
      B.sol(111, 124, 4); B.bloc(113, 8, 3, 1);
      B.e('goutte', 109, 7);
      B.e('nuageOmbre', 118, 13, { l: 4, portee: 3, periode: 8 });
      B.e('lanterne', 120, 4);
      // Rayons brûlants et mirages
      B.sol(124, 140, 4);
      B.planche(125, 7, 3); B.planche(133, 7, 3);
      B.e('rayon', 130, 4, { a0: 1.15, a1: 2.0, periode: 4.5, haut: 12, longueur: 15 });
      B.e('marcheur', 136, 4, { kind: 'scarabee' });
      B.e('lanterne', 137, 4);
      B.e('panneau', 139, 4, { texte: 'Méfie-toi des mirages : ce qui ondule n\'existe pas !' });
      B.planche(141, 5, 2); B.planche(145, 6, 2);
      B.e('mirage', 143, 9, { l: 3 });
      B.e('goutte', 146, 8);
      B.sol(149, 170, 4);
      B.e('habitant', 152, 4, { kind: 'jaune', humeur: 'neg', dit: 'Mes yeux ! Tout est si brillant…' });
      B.e('lanterne', 156, 4);
      B.piques(164, 4, 1);
      // Le désert éblouissant
      B.e('friable', 172, 5, { l: 2, kind: 'sable' }); B.e('friable', 176, 6, { l: 2, kind: 'sable' }); B.e('friable', 180, 5, { l: 2, kind: 'sable' });
      B.e('mirage', 178, 9, { l: 3 });
      B.e('goutte', 176, 8);
      B.sol(184, 200, 4);
      B.piques(187, 4, 1); B.piques(195, 4, 2);
      B.e('rayon', 191, 4, { a0: 1.2, a1: 1.95, periode: 4, haut: 12, longueur: 15 });
      B.e('habitant', 198, 4, { kind: 'jaune', humeur: 'neg', dit: 'De l\'ombre… pitié, un peu d\'ombre…' });
      B.sol(200, 204, 6); B.sol(204, 208, 8);
      B.e('parasol', 206, 8);
      B.sol(208, 242, 4);
      B.e('goutte', 210, 6); B.e('goutte', 211, 6);
      B.e('lanterne', 214, 4);
      // L'arène du Soleil Brûlant
      B.e('arene', 0, 0, { de: 218, a: 242, boss: 'soleil' });
      B.planche(221, 6, 3); B.planche(227, 7, 4); B.planche(236, 6, 3);
      return L;
    },

    setup(G) {
      const rnd = MC.rng(23);
      this.far = Array.from({ length: 12 }, (_, i) => 330 - 60 * (0.5 + 0.5 * Math.sin(i * 1.2)) - rnd() * 30);
      this.dunes = Array.from({ length: 10 }, (_, i) => 360 - 70 * (0.5 + 0.5 * Math.sin(i * 0.9 + 1)) - rnd() * 20);
      this.fields = Array.from({ length: 14 }, (_, i) => 430 - 40 * (0.5 + 0.5 * Math.sin(i * 1.4 + 2)) - rnd() * 15);
      this.mills = D.scatter(rnd, G.level.w * T * 0.25 + 1000, 700, 500, (x) => ({ x, y: 330 }));
      this.wheat = D.scatter(rnd, G.level.w * T * 0.75 + 1000, 26, 30, (x, r) => ({ x, y: 650, h: 30 + r() * 30, ph: r() * 6 }));
      this.flashT = 4; this.pre = 0;
      G.heat = 0;
    },

    sunScreen(G) { return { x: 790 - G.mood * 60, y: 110 + G.mood * 10, r: 50 + G.mood * 85 }; },

    drawBg(ctx, G) {
      const p = G.pal, cam = G.cam, m = G.mood, t = G.time;
      D.sky(ctx, p.ciel1, p.ciel2);
      if (!G.boss) {
        const s = this.sunScreen(G);
        ctx.fillStyle = MC.alpha('#fff6c0', 0.3 + m * 0.3); ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 1.9, 0, 7); ctx.fill();
        ctx.fillStyle = p.soleil; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
      }
      D.drawHills(ctx, this.far, cam.x, 0.08, p.loin, 120, -cam.y * 0.06);
      if (m < 0.9) {
        ctx.globalAlpha = 1 - m / 0.9;
        D.drawLayer(ctx, this.mills, cam.x, cam.y, 0.2, 0.15, (c, it, x, y) => {
          c.fillStyle = p.proche; c.fillRect(x - 10, y - 70, 20, 70);
          c.beginPath(); c.moveTo(x - 14, y - 70); c.lineTo(x, y - 90); c.lineTo(x + 14, y - 70); c.fill();
          c.strokeStyle = p.proche; c.lineWidth = 5;
          for (let i = 0; i < 4; i++) { const a = t * 0.8 + i * Math.PI / 2; c.beginPath(); c.moveTo(x, y - 74); c.lineTo(x + Math.cos(a) * 40, y - 74 + Math.sin(a) * 40); c.stroke(); }
        });
        ctx.globalAlpha = 1;
      }
      if (m > 0.4) { ctx.globalAlpha = MC.clamp((m - 0.4) / 0.4, 0, 1); D.drawHills(ctx, this.dunes, cam.x, 0.18, p.milieu, 170, -cam.y * 0.15); ctx.globalAlpha = 1; }
      D.drawHills(ctx, this.fields, cam.x, 0.3, m > 0.5 ? p.milieu : p.ble, 110, 40 - cam.y * 0.25);
      if (m < 0.75) {
        ctx.strokeStyle = MC.alpha('#e0a41c', 1 - m / 0.75); ctx.lineWidth = 3; ctx.beginPath();
        D.drawLayer(ctx, this.wheat, cam.x, cam.y, 0.7, 0.6, (c, it, x, y) => {
          const sw = Math.sin(t * 1.5 + it.ph) * 5;
          c.moveTo(x, y); c.quadraticCurveTo(x + sw * 0.5, y - it.h * 0.5, x + sw, y - it.h);
        });
        ctx.stroke();
      }
    },

    drawFx(ctx, G) {
      const m = G.mood, t = G.time;
      if (m < 0.5) D.weather.motes(ctx, 40, t, MC.alpha('#fff8c0', 1 - m * 2), 3, -10);
      else D.weather.motes(ctx, 50, t, 'rgba(190,150,80,0.6)', 2, 6);
      if (m > 0.4) { // brume de chaleur
        ctx.strokeStyle = 'rgba(255,255,255,' + (m - 0.4) * 0.25 + ')'; ctx.lineWidth = 2; ctx.beginPath();
        for (let k = 0; k < 6; k++) { const y = 300 + k * 40; for (let x = 0; x <= MC.W; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.03 + t * 3 + k) * 4); ctx.moveTo(0, y + 40); }
        ctx.stroke();
      }
      const glare = m * 0.2 + this.pre * 0.45;
      if (glare > 0) { ctx.fillStyle = 'rgba(255,255,240,' + glare + ')'; ctx.fillRect(0, 0, MC.W, MC.H); }
      D.vignette(ctx, 0.15 + m * 0.25, '255,235,180');
    },

    update(dt, G) {
      const m = G.mood, p = G.player;
      MC.audio.setAmb({ cigales: 0.25 + m * 0.75, vent: 0.15 + m * 0.4 });
      MC.audio.ambTick(m < 0.45 ? 0.5 * (1 - m / 0.45) : 0, 0);
      G.heatOn = m > 0.3 || !!G.boss;
      if (!G.heatOn || p.dead) { G.heat = Math.max(0, G.heat - dt * 0.4); this.pre = 0; return; }
      // d'où vient la lumière ?
      let sx, sy;
      if (G.boss && G.boss.alive) { sx = G.boss.cx; sy = G.boss.cy; }
      else { const s = this.sunScreen(G); sx = G.cam.x + s.x; sy = G.cam.y + s.y - 300; }
      const shade = G.inShadeFrom(sx, sy);
      G.inShade = shade;
      if (shade) G.heat = Math.max(0, G.heat - dt * 0.4);
      else G.addHeat(dt * (G.boss ? 0.05 : 0.03 + (m - 0.3) * 0.22));
      // éblouissements réguliers dans le désert
      if (m > 0.72 && !G.boss) {
        this.flashT -= dt;
        if (this.flashT < 1.2 && this.pre === 0) MC.audio.sfx('charge', { v: 0.7 });
        this.pre = this.flashT < 1.2 ? 1 - this.flashT / 1.2 : 0;
        if (this.flashT <= 0) {
          this.flashT = 6.5; this.pre = 0;
          G.flashScreen('#ffffff', 0.9); MC.audio.sfx('flash', { v: 0.7 });
          if (!shade) G.addHeat(0.4);
        }
      } else this.pre = 0;
    },
  };
})();
