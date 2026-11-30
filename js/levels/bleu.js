// Niveau 1 : le pays bleu. Côté positif : le calme, la mer, le ciel. Côté négatif : la tristesse, la pluie, le déluge.
'use strict';
MC.LEVELS = MC.LEVELS || {};
(() => {
  const T = MC.T, D = MC.DECOR, TILE = MC.TILE;
  const POS = {
    ciel1: '#79c3ff', ciel2: '#e2f4ff', mer: '#3d8fe0', merClair: '#bfe4ff', loin: '#86b8ea', milieu: '#4f8fd6', proche: '#3a76c4', soleil: '#fffbe0',
    sol: '#2f62b3', solHaut: '#62a8f5', solFonce: '#25519a', pierre: '#3f6fb8', pierreJoint: '#2b5294',
    plat: '#f4f9ff', platBord: '#cfe2f7', pique: '#1f3f7a', eau: '#4aa3ff', eauSombre: '#1c2f5c', eauHaut: '#e0f1ff',
    lave: '#333', laveHaut: '#444', ennemi: '#3a78e0', fleur: '#6b9cff', nuage: '#ffffff', nuageSombre: '#4a5a78', larme: '#7fb8ff',
    habitant: '#5b86c9', peau: '#f0d3b5', chapeauHab: '#2c4f8f', brume: '#2a3a5a',
  };
  const NEG = {
    ciel1: '#1b2640', ciel2: '#3a4a66', mer: '#1c2c48', merClair: '#3e5574', loin: '#2c3a55', milieu: '#24324b', proche: '#1d2a40', soleil: '#46546c',
    sol: '#22314f', solHaut: '#3a527a', solFonce: '#1a263f', pierre: '#2b3a58', pierreJoint: '#1d2944',
    plat: '#6d7a92', platBord: '#4a566d', pique: '#101a30', eau: '#2a4a7a', eauSombre: '#101c36', eauHaut: '#6a83aa',
    lave: '#333', laveHaut: '#444', ennemi: '#2a56a8', fleur: '#34508a', nuage: '#5c6a84', nuageSombre: '#33415b', larme: '#8fb6ea',
    habitant: '#3d5276', peau: '#c9b8a6', chapeauHab: '#1f2f4f', brume: '#2a3a5a',
  };
  const HERO = { robe: '#2f62c8', robeFonce: '#1d3c86', chapeau: '#2a54b0', etoile: '#ffe27a', barbe: '#f7f7f7', peau: '#f1cfa8', nez: '#e8a98a', bottes: '#3a2a20', baton: '#7a5534', gemme: '#5fb0ff' };

  MC.LEVELS.bleu = {
    id: 'bleu', nom: 'Le Pays Bleu', sous: 'Le calme… puis la tristesse', color: '#3a8bff', note: 74,
    music: 'bleu', bossMusic: 'bossBleu', next: 'jaune', dash: false,
    hero: () => HERO,
    palette: m => MC.palette(POS, NEG, m),
    mood: x => MC.piecewise([[0, 0], [62 * T, 0.05], [100 * T, 0.42], [150 * T, 0.72], [175 * T, 1]], x),
    slippery: x => (x > 120 * T && x < 172 * T ? 0.45 : 1),

    build() {
      const L = new MC.Level(240, 20), B = MC.builder(L);
      L.style = { herbe: 'touffes', plat: 'nuage', pique: 'oursins' };
      B.depart(3, 4);
      // Le rivage
      B.sol(0, 20, 4);
      B.e('habitant', 8, 4, { kind: 'bleu', humeur: 'pos', dit: 'Quel beau bleu ! Le ciel, la mer… tout est si calme.' });
      B.e('panneau', 16, 4, { texte: 'Dans l\'eau, appuie sur {jump} pour nager' });
      // bassin
      B.sol(20, 34, 1); B.eau(20, 34, 4);
      B.e('goutte', 24, 2); B.e('goutte', 27, 1); B.e('goutte', 30, 2);
      B.sol(34, 46, 4);
      B.e('ressort', 37, 4, { kind: 'clochette' });
      B.planche(39, 8, 3); B.planche(44, 10, 3);
      B.e('goutte', 40, 9); B.e('goutte', 45, 11); B.e('goutte', 46, 11);
      B.sol(46, 52, 4);
      B.e('plateforme', 53, 6, { l: 3, dx: 4, periode: 4.5, kind: 'nuage' });
      B.e('goutte', 56, 9);
      B.sol(60, 66, 4);
      B.e('lanterne', 62, 4);
      // bassin aux méduses
      B.sol(66, 80, 1); B.eau(66, 80, 4);
      B.e('meduse', 70, 2, { amp: 30 }); B.e('meduse', 75, 1.5, { amp: 24 });
      B.e('goutte', 68, 2); B.e('goutte', 73, 1); B.e('goutte', 78, 2);
      B.e('habitant', 64, 4, { kind: 'bleu', humeur: 'pos', dit: 'Les méduses sont jolies… mais ne les touche pas !' });
      // La pluie arrive
      B.sol(80, 88, 4);
      B.e('marcheur', 85, 4, { kind: 'larme' });
      B.sol(88, 94, 6);
      B.e('habitant', 91, 6, { kind: 'bleu', humeur: 'pos', dit: 'Tiens, il commence à pleuvoir…' });
      B.sol(94, 100, 4);
      B.e('marcheur', 97, 4, { kind: 'larme', dir: 1 });
      // bassin sombre sous un nuage qui pleure
      B.sol(100, 116, 1); B.eau(100, 116, 3, TILE.EAU_SOMBRE);
      B.planche(103, 5, 2); B.planche(107, 6, 2); B.planche(111, 5, 2);
      B.e('nuagePleureur', 108, 12, { portee: 3 });
      B.e('goutte', 108, 7);
      B.e('panneau', 98, 4, { texte: 'L\'eau sombre rend triste : n\'y reste pas !' });
      B.sol(116, 130, 4);
      B.e('lanterne', 118, 4);
      B.e('habitant', 124, 4, { kind: 'bleu', humeur: 'neg', dit: 'Snif… Tout est si triste depuis que tout est bleu.' });
      B.e('marcheur', 127, 4, { kind: 'flaque' });
      B.e('panneau', 121, 4, { texte: 'Le sol mouillé glisse…' });
      B.sol(130, 136, 4); B.sol(139, 146, 4);
      B.e('goutte', 137, 7);
      B.e('nuagePleureur', 142, 11, { portee: 2.5 });
      B.e('marcheur', 143, 4, { kind: 'flaque', dir: 1 });
      B.sol(146, 152, 6); B.sol(152, 160, 8);
      B.e('habitant', 155, 8, { kind: 'bleu', humeur: 'neg', dit: 'La pluie ne s\'arrêtera donc jamais ?' });
      B.sol(160, 175, 4);
      B.e('goutte', 164, 6); B.e('goutte', 166, 6);
      B.e('lanterne', 169, 4);
      // Le déluge : il faut grimper plus vite que l'eau
      B.e('crue', 0, 0, { declenche: 172, fin: 212, yMax: 14, vitesse: 24 });
      B.e('panneau', 171, 4, { texte: 'Le déluge ! Grimpe, vite !' });
      B.planche(175, 6, 3); B.planche(179, 9, 3);
      B.sol(183, 186, 12);
      B.e('goutte', 184, 12);
      B.planche(188, 14, 2);
      B.e('plateforme', 192, 15, { l: 2, dx: 3, periode: 3.5, kind: 'nuage' });
      B.sol(198, 206, 15);
      B.e('marcheur', 202, 15, { kind: 'flaque' });
      B.sol(206, 212, 17);
      B.e('goutte', 209, 17); B.e('goutte', 210, 17);
      // L'arène du Grand Chagrin
      B.sol(212, 240, 4);
      B.e('lanterne', 213, 4);
      B.e('arene', 0, 0, { de: 216, a: 240, boss: 'chagrin' });
      B.planche(219, 6, 3); B.planche(234, 6, 3);
      return L;
    },

    setup(G) {
      const rnd = MC.rng(11);
      this.mount = Array.from({ length: 12 }, (_, i) => 300 - 90 * (0.5 + 0.5 * Math.sin(i * 1.7)) - rnd() * 40);
      this.hills = Array.from({ length: 14 }, (_, i) => 420 - 50 * (0.5 + 0.5 * Math.sin(i * 1.1 + 2)) - rnd() * 20);
      this.clouds = Array.from({ length: 9 }, (_, i) => ({ x: i * 220 + rnd() * 100, y: 50 + rnd() * 110, s: 0.7 + rnd() * 0.7, v: 4 + rnd() * 8 }));
      this.trees = D.scatter(rnd, G.level.w * T * 0.6 + 1000, 180, 220, (x, r) => ({ x, y: 640, s: 0.8 + r() * 0.5 }));
      this.nextBolt = 4;
    },

    drawBg(ctx, G) {
      const p = G.pal, cam = G.cam, m = G.mood, t = G.time;
      D.sky(ctx, p.ciel1, p.ciel2);
      if (m < 0.8) {
        const a = 1 - m / 0.8;
        ctx.fillStyle = MC.alpha('#fffbe0', 0.25 * a); ctx.beginPath(); ctx.arc(790, 95, 70, 0, 7); ctx.fill();
        ctx.fillStyle = MC.alpha(p.soleil, a); ctx.beginPath(); ctx.arc(790, 95, 40, 0, 7); ctx.fill();
      }
      const hy = 300 - cam.y * 0.06;
      ctx.fillStyle = p.mer; ctx.fillRect(0, hy, MC.W, MC.H - hy);
      ctx.strokeStyle = MC.alpha('#ffffff', 0.5 * (1 - m)); ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 26; i++) { const x = (MC.hash(i, 1) % 1000 - cam.x * 0.05 + 2000) % 1000 - 20, y = hy + 8 + (MC.hash(i, 2) % 90), w = 8 + Math.sin(t * 2 + i) * 6; ctx.moveTo(x, y); ctx.lineTo(x + w, y); }
      ctx.stroke();
      D.drawHills(ctx, this.mount, cam.x, 0.08, p.loin, 130, -cam.y * 0.06);
      const n = Math.floor(this.clouds.length * (0.4 + 0.6 * m));
      const cc = MC.mix('#ffffff', '#3d4a62', m);
      for (let i = 0; i < n; i++) {
        const c = this.clouds[i];
        const x = ((c.x - cam.x * 0.15 + t * c.v) % 2000 + 2000) % 2000 - 300;
        D.cloud(ctx, x, c.y + m * 20, c.s * (1 + m * 0.6), cc);
      }
      D.drawHills(ctx, this.hills, cam.x, 0.3, p.milieu, 120, 40 - cam.y * 0.25);
      D.drawLayer(ctx, this.trees, cam.x, cam.y, 0.6, 0.6, (c, it, x, y) => D.tree(c, x, y, it.s, p.proche, p.proche, 'rond'));
    },

    drawFx(ctx, G) {
      const m = G.mood, p = G.pal;
      if (m < 0.35) D.weather.butterflies(ctx, 5, G.time, [MC.alpha('#bfe4ff', 1 - m / 0.35), MC.alpha('#6fb2ff', 1 - m / 0.35)]);
      D.weather.rain(ctx, Math.floor(Math.max(0, m - 0.28) * 420), G.time, MC.alpha('#bcd6ff', 0.55), 0.2 + m * 0.2, 800 + m * 500);
      if (m > 0.1) { ctx.fillStyle = MC.alpha(p.brume, m * 0.2); ctx.fillRect(0, 0, MC.W, MC.H); }
      D.vignette(ctx, 0.12 + m * 0.35, '10,20,45');
    },

    update(dt, G) {
      const m = G.mood;
      MC.audio.setAmb({ vagues: 0.15 + (1 - m) * 0.85, pluie: Math.max(0, m - 0.25) * 1.4, vent: m * 0.5 });
      MC.audio.ambTick(m < 0.4 ? 0.35 * (1 - m / 0.4) : 0, 0);
      if (m > 0.78 && !G.boss) {
        this.nextBolt -= dt;
        if (this.nextBolt <= 0) { this.nextBolt = MC.rand(5, 10); G.flashScreen('#d8e6ff', 0.35); MC.audio.sfx('tonnerre', { delay: MC.rand(0.2, 0.9), v: 0.8 }); }
      }
    },
  };
})();
