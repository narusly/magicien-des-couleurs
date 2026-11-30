// Niveau 3 : le pays rouge. Côté positif : l'élan, la passion, l'amour. Côté négatif : la colère et le feu.
'use strict';
MC.LEVELS = MC.LEVELS || {};
(() => {
  const T = MC.T, D = MC.DECOR;
  const POS = {
    ciel1: '#ff9c7e', ciel2: '#ffe2cf', loin: '#ea8a70', milieu: '#d4594a', proche: '#b8362e', soleil: '#fff0d0',
    sol: '#9c2a22', solHaut: '#e8483a', solFonce: '#7a1f18', pierre: '#a8382e', pierreJoint: '#7a221b',
    plat: '#c8724a', platBord: '#8a4428', pique: '#4a1410', lave: '#ff5a1a', laveHaut: '#ffc040',
    habitant: '#c8403a', peau: '#f3c9a6', chapeauHab: '#8a1f18', deco: '#ff7a5a', feuille: '#e84a2a', tronc: '#5a2218',
  };
  const NEG = {
    ciel1: '#260504', ciel2: '#7a1608', loin: '#2a0705', milieu: '#340906', proche: '#220604', soleil: '#ff6a2a',
    sol: '#5c1a10', solHaut: '#d2401f', solFonce: '#3a0d08', pierre: '#6a2015', pierreJoint: '#3a0d08',
    plat: '#8a3a22', platBord: '#d2401f', pique: '#1a0503', lave: '#ff4a10', laveHaut: '#ffb030',
    habitant: '#7a201a', peau: '#d8a080', chapeauHab: '#4a0c08', deco: '#ff7a30', feuille: '#5a1a10', tronc: '#1e0604',
  };
  const HERO = { robe: '#c0281e', robeFonce: '#7e1610', chapeau: '#b0221a', etoile: '#ffd76a', barbe: '#f7f7f7', peau: '#f1cfa8', nez: '#e8a98a', bottes: '#3a2a20', baton: '#7a5534', gemme: '#ff5a4a' };

  MC.LEVELS.rouge = {
    id: 'rouge', nom: 'Le Pays Rouge', sous: 'La passion… puis la colère', color: '#ff3b2f', note: 69,
    music: 'rouge', bossMusic: 'bossRouge', next: 'vert', dash: true,
    hero: () => HERO,
    palette: m => MC.palette(POS, NEG, m),
    mood: x => MC.piecewise([[0, 0], [66 * T, 0.08], [96 * T, 0.4], [140 * T, 0.7], [168 * T, 1]], x),

    build() {
      const L = new MC.Level(258, 18), B = MC.builder(L);
      L.style = { herbe: 'feuilles', herbeAt: tx => (tx >= 130 ? 'craquele' : 'feuilles'), plat: 'planche', pique: 'braises' };
      B.depart(3, 4);
      // Le verger
      B.sol(0, 18, 4);
      B.e('habitant', 8, 4, { kind: 'rouge', humeur: 'pos', dit: 'Que de passion dans l\'air ! Tout le monde danse !' });
      B.e('panneau', 13, 4, { texte: '{dash} : l\'élan ! Fonce, même en plein saut' });
      B.e('goutte', 20, 7);
      B.sol(23, 40, 4);
      B.e('ressort', 30, 4, { kind: 'baie' });
      B.planche(32, 9, 4);
      B.e('goutte', 33, 10); B.e('goutte', 34, 10); B.e('goutte', 35, 10);
      B.e('marcheur', 37, 4, { kind: 'coccinelle' });
      B.sol(40, 46, 5); B.sol(46, 52, 6);
      B.e('goutte', 54, 9);
      B.sol(57, 64, 6);
      B.e('marcheur', 60, 6, { kind: 'coccinelle', dir: 1 });
      B.sol(64, 82, 4);
      B.e('lanterne', 66, 4);
      B.e('marcheur', 72, 4, { kind: 'coccinelle' }); B.e('marcheur', 79, 4, { kind: 'coccinelle', dir: 1 });
      B.e('habitant', 75, 4, { kind: 'rouge', humeur: 'pos', dit: 'Ces coccinelles sont adorables, non ?' });
      // La colère monte
      B.sol(82, 96, 4);
      B.e('panneau', 83, 4, { texte: 'Un taureau fonce s\'il te voit : saute par-dessus, ou traverse-le avec {dash} !' });
      B.e('habitant', 87, 4, { kind: 'rouge', humeur: 'neg', dit: 'Grrr ! Tout m\'énerve aujourd\'hui !' });
      B.e('taureau', 93, 4);
      // lave et rochers friables
      B.sol(96, 110, 1); B.lave(96, 110, 2);
      B.e('friable', 98, 5, { l: 2, kind: 'roche' }); B.e('friable', 102, 6, { l: 2, kind: 'roche' }); B.e('friable', 106, 5, { l: 2, kind: 'roche' });
      B.e('braise', 100.5, 2, { hauteur: 5, period: 2.6 }); B.e('braise', 104.5, 2, { hauteur: 5, period: 2.6, delay: 1.3 });
      B.e('goutte', 102, 9);
      B.sol(110, 130, 4);
      B.e('lanterne', 112, 4);
      B.e('taureau', 119, 4); B.e('taureau', 127, 4, { dir: 1 });
      B.e('goutte', 123, 7);
      // pentes volcaniques, pierres qui tombent
      B.sol(130, 140, 5); B.sol(140, 146, 7);
      B.e('lanterne', 131, 5);
      B.e('eboulis', 0, 0, { de: 133, a: 160 });
      B.e('panneau', 133, 5, { texte: 'Éboulis ! Une ombre au sol annonce chaque pierre' });
      B.sol(146, 152, 1); B.lave(146, 152, 3);
      B.e('braise', 149, 3, { hauteur: 6, period: 2.2 });
      B.sol(152, 178, 6);
      B.e('habitant', 156, 6, { kind: 'rouge', humeur: 'neg', dit: 'La colère est partout ! Même les volcans s\'énervent !' });
      B.e('lanterne', 162, 6);
      B.e('goutte', 149, 10);
      // La fureur : le mur de feu poursuit le magicien
      B.e('murDeFeu', 0, 0, { declenche: 166, fin: 228, vitesse: 150 });
      B.e('panneau', 164, 6, { texte: 'La colère te poursuit… cours !' });
      B.sol(178, 182, 1); B.lave(178, 182, 3);
      B.sol(182, 190, 6); B.sol(190, 196, 8);
      B.e('goutte', 186, 8);
      B.sol(196, 202, 1); B.lave(196, 202, 3);
      B.e('braise', 199, 3, { hauteur: 5, period: 2.4 });
      B.sol(202, 212, 7);
      B.sol(212, 221, 1); B.lave(212, 221, 3);
      B.e('friable', 213, 8, { l: 2, kind: 'roche' }); B.e('friable', 217, 8, { l: 2, kind: 'roche' });
      B.sol(221, 232, 7);
      B.e('goutte', 224, 9);
      B.e('lanterne', 229, 7);
      // L'arène du Taureau de la Colère
      B.sol(232, 258, 4);
      B.e('arene', 0, 0, { de: 234, a: 258, boss: 'colere' });
      B.planche(237, 6, 3); B.planche(251, 6, 3); B.planche(244, 9, 3);
      return L;
    },

    setup(G) {
      const rnd = MC.rng(31);
      this.far = Array.from({ length: 12 }, (_, i) => 320 - 70 * (0.5 + 0.5 * Math.sin(i * 1.5)) - rnd() * 30);
      this.mid = Array.from({ length: 14 }, (_, i) => 420 - 50 * (0.5 + 0.5 * Math.sin(i * 1.2 + 1)) - rnd() * 20);
      this.trees = D.scatter(rnd, G.level.w * T * 0.6 + 1000, 150, 160, (x, r) => ({ x, y: 640, s: 0.8 + r() * 0.6, k: r() < 0.25 ? 'sapin' : 'rond' }));
      this.erupt = 3;
    },

    drawBg(ctx, G) {
      const p = G.pal, cam = G.cam, m = G.mood, t = G.time;
      D.sky(ctx, p.ciel1, p.ciel2);
      if (m < 0.7) { const a = 1 - m / 0.7; ctx.fillStyle = MC.alpha('#fff0d0', a * 0.35); ctx.beginPath(); ctx.arc(300, 330, 110, 0, 7); ctx.fill(); ctx.fillStyle = MC.alpha(p.soleil, a); ctx.beginPath(); ctx.arc(300, 330, 60, 0, 7); ctx.fill(); }
      D.drawHills(ctx, this.far, cam.x, 0.08, p.loin, 120, -cam.y * 0.06);
      if (m > 0.35) { // le volcan
        const a = MC.clamp((m - 0.35) / 0.4, 0, 1), vx = 600 - (cam.x * 0.05) % 200, vy = 300 - cam.y * 0.06;
        ctx.globalAlpha = a;
        ctx.fillStyle = p.loin; ctx.beginPath(); ctx.moveTo(vx - 260, vy + 120); ctx.lineTo(vx - 40, vy - 90); ctx.lineTo(vx + 40, vy - 90); ctx.lineTo(vx + 260, vy + 120); ctx.fill();
        const g = ctx.createRadialGradient(vx, vy - 90, 5, vx, vy - 90, 120); g.addColorStop(0, 'rgba(255,170,40,0.9)'); g.addColorStop(1, 'rgba(255,60,10,0)');
        ctx.fillStyle = g; ctx.fillRect(vx - 120, vy - 210, 240, 240);
        for (let i = 0; i < 6; i++) { const k = (t * 0.15 + i / 6) % 1; ctx.fillStyle = 'rgba(60,20,15,' + (0.6 * (1 - k)) + ')'; ctx.beginPath(); ctx.arc(vx + Math.sin(i * 2 + t * 0.3) * 30 * k, vy - 100 - k * 220, 20 + k * 50, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 1;
      }
      D.drawHills(ctx, this.mid, cam.x, 0.3, p.milieu, 120, 40 - cam.y * 0.25);
      D.drawLayer(ctx, this.trees, cam.x, cam.y, 0.6, 0.6, (c, it, x, y) => {
        c.fillStyle = p.tronc; c.fillRect(x - 4 * it.s, y - 34 * it.s, 8 * it.s, 34 * it.s);
        if (m > 0.6) { c.strokeStyle = p.tronc; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 30 * it.s); c.lineTo(x - 16 * it.s, y - 56 * it.s); c.moveTo(x, y - 26 * it.s); c.lineTo(x + 14 * it.s, y - 50 * it.s); c.stroke(); }
        if (m < 0.85) { c.globalAlpha = 1 - m / 0.85; D.tree(c, x, y, it.s, p.tronc, p.feuille, it.k); c.globalAlpha = 1; }
      });
    },

    drawFx(ctx, G) {
      const m = G.mood, t = G.time;
      if (m < 0.5) { // cœurs qui s'envolent
        ctx.fillStyle = MC.alpha('#ff6a7a', 0.7 * (1 - m * 2));
        for (let i = 0; i < 10; i++) { const x = (MC.hash(i, 41) % MC.W + Math.sin(t + i) * 20), y = ((MC.hash(i, 43) % MC.H) - t * 25 + MC.H * 4) % MC.H; MC.heart(ctx, x, y, 12); ctx.fill(); }
      }
      if (m > 0.3) D.weather.motes(ctx, Math.floor((m - 0.3) * 120), t, '#ffb347', 3, -40);
      if (m > 0.5) { const a = (m - 0.5) * 0.5 * (0.8 + 0.2 * Math.sin(t * 6)); D.vignette(ctx, a, '120,10,0'); }
      D.vignette(ctx, 0.15 + m * 0.2, '40,0,0');
    },

    update(dt, G) {
      const m = G.mood;
      MC.audio.setAmb({ feu: m * 0.9, vent: 0.2 + m * 0.2 });
      MC.audio.ambTick(m < 0.4 ? 0.3 * (1 - m / 0.4) : 0, m > 0.4 ? (m - 0.4) * 1.2 : 0);
      if (m > 0.7 && !G.boss) { this.erupt -= dt; if (this.erupt <= 0) { this.erupt = MC.rand(5, 9); G.shake(4); MC.audio.sfx('tonnerre', { v: 0.6 }); MC.input.rumble(0.4, 0.2, 300); } }
    },
  };
})();
