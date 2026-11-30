// Les musiques. Un même thème (« le thème du magicien ») traverse tout le jeu, joué
// à chaque fois par les instruments de la couleur :
//   gris   : boîte à musique + tic-tac d'horloge (la routine)
//   bleu   : célesta + harpe + nappes (berceuse marine) → pluie, ré mineur, violoncelles
//   jaune  : flûte + ukulélé + maracas (été) → bourdonnement, cigales, accords qui grincent
//   rouge  : guitare flamenca + violon + castagnettes (passion) → tambours de guerre, cuivres
//   fin    : tous les instruments ensemble (le mélange des couleurs)
// Notation : un mot par pas ; « . » prolonge la note, « - » silence, « @Am » accord, « + » notes simultanées.
// d = nombre de ticks par mot. Percussions : un caractère par pas (x, X accent, o variante).
'use strict';
MC.songs = {};

// ---------------- TITRE : le thème du magicien (do majeur, valse) ----------------
MC.songs.titre = {
  bpm: 92, tpb: 4, barTicks: 12,
  mix: { mel: { rev: 0.45, pan: 0.1 }, harpe: { rev: 0.35, pan: -0.25 }, nappe: { rev: 0.5, gain: 0.8 }, basse: { rev: 0.1 }, tri: { rev: 0.5 } },
  loop: [
    { bars: 8, parts: {
      mel: { i: 'celesta', d: 2, v: 0.75, p: 'E5 . G5 . C6 . | C6 . B5 . A5 . | A5 . C6 . F5 . | G5 . . . D5 . | E5 . D5 . C5 . | E5 . A5 . G5 . | F5 . E5 . D5 . | C5 . . . - -' },
      harpe: { i: 'harpe', d: 2, v: 0.55, p: 'C3 G3 C4 E4 G4 E4 | A2 E3 A3 C4 E4 C4 | F2 C3 F3 A3 C4 A3 | G2 D3 G3 B3 D4 B3 | C3 G3 C4 E4 G4 E4 | A2 E3 A3 C4 E4 C4 | D3 A3 D4 G2 D3 B3 | C3 G3 C4 E4 G4 C5' },
      nappe: { i: 'nappe', d: 12, v: 0.5, p: 'E4+G4 | C4+E4 | A3+C4 | B3+D4 | E4+G4 | C4+E4 | F4+A4 | E4+G4' },
      basse: { i: 'basse', d: 4, v: 0.45, p: 'C3 - - | A2 - - | F2 - - | G2 - - | C3 - - | A2 - - | D3 - G2 | C3 - -' },
    } },
    { bars: 8, parts: {
      mel: { i: 'celesta', d: 2, v: 0.7, p: 'G5 . E5 . C5 . | A5 . F5 . C5 . | B5 . G5 . D5 . | C6 . . . G5 . | A5 . G5 . F5 . | E5 . D5 . C5 . | D5 . . . B4 . | C5 . . . . .' },
      harpe: { i: 'harpe', d: 2, v: 0.5, p: 'C3 G3 C4 E4 G4 E4 | F2 C3 F3 A3 C4 A3 | G2 D3 G3 B3 D4 B3 | C3 G3 C4 E4 G4 E4 | F2 C3 F3 A3 C4 A3 | C3 G3 C4 E4 G4 E4 | G2 D3 G3 B3 D4 B3 | C3 G3 C4 E4 G4 C5' },
      nappe: { i: 'nappe', d: 12, v: 0.5, p: 'E4+G4 | F4+A4 | D4+G4 | E4+G4 | F4+A4 | E4+G4 | D4+G4 | E4+G4' },
      basse: { i: 'basse', d: 4, v: 0.45, p: 'C3 - - | F2 - - | G2 - - | C3 - - | F2 - - | C3 - - | G2 - - | C3 - -' },
      tri: { i: 'triangle', d: 12, v: 0.4, p: 'x.......' },
    } },
  ],
};

// ---------------- NIVEAU GRIS (tutoriel) : boîte à musique qui finit par s'essouffler ----------------
MC.songs.gris = {
  bpm: [84, 62], tpb: 4, barTicks: 12,
  wobble: m => m * 28, // la boîte à musique se désaccorde quand l'ennui gagne
  mix: { mel: { rev: 0.3, pan: 0.15 }, acc: { rev: 0.25, pan: -0.2, gain: 0.7 }, basse: { rev: 0.2, gain: 0.8 }, tic: { rev: 0.1, gain: 0.9 } },
  tiers: [
    [ // calme
      { bars: 8, parts: {
        mel: { i: 'boite', d: 2, v: 0.8, p: 'E5 . G5 . C6 . | C6 . B5 . A5 . | A5 . C6 . F5 . | G5 . . . D5 . | E5 . D5 . C5 . | E5 . A5 . G5 . | F5 . E5 . D5 . | C5 . . . - -' },
        acc: { i: 'boite', d: 4, v: 0.45, p: '- E4+G4 E4+G4 | - C4+E4 C4+E4 | - A4+C5 A4+C5 | - B4+D5 B4+D5 | - E4+G4 E4+G4 | - C4+E4 C4+E4 | - F4+A4 B4+D5 | - E4+G4 E4+G4' },
        basse: { i: 'boite', d: 4, v: 0.6, p: 'C4 - - | A3 - - | F3 - - | G3 - - | C4 - - | A3 - - | D4 - G3 | C4 - -' },
        tic: { i: 'horloge', d: 4, v: 0.5, p: 'xoxoxoxoxoxoxoxoxoxoxoxo' },
      } },
    ],
    [ // ça se répète
      { bars: 8, parts: {
        mel: { i: 'boite', d: 2, v: 0.75, p: 'E5 . . . C6 . | B5 . . . A5 . | A5 . . . F5 . | G5 . . . - - | E5 . . . C5 . | E5 . . . G5 . | F5 . . . D5 . | C5 . . . - -' },
        acc: { i: 'boite', d: 4, v: 0.4, p: '- E4+G4 E4+G4 | - C4+E4 C4+E4 | - A4+C5 A4+C5 | - B4+D5 B4+D5 | - E4+G4 E4+G4 | - C4+E4 C4+E4 | - F4+A4 B4+D5 | - E4+G4 E4+G4' },
        basse: { i: 'boite', d: 4, v: 0.6, p: 'C4 - - | A3 - - | F3 - - | G3 - - | C4 - - | A3 - - | D4 - G3 | C4 - -' },
        tic: { i: 'horloge', d: 4, v: 0.6, p: 'xoxoxoxoxoxoxoxoxoxoxoxo' },
      } },
    ],
    [ // l'ennui : toujours la même note
      { bars: 8, parts: {
        mel: { i: 'boite', d: 2, v: 0.7, p: 'E5 . . . E5 . | E5 . . . D5 . | E5 . . . E5 . | E5 . . . - - | E5 . . . E5 . | E5 . . . D5 . | C5 . . . - - | - - - - - -' },
        acc: { i: 'boite', d: 4, v: 0.35, p: '- E4+G4 - | - E4+G4 - | - E4+G4 - | - E4+G4 - | - E4+G4 - | - E4+G4 - | - E4+G4 - | - - -' },
        basse: { i: 'boite', d: 4, v: 0.55, p: 'C4 - - | C4 - - | C4 - - | C4 - - | C4 - - | C4 - - | C4 - - | C4 - -' },
        tic: { i: 'horloge', d: 4, v: 0.75, p: 'xoxoxoxoxoxoxoxoxoxoxoxo' },
      } },
    ],
  ],
};

// ---------------- BLEU : berceuse marine (ré majeur, 6/8) → pluie (ré mineur) ----------------
// Pulsation = noire pointée ; tpb 6 = double-croches ; une mesure = 12 ticks.
MC.songs.bleu = {
  bpm: [54, 44], tpb: 6, barTicks: 12,
  mix: { mel: { rev: 0.5, pan: 0.15 }, harpe: { rev: 0.4, pan: -0.25 }, nappe: { rev: 0.55, gain: 0.85 }, cello: { rev: 0.4, pan: -0.1 }, basse: { rev: 0.15 } },
  tiers: [
    [
      { bars: 8, parts: {
        mel: { i: 'celesta', d: 2, v: 0.75, p: 'F#5 . A5 D6 . . | D6 . C#6 B5 . . | B5 . D6 G5 . . | A5 . . E5 . . | F#5 . E5 D5 . . | F#5 . B5 A5 . . | G5 . F#5 E5 . . | D5 . . . . -' },
        harpe: { i: 'harpe', d: 2, v: 0.5, p: 'D3 A3 D4 F#4 D4 A3 | B2 F#3 B3 D4 B3 F#3 | G2 D3 G3 B3 G3 D3 | A2 E3 A3 C#4 A3 E3 | D3 A3 D4 F#4 D4 A3 | B2 F#3 B3 D4 B3 F#3 | E3 B3 G4 A2 E3 C#4 | D3 A3 D4 F#4 A4 D5' },
        nappe: { i: 'nappe', d: 6, v: 0.45, p: 'F#4+A4 . | D4+F#4 . | B3+D4 . | C#4+E4 . | F#4+A4 . | D4+F#4 . | G3+B3 A3+C#4 | F#4+A4 .' },
        basse: { i: 'basse', d: 6, v: 0.4, p: 'D3 . | B2 . | G2 . | A2 . | D3 . | B2 . | E2 A2 | D3 .' },
      } },
    ],
    [
      { bars: 8, parts: {
        mel: { i: 'celesta', d: 2, v: 0.7, p: 'F5 . A5 D6 . . | D6 . C6 Bb5 . . | Bb5 . D6 G5 . . | A5 . . E5 . . | F5 . E5 D5 . . | F5 . Bb5 A5 . . | G5 . F5 E5 . . | D5 . . . . -' },
        harpe: { i: 'harpe', d: 2, v: 0.45, p: 'D3 A3 D4 F4 D4 A3 | Bb2 F3 Bb3 D4 Bb3 F3 | G2 D3 G3 Bb3 G3 D3 | A2 E3 A3 C#4 A3 E3 | D3 A3 D4 F4 D4 A3 | Bb2 F3 Bb3 D4 Bb3 F3 | G2 D3 Bb3 A2 E3 C#4 | D3 A3 D4 F4 A4 D5' },
        nappe: { i: 'nappe', d: 6, v: 0.45, p: 'F4+A4 . | D4+F4 . | Bb3+D4 . | C#4+E4 . | F4+A4 . | D4+F4 . | Bb3+D4 A3+C#4 | F4+A4 .' },
        cello: { i: 'cordes', d: 6, v: 0.45, p: 'D3 . | Bb2 . | G2 . | A2 . | D3 . | Bb2 . | G2 A2 | D3 .' },
      } },
    ],
    [
      { bars: 8, parts: {
        mel: { i: 'celesta', d: 2, v: 0.6, p: 'A5 . . . . . | G5 . F5 D5 . . | F5 . . . . . | E5 . . C#5 . . | D5 . . . . . | Bb4 . . A4 . . | C#5 . . E5 . . | D5 . . . . -' },
        cello: { i: 'cordes', d: 6, v: 0.6, p: 'D3 . | G2 . | Bb2 . | A2 . | D3 . | G2 . | A2 . | D3 .', o: { attack: 0.5 } },
        nappe: { i: 'nappe', d: 6, v: 0.4, p: 'D4+F4+A4 . | G3+Bb3+D4 . | Bb3+D4+F4 . | A3+C#4+E4 . | D4+F4+A4 . | G3+Bb3+D4 . | A3+C#4+E4 . | D4+F4+A4 .', o: { cut: 700 } },
        harpe: { i: 'harpe', d: 2, v: 0.35, p: 'D3 - - A3 - - | G2 - - D3 - - | Bb2 - - F3 - - | A2 - - E3 - - | D3 - - A3 - - | G2 - - D3 - - | A2 - - E3 - - | D3 - - - - -' },
      } },
    ],
  ],
};

MC.songs.bossBleu = {
  bpm: 68, tpb: 6, barTicks: 12,
  mix: { mel: { rev: 0.45, pan: 0.1 }, osti: { rev: 0.3, pan: -0.2, gain: 0.8 }, cello: { rev: 0.3 }, timp: { rev: 0.35 }, nappe: { rev: 0.5, gain: 0.7 } },
  loop: [
    { bars: 8, parts: {
      osti: { i: 'cordes', d: 2, v: 0.5, p: 'D4 A3 D4 F4 D4 A3 | D4 Bb3 D4 F4 D4 Bb3 | D4 Bb3 D4 G4 D4 Bb3 | C#4 A3 C#4 E4 C#4 A3 | D4 A3 D4 F4 D4 A3 | D4 Bb3 D4 F4 D4 Bb3 | D4 Bb3 D4 E4 C#4 A3 | D4 A3 D4 F4 A4 D5', o: { attack: 0.02, cut: 3000 } },
      cello: { i: 'cordes', d: 6, v: 0.6, p: 'D3 D3 | Bb2 Bb2 | G2 G2 | A2 A2 | D3 D3 | Bb2 Bb2 | G2 A2 | D3 D3', o: { attack: 0.05 } },
      timp: { i: 'timbale', d: 2, v: 0.7, p: 'D3 - - - - A2 | D3 - - - - - | D3 - - - - A2 | A2 - - A2 - A2 | D3 - - - - A2 | D3 - - - - - | D3 - - A2 - A2 | D3 - A2 D3 - -' },
      mel: { i: 'celesta', d: 2, v: 0.8, p: 'A5 . . D6 . . | F6 . E6 D6 . . | D6 . . Bb5 . . | A5 . . . . . | A5 . G5 F5 . . | F5 . Bb5 A5 . . | G5 . F5 E5 . . | D5 . . . . .' },
      nappe: { i: 'nappe', d: 12, v: 0.4, p: 'D4+F4 | D4+F4 | D4+G4 | C#4+E4 | D4+F4 | D4+F4 | D4+G4 | D4+F4' },
    } },
  ],
};

// ---------------- JAUNE : été (sol majeur) → canicule et éblouissement ----------------
MC.songs.jaune = {
  bpm: [112, 120], tpb: 4, barTicks: 16,
  mix: { mel: { rev: 0.3, pan: 0.15 }, uke: { rev: 0.2, pan: -0.25 }, basse: { rev: 0.1 }, mara: { rev: 0.1, pan: 0.3 }, grosse: { rev: 0.05 }, cig: { rev: 0.4, gain: 0.6 }, buzz: { rev: 0.25, pan: 0.2, gain: 0.8 } },
  tiers: [
    [
      { bars: 8, parts: {
        mel: { i: 'flute', d: 2, v: 0.7, p: 'B4 . D5 . G5 . . - | G5 . F#5 . E5 . . - | E5 . G5 . C5 . . - | D5 . . . A4 . . - | B4 . A4 . G4 . . - | B4 . E5 . D5 . . - | C5 . B4 . A4 . F#4 . | G4 . . . - - - -' },
        uke: { i: 'ukulele', d: 2, v: 0.6, s: 0.012, p: '@G:3 - @G:3 @G:3 - @G:3 - @G:3 | @Em:3 - @Em:3 @Em:3 - @Em:3 - @Em:3 | @C:4 - @C:4 @C:4 - @C:4 - @C:4 | @D:4 - @D:4 @D:4 - @D:4 - @D:4 | @G:3 - @G:3 @G:3 - @G:3 - @G:3 | @Em:3 - @Em:3 @Em:3 - @Em:3 - @Em:3 | @Am:3 - @Am:3 @Am:3 - @D:4 - @D:4 | @G:3 - @G:3 @G:3 - @G:3 - -' },
        basse: { i: 'basse', d: 4, v: 0.5, p: 'G2 - D3 - | E2 - B2 - | C3 - G2 - | D3 - A2 - | G2 - D3 - | E2 - B2 - | A2 - D3 - | G2 - G2 -' },
        mara: { i: 'maracas', d: 1, v: 0.7, p: 'x-xxx-xxx-xxx-xx'.repeat(8) },
        grosse: { i: 'grosse', d: 1, v: 0.5, p: 'x-------x-------'.repeat(8) },
      } },
    ],
    [
      { bars: 8, parts: {
        mel: { i: 'flute', d: 2, v: 0.7, p: 'D5 . G5 . B5 . . - | B5 . A5 . G5 . . - | G5 . E5 . C6 . . - | A5 . . . D5 . . - | B4 . D5 . G5 . . - | B5 . A5 . G5 . . - | E5 . C6 . A5 . F#5 . | G5 . . . - - - -' },
        uke: { i: 'ukulele', d: 2, v: 0.6, s: 0.01, p: '@G:3 - @G:3 @G:3 - @G:3 - @G:3 | @Bm:3 - @Bm:3 @Bm:3 - @Bm:3 - @Bm:3 | @C:4 - @C:4 @C:4 - @C:4 - @C:4 | @D7:3 - @D7:3 @D7:3 - @D7:3 - @D7:3 | @G:3 - @G:3 @G:3 - @G:3 - @G:3 | @Bm:3 - @Bm:3 @Bm:3 - @Bm:3 - @Bm:3 | @C:4 - @C:4 @C:4 - @D7:3 - @D7:3 | @G:3 - @G:3 @G:3 - @G:3 - -' },
        basse: { i: 'basse', d: 4, v: 0.5, p: 'G2 - D3 - | B2 - F#2 - | C3 - G2 - | D3 - A2 - | G2 - D3 - | B2 - F#2 - | C3 - D3 - | G2 - G2 -' },
        mara: { i: 'maracas', d: 1, v: 0.75, p: 'xxxxxxxxxxxxxxxx'.repeat(8) },
        grosse: { i: 'grosse', d: 1, v: 0.55, p: 'x-------x-------'.repeat(8) },
        cig: { i: 'bourdon', d: 16, v: 0.2, p: 'G6 | G6 | G6 | G6 | G6 | G6 | G6 | G6' },
      } },
    ],
    [
      { bars: 8, parts: {
        buzz: { i: 'bourdon', d: 2, v: 0.5, p: 'G5 - G5 - G5 - G5 - | Ab5 - Ab5 - Ab5 - Ab5 - | G5 - G5 - G5 - G5 - | F5 - F5 - Gb5 - F5 - | G5 - G5 - G5 - G5 - | Ab5 - Ab5 - Ab5 - Ab5 - | Bb5 - Bb5 - A5 - A5 - | G5 - G5 - G5 - G5 -' },
        mel: { i: 'flute', d: 2, v: 0.7, p: 'B5 . . . Bb5 . . . | C6 . . . B5 . . . | D6 . . . C#6 . . . | D6 . . . . . . - | B5 . . . Bb5 . . . | C6 . . . B5 . . . | Eb6 . . . D6 . . . | D6 . . . . . . -' },
        uke: { i: 'ukulele', d: 2, v: 0.6, s: 0.008, p: '@G:3 - @G:3 @G:3 - @G:3 - @G:3 | @Ab:3 - @Ab:3 @Ab:3 - @Ab:3 - @Ab:3 | @G:3 - @G:3 @G:3 - @G:3 - @G:3 | @F:3 - @F:3 @F:3 - @F:3 - @F:3 | @G:3 - @G:3 @G:3 - @G:3 - @G:3 | @Ab:3 - @Ab:3 @Ab:3 - @Ab:3 - @Ab:3 | @Bb:3 - @Bb:3 @Bb:3 - @A:3 - @A:3 | @G:3 - @G:3 @G:3 - @G:3 - -' },
        basse: { i: 'basse', d: 2, v: 0.5, p: 'G2 G2 G2 G2 G2 G2 G2 G2 | Ab2 Ab2 Ab2 Ab2 Ab2 Ab2 Ab2 Ab2 | G2 G2 G2 G2 G2 G2 G2 G2 | F2 F2 F2 F2 F2 F2 F2 F2 | G2 G2 G2 G2 G2 G2 G2 G2 | Ab2 Ab2 Ab2 Ab2 Ab2 Ab2 Ab2 Ab2 | Bb2 Bb2 Bb2 Bb2 A2 A2 A2 A2 | G2 G2 G2 G2 G2 G2 G2 G2' },
        mara: { i: 'maracas', d: 1, v: 0.8, p: 'xxxxxxxxxxxxxxxx'.repeat(8) },
        grosse: { i: 'grosse', d: 1, v: 0.6, p: 'x---x---x---x---'.repeat(8) },
        cig: { i: 'bourdon', d: 16, v: 0.3, p: 'G6 | Ab6 | G6 | G6 | G6 | Ab6 | A6 | G6' },
      } },
    ],
  ],
};

MC.songs.bossJaune = {
  bpm: 132, tpb: 4, barTicks: 16,
  mix: { arp: { rev: 0.2, pan: -0.2, gain: 0.7 }, cuiv: { rev: 0.3, pan: 0.15 }, mel: { rev: 0.3 }, grosse: { rev: 0.05 }, caisse: { rev: 0.2 }, charley: { rev: 0.05, pan: 0.3 }, basse: { rev: 0.1 } },
  loop: [
    { bars: 4, parts: {
      arp: { i: 'bourdon', d: 1, v: 0.45, p: 'G4 Bb4 D5 G5 D5 Bb4 G4 Bb4 D5 G5 D5 Bb4 G4 Bb4 D5 Bb4 | Ab4 C5 Eb5 Ab5 Eb5 C5 Ab4 C5 Eb5 Ab5 Eb5 C5 Ab4 C5 Eb5 C5 | F4 A4 C5 F5 C5 A4 F4 A4 C5 F5 C5 A4 F4 A4 C5 A4 | G4 B4 D5 G5 D5 B4 G4 B4 D5 G5 D5 B4 G4 B4 D5 B4' },
      cuiv: { i: 'cuivres', d: 4, v: 0.6, p: '@Gm:4 . . - | @Ab:4 . . - | @F:4 . . - | @G:4 . @G:4 -' },
      mel: { i: 'flute', d: 2, v: 0.8, p: 'Bb5 . D6 . G6 . . . | G6 . F6 . Eb6 . . . | Eb6 . G6 . C6 . . . | D6 . . . . . . .' },
      basse: { i: 'basse', d: 2, v: 0.55, p: 'G2 G2 - G2 G2 - G2 G2 | Ab2 Ab2 - Ab2 Ab2 - Ab2 Ab2 | F2 F2 - F2 F2 - F2 F2 | G2 G2 - G2 D2 - G2 D2' },
      grosse: { i: 'grosse', d: 1, v: 0.7, p: 'x---x---x---x---'.repeat(4) },
      caisse: { i: 'caisse', d: 1, v: 0.5, p: '----x-------x---'.repeat(3) + '----x-------x-xx' },
      charley: { i: 'charley', d: 1, v: 0.6, p: 'x-x-x-x-x-x-x-o-'.repeat(4) },
    } },
    { bars: 4, parts: {
      arp: { i: 'bourdon', d: 1, v: 0.45, p: 'G4 Bb4 D5 G5 D5 Bb4 G4 Bb4 D5 G5 D5 Bb4 G4 Bb4 D5 Bb4 | Ab4 C5 Eb5 Ab5 Eb5 C5 Ab4 C5 Eb5 Ab5 Eb5 C5 Ab4 C5 Eb5 C5 | F4 A4 C5 F5 C5 A4 F4 A4 C5 F5 C5 A4 F4 A4 C5 A4 | G4 B4 D5 G5 D5 B4 G4 B4 D5 G5 D5 B4 G4 B4 D5 B4' },
      cuiv: { i: 'cuivres', d: 2, v: 0.65, p: '@Gm:4 - @Gm:4 - - @Gm:4 . . | @Ab:4 - @Ab:4 - - @Ab:4 . . | @F:4 - @F:4 - - @F:4 . . | @G:4 . . . @G:4 . . .' },
      mel: { i: 'flute', d: 2, v: 0.8, p: 'G6 . . . F6 . Eb6 . | Eb6 . . . D6 . C6 . | C6 . . . A5 . C6 . | B5 . . . . . . .' },
      basse: { i: 'basse', d: 2, v: 0.55, p: 'G2 G2 - G2 G2 - G2 G2 | Ab2 Ab2 - Ab2 Ab2 - Ab2 Ab2 | F2 F2 - F2 F2 - F2 F2 | G2 G2 - G2 D2 - G2 D2' },
      grosse: { i: 'grosse', d: 1, v: 0.7, p: 'x---x---x---x---'.repeat(4) },
      caisse: { i: 'caisse', d: 1, v: 0.5, p: '----x-------x---'.repeat(3) + '----x---x-x-xxxx' },
      charley: { i: 'charley', d: 1, v: 0.6, p: 'x-x-x-x-x-x-x-o-'.repeat(4) },
    } },
  ],
};

// ---------------- ROUGE : passion flamenca (la mineur / phrygien) → colère ----------------
MC.songs.rouge = {
  bpm: [116, 142], tpb: 4, barTicks: 16,
  mix: { mel: { rev: 0.35, pan: 0.15 }, guit: { rev: 0.2, pan: -0.2 }, basse: { rev: 0.1 }, cast: { rev: 0.15, pan: 0.35 }, mains: { rev: 0.25, pan: -0.3 }, tamb: { rev: 0.2, gain: 0.45 }, cuiv: { rev: 0.3, gain: 0.7 }, sat: { rev: 0.1, gain: 0.28 } },
  tiers: [
    [
      { bars: 8, parts: {
        mel: { i: 'cordes', d: 2, v: 0.7, p: 'C5 . E5 . A5 . . - | B5 . A5 . G5 . . - | A5 . C6 . F5 . . - | E5 . . . B4 . . - | C5 . B4 . A4 . . - | B4 . D5 . G5 . F5 . | E5 . D5 . C5 . A4 . | B4 . . . G#4 . . -', o: { attack: 0.06 } },
        guit: { i: 'guitare', d: 1, v: 0.6, s: 0.014, p: '@Am - - @Am - - @Am - @Am - - @Am - @Am - - | @G - - @G - - @G - @G - - @G - @G - - | @F - - @F - - @F - @F - - @F - @F - - | @E - - @E - - @E - @E - - @E - @E - - | @Am - - @Am - - @Am - @Am - - @Am - @Am - - | @G - - @G - - @G - @G - - @G - @G - - | @F - - @F - - @F - @F - - @F - @F - - | @E - - @E - - @E - @E - - @E - @E - -' },
        basse: { i: 'basse', d: 2, v: 0.5, p: 'A2 - - A2 - - E2 - | G2 - - G2 - - D2 - | F2 - - F2 - - C3 - | E2 - - E2 - - B2 - | A2 - - A2 - - E2 - | G2 - - G2 - - D2 - | F2 - - F2 - - C3 - | E2 - - E2 - - E2 -' },
        cast: { i: 'castagnettes', d: 1, v: 0.55, p: 'x-xx-x-xx-x-x-x-'.repeat(8) },
        mains: { i: 'mains', d: 1, v: 0.5, p: '----x-------x---'.repeat(8) },
      } },
    ],
    [
      { bars: 8, parts: {
        mel: { i: 'cordes', d: 2, v: 0.75, p: 'A5 . C6 . E6 . . . | D6 . C6 . B5 . . . | C6 . A5 . F5 . A5 . | G#5 . . . E5 . . . | A5 . G5 . F5 . E5 . | D5 . G5 . B5 . G5 . | A5 . F5 . D5 . F5 . | E5 . . . . . . -', o: { attack: 0.04 } },
        guit: { i: 'guitare', d: 1, v: 0.65, s: 0.01, p: '@Am - - @Am - - @Am - @Am - - @Am - @Am - - | @G - - @G - - @G - @G - - @G - @G - - | @F - - @F - - @F - @F - - @F - @F - - | @E - - @E - - @E - @E - - @E - @E - - | @Dm - - @Dm - - @Dm - @Dm - - @Dm - @Dm - - | @G - - @G - - @G - @G - - @G - @G - - | @Dm - - @Dm - - @Dm - @Dm - - @Dm - @Dm - - | @E - - @E - - @E - @E - - @E - @E - -' },
        basse: { i: 'basse', d: 2, v: 0.55, p: 'A2 - A2 A2 - - E2 - | G2 - G2 G2 - - D2 - | F2 - F2 F2 - - C3 - | E2 - E2 E2 - - B2 - | D2 - D2 D2 - - A2 - | G2 - G2 G2 - - D2 - | D2 - D2 D2 - - A2 - | E2 - E2 E2 - - E2 -' },
        cast: { i: 'castagnettes', d: 1, v: 0.6, p: 'xxxx-xxxx-x-xxx-'.repeat(8) },
        mains: { i: 'mains', d: 1, v: 0.55, p: '--x-x---x-x-x---'.repeat(8) },
        tamb: { i: 'tambour', d: 1, v: 0.5, p: 'x-------x--x----'.repeat(8) },
      } },
    ],
    [
      { bars: 8, parts: {
        mel: { i: 'cordes', d: 2, v: 0.8, p: 'A5 A5 A5 A5 Bb5 . A5 . | A5 A5 A5 A5 Bb5 . C6 . | Bb5 . A5 . G5 . F5 . | E5 . F5 . G#5 . . . | A5 A5 A5 A5 Bb5 . A5 . | C6 . Bb5 . A5 . G5 . | F5 . E5 . F5 . G#5 . | A5 . . . . . . -', o: { attack: 0.02, cut: 3200 } },
        cuiv: { i: 'cuivres', d: 4, v: 0.65, p: '@Am:4 - - - | @Bb:4 - - - | @Am:4 - @G:4 - | @A:4 - - - | @Am:4 - - - | @Bb:4 - - - | @G:4 - @Bb:4 - | @A:4 . . .' },
        sat: { i: 'saturee', d: 2, v: 0.55, p: 'A1 A1 - A1 A1 - Bb1 A1 | A1 A1 - A1 A1 - Bb1 A1 | A1 A1 - A1 G1 - G1 G1 | A1 A1 - A1 A1 - Bb1 A1 | A1 A1 - A1 A1 - Bb1 A1 | Bb1 Bb1 - Bb1 Bb1 - C2 Bb1 | G1 G1 - G1 Bb1 - Bb1 Bb1 | A1 A1 - A1 A1 - A1 A1' },
        tamb: { i: 'tambour', d: 1, v: 0.75, p: 'X--x--X-X--x-x-x'.repeat(8) },
        cast: { i: 'castagnettes', d: 1, v: 0.5, p: 'xxxxxxxxxxxxxxxx'.repeat(8) },
        guit: { i: 'guitare', d: 1, v: 0.55, s: 0.006, p: ('@Am @Am @Am @Am '.repeat(4) + '| ').repeat(1) + ('@Bb @Bb @Bb @Bb '.repeat(4) + '| ') + ('@Am @Am @Am @Am '.repeat(2) + '@G @G @G @G '.repeat(2) + '| ') + ('@A @A @A @A '.repeat(4) + '| ') + ('@Am @Am @Am @Am '.repeat(4) + '| ') + ('@Bb @Bb @Bb @Bb '.repeat(4) + '| ') + ('@G @G @G @G '.repeat(2) + '@Bb @Bb @Bb @Bb '.repeat(2) + '| ') + '@A @A @A @A '.repeat(4) },
      } },
    ],
  ],
};

MC.songs.bossRouge = {
  bpm: 152, tpb: 4, barTicks: 16,
  mix: { cuiv: { rev: 0.3, pan: 0.1, gain: 0.7 }, sat: { rev: 0.1, gain: 0.35 }, tamb: { rev: 0.2, gain: 0.55 }, mel: { rev: 0.3, pan: -0.15, gain: 0.85 }, cast: { rev: 0.1, pan: 0.35, gain: 0.8 }, cym: { rev: 0.3 } },
  loop: [
    { bars: 4, parts: {
      sat: { i: 'saturee', d: 1, v: 0.6, p: 'A1 - A1 A1 - A1 Bb1 - A1 - A1 A1 - C2 Bb1 - | A1 - A1 A1 - A1 Bb1 - A1 - A1 A1 - G1 G1 - | F1 - F1 F1 - F1 G1 - F1 - F1 F1 - G1 G#1 - | A1 - A1 A1 - A1 Bb1 - A1 - A1 - A1 A1 A1 A1' },
      cuiv: { i: 'cuivres', d: 2, v: 0.7, p: '@Am:4 - - @Am:4 - - @Bb:4 . | @Am:4 - - @Am:4 - - @G:4 . | @F:4 - - @F:4 - - @E:4 . | @A:4 . . . - - - -' },
      mel: { i: 'cordes', d: 2, v: 0.8, p: 'E6 . . . F6 . E6 . | D6 . . . C6 . B5 . | C6 . . . A5 . F5 . | G#5 . . . . . . .', o: { attack: 0.02, cut: 3400 } },
      tamb: { i: 'tambour', d: 1, v: 0.85, p: 'X-x-X-x-X-x-XxXx'.repeat(4) },
      cast: { i: 'castagnettes', d: 1, v: 0.5, p: 'x-xx-xx-x-xx-xx-'.repeat(4) },
      cym: { i: 'cymbale', d: 16, v: 0.5, p: 'x---' },
    } },
  ],
};

// ---------------- FIN : le mélange de toutes les couleurs ----------------
MC.songs.fin = {
  bpm: 96, tpb: 4, barTicks: 12,
  mix: { mel: { rev: 0.4, pan: 0.1 }, flute: { rev: 0.4, pan: 0.25 }, harpe: { rev: 0.35, pan: -0.25 }, guit: { rev: 0.25, pan: -0.35, gain: 0.7 }, nappe: { rev: 0.5, gain: 0.7 }, basse: { rev: 0.1 }, cast: { rev: 0.2, pan: 0.4, gain: 0.6 }, boite: { rev: 0.4, pan: 0.3 }, tri: { rev: 0.5 } },
  loop: [
    { bars: 8, parts: {
      mel: { i: 'celesta', d: 2, v: 0.7, p: 'E5 . G5 . C6 . | C6 . B5 . A5 . | A5 . C6 . F5 . | G5 . . . D5 . | E5 . D5 . C5 . | E5 . A5 . G5 . | F5 . E5 . D5 . | C5 . . . - -' },
      flute: { i: 'flute', d: 4, v: 0.45, p: 'C5 . . | E5 . . | C5 . . | B4 . . | C5 . . | C5 . . | A4 . B4 | C5 . .' },
      harpe: { i: 'harpe', d: 2, v: 0.5, p: 'C3 G3 C4 E4 G4 E4 | A2 E3 A3 C4 E4 C4 | F2 C3 F3 A3 C4 A3 | G2 D3 G3 B3 D4 B3 | C3 G3 C4 E4 G4 E4 | A2 E3 A3 C4 E4 C4 | D3 A3 D4 G2 D3 B3 | C3 G3 C4 E4 G4 C5' },
      nappe: { i: 'nappe', d: 12, v: 0.45, p: 'E4+G4 | C4+E4 | A3+C4 | B3+D4 | E4+G4 | C4+E4 | F4+A4 | E4+G4' },
      basse: { i: 'basse', d: 4, v: 0.45, p: 'C3 - - | A2 - - | F2 - - | G2 - - | C3 - - | A2 - - | D3 - G2 | C3 - -' },
    } },
    { bars: 8, parts: {
      mel: { i: 'flute', d: 2, v: 0.65, p: 'E5 . G5 . C6 . | C6 . B5 . A5 . | A5 . C6 . F5 . | G5 . . . D5 . | E5 . D5 . C5 . | E5 . A5 . G5 . | F5 . E5 . D5 . | C5 . . . - -' },
      boite: { i: 'boite', d: 2, v: 0.5, p: '- - - - G6 - | - - - - E6 - | - - - - C6 - | - - - - B5 - | - - - - G6 - | - - - - E6 - | - - - - D6 - | - - - - C6 -' },
      guit: { i: 'ukulele', d: 4, v: 0.5, s: 0.012, p: '- @C:3 @C:3 | - @Am:3 @Am:3 | - @F:3 @F:3 | - @G:3 @G:3 | - @C:3 @C:3 | - @Am:3 @Am:3 | - @Dm:3 @G:3 | - @C:3 @C:3' },
      harpe: { i: 'guitare', d: 4, v: 0.5, p: 'C3 - - | A2 - - | F2 - - | G2 - - | C3 - - | A2 - - | D3 - G2 | C3 - -' },
      cast: { i: 'castagnettes', d: 2, v: 0.35, p: '--x-x-'.repeat(8) },
      tri: { i: 'triangle', d: 12, v: 0.35, p: 'x---x---' },
      nappe: { i: 'nappe', d: 12, v: 0.4, p: 'E4+G4 | C4+E4 | A3+C4 | B3+D4 | E4+G4 | C4+E4 | F4+A4 | E4+G4' },
    } },
  ],
};
