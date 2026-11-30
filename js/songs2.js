// Musiques des couleurs du mélange (même thème du magicien, nouveaux instruments).
//   vert   : gigue irlandaise (pipeau, kalimba, bodhrán) → marais : la clarinette est imitée,
//            une croche plus tard et un peu faux, par son « double jaloux »
//   orange : polka de fête foraine (accordéon, tuba, glockenspiel) → elle s'emballe et se désaccorde
//   violet : berceuse de rêve (thérémine, harpe, chœur, cloches) → cauchemar (cœur qui bat, cloches en triton)
'use strict';
(() => {
  // Décale une partie de n pas (pour le canon du double jaloux)
  const echo = (p, n) => {
    const tk = p.replace(/\|/g, ' ').trim().split(/\s+/);
    return Array(n).fill('-').concat(tk.slice(0, tk.length - n)).join(' ');
  };
  const S = MC.songs;

  // ---------------- VERT ----------------
  const vertMarais = 'E5 . . G5 . . | B4 . . A4 . . | G4 . . F#4 . . | D#5 . . . . . | E5 . . G5 . . | C5 . . B4 . . | A4 . . F#4 . . | E4 . . . . .';
  S.vert = {
    bpm: [104, 66], tpb: 6, barTicks: 12,
    mix: { mel: { rev: 0.3, pan: 0.15, gain: 0.75 }, kal: { rev: 0.3, pan: -0.25, gain: 0.8 }, basse: { rev: 0.1, gain: 0.85 }, bod: { rev: 0.15, gain: 0.6 }, clar: { rev: 0.35, pan: -0.1 }, double: { rev: 0.45, pan: 0.45, gain: 0.8 }, croa: { rev: 0.3, pan: 0.3 }, nappe: { rev: 0.5, gain: 0.8 } },
    tiers: [
      [{ bars: 8, parts: {
        mel: { i: 'pipeau', d: 2, v: 0.75, p: 'G5 B5 D6 G6 . D6 | E6 . D6 C6 B5 A5 | B5 . G5 D5 G5 B5 | A5 . . F#5 . . | G5 B5 D6 G6 . A6 | G6 . E6 C6 . E6 | D6 . B5 A5 . F#5 | G5 . . . . -' },
        kal: { i: 'kalimba', d: 2, v: 0.6, p: 'G3 D4 G4 D4 B3 D4 | C4 G4 C5 G4 E4 G4 | G3 D4 G4 D4 B3 D4 | D4 A4 D5 A4 F#4 A4 | G3 D4 G4 D4 B3 D4 | C4 G4 C5 G4 E4 G4 | E4 B4 E5 D4 A4 F#4 | G3 D4 G4 B4 D5 G5' },
        basse: { i: 'basse', d: 6, v: 0.45, p: 'G2 D3 | C3 G2 | G2 D3 | D3 A2 | G2 D3 | C3 G2 | E2 D3 | G2 G2' },
        bod: { i: 'bodhran', d: 2, v: 0.6, p: 'X--x-x'.repeat(8) },
      } }],
      [{ bars: 8, parts: {
        mel: { i: 'pipeau', d: 2, v: 0.7, p: 'E5 G5 B5 E6 . B5 | C6 . B5 A5 G5 F#5 | G5 . E5 B4 E5 G5 | F#5 . . D#5 . . | E5 G5 B5 E6 . F#6 | E6 . C6 A5 . C6 | B5 . G5 F#5 . D#5 | E5 . . . . -' },
        kal: { i: 'kalimba', d: 2, v: 0.6, p: 'E3 B3 E4 B3 G3 B3 | C4 G4 C5 G4 E4 G4 | E3 B3 E4 B3 G3 B3 | B2 F#3 B3 A3 D#4 F#3 | E3 B3 E4 B3 G3 B3 | A3 E4 A4 E4 C4 E4 | A3 E4 C4 B2 F#3 D#4 | E3 B3 E4 G4 B4 E5' },
        basse: { i: 'basse', d: 6, v: 0.45, p: 'E2 B2 | C3 G2 | E2 B2 | B2 F#2 | E2 B2 | A2 E2 | A2 B2 | E2 E2' },
        clar: { i: 'clarinette', d: 12, v: 0.35, p: 'B4 | C5 | B4 | D#5 | B4 | C5 | B4 | B4' },
        bod: { i: 'bodhran', d: 2, v: 0.65, p: 'X-xx-x'.repeat(8) },
        croa: { i: 'croa', d: 2, v: 0.5, p: ('------' + '---x--').repeat(4) },
      } }],
      [{ bars: 8, parts: {
        clar: { i: 'clarinette', d: 2, v: 0.6, p: vertMarais },
        double: { i: 'clarinette', d: 2, v: 0.45, p: echo(vertMarais, 1), o: { detune: -35 } },
        nappe: { i: 'nappe', d: 12, v: 0.4, p: 'E3+B3 | C3+G3 | E3+B3 | B2+F#3 | E3+B3 | C3+G3 | A2+E3 | E3+B3', o: { cut: 600 } },
        kal: { i: 'kalimba', d: 2, v: 0.4, p: 'E4 - - - - - | - - - - - - | E4 - - - - - | - - - D#4 - - | E4 - - - - - | - - - - - - | E4 - - - - - | - - - - - -' },
        croa: { i: 'croa', d: 2, v: 0.6, p: ('--x---' + '------' + '-x----' + '---x--').repeat(2) },
        bod: { i: 'bodhran', d: 2, v: 0.5, p: 'X-----'.repeat(8) },
      } }],
    ],
  };
  const envieA = 'B5 . . E6 . . | F6 . E6 D6 . C6 | B5 . . G5 . . | F#5 . . D#5 . .';
  const envieB = 'E6 . D6 C6 . B5 | A5 . B5 C6 . A5 | G5 . F#5 E5 . . | D#5 . . B4 . .';
  const envieKal = 'E4 G4 B4 E5 B4 G4 E4 G4 B4 E5 B4 G4 | F4 A4 C5 F5 C5 A4 F4 A4 C5 F5 C5 A4 | E4 G4 B4 E5 B4 G4 E4 G4 B4 E5 B4 G4 | D4 F#4 A4 D5 A4 F#4 B3 D#4 F#4 B4 F#4 D#4';
  S.bossVert = {
    bpm: 120, tpb: 6, barTicks: 12,
    mix: { kal: { rev: 0.25, pan: -0.25, gain: 0.55 }, bod: { rev: 0.15, gain: 0.55 }, mel: { rev: 0.3, pan: 0.1, gain: 0.85 }, double: { rev: 0.45, pan: 0.45, gain: 0.65 }, basse: { rev: 0.1, gain: 0.8 }, croa: { rev: 0.3 } },
    loop: [envieA, envieB].map(mel => ({ bars: 4, parts: {
      kal: { i: 'kalimba', d: 1, v: 0.55, p: envieKal },
      bod: { i: 'bodhran', d: 1, v: 0.75, p: 'X--x-xX-xx-x'.repeat(4) },
      mel: { i: 'clarinette', d: 2, v: 0.7, p: mel },
      double: { i: 'pipeau', d: 2, v: 0.45, p: echo(mel, 1), o: { detune: -40 } },
      basse: { i: 'basse', d: 6, v: 0.55, p: 'E2 E2 | F2 F2 | E2 E2 | D2 B1' },
      croa: { i: 'croa', d: 2, v: 0.5, p: 'x-----'.repeat(4) },
    } })),
  };

  // ---------------- ORANGE ----------------
  const oom = (ch) => ch.map(c => '- @' + c + ':3 - @' + c + ':3').join(' | ');
  S.orange = {
    bpm: [120, 168], tpb: 4, barTicks: 8,
    wobble: m => (m > 0.6 ? (m - 0.6) * 70 : 0), // le manège se détraque
    mix: { mel: { rev: 0.25, pan: 0.15, gain: 2 }, tuba: { rev: 0.1, gain: 1.7 }, oom: { rev: 0.2, pan: -0.2, gain: 1.3 }, glock: { rev: 0.35, pan: 0.3, gain: 1.5 }, bloc: { rev: 0.15, pan: -0.35, gain: 1.5 }, tamb: { rev: 0.15, pan: 0.35, gain: 1.5 }, cym: { rev: 0.3, gain: 1.3 } },
    tiers: [
      [{ bars: 8, parts: {
        mel: { i: 'accordeon', d: 2, v: 0.7, p: 'A5 C6 F6 . | E6 D6 C6 Bb5 | G5 Bb5 E6 . | F6 . C6 - | A5 C6 F6 A6 | G6 F6 D6 Bb5 | C6 . E6 G6 | F6 . - -' },
        tuba: { i: 'tuba', d: 2, v: 0.6, p: 'F2 - C3 - | C2 - G2 - | C2 - G2 - | F2 - C3 - | F2 - C3 - | Bb1 - F2 - | C2 - G2 - | F2 - F2 -' },
        oom: { i: 'accordeon', d: 2, v: 0.45, p: oom(['F', 'C7', 'C7', 'F', 'F', 'Bb', 'C7', 'F']) },
        glock: { i: 'glock', d: 2, v: 0.5, p: '- - - C7 | - - - - | - - - C7 | - - A6 - | - - - C7 | - - - - | - - - E7 | F7 - - -' },
        bloc: { i: 'bloc', d: 1, v: 0.5, p: 'x---o---'.repeat(8) },
        tamb: { i: 'tambourin', d: 1, v: 0.45, p: '--x---x-'.repeat(8) },
      } }],
      [{ bars: 8, parts: {
        mel: { i: 'accordeon', d: 1, v: 0.7, p: 'A5 . C6 . F6 . A6 . | G6 F6 E6 D6 C6 . Bb5 . | G5 . Bb5 . E6 . G6 . | F6 . . . C6 . - . | A5 . C6 . F6 . A6 . | Bb6 A6 G6 F6 D6 . Bb5 . | C6 . E6 . G6 . Bb6 . | A6 . F6 . - . - .' },
        glock: { i: 'glock', d: 1, v: 0.35, p: 'A5 . C6 . F6 . A6 . | G6 F6 E6 D6 C6 . Bb5 . | G5 . Bb5 . E6 . G6 . | F6 . . . C6 . - . | A5 . C6 . F6 . A6 . | Bb6 A6 G6 F6 D6 . Bb5 . | C6 . E6 . G6 . Bb6 . | A6 . F6 . - . - .' },
        tuba: { i: 'tuba', d: 2, v: 0.6, p: 'F2 - C3 - | C2 - G2 - | C2 - G2 - | F2 - C3 - | F2 - C3 - | Bb1 - F2 - | C2 - G2 - | F2 - F2 -' },
        oom: { i: 'accordeon', d: 2, v: 0.45, p: oom(['F', 'C7', 'C7', 'F', 'F', 'Bb', 'C7', 'F']) },
        bloc: { i: 'bloc', d: 1, v: 0.5, p: 'x-o-x-o-'.repeat(8) },
        tamb: { i: 'tambourin', d: 1, v: 0.5, p: 'xxxxxxxx'.repeat(8) },
      } }],
      [{ bars: 8, parts: {
        mel: { i: 'accordeon', d: 1, v: 0.7, p: 'A5 A5 C6 C6 F6 F6 A6 A6 | A6 A6 C7 C7 Eb6 Eb6 F#6 F#6 | G6 G6 Bb6 Bb6 D6 D6 G6 G6 | E6 E6 G6 G6 Bb6 Bb6 C7 C7 | A6 A6 F6 F6 C6 C6 A5 A5 | C6 C6 Eb6 Eb6 F#6 F#6 A6 A6 | Bb6 A6 G6 F6 E6 D6 C6 Bb5 | A5 . F6 . A6 . F6 .' },
        tuba: { i: 'tuba', d: 2, v: 0.6, p: 'F2 C3 F2 C3 | F#2 C3 F#2 C3 | G2 D3 G2 D3 | C2 G2 C2 G2 | F2 C3 F2 C3 | F#2 C3 F#2 C3 | G2 D3 C2 G2 | F2 C3 F2 -' },
        oom: { i: 'accordeon', d: 2, v: 0.45, p: '- @F:3 - @F:3 | - @F#dim:3 - @F#dim:3 | - @Gm:3 - @Gm:3 | - @C7:3 - @C7:3 | - @F:3 - @F:3 | - @F#dim:3 - @F#dim:3 | - @Gm:3 - @C7:3 | - @F:3 - @F:3' },
        cym: { i: 'cymbale', d: 8, v: 0.45, p: 'x-x-x-x-' },
        tamb: { i: 'tambourin', d: 1, v: 0.55, p: 'xxxxxxxx'.repeat(8) },
        bloc: { i: 'bloc', d: 1, v: 0.55, p: 'xoxoxoxo'.repeat(8) },
      } }],
    ],
  };
  S.bossOrange = {
    bpm: 176, tpb: 4, barTicks: 8,
    mix: { mel: { rev: 0.25, pan: 0.15 }, tuba: { rev: 0.1 }, oom: { rev: 0.2, pan: -0.2, gain: 0.65 }, glock: { rev: 0.35, pan: 0.3 }, grosse: { rev: 0.05 }, caisse: { rev: 0.2 }, cym: { rev: 0.3 } },
    loop: ['C6 . C6 C6 D6 . C6 . | Bb5 . A5 . G5 . F5 . | C6 . C6 C6 D6 . E6 . | F6 . C6 . A5 . F5 .',
      'A5 Bb5 C6 D6 E6 F6 G6 A6 | Bb6 . G6 . E6 . C6 . | A5 Bb5 C6 D6 E6 F6 G6 A6 | F6 . . . C7 . . .'].map(mel => ({ bars: 4, parts: {
      mel: { i: 'accordeon', d: 1, v: 0.75, p: mel },
      tuba: { i: 'tuba', d: 2, v: 0.65, p: 'F2 C3 F2 C3 | C2 G2 C2 G2 | F2 C3 F2 C3 | C2 G2 F2 -' },
      oom: { i: 'accordeon', d: 2, v: 0.45, p: '- @F:3 - @F:3 | - @C7:3 - @C7:3 | - @F:3 - @F:3 | - @C7:3 @F:3 -' },
      glock: { i: 'glock', d: 2, v: 0.5, p: 'C7 - C7 - | Bb6 - G6 - | C7 - C7 - | A6 - F6 -' },
      grosse: { i: 'grosse', d: 1, v: 0.6, p: 'x---x---'.repeat(4) },
      caisse: { i: 'caisse', d: 1, v: 0.45, p: '--x---x-'.repeat(3) + '--x-x-xx' },
      cym: { i: 'cymbale', d: 8, v: 0.4, p: 'x-x-' },
    } })),
  };

  // ---------------- VIOLET ----------------
  S.violet = {
    bpm: [72, 58], tpb: 4, barTicks: 16,
    mix: { mel: { rev: 0.55, pan: 0.1, gain: 1.3 }, harpe: { rev: 0.45, pan: -0.25, gain: 1.15 }, choeur: { rev: 0.6, gain: 1 }, cloche: { rev: 0.6, pan: 0.3 }, tri: { rev: 0.6, pan: -0.3 }, coeur: { rev: 0.15, gain: 1.2 } },
    tiers: [
      [{ bars: 8, parts: {
        mel: { i: 'theremine', d: 2, v: 0.6, p: 'A5 . C6 . F6 . . . | F6 . E6 . D6 . . . | D6 . B5 . G5 . . . | C6 . . . E5 . . . | F5 . A5 . D6 . . . | D6 . B5 . G5 . . . | E5 . G5 . B5 . . . | A5 . . . . . . -', o: { vibrato: 14 } },
        harpe: { i: 'harpe', d: 2, v: 0.45, p: 'F3 C4 E4 A4 C5 A4 E4 C4 | F3 D4 G4 B4 D5 B4 G4 D4 | E3 B3 D4 G4 B4 G4 D4 B3 | A2 E3 G3 C4 E4 C4 G3 E3 | D3 A3 C4 F4 A4 F4 C4 A3 | G2 D3 G3 B3 D4 B3 G3 D3 | C3 G3 B3 E4 G4 E4 B3 G3 | F3 C4 E4 A4 C5 A4 F4 C4' },
        choeur: { i: 'choeur', d: 16, v: 0.45, p: 'F4+A4+E5 | F4+B4+D5 | E4+G4+D5 | E4+A4+C5 | F4+A4+D5 | D4+G4+B4 | E4+G4+B4 | F4+A4+E5' },
        cloche: { i: 'cloche', d: 16, v: 0.35, p: 'C6 | B5 | B5 | A5 | A5 | B5 | G5 | A5' },
        tri: { i: 'triangle', d: 8, v: 0.3, p: 'x-x-x-x-x-x-x-x-' },
      } }],
      [{ bars: 8, parts: {
        mel: { i: 'theremine', d: 2, v: 0.6, p: 'Ab5 . C6 . F6 . . . | F6 . Eb6 . Db6 . . . | Db6 . F6 . Bb5 . . . | C6 . . . G5 . . . | Ab5 . G5 . F5 . . . | Ab5 . Db6 . C6 . . . | Bb5 . Ab5 . G5 . . . | F5 . . . . . . -', o: { vibrato: 40 } },
        harpe: { i: 'harpe', d: 2, v: 0.4, p: 'F3 C4 F4 Ab4 C5 Ab4 F4 C4 | Db3 Ab3 Db4 F4 Ab4 F4 Db4 Ab3 | Bb2 F3 Bb3 Db4 F4 Db4 Bb3 F3 | C3 G3 C4 E4 G4 E4 C4 G3 | F3 C4 F4 Ab4 C5 Ab4 F4 C4 | Db3 Ab3 Db4 F4 Ab4 F4 Db4 Ab3 | Bb2 F3 Db4 F4 C3 G3 E4 G4 | F3 C4 F4 Ab4 C5 . . .' },
        choeur: { i: 'choeur', d: 16, v: 0.45, p: 'F4+Ab4+C5 | F4+Ab4+Db5 | F4+Bb4+Db5 | E4+G4+C5 | F4+Ab4+C5 | F4+Ab4+Db5 | F4+Bb4+Db5 | F4+Ab4+C5' },
        coeur: { i: 'coeur', d: 16, v: 0.45, p: 'xxxxxxxx' },
      } }],
      [{ bars: 8, parts: {
        mel: { i: 'theremine', d: 2, v: 0.6, p: 'C6 . . . . . . . | B5 . . . . . . . | Ab5 . . . F5 . . . | Gb5 . . . . . . . | C6 . . . . . . . | B5 . . . Ab5 . . . | F5 . . . E5 . . . | F5 . . . . . . -', o: { vibrato: 60, glisse: 0.8 } },
        choeur: { i: 'choeur', d: 16, v: 0.5, p: 'F3+C4 | F3+Gb3 | F3+C4 | F3+B3 | F3+C4 | F3+Gb3 | E3+B3 | F3+C4', o: { attack: 1.2 } },
        cloche: { i: 'cloche', d: 8, v: 0.4, p: 'F4 B4 | F4 B4 | F4 B4 | F4 B4 | F4 B4 | F4 B4 | F4 B4 | F4 -' },
        coeur: { i: 'coeur', d: 4, v: 0.6, p: 'x-x-'.repeat(8) },
      } }],
    ],
  };
  S.bossViolet = {
    bpm: 92, tpb: 4, barTicks: 16,
    mix: { choeur: { rev: 0.55, gain: 0.85 }, tamb: { rev: 0.25, gain: 0.7 }, mel: { rev: 0.5, pan: 0.15 }, cloche: { rev: 0.6, pan: -0.3 }, coeur: { rev: 0.1 }, basse: { rev: 0.1 } },
    loop: ['C6 . . . Ab5 . F5 . | Ab5 . . . Db6 . C6 . | Bb5 . . . Db6 . F6 . | E6 . . . . . . .',
      'F6 . . . E6 . C6 . | Db6 . . . C6 . Ab5 . | Bb5 . . . Ab5 . G5 . | G5 . . . . . . .'].map(mel => ({ bars: 4, parts: {
      choeur: { i: 'choeur', d: 8, v: 0.5, p: 'F3+Ab3+C4 . | Db3+F3+Ab3 . | Bb2+Db3+F3 . | C3+E3+G3 .' },
      tamb: { i: 'tambour', d: 1, v: 0.8, p: 'X-----x-X---x-x-'.repeat(4) },
      mel: { i: 'theremine', d: 2, v: 0.65, p: mel, o: { vibrato: 45 } },
      cloche: { i: 'cloche', d: 16, v: 0.4, p: 'F5 | Db5 | Bb4 | C5' },
      coeur: { i: 'coeur', d: 4, v: 0.5, p: 'x-x-'.repeat(4) },
      basse: { i: 'basse', d: 2, v: 0.5, p: 'F2 F2 - F2 F2 - F2 C2 | Db2 Db2 - Db2 Db2 - Db2 Ab1 | Bb1 Bb1 - Bb1 Bb1 - Bb1 F1 | C2 C2 - C2 C2 - E2 G2' },
    } })),
  };
})();
