// Twin Gardens level data: six hand-placed geometric garden scenes.
//
// Every scene is a list of objects drawn identically in both panels. The
// right panel then applies the level's differences to individual objects:
//   missing - the object is not drawn on the right
//   color   - the object is drawn in a different colour on the right
//   shape   - the object is drawn as a different kind / size on the right
//   shift   - the object sits in a different place on the right
// Because both panels render from this one list, the pair can never drift
// apart anywhere except at a declared difference. Coordinates are panel
// local: x 0..596, y 0..548, y is the ground baseline for standing objects
// and the centre for sky objects. No faces anywhere: butterflies, suns and
// moons are pure geometry.

const o = (k, x, y, s = 1, c = null, c2 = null) => ({ k, x, y, s, c, c2 });
const d = (obj, type, x, y, r, alt, label) => ({ obj, type, x, y, r, alt, label });

export const LEVELS = [
  {
    name: 'Morning Garden',
    sub: 'A cottage wakes up under a round sun',
    time: 150,
    sky: ['#8fd8f2', '#e8f9ff'], hillFar: '#9fd08a', hillNear: '#6db56a',
    ground: '#57a75a', groundDark: '#478c4c', path: '#e8d8a8', seed: 11,
    objects: [
      o('sun', 88, 82, 1, '#ffd93b'),            // 0
      o('cloud', 292, 66, 1, '#ffffff'),         // 1
      o('cloud', 478, 112, 0.8, '#ffffff'),      // 2
      o('house', 438, 356, 1, '#fff3d6', '#c0392b'), // 3
      o('tree', 112, 392, 1.15, '#2e8b57', '#e4572e'), // 4
      o('pine', 238, 372, 1, '#1f6f4a'),         // 5
      o('kite', 196, 176, 0.9, '#4cc9f0', '#ffd93b'), // 6
      o('butterfly', 348, 196, 1, '#ff7bac', '#7b2d8b'), // 7
      o('bush', 58, 452, 1, '#2f9e44'),          // 8
      o('fence', 292, 448, 1, '#c98d54'),        // 9
      o('lantern', 548, 438, 1, '#ffb703'),      // 10
      o('flowers', 128, 492, 1, '#e63946'),      // 11
      o('bench', 348, 506, 1, '#8b5e34'),        // 12
      o('flowers', 492, 500, 0.9, '#ffb703'),    // 13
      o('mushroom', 222, 516, 1, '#e63946'),     // 14
      o('rock', 552, 512, 1, '#9aa5a1'),         // 15
      o('flowers', 52, 528, 0.8, '#ffffff'),     // 16 (decoy bed, same both sides)
      o('bush', 570, 386, 0.8, '#2f9e44'),       // 17 (decoy bush by the cottage)
    ],
    diffs: [
      d(0, 'color', 88, 82, 46, { c: '#ff8c42' }, 'the sun changed colour'),
      d(2, 'missing', 478, 112, 52, {}, 'a cloud vanished'),
      d(3, 'color', 438, 286, 58, { c2: '#2a6f97' }, 'the cottage roof'),
      d(4, 'color', 112, 300, 62, { c2: '#ffd93b' }, 'the fruit on the tree'),
      d(7, 'shift', 348, 196, 44, { dx: 58, dy: -34 }, 'the butterfly moved'),
      d(11, 'color', 128, 472, 46, { c: '#7b2d8b' }, 'the red flowers'),
      d(14, 'missing', 222, 500, 40, {}, 'a mushroom vanished'),
      d(10, 'shape', 548, 398, 44, { s: 1.45 }, 'the lantern grew'),
    ],
  },
  {
    name: 'Pondside Picnic',
    sub: 'Lily pads, reeds and a little rowing boat',
    time: 160,
    sky: ['#7ec8e3', '#eafcff'], hillFar: '#a8d5a2', hillNear: '#74b87a',
    ground: '#5cab63', groundDark: '#4c9455', path: '#efe0b0', seed: 23, pond: true,
    objects: [
      o('sun', 510, 76, 0.9, '#ffd93b'),         // 0
      o('cloud', 150, 70, 1, '#ffffff'),         // 1
      o('cloud', 360, 118, 0.75, '#ffffff'),     // 2
      o('tree', 84, 360, 1.2, '#2e8b57', '#ffd93b'), // 3
      o('pine', 520, 350, 1.1, '#1f6f4a'),       // 4
      o('kite', 300, 150, 1, '#e63946', '#ffb703'), // 5
      o('umbrella', 196, 420, 1, '#ff7bac', '#ffffff'), // 6
      o('bench', 420, 428, 1, '#8b5e34'),        // 7
      o('boat', 300, 492, 1, '#b5651d', '#2a6f97'), // 8
      o('lily', 150, 500, 1, '#2f9e44', '#ff7bac'), // 9
      o('lily', 470, 518, 0.85, '#2f9e44', '#ffffff'), // 10
      o('reeds', 66, 500, 1, '#3d9970'),         // 11
      o('reeds', 540, 492, 1, '#3d9970'),        // 12
      o('flowers', 250, 448, 0.9, '#ff8c42'),    // 13
      o('rock', 112, 446, 1, '#9aa5a1'),         // 14
      o('butterfly', 452, 210, 1, '#4cc9f0', '#17301f'), // 15
    ],
    diffs: [
      d(1, 'shift', 150, 70, 54, { dx: 64, dy: 26 }, 'a cloud drifted'),
      d(5, 'color', 300, 150, 46, { c: '#2a6f97' }, 'the kite changed colour'),
      d(6, 'color', 196, 372, 56, { c: '#2a6f97' }, 'the picnic umbrella'),
      d(8, 'color', 300, 492, 60, { c2: '#e63946' }, 'the boat stripe'),
      d(9, 'missing', 150, 500, 46, {}, 'a lily pad vanished'),
      d(12, 'missing', 540, 470, 42, {}, 'the reeds vanished'),
      d(13, 'color', 250, 430, 44, { c: '#ffffff' }, 'the orange flowers'),
      d(15, 'shape', 452, 210, 44, { s: 1.5 }, 'the butterfly grew'),
      d(3, 'color', 84, 268, 60, { c2: '#e63946' }, 'the fruit on the tree'),
    ],
  },
  {
    name: 'Flower Market Lane',
    sub: 'Stalls, pots and stripes in the afternoon',
    time: 170,
    sky: ['#aee1f9', '#fff6e0'], hillFar: '#b5d99c', hillNear: '#84c06e',
    ground: '#63b25f', groundDark: '#529c50', path: '#f0dcb2', seed: 37,
    objects: [
      o('sun', 92, 78, 0.95, '#ffd93b'),         // 0
      o('cloud', 330, 64, 0.9, '#ffffff'),       // 1
      o('house', 130, 352, 0.95, '#ffe8ec', '#7b2d8b'), // 2
      o('house', 470, 352, 0.95, '#e0f4ff', '#e4572e'), // 3
      o('tree', 300, 368, 1.05, '#2e8b57', '#ff7bac'), // 4
      o('sign', 300, 452, 1, '#b5651d', '#fff3d6'), // 5
      o('flowers', 84, 478, 1.15, '#e63946'),    // 6
      o('flowers', 196, 500, 1, '#ffb703'),      // 7
      o('flowers', 404, 500, 1, '#7b2d8b'),      // 8
      o('flowers', 516, 478, 1.15, '#ff7bac'),   // 9
      o('lantern', 240, 440, 1, '#ffb703'),      // 10
      o('lantern', 362, 440, 1, '#ffb703'),      // 11
      o('bush', 44, 420, 0.9, '#2f9e44'),        // 12
      o('bush', 556, 420, 0.9, '#2f9e44'),       // 13
      o('butterfly', 212, 190, 1, '#ffb703', '#e4572e'), // 14
      o('balloon', 430, 170, 1, '#e63946'),      // 15
    ],
    diffs: [
      d(2, 'color', 130, 286, 56, { c2: '#1b9e57' }, 'the left roof'),
      d(3, 'missing', 470, 310, 58, {}, 'a whole cottage vanished'),
      d(5, 'color', 300, 420, 44, { c2: '#ffd93b' }, 'the sign board'),
      d(6, 'color', 84, 456, 48, { c: '#4cc9f0' }, 'the red flower bed'),
      d(8, 'missing', 404, 482, 46, {}, 'a flower bed vanished'),
      d(10, 'color', 240, 404, 42, { c: '#4cc9f0' }, 'a lantern changed colour'),
      d(14, 'shift', 212, 190, 44, { dx: -52, dy: 40 }, 'the butterfly moved'),
      d(15, 'color', 430, 170, 44, { c: '#2a6f97' }, 'the balloon'),
      d(4, 'shape', 300, 284, 60, { s: 1.3 }, 'the tree grew'),
    ],
  },
  {
    name: 'Pine Forest Clearing',
    sub: 'Tall pines, a tent and a beehive',
    time: 170,
    sky: ['#6fb7d6', '#dff5e8'], hillFar: '#7fb98e', hillNear: '#4e9464',
    ground: '#4c9455', groundDark: '#3f7d49', path: '#e3d3a1', seed: 41,
    objects: [
      o('cloud', 120, 66, 0.9, '#ffffff'),       // 0
      o('cloud', 452, 92, 1, '#ffffff'),         // 1
      o('pine', 66, 380, 1.5, '#14532d'),        // 2
      o('pine', 168, 364, 1.25, '#1f6f4a'),      // 3
      o('pine', 452, 364, 1.25, '#1f6f4a'),      // 4
      o('pine', 540, 384, 1.5, '#14532d'),       // 5
      o('tent', 300, 452, 1.15, '#e4572e', '#fff3d6'), // 6
      o('hive', 196, 452, 1, '#ffb703', '#b5651d'), // 7
      o('well', 420, 462, 1, '#9aa5a1', '#7a3b12'), // 8
      o('mushroom', 110, 500, 1.1, '#e63946'),   // 9
      o('mushroom', 500, 508, 0.9, '#ff8c42'),   // 10
      o('rock', 252, 516, 1, '#8d99ae'),         // 11
      o('flowers', 348, 516, 0.9, '#ffffff'),    // 12
      o('lantern', 300, 368, 0.9, '#ffb703'),    // 13
      o('butterfly', 300, 210, 1, '#ff7bac', '#7b2d8b'), // 14
      o('bush', 52, 478, 1, '#2f9e44'),          // 15
    ],
    diffs: [
      d(0, 'missing', 120, 66, 52, {}, 'a cloud vanished'),
      d(3, 'color', 168, 280, 58, { c: '#57a75a' }, 'a pine turned pale'),
      d(6, 'color', 300, 408, 62, { c: '#2a6f97' }, 'the tent changed colour'),
      d(7, 'missing', 196, 424, 44, {}, 'the beehive vanished'),
      d(8, 'color', 420, 418, 48, { c2: '#2a6f97' }, 'the well roof'),
      d(9, 'color', 110, 482, 42, { c: '#7b2d8b' }, 'a mushroom cap'),
      d(12, 'color', 348, 498, 42, { c: '#e63946' }, 'the white flowers'),
      d(13, 'shift', 300, 368, 42, { dx: 56, dy: 0 }, 'the lantern moved'),
      d(14, 'missing', 300, 210, 42, {}, 'the butterfly vanished'),
      d(11, 'shape', 252, 516, 44, { s: 1.55 }, 'the rock grew'),
    ],
  },
  {
    name: 'Village at Golden Hour',
    sub: 'A windmill turns over pumpkin rows',
    time: 180,
    sky: ['#ffb26b', '#ffe8c9'], hillFar: '#c9a86a', hillNear: '#8fae5c',
    ground: '#6aa84f', groundDark: '#598c42', path: '#f2ddae', seed: 53,
    objects: [
      o('sun', 500, 110, 1.25, '#ff8c42'),       // 0
      o('cloud', 140, 78, 1, '#fff3e0'),         // 1
      o('windmill', 140, 380, 1.1, '#fff3d6', '#b5651d'), // 2
      o('house', 360, 368, 1, '#fff3d6', '#c0392b'), // 3
      o('house', 512, 384, 0.8, '#ffe8ec', '#2a6f97'), // 4
      o('tree', 262, 392, 1, '#4e7a3a', '#ffb703'), // 5
      o('fence', 300, 462, 1, '#a9743f'),        // 6
      o('pumpkin', 96, 500, 1, '#ff8c42'),       // 7
      o('pumpkin', 176, 518, 0.85, '#e4572e'),   // 8
      o('pumpkin', 452, 510, 1, '#ff8c42'),      // 9
      o('flowers', 300, 516, 0.95, '#e63946'),   // 10
      o('lantern', 560, 452, 1, '#ffd93b'),      // 11
      o('bench', 392, 486, 0.95, '#8b5e34'),     // 12
      o('kite', 330, 150, 0.95, '#7b2d8b', '#ffb703'), // 13
      o('bush', 44, 456, 1, '#3d7a34'),          // 14
      o('rock', 540, 522, 0.9, '#9aa5a1'),       // 15
    ],
    diffs: [
      d(0, 'shape', 500, 110, 52, { s: 0.8 }, 'the sun shrank'),
      d(2, 'color', 140, 252, 60, { c2: '#2a6f97' }, 'the windmill sails'),
      d(3, 'color', 360, 298, 56, { c2: '#1b9e57' }, 'the cottage roof'),
      d(5, 'missing', 262, 316, 58, {}, 'a tree vanished'),
      d(7, 'missing', 96, 500, 44, {}, 'a pumpkin vanished'),
      d(9, 'color', 452, 510, 44, { c: '#57a75a' }, 'a pumpkin turned green'),
      d(10, 'color', 300, 498, 44, { c: '#ffffff' }, 'the red flowers'),
      d(13, 'shift', 330, 150, 44, { dx: 62, dy: 30 }, 'the kite drifted'),
      d(11, 'color', 560, 416, 42, { c: '#4cc9f0' }, 'the lantern'),
      d(1, 'missing', 140, 78, 52, {}, 'a cloud vanished'),
    ],
  },
  {
    name: 'Starlit Night Garden',
    sub: 'Moonlight, lanterns and quiet fireflies',
    time: 190,
    sky: ['#14213d', '#2b3a67'], hillFar: '#1f3d33', hillNear: '#26503f',
    ground: '#2d5a3d', groundDark: '#244a32', path: '#8a7a52', seed: 67, night: true,
    objects: [
      o('moon', 492, 86, 1, '#f4f1de'),          // 0
      o('cloud', 150, 76, 0.9, '#3d4a73'),       // 1
      o('house', 150, 368, 1, '#e8e0cc', '#5b3a8e'), // 2
      o('pine', 330, 378, 1.35, '#123524'),      // 3
      o('tree', 470, 392, 1.1, '#1e4d33', '#ffd93b'), // 4
      o('lantern', 262, 448, 1, '#ffb703'),      // 5
      o('lantern', 392, 448, 1, '#ffb703'),      // 6
      o('lantern', 548, 452, 0.95, '#ffb703'),   // 7
      o('flowers', 92, 500, 1, '#c77dff'),       // 8
      o('flowers', 300, 512, 0.95, '#ff7bac'),   // 9
      o('mushroom', 196, 514, 1, '#c77dff'),     // 10
      o('bench', 452, 504, 1, '#6b4a2a'),        // 11
      o('bush', 52, 448, 1, '#1e4d33'),          // 12
      o('rock', 552, 516, 0.95, '#6c757d'),      // 13
      o('birdhouse', 262, 308, 1, '#8b5e34', '#5b3a8e'), // 14
      o('fence', 150, 462, 0.9, '#7a5a36'),      // 15
    ],
    diffs: [
      d(0, 'shape', 492, 86, 48, { s: 0.72 }, 'the moon shrank'),
      d(1, 'missing', 150, 76, 52, {}, 'a night cloud vanished'),
      d(2, 'color', 150, 298, 56, { c2: '#c0392b' }, 'the cottage roof'),
      d(4, 'color', 470, 306, 58, { c2: '#ff7bac' }, 'the glowing fruit'),
      d(5, 'color', 262, 412, 42, { c: '#4cc9f0' }, 'a lantern turned blue'),
      d(7, 'missing', 548, 420, 42, {}, 'a lantern vanished'),
      d(8, 'color', 92, 482, 44, { c: '#ffffff' }, 'the purple flowers'),
      d(10, 'missing', 196, 498, 40, {}, 'a mushroom vanished'),
      d(14, 'color', 262, 270, 44, { c2: '#e63946' }, 'the birdhouse roof'),
      d(9, 'color', 300, 496, 42, { c: '#ffd93b' }, 'the pink flowers'),
    ],
  },
];

export const TOTAL_DIFFS = LEVELS.reduce((sum, level) => sum + level.diffs.length, 0);
