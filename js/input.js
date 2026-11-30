// Entrées : clavier (AZERTY et QWERTY) + manette PS5 (API Gamepad, disposition standard).
'use strict';
(() => {
  const KEYS = {
    left: ['ArrowLeft', 'KeyA'],          // KeyA = touche Q en AZERTY
    right: ['ArrowRight', 'KeyD'],
    up: ['ArrowUp', 'KeyW'],              // KeyW = touche Z en AZERTY
    down: ['ArrowDown', 'KeyS'],
    jump: ['Space', 'ArrowUp', 'KeyW', 'KeyK'],
    leap: ['Space', 'KeyK'],              // saut sans la touche haut (pour lâcher une liane)
    fire: ['KeyJ', 'KeyX'],
    dash: ['KeyL', 'KeyC', 'ShiftLeft', 'ShiftRight'],
    pause: ['Escape', 'KeyP', 'Enter'],
    confirm: ['Enter', 'Space', 'KeyJ'],
    back: ['Escape', 'Backspace'],
  };
  // Boutons de la disposition standard : 0 croix, 1 rond, 2 carré, 3 triangle, 5 R1, 7 R2, 9 options, 12-15 croix directionnelle
  const PAD = {
    left: [14], right: [15], up: [12], down: [13],
    jump: [0], leap: [0], fire: [2, 3], dash: [1, 5, 7], pause: [9],
    confirm: [0], back: [1],
  };
  const ACTIONS = Object.keys(KEYS);
  const down = new Set();
  const held = {}, prev = {};
  ACTIONS.forEach(a => { held[a] = false; prev[a] = false; });

  const input = MC.input = {
    held, device: 'clavier', axisX: 0, axisY: 0, padName: '',
    pressed: a => held[a] && !prev[a],
    released: a => !held[a] && prev[a],
    any: () => ACTIONS.some(a => held[a] && !prev[a]),
    fakeMode: false,
    // Mode test : on impose l'état des commandes
    setFake(state) {
      input.fakeMode = true;
      ACTIONS.forEach(a => { prev[a] = held[a]; held[a] = !!state[a]; });
      input.axisX = held.left && !held.right ? -1 : held.right && !held.left ? 1 : 0;
    },
    update() {
      if (input.fakeMode) return;
      ACTIONS.forEach(a => { prev[a] = held[a]; });
      let ax = 0, ay = 0;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let pad = null;
      for (const p of pads) if (p && p.connected) { pad = p; break; }
      const padHeld = {};
      if (pad) {
        input.padName = pad.id;
        for (const a of ACTIONS) padHeld[a] = PAD[a].some(i => pad.buttons[i] && pad.buttons[i].pressed);
        const x = pad.axes[0] || 0, y = pad.axes[1] || 0;
        if (Math.abs(x) > 0.3) ax = x;
        if (Math.abs(y) > 0.5) ay = y;
        if (ax < -0.3) padHeld.left = true;
        if (ax > 0.3) padHeld.right = true;
        if (ay < -0.5) padHeld.up = true;
        if (ay > 0.5) padHeld.down = true;
        if (ACTIONS.some(a => padHeld[a])) input.device = 'manette';
      }
      for (const a of ACTIONS) held[a] = KEYS[a].some(k => down.has(k)) || !!padHeld[a];
      input.axisX = held.left && !held.right ? -1 : held.right && !held.left ? 1 : 0;
      if (Math.abs(ax) > 0.3 && !KEYS.left.some(k => down.has(k)) && !KEYS.right.some(k => down.has(k))) input.axisX = MC.clamp(ax * 1.3, -1, 1);
      input.axisY = ay;
    },
    // Après la première étape de simulation d'une image, on « consomme » les appuis
    clearEdges() { ACTIONS.forEach(a => { prev[a] = held[a]; }); },
    rumble(strong, weak, ms) {
      try {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        for (const p of pads) {
          if (p && p.vibrationActuator) {
            p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak });
            break;
          }
        }
      } catch (e) { /* manette sans vibration */ }
    },
    // Libellés des commandes selon l'appareil utilisé en dernier
    label(a) {
      if (input.device === 'manette') return { jump: '✕', leap: '✕', fire: '□', dash: '○', pause: 'OPTIONS', confirm: '✕', back: '○', left: '◀', right: '▶', down: '▼', up: '▲', move: 'stick' }[a];
      return { jump: 'Espace', leap: 'Espace', fire: 'X', dash: 'C', pause: 'Échap', confirm: 'Entrée', back: 'Échap', left: '←', right: '→', down: '↓', up: '↑', move: '← → ou Q D' }[a];
    },
    // Dessine un bouton (forme PS5 ou touche de clavier). Renvoie la largeur dessinée.
    glyph(ctx, a, x, y, s = 26) {
      ctx.save();
      if (input.device === 'manette' && ['jump', 'leap', 'fire', 'dash', 'confirm', 'back'].includes(a)) {
        const kind = { jump: 'x', leap: 'x', confirm: 'x', fire: 'sq', dash: 'o', back: 'o' }[a];
        const col = { x: '#8fb8ff', sq: '#ff9ad9', o: '#ff7d7d' }[kind];
        ctx.fillStyle = '#1d1d24'; ctx.beginPath(); ctx.arc(x + s / 2, y, s / 2, 0, 7); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
        const r = s * 0.2, cx = x + s / 2;
        ctx.beginPath();
        if (kind === 'x') { ctx.moveTo(cx - r, y - r); ctx.lineTo(cx + r, y + r); ctx.moveTo(cx + r, y - r); ctx.lineTo(cx - r, y + r); }
        else if (kind === 'sq') ctx.rect(cx - r, y - r, r * 2, r * 2);
        else ctx.arc(cx, y, r * 1.05, 0, 7);
        ctx.stroke();
        ctx.restore();
        return s;
      }
      const str = input.label(a);
      ctx.font = '700 ' + Math.round(s * 0.55) + 'px Georgia, serif';
      const w = Math.max(s, ctx.measureText(str).width + s * 0.6);
      ctx.fillStyle = '#f4efe2'; MC.roundRect(ctx, x, y - s / 2, w, s, s * 0.22); ctx.fill();
      ctx.strokeStyle = '#3a3530'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#2a2622'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(str, x + w / 2, y + 1);
      ctx.restore();
      return w;
    },
  };

  const all = new Set(Object.values(KEYS).flat());
  addEventListener('keydown', e => {
    if (all.has(e.code)) e.preventDefault();
    down.add(e.code);
    input.device = 'clavier';
    if (MC.audio) MC.audio.unlock();
  });
  addEventListener('keyup', e => down.delete(e.code));
  addEventListener('blur', () => down.clear());
  addEventListener('pointerdown', () => { if (MC.audio) MC.audio.unlock(); });
})();
