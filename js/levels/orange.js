// Niveau 5 : le pays orange (jaune + rouge). Côté positif : la joie, la fête foraine. Côté négatif : l'excitation qui ne s'arrête plus.
'use strict';
MC.LEVELS = MC.LEVELS || {};
(() => {
  const T = MC.T, D = MC.DECOR;
  const POS = {
    ciel1: '#ffad5c', ciel2: '#ffe6c0', loin: '#f29a4a', milieu: '#e07a2a', proche: '#c45a1a', soleil: '#fff2d0',
    sol: '#b8561a', solHaut: '#ff9a3a', solFonce: '#8a3e10', pierre: '#c86a2a', pierreJoint: '#8a4418',
    plat: '#ffd8a0', platBord: '#c86a2a', pique: '#5a2a10', eau: '#ffb060', eauSombre: '#8a4a10', eauHaut: '#fff',
    lave: '#ff5a1a', laveHaut: '#ffc040', habitant: '#e07a2a', peau: '#f3d0a6', chapeauHab: '#7b3fb8', deco: '#ffd166', ennemi: '#ff8c1a',
    tente1: '#ff6a3d', tente2: '#fff1d6',
  };
  const NEG = {
    ciel1: '#4a0f3a', ciel2: '#ff6a2a', loin: '#5a1a3a', milieu: '#7a2a2a', proche: '#4a1410', soleil: '#ffb0a0',
    sol: '#7a2a10', solHaut: '#ffb030', solFonce: '#4a1808', pierre: '#9a3a18', pierreJoint: '#5a1e0a',
    plat: '#ffb050', platBord: '#8a2a0a', pique: '#3a0a08', eau: '#ff9040', eauSombre: '#6a2a08', eauHaut: '#fff',
    lave: '#ff4a10', laveHaut: '#ffb030', habitant: '#c05a1a', peau: '#e8b088', chapeauHab: '#5a1a6a', deco: '#ffe066', ennemi: '#ff6a00',
    tente1: '#c0306a', tente2: '#ffd166',
  };
  const HERO = { robe: '#f07a10', robeFonce: '#a84e08', chapeau: '#e06a08', etoile: '#7b3fb8', barbe: '#f7f7f7', peau: '#f1cfa8', nez: '#e8a98a', bottes: '#3a2a20', baton: '#7a5534', gemme: '#ffb347' };

  MC.LEVELS.orange = {
    id: 'orange', nom: 'Le Pays Orange', sous: 'La joie… puis l\'excitation', color: '#ff8c1a', note: 77,
    music: 'orange', bossMusic: 'bossOrange', next: 'violet', dash: true,
    hero: () => HERO,
    palette: m => MC.palette(POS, NEG, m),
    mood: x => MC.piecewise([[0, 0], [64 * T, 0.06], [100 * T, 0.4], [150 * T, 0.7], [166 * T, 1]], x),
    autorun: x => x > 166 * T && x < 214 * T,

    build() {
      const L = new MC.Level(244, 18), B = MC.builder(L);
      L.style = { herbe: 'feuilles', plat: 'planche', pique: 'braises' };
      B.depart(3, 4);
      // La fête foraine
      B.sol(0, 22, 4);
      B.e('habitant', 8, 4, { kind: 'orange', humeur: 'pos', dit: 'C\'est la fête ! Tout le monde rit et danse !' });
      B.e('panneau', 12, 4, { texte: 'Attrape un ballon pour t\'envoler ! {jump} pour le lâcher' });
      B.e('ballon', 17, 4, { haut: 1.6 });
      B.sol(22, 32, 11);
      B.e('goutte', 24, 11); B.e('goutte', 26, 11); B.e('goutte', 28, 11);
      B.sol(32, 66, 4);
      B.e('ressort', 36, 4, { kind: 'trampoline' });
      B.e('goutte', 36, 10);
      B.e('marcheur', 40, 4, { kind: 'toupie' });
      B.e('lanterne', 50, 4);
      B.e('marcheur', 56, 4, { kind: 'toupie', dir: 1 });
      B.e('habitant', 61, 4, { kind: 'orange', humeur: 'pos', dit: 'Monte dans la grande roue, la vue est magnifique !' });
      // la grande roue au-dessus d'un ravin
      B.e('roue', 69, 8, { rayon: 4, periode: 10 });
      for (let k = 0; k < 4; k++) B.e('plateforme', 69, 8, { l: 2, rayon: 4, periode: 10, phase: k / 4, kind: 'nacelle' });
      B.e('goutte', 69, 13);
      B.sol(74, 104, 4);
      B.e('lanterne', 78, 4);
      // Trop de fête : feux d'artifice et ballons
      B.e('habitant', 82, 4, { kind: 'orange', humeur: 'neg', dit: 'Encore ! Plus vite ! Encore… je n\'en peux plus !' });
      B.e('fusee', 88, 4, { haut: 4, periode: 3 });
      B.e('fusee', 94, 4, { haut: 3, periode: 3, phase: 0.5 });
      B.e('marcheur', 91, 4, { kind: 'toupie' }); B.e('marcheur', 97, 4, { kind: 'toupie', dir: 1 });
      B.e('panneau', 99, 4, { texte: 'Les feux d\'artifice éclatent dans le cercle : reste en dehors !' });
      B.e('ballon', 102, 4, { haut: 1.6 });
      B.e('fusee', 103, 4, { haut: 6, periode: 3.4, phase: 0.2 });
      B.sol(110, 113, 7);
      B.e('ballon', 111, 7, { haut: 1.6 });
      B.e('goutte', 107, 10); B.e('goutte', 115, 12);
      B.sol(118, 132, 12);
      B.e('lanterne', 120, 12);
      B.e('fusee', 126, 12, { haut: 3, periode: 2.6 });
      B.e('marcheur', 129, 12, { kind: 'toupie' });
      B.sol(132, 136, 10); B.sol(136, 140, 8); B.sol(140, 150, 6); B.sol(150, 172, 4);
      B.e('habitant', 142, 6, { kind: 'orange', humeur: 'neg', dit: 'Ça tourne… tout tourne… je n\'arrive plus à m\'arrêter !' });
      B.e('fusee', 146, 6, { haut: 3, periode: 2.4, phase: 0.3 });
      B.e('ressort', 155, 4, { kind: 'trampoline' });
      B.e('goutte', 155, 11);
      B.e('lanterne', 160, 4);
      // L'excitation : on ne peut plus s'arrêter
      B.e('panneau', 162, 4, { texte: 'Trop d\'excitation ! Impossible de s\'arrêter… saute au bon moment !' });
      B.sol(175, 182, 4); B.sol(186, 190, 5); B.sol(193, 200, 4); B.sol(203, 208, 6); B.sol(211, 244, 4);
      B.e('lanterne', 194, 4);
      B.e('fusee', 197, 4, { haut: 3.5, periode: 2.2 });
      B.e('goutte', 173, 7); B.e('goutte', 184, 8); B.e('goutte', 201, 7);
      B.e('lanterne', 215, 4);
      // L'arène du Diable à Ressort
      B.e('arene', 0, 0, { de: 220, a: 244, boss: 'diable' });
      B.planche(223, 6, 3); B.planche(237, 6, 3);
      return L;
    },

    setup(G) {
      const rnd = MC.rng(53);
      this.far = Array.from({ length: 12 }, (_, i) => 340 - 50 * (0.5 + 0.5 * Math.sin(i * 1.2)) - rnd() * 25);
      this.tents = D.scatter(rnd, G.level.w * T * 0.2 + 1000, 260, 220, (x, r) => ({ x, y: 330, w: 80 + r() * 60, k: r() < 0.25 ? 'roue' : 'tente' }));
      this.trees = D.scatter(rnd, G.level.w * T * 0.6 + 1000, 170, 170, (x, r) => ({ x, y: 650, s: 0.8 + r() * 0.5 }));
      this.booms = [];
    },

    drawBg(ctx, G) {
      const p = G.pal, cam = G.cam, m = G.mood, t = G.time;
      D.sky(ctx, p.ciel1, p.ciel2);
      // feux d'artifice au loin (de plus en plus nombreux)
      if (Math.random() < 0.01 + m * 0.08) this.booms.push({ x: MC.rand(60, MC.W - 60), y: MC.rand(40, 220), t: 0, c: MC.pick(['#ffd166', '#ff4f8b', '#7bd3ff', '#ffffff', '#7ddc6a']) });
      this.booms = this.booms.filter(b => (b.t += 1 / 60) < 1.2);
      for (const b of this.booms) { ctx.fillStyle = MC.alpha(b.c, 1 - b.t / 1.2); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = b.t * 60; ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r + b.t * b.t * 20, 2.5, 0, 7); ctx.fill(); } }
      D.drawHills(ctx, this.far, cam.x, 0.08, p.loin, 120, -cam.y * 0.06);
      D.drawLayer(ctx, this.tents, cam.x, cam.y, 0.2, 0.15, (c, it, x, y) => {
        if (it.k === 'roue') {
          c.strokeStyle = p.milieu; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 60, 55, 0, 7); c.stroke();
          for (let i = 0; i < 8; i++) { const a = t * 0.3 + i * Math.PI / 4; c.beginPath(); c.moveTo(x, y - 60); c.lineTo(x + Math.cos(a) * 55, y - 60 + Math.sin(a) * 55); c.stroke(); }
          c.beginPath(); c.moveTo(x - 30, y + 10); c.lineTo(x, y - 60); c.lineTo(x + 30, y + 10); c.stroke();
          return;
        }
        const w = it.w;
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? p.tente2 : p.tente1; c.beginPath(); c.moveTo(x, y - 70); c.lineTo(x - w / 2 + i * w / 6, y); c.lineTo(x - w / 2 + (i + 1) * w / 6, y); c.fill(); }
        c.fillStyle = p.tente1; c.fillRect(x - 2, y - 84, 4, 16);
        for (let i = 0; i < 6; i++) { c.fillStyle = (i + Math.floor(t * 4)) % 2 ? '#ffe066' : '#ffffff'; c.beginPath(); c.arc(x - w / 2 + i * w / 5, y - 2, 2.5, 0, 7); c.fill(); }
      });
      D.drawLayer(ctx, this.trees, cam.x, cam.y, 0.6, 0.6, (c, it, x, y) => D.tree(c, x, y, it.s, '#5a2a10', p.proche, 'rond'));
      // guirlandes de fanions
      ctx.strokeStyle = 'rgba(90,40,10,0.6)'; ctx.lineWidth = 1.5;
      const off = -(cam.x * 0.5) % 300;
      for (let k = -1; k < 5; k++) {
        const x0 = off + k * 300; ctx.beginPath(); ctx.moveTo(x0, 60); ctx.quadraticCurveTo(x0 + 150, 110, x0 + 300, 60); ctx.stroke();
        for (let i = 1; i < 10; i++) { const u = i / 10, fx = x0 + u * 300, fy = 60 + 4 * u * (1 - u) * 50 * 0.5 * 2; ctx.fillStyle = ['#ff4f8b', '#ffd166', '#7bd3ff', '#7b3fb8'][i % 4]; ctx.beginPath(); ctx.moveTo(fx - 7, fy); ctx.lineTo(fx + 7, fy); ctx.lineTo(fx, fy + 14 + Math.sin(t * 4 + i) * 2); ctx.fill(); }
      }
    },

    drawFx(ctx, G) {
      const m = G.mood, t = G.time;
      const n = Math.floor(18 + m * 50);
      for (let i = 0; i < n; i++) { // confettis
        const x = (MC.hash(i, 61) % MC.W + Math.sin(t * 1.5 + i) * 30 + MC.W) % MC.W, y = ((MC.hash(i, 67) % MC.H) + t * (40 + (i % 5) * 15)) % MC.H;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.fillStyle = ['#ff4f8b', '#ffd166', '#7bd3ff', '#7ddc6a', '#ffffff'][i % 5]; ctx.fillRect(-3, -1.5, 6, 3); ctx.restore();
      }
      if (m > 0.6) { const a = (m - 0.6) * 0.25 * (0.5 + 0.5 * Math.sin(t * 9)); ctx.fillStyle = 'rgba(255,200,120,' + a + ')'; ctx.fillRect(0, 0, MC.W, MC.H); }
      D.vignette(ctx, 0.12 + m * 0.3, '90,20,0');
    },

    update(dt, G) {
      const m = G.mood;
      G.tilt = m > 0.5 ? Math.sin(G.time * 1.4) * 0.014 * (m - 0.5) * 2 : 0; // tout tourne…
      MC.audio.setAmb({ vent: 0.15 });
      MC.audio.ambTick(m < 0.4 ? 0.3 : 0, m * 0.5);
    },
  };
})();
