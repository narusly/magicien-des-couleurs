// Niveau 0 : le monde gris (tutoriel). Côté positif : le calme. Côté négatif : l'ennui, tout se répète.
'use strict';
MC.LEVELS = MC.LEVELS || {};
(() => {
  const T = MC.T, D = MC.DECOR;
  const POS = {
    ciel1: '#d4d4d4', ciel2: '#f0f0f0', loin: '#c2c2c2', milieu: '#adadad', proche: '#959595', soleil: '#ffffff',
    sol: '#7d7d7d', solHaut: '#a3a3a3', solFonce: '#686868', pierre: '#8c8c8c', pierreJoint: '#6a6a6a',
    plat: '#a39d94', platBord: '#6f6a63', pique: '#4a4a4a', eau: '#9a9a9a', eauSombre: '#5a5a5a', eauHaut: '#dddddd',
    lave: '#777', laveHaut: '#999', habitant: '#8c8c8c', peau: '#d2d2d2', chapeauHab: '#5c5c5c', deco: '#b5b5b5',
    maison: '#b4b4b4', toit: '#7b7b7b', fenetre: '#6a6a6a',
  };
  const NEG = {
    ciel1: '#9e9e9e', ciel2: '#a6a6a6', loin: '#989898', milieu: '#929292', proche: '#8a8a8a', soleil: '#b0b0b0',
    sol: '#717171', solHaut: '#7f7f7f', solFonce: '#686868', pierre: '#7b7b7b', pierreJoint: '#6c6c6c',
    plat: '#8a8a8a', platBord: '#727272', pique: '#555555', eau: '#888', eauSombre: '#666', eauHaut: '#999',
    lave: '#777', laveHaut: '#888', habitant: '#7d7d7d', peau: '#a8a8a8', chapeauHab: '#6a6a6a', deco: '#888888',
    maison: '#939393', toit: '#858585', fenetre: '#7c7c7c',
  };
  const HERO = { robe: '#8a8a8a', robeFonce: '#5e5e5e', chapeau: '#767676', etoile: '#ececec', barbe: '#f4f4f4', peau: '#d6d6d6', nez: '#b8b8b8', bottes: '#3c3c3c', baton: '#6b6b6b', gemme: '#ffffff' };

  MC.LEVELS.tuto = {
    id: 'tuto', nom: 'Le Monde Gris', sous: 'Au commencement…', color: '#e8e8e8', note: 72,
    music: 'gris', next: 'bleu', dash: false,
    hero: () => HERO,
    palette: m => MC.palette(POS, NEG, m),
    mood: x => MC.piecewise([[0, 0], [96 * T, 0.12], [150 * T, 1]], x),

    build() {
      const L = new MC.Level(192, 15), B = MC.builder(L);
      L.style = { herbe: 'touffes', plat: 'planche', pique: 'ronces' };
      B.depart(3, 3);
      // Le village : marcher et sauter
      B.sol(0, 14, 3);
      B.e('panneau', 6, 3, { texte: '{move} pour marcher' });
      B.e('habitant', 10, 3, { kind: 'gris', humeur: 'pos', dit: 'Bonjour, magicien ! Encore une belle journée… grise.' });
      B.sol(14, 22, 4);
      B.e('panneau', 16, 4, { texte: '{jump} pour sauter' });
      B.e('goutte', 20, 6);
      // petit trou
      B.sol(24, 30, 4);
      B.e('goutte', 23, 6);
      // mur haut : saut long
      B.sol(30, 40, 7);
      B.e('panneau', 27, 4, { texte: 'Garde {jump} appuyé pour sauter plus haut' });
      B.e('goutte', 35, 7);
      // planches qu'on traverse par-dessous
      B.sol(40, 64, 3);
      B.e('panneau', 42, 3, { texte: 'Les planches se traversent par-dessous. {down} + {jump} pour redescendre' });
      B.planche(45, 5, 3); B.planche(49, 8, 3); B.planche(53, 5, 3);
      B.e('goutte', 50, 9); B.e('goutte', 51, 9);
      B.e('habitant', 57, 3, { kind: 'gris', humeur: 'pos', dit: 'On dit que tu prépares quelque chose dans ta tour ?' });
      // lanterne
      B.e('lanterne', 60, 3);
      B.e('panneau', 62, 3, { texte: 'Les lanternes allumées gardent ta progression' });
      // premiers moutons de poussière
      B.sol(64, 86, 3);
      B.e('panneau', 66, 3, { texte: '{fire} lance un sort… ou saute-leur dessus !' });
      B.e('marcheur', 73, 3, { kind: 'poussiere', dir: -1 });
      B.e('marcheur', 80, 3, { kind: 'poussiere', dir: 1 });
      B.e('goutte', 77, 5);
      // ronces avec un pilier
      B.sol(86, 89, 3); B.piques(87, 3, 2);
      B.sol(89, 91, 4);
      B.sol(91, 94, 3); B.piques(91, 3, 2);
      B.e('panneau', 84, 3, { texte: 'Attention aux ronces !' });
      B.e('goutte', 90, 6);
      B.sol(94, 96, 3);
      // planche mobile au-dessus du vide
      B.e('plateforme', 98, 5, { l: 3, dx: 6, periode: 4, kind: 'planche' });
      B.e('panneau', 94, 3, { texte: 'Monte sur la planche qui bouge' });
      B.e('goutte', 102, 8);
      B.sol(108, 150, 3);
      B.e('lanterne', 111, 3);
      // l'ennui : toujours la même chose
      for (let x = 116; x <= 146; x += 5) B.bloc(x, 3, 1, 1);
      B.e('habitant', 118, 3, { kind: 'gris', humeur: 'neg', dit: 'Bâille… Tout est pareil, tous les jours.' });
      B.e('marcheur', 124, 3, { kind: 'poussiere', dir: -1 });
      B.e('habitant', 133, 3, { kind: 'gris', humeur: 'neg', dit: 'Gris hier, gris aujourd\'hui, gris demain…' });
      B.e('marcheur', 138, 3, { kind: 'poussiere', dir: 1 });
      B.e('habitant', 144, 3, { kind: 'gris', humeur: 'neg', dit: 'Rien ne change jamais ici. Rien.' });
      B.e('goutte', 128, 5); B.e('goutte', 141, 5);
      // montée vers la tour
      B.sol(150, 154, 4); B.sol(154, 158, 5); B.sol(158, 162, 6); B.sol(162, 192, 7);
      B.e('lanterne', 164, 7);
      B.e('porte', 180, 7);
      return L;
    },

    setup(G) {
      const rnd = MC.rng(7);
      this.hills = [0, 1].map(k => Array.from({ length: 14 }, (_, i) => 330 + k * 50 - 60 * (0.5 + 0.5 * Math.sin(i * 1.3 + k)) - rnd() * 30));
      this.houses = D.scatter(rnd, G.level.w * T * 0.4 + 1000, 150, 140, (x, r) => ({ x, y: 430, w: 60 + r() * 50, h: 50 + r() * 40, ch: r() < 0.6 }));
      this.trees = D.scatter(rnd, G.level.w * T * 0.7 + 1000, 220, 200, (x, r) => ({ x, y: 600, s: 0.8 + r() * 0.6, k: r() < 0.3 ? 'sapin' : 'rond' }));
    },

    drawBg(ctx, G) {
      const p = G.pal, cam = G.cam, m = G.mood;
      D.sky(ctx, p.ciel1, p.ciel2);
      ctx.fillStyle = p.soleil; ctx.beginPath(); ctx.arc(760 - cam.x * 0.02, 90, 34, 0, 7); ctx.fill();
      for (let i = 0; i < 3; i++) D.cloud(ctx, ((i * 400 - cam.x * 0.08 + G.time * 6) % 1400 + 1400) % 1400 - 200, 70 + i * 30, 0.9, MC.alpha('#ffffff', 0.5 * (1 - m)));
      D.drawHills(ctx, this.hills[0], cam.x, 0.12, p.loin, 110, -cam.y * 0.1);
      // maisons : de plus en plus identiques quand l'ennui gagne
      D.drawLayer(ctx, this.houses, cam.x, cam.y, 0.4, 0.25, (c, it, x, y) => {
        const w = MC.lerp(it.w, 80, m), h = MC.lerp(it.h, 64, m);
        D.house(c, x, y, w, h, p.maison, p.toit, p.fenetre, m < 0.6 ? it.ch : true);
      });
      D.drawHills(ctx, this.hills[1], cam.x, 0.25, p.milieu, 140, 40 - cam.y * 0.25);
      D.drawLayer(ctx, this.trees, cam.x, cam.y, 0.65, 0.6, (c, it, x, y) => D.tree(c, x, y, MC.lerp(it.s, 1, m), p.proche, p.proche, m > 0.7 ? 'rond' : it.k));
    },

    drawWorld(ctx, G) { // la tour du magicien, derrière la porte
      const x = 180 * T, by = (15 - 7) * T, p = G.pal;
      ctx.fillStyle = '#6e6a66'; ctx.fillRect(x - 110, by - 420, 220, 420);
      ctx.fillStyle = '#5a5652'; for (let i = 0; i < 12; i++) ctx.fillRect(x - 110 + (i % 2) * 30, by - 400 + i * 34, 60, 3);
      ctx.fillStyle = '#4b4744'; ctx.beginPath(); ctx.moveTo(x - 140, by - 416); ctx.lineTo(x, by - 640); ctx.lineTo(x + 140, by - 416); ctx.fill();
      ctx.fillStyle = '#dcdcdc'; MC.star(ctx, x, by - 650, 18); ctx.fill();
      ctx.fillStyle = '#d8d0b8'; MC.roundRect(ctx, x - 22, by - 300, 44, 60, 22); ctx.fill();
      ctx.fillStyle = MC.alpha('#ffffff', 0.3 + 0.2 * Math.sin(G.time * 3)); ctx.beginPath(); ctx.arc(x, by - 270, 40, 0, 7); ctx.fill();
    },

    drawFx(ctx, G) {
      const m = G.mood;
      D.weather.motes(ctx, Math.floor(10 + m * 40), G.time, 'rgba(90,90,90,0.8)', 2, 8);
      D.grain(ctx, 0.25 + m * 0.35, G.time);
      D.vignette(ctx, 0.25 + m * 0.4);
    },

    update(dt, G) {
      MC.audio.setAmb({ vent: 0.25 + G.mood * 0.4 });
      MC.audio.ambTick(0.3 * (1 - G.mood), 0);
    },
  };
})();
