// Niveau 4 : le pays vert (bleu + jaune). Côté positif : la vie, le printemps. Côté négatif : l'envahissement, la jalousie.
'use strict';
MC.LEVELS = MC.LEVELS || {};
(() => {
  const T = MC.T, D = MC.DECOR;
  const POS = {
    ciel1: '#9fdcff', ciel2: '#eaffe0', loin: '#a6dc8e', milieu: '#72c05c', proche: '#3f9a3a', soleil: '#fffbe0',
    sol: '#4a8a2a', solHaut: '#7bd34a', solFonce: '#3a6e22', pierre: '#5e8a3a', pierreJoint: '#3a5a22',
    plat: '#7ed957', platBord: '#3f8a2a', pique: '#2f4a1a', eau: '#5fc0a0', eauSombre: '#2a4a2a', eauHaut: '#d0ffe0',
    marais: '#5a7a1a', maraisHaut: '#a8d040', liane: '#3b7a2a', feuilleLiane: '#6cc040', ronce: '#3d5a1e',
    habitant: '#5aa040', peau: '#f1d2b0', chapeauHab: '#2e6b22', deco: '#ffd23f', fleur: '#ff9ad9', ennemi: '#6cbf3a', lave: '#333', laveHaut: '#444',
  };
  const NEG = {
    ciel1: '#26341e', ciel2: '#56663a', loin: '#2f3f22', milieu: '#26361c', proche: '#1c2a14', soleil: '#8a9a5a',
    sol: '#34421c', solHaut: '#7a9a2a', solFonce: '#1e2810', pierre: '#3a4a22', pierreJoint: '#1e2a12',
    plat: '#6a8a2a', platBord: '#2a3a12', pique: '#1a2a0a', eau: '#3a5a3a', eauSombre: '#1a2a1a', eauHaut: '#8aaa6a',
    marais: '#4a5a12', maraisHaut: '#9ab82a', liane: '#2a4a1a', feuilleLiane: '#4a7a22', ronce: '#1e2e0e',
    habitant: '#4a6a2a', peau: '#c8c09a', chapeauHab: '#1e3a12', deco: '#8a9a3a', fleur: '#7a5a6a', ennemi: '#4a7a22', lave: '#333', laveHaut: '#444',
  };
  const HERO = { robe: '#2e9a3e', robeFonce: '#1d6a2a', chapeau: '#278a36', etoile: '#ffe27a', barbe: '#f7f7f7', peau: '#f1cfa8', nez: '#e8a98a', bottes: '#3a2a20', baton: '#7a5534', gemme: '#6cff7a' };

  MC.LEVELS.vert = {
    id: 'vert', nom: 'Le Pays Vert', sous: 'La vie… puis l\'envie', color: '#3cc84b', note: 67,
    music: 'vert', bossMusic: 'bossVert', next: 'orange', dash: true,
    hero: () => HERO,
    palette: m => MC.palette(POS, NEG, m),
    mood: x => MC.piecewise([[0, 0], [72 * T, 0.06], [110 * T, 0.42], [160 * T, 0.72], [185 * T, 1]], x),

    build() {
      const L = new MC.Level(244, 18), B = MC.builder(L);
      L.style = { herbe: 'touffes', plat: 'feuille', pique: 'ronces' };
      B.depart(3, 4);
      // La forêt de printemps
      B.sol(0, 38, 4);
      B.e('habitant', 8, 4, { kind: 'vert', humeur: 'pos', dit: 'Tout pousse, tout fleurit ! Quel beau printemps.' });
      B.e('panneau', 12, 4, { texte: 'Grimpe aux lianes avec {up}, puis {leap} pour sauter' });
      B.e('liane', 17, 4, { haut: 7 });
      B.bloc(18, 8, 6, 2);
      B.e('goutte', 20, 10); B.e('goutte', 22, 10);
      B.e('ressort', 27, 4, { kind: 'champignon' });
      B.planche(29, 10, 4);
      B.e('goutte', 30, 11); B.e('goutte', 31, 11);
      B.e('panneau', 33, 4, { texte: 'Lance un sort sur un bourgeon : une feuille pousse !' });
      B.e('bourgeon', 36, 4, { haut: 2, l: 3 });
      B.sol(38, 46, 8);
      B.e('goutte', 42, 8);
      B.sol(46, 56, 6);
      B.e('lanterne', 48, 6);
      // la mare aux nénuphars
      B.sol(56, 74, 1); B.eau(56, 74, 4);
      B.planche(58, 3, 2); B.planche(62, 3, 2); B.planche(66, 3, 2); B.planche(70, 3, 2);
      B.e('goutte', 61, 2); B.e('goutte', 65, 2); B.e('goutte', 68, 7);
      B.sol(74, 110, 4);
      B.e('habitant', 78, 4, { kind: 'vert', humeur: 'pos', dit: 'Les plantes poussent si vite… c\'est merveilleux, non ?' });
      B.e('marcheur', 81, 4, { kind: 'chenille' });
      // L'envahissement : les ronces repoussent sans cesse
      B.e('panneau', 85, 4, { texte: 'Les ronces repoussent sans cesse : passe quand elles dorment' });
      B.e('roncesVives', 90, 4, { l: 3, periode: 3.2, phase: 0 });
      B.e('roncesVives', 98, 4, { l: 3, periode: 3.2, phase: 0.5 });
      B.e('marcheur', 95, 4, { kind: 'chenille', dir: 1 });
      B.e('goutte', 94, 7);
      B.e('lanterne', 103, 4);
      // le marais empoisonné
      B.e('panneau', 106, 4, { texte: 'Le marais pique ! Fais pousser des feuilles pour le traverser' });
      B.sol(110, 124, 1); B.marais(110, 124, 3);
      B.e('bourgeon', 108, 4, { haut: 2, fx: 3.5, l: 3 });
      B.sol(115, 117, 4);
      B.e('bourgeon', 116, 4, { haut: 2, fx: 3.5, l: 3 });
      B.e('goutte', 112, 9); B.e('goutte', 120, 9);
      B.sol(124, 138, 4);
      B.e('lanterne', 126, 4);
      B.e('habitant', 129, 4, { kind: 'vert', humeur: 'neg', dit: 'Pourquoi les autres ont-ils plus de feuilles que moi ?' });
      // liane au-dessus d'un gouffre
      B.e('panneau', 134, 4, { texte: 'Saute et attrape la liane en tenant {up}' });
      B.bloc(140, 13, 3, 1);
      B.e('liane', 141, 6, { haut: 7 });
      B.e('goutte', 141, 6);
      B.sol(146, 152, 4);
      // le double jaloux
      B.e('panneau', 147, 4, { texte: 'Un double jaloux refait tous tes gestes… ne t\'arrête pas !' });
      B.e('jaloux', 0, 0, { de: 150, a: 178 });
      B.sol(152, 158, 6); B.sol(158, 164, 5); B.sol(164, 170, 7); B.sol(170, 186, 4);
      B.e('roncesVives', 160, 5, { l: 2, periode: 2.6 });
      B.e('goutte', 155, 8); B.e('goutte', 167, 9);
      B.e('habitant', 173, 4, { kind: 'vert', humeur: 'neg', dit: 'Tout ce vert… on étouffe !' });
      B.e('lanterne', 179, 4);
      // Le marais de l'envie
      B.sol(186, 200, 1); B.marais(186, 200, 3);
      B.e('plateforme', 188, 5, { l: 2, dx: 4, periode: 3.5, kind: 'feuille' });
      B.bloc(196, 13, 2, 1);
      B.e('liane', 196, 6, { haut: 7 });
      B.e('goutte', 190, 8);
      B.sol(200, 212, 6);
      B.e('roncesVives', 204, 6, { l: 3, periode: 2.8 });
      B.e('marcheur', 209, 6, { kind: 'chenille' });
      B.sol(212, 216, 8);
      B.e('goutte', 214, 10);
      // L'arène de l'Envie
      B.sol(216, 244, 4);
      B.e('lanterne', 217, 4);
      B.e('arene', 0, 0, { de: 220, a: 244, boss: 'envie' });
      B.planche(223, 6, 3); B.planche(231, 6, 3);
      return L;
    },

    setup(G) {
      const rnd = MC.rng(41);
      this.far = Array.from({ length: 12 }, (_, i) => 320 - 70 * (0.5 + 0.5 * Math.sin(i * 1.3)) - rnd() * 30);
      this.mid = Array.from({ length: 14 }, (_, i) => 420 - 45 * (0.5 + 0.5 * Math.sin(i * 1.1 + 2)) - rnd() * 20);
      this.trees = D.scatter(rnd, G.level.w * T * 0.4 + 1000, 90, 90, (x, r) => ({ x, y: 470, s: 0.9 + r() * 0.9, k: r() < 0.5 ? 'sapin' : 'rond' }));
      this.bushes = D.scatter(rnd, G.level.w * T * 0.65 + 1000, 120, 160, (x, r) => ({ x, y: 650, s: 0.7 + r() * 0.5, fl: r() < 0.6 }));
      this.vines = Array.from({ length: 16 }, (_, i) => ({ x: (i * 67 + rnd() * 50) % MC.W, len: 60 + rnd() * 200, ph: rnd() * 6 }));
    },

    drawBg(ctx, G) {
      const p = G.pal, cam = G.cam, m = G.mood, t = G.time;
      D.sky(ctx, p.ciel1, p.ciel2);
      if (m < 0.8) { const a = 1 - m / 0.8; ctx.fillStyle = MC.alpha('#fffbe0', 0.3 * a); ctx.beginPath(); ctx.arc(200, 100, 70, 0, 7); ctx.fill(); ctx.fillStyle = MC.alpha(p.soleil, a); ctx.beginPath(); ctx.arc(200, 100, 38, 0, 7); ctx.fill(); }
      D.drawHills(ctx, this.far, cam.x, 0.08, p.loin, 120, -cam.y * 0.06);
      D.drawLayer(ctx, this.trees, cam.x, cam.y, 0.3, 0.2, (c, it, x, y) => D.tree(c, x, y, it.s * (1 + m * 0.4), p.proche, p.milieu, it.k));
      D.drawHills(ctx, this.mid, cam.x, 0.35, p.milieu, 120, 40 - cam.y * 0.25);
      D.drawLayer(ctx, this.bushes, cam.x, cam.y, 0.6, 0.6, (c, it, x, y) => {
        c.fillStyle = p.proche; c.beginPath(); c.arc(x, y - 18 * it.s, 26 * it.s, 0, 7); c.arc(x + 24 * it.s, y - 12 * it.s, 18 * it.s, 0, 7); c.fill();
        if (it.fl && m < 0.6) { c.fillStyle = MC.alpha(p.fleur, 1 - m / 0.6); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x - 14 + i * 12, y - 30 * it.s + (i % 2) * 8, 4, 0, 7); c.fill(); } }
      });
    },

    drawFx(ctx, G) {
      const m = G.mood, t = G.time, p = G.pal;
      if (m < 0.4) D.weather.butterflies(ctx, 6, t, [MC.alpha('#ff9ad9', 1 - m / 0.4), MC.alpha('#ffe066', 1 - m / 0.4)]);
      else D.weather.motes(ctx, Math.floor((m - 0.4) * 80), t, 'rgba(180,220,90,0.7)', 3, -6); // spores
      if (m > 0.3) { ctx.fillStyle = 'rgba(60,90,20,' + (m - 0.3) * 0.3 + ')'; ctx.fillRect(0, 0, MC.W, MC.H); }
      // l'envahissement : des lianes descendent du haut de l'écran
      if (m > 0.15) {
        const k = MC.clamp((m - 0.15) / 0.85, 0, 1);
        ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (const v of this.vines) {
          const len = v.len * k;
          ctx.strokeStyle = p.liane; ctx.beginPath(); ctx.moveTo(v.x, -5);
          for (let y = 0; y <= len; y += 10) ctx.lineTo(v.x + Math.sin(y * 0.05 + t + v.ph) * 6, y);
          ctx.stroke();
          ctx.fillStyle = p.feuilleLiane;
          for (let y = 20; y < len; y += 28) { const ox = v.x + Math.sin(y * 0.05 + t + v.ph) * 6; ctx.beginPath(); ctx.ellipse(ox + ((y / 28) % 2 ? 8 : -8), y, 8, 4, 0.5, 0, 7); ctx.fill(); }
        }
      }
      D.vignette(ctx, 0.12 + m * 0.35, '20,40,5');
    },

    update(dt, G) {
      const m = G.mood;
      MC.audio.setAmb({ vent: 0.2 + m * 0.25, vagues: m > 0.5 ? (m - 0.5) * 0.6 : 0 });
      MC.audio.ambTick(m < 0.45 ? 0.6 * (1 - m / 0.45) : 0, 0);
    },
  };
})();
