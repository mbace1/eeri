// EERI — World 5, the farm (owner, 2026-12-27: "We need a farm world. Farm needs animals").
//
// One idea: THE ANIMALS ARE THE LEVEL. A sheep throws you into the hayloft, two bales
// fill a hole, three piglets follow you home, and the last crossing is over the backs
// of sheep nobody could see for mud.
import { marble } from './marble-parts.js?v=138';
import { seesaw, balloon, boltSky } from './fair-parts.js?v=138';
import { hill, boltHill, indoors } from './land-parts.js?v=138';
import { pile, snapper, puffer, thrower } from './foe-parts.js?v=138';
import { cart } from './cart-parts.js?v=138';
import { rest, again, athome } from './rest-parts.js?v=138';
import { ground, ledge, machine, bank, robot, roller, hopper, bucketBot, startAt, exitAt, shot, checkpoint, flagAt, golden, blueprint, loose, flooded, boltRun, boltArc, boltCol, ladder, GROUND, turn, dominoes, crates, pit, hoist } from './parts.js?v=138';
import { horse, dog, kennel, rooster, herd, stack, mill } from './yard-parts.js?v=138';
import { sheep, hens, piglets, bales, harvest, wheat } from './farm-parts.js?v=138';
import { popcorn } from './popcorn-parts.js?v=138';
import { cliff } from './world3-parts.js?v=138';
import { ducks } from './world2-parts.js?v=138';
import { zip, boltZip } from './zip-parts.js?v=138';
import { hay, swing, well, prop } from './works-parts.js?v=138';

const GARDEN = [[80, 5], [82, 5], [90, 0]];
const RISE = [[41, 0], [46, 2.6], [49, 1.6], [53, 3.2], [58, 0]];
const MEADOW = [[157, 0], [162, 3.2], [164, 3.2], [168.5, 0]];

const FAR = [[206, 0], [211, 3], [214.5, 1.4], [219, 3.4], [226, 0]];

const LAST = [[372, 0], [377, 3], [380, 1.4], [384, 3.4], [390, 0]];
const DOWNS = [[30, 0], [35, 2.8], [38, 1.2], [42, 3.2], [46.5, 0]];
const BANK = [[99, 6], [101, 6], [110, 0]];
const PADDOCK = [[340, 0], [345, 2.8], [347, 2.8], [351.5, 0]];
const LAWN = [[156, 6], [158, 6], [166, 0]];

export const WORLD5_ROOMS = [
  {
    name: 'LEVEL 13 — THE FARM',
    idea: 'the animals are the level',
    w: 407,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · THE YARD ── hens, everywhere
      boltRun(5, 7, 17), prop(7.6, 'signHen'), hens(10, 13, 15.5), hopper(17, 18),

      // ── 2 · THE BARN ── a sheep to bounce on, and a hayloft to bounce to
      indoors('barn', 21, 38, 14),
      sheep(26.5, 25, 28.5), boltCol(27, 7, 11),
      ledge(30, 36, 9), boltRun(10, 30, 36), golden(12, [35]),
      boltRun(5, 30, 36), hens(33, 35),

      // ── 3 · THE BALES ── one push
      bales(45, 50, 54, 60),
      pile(39, 42), boltRun(5, 40, 43), boltRun(6, 53, 61),

      // ── 4 · THE FARMHOUSE ── in at the door, up the ladder, out of the window
      checkpoint(62),
      indoors('farmhouse', 64, 80, 13, { way: [GROUND, 9], up: 66.4 }), athome(75.6, 'grandma'),
      boltRun(5, 65, 67), boltRun(5, 70, 73), boltRun(6, 70, 73), boltRun(7, 70, 73), boltRun(5, 77, 78), boltRun(6, 77, 78),
      ladder(68, 4, 8), ledge(69, 79, 8),
      robot(72, 78, 'skitter', 9), boltRun(10, 70, 77), blueprint(12, 74),
      hill(...GARDEN), boltHill(GARDEN, 83, 89),

      // ── 5 · THREE PIGLETS ── and this is where they live
      prop(89.8, 'signPig'), piglets([19, 31, 76], 94.5),
      boltRun(5, 91, 97), boltRun(6, 93, 95),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(98, 'family', 0),

      // ── 6 · THE HAYSTACK ── across the lane, and the farm has a loader
      machine('loader', 138.5, [135, 151], 'pumpkins'),
      bank(144, 147, 3),

      // ── 7 · THE MEADOW ── one more bounce, and home over the hills
      sheep(154, 153, 155.5), boltCol(154, 7, 9),
      hill(...MEADOW), boltHill(MEADOW, 158, 168), hens(170, 172), thrower(173.4, 170, 174.6),      // somebody has got hold of the eggs

      // ── 8 · THE PICNIC ── hay that throws him higher every time, and a tyre over the ditch
      hay(177.5), boltCol(177, 6, 11), golden(12, [177]),
      swing(185), boltArc(6, 185, 190, 1), boltRun(5, 192, 194),
      crates(198, 4), boltRun(5, 196, 199), 

      // ── THE MARBLE RUN ── he sets it off, and somebody comes out of the box (js/marble-parts.js)
      // ═══ THE SECOND HALF ═══ (v22.7)
      checkpoint(206), dog(207.5, undefined, 245.5), kennel(245.5), turn(209),

      // ── 9 · THE TALL WHEAT ── somebody is in there
      wheat(211, 221), hens(214, 217), boltRun(5, 212, 220),

      // ── 10 · POPCORN ── three jumps on the button, and the hole is full of it (js/popcorn-parts.js)
      popcorn(227, 230, 241), boltRun(5, 231, 240), boltRun(8, 233, 239),
      boltRun(5, 243, 247),

      // ── 11 · THE CHERRY PICKER ── up on to the big bank, and home over the yard by the wire
      checkpoint(249.5), machine('cherrypicker', 257, [254, 263], 'balloon'), boltCol(260, 7, 10),
      cliff(265, 273, 6), boltRun(11, 266, 272), golden(13, [270]),
      zip(273.6, GROUND + 6, 296, GROUND), boltZip(273.6, GROUND + 6, 296, GROUND, 278, 293, 2),
      hopper(277, 281), pile(285, 288), 

      // ── A BREATH ──
      ...again(299, 'grandpa', 3, 'pies', 'drop'),

      // ── 12 · THE HAYLOFT ── the board throws him up, and it is a long way along to the hay
      swing(326), boltArc(6, 326, 331, 1), checkpoint(336), seesaw(341, 349.5, 10), ledge(348, 357, 9), boltRun(10, 349, 357), robot(351, 356, 'skitter', 10), boltRun(5, 346, 354),
      hay(362.5), boltCol(362, 6, 11),

      // ── THE MARBLE RUN ──
      ...marble(373, 'chick', 'egg'),
      flagAt(401),

      shot(4, 20, { z: 39, y: 3.6, lead: 3 }),
      shot(20, 40, { z: 41, y: 5, lead: 2, minW: 12 }),
      shot(40, 63, { z: 42, y: 3.6, lead: 4, minW: 13 }),
      shot(63, 82, { z: 39, y: 3.8, lead: 2.6, minW: 12 }),
      shot(82, 99, { z: 40, y: 3.4, lead: 3 }),
      shot(135, 151, { z: 40, y: 3.7, lead: 4, minW: 13.5 }),
      shot(151, 174, { z: 40, y: 3.8, lead: 4, minW: 13 }),
      shot(174, 207, { z: 42, y: 4.6, lead: 4, minW: 13 }),
      shot(207, 223, { z: 39, y: 3.6, lead: 3 }),
      shot(223, 250, { z: 42, y: 4.4, lead: 3.4, minW: 13 }),
      shot(250, 298, { z: 43, y: 4.6, lead: 4, minW: 13 }),
      shot(337, 368, { z: 42, y: 5, lead: 2.6, minW: 13 }),
    ],
  },
  {
    name: 'LEVEL 14 — THE HARVEST',
    idea: 'eat the field, and pour the road',
    w: 410,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · THE WHEAT ── taller than he is, and somebody is in there
      wheat(8, 19, 'sunflowers'), boltRun(5, 9, 18), hens(13, 16, 18, 'ducks'),

      // ── 2 · THE SEESAW ── flour sacks on the far end, and up he goes
      seesaw(24, 32.5, 10, 'pumpkin'),
      ledge(31, 38, 9), boltRun(10, 32, 38), golden(12, [37]),
      boltRun(5, 29, 39), pile(35, 38),
      hill(...RISE), boltHill(RISE, 42, 57),

      // ── 3 · THE HARVEST ── the reel eats the field, and the field is the road
      checkpoint(60),
      prop(61.4, 'signTractor'), machine('combine', 63.5, [60.5, 97]),
      harvest(68, 92, 99, 105), hens(73, 79, 87, 'ducks'),
      boltRun(5, 70, 77), boltRun(5, 86, 92),
      boltRun(5, 99, 103), snapper(108.5), boltCol(108, 7, 10),      // somebody left the picnic here

      // ── A BREATH ──
      ...rest(110, 'grandma', 1),

      // ── 4 · THE FENCE ── one push, all the way home
      cart(130.6, 162, { how: 'hens' }), dominoes(149, 9, 'rise'), boltRun(5, 149, 158),
      sheep(167, 166, 168.5, 'cow'), boltCol(167, 7, 9), 
      crates(173, 4), boltRun(5, 170, 172),

      // ── 5 · THE WELL ── stand still in the bucket. There is a cellar down there
      prop(178.4, 'signDrop'), well(180, 192), boltRun(1, 184, 189), boltRun(2, 184, 189), hay(191.5, 1, true, 'jack'), boltCol(191, 4, 6),

      // ── 6 · HOME BY BALLOON ── up on the hay lift, or straight into the basket. Nothing to do up there but look, and hold the flame
      checkpoint(193.6), hoist(195, 196, GROUND, 8, 4), ledge(197, 200, 8), boltRun(9, 197, 200),
      hill(...FAR), balloon(204, 229), boltSky(207, 223, 8.6, 1.9, 9), golden(13, [217]),

      // ═══ THE SECOND HALF ═══
      checkpoint(232.5), dog(233.6, 'goat', 300.4), kennel(300.4, 'goat'), turn(236),

      // ── 7 · THE BARN ── up the ladder and through the hayloft, or in among the hens
      indoors('barn', 239, 256, 14), hens(244, 247, 252, 'ducks'), ladder(241, 4, 8), ledge(242, 253, 8), robot(244, 250, 'hopper', 9), boltRun(9, 243, 253), golden(12, [252]), boltRun(5, 246, 252),

      // ── 8 · THE POND ── it has run over, and it is in the way
      checkpoint(260), machine('pump', 268, [262, 280], 'cone'), crates(275, 4), boltRun(5, 263, 272),
      flooded(282, 287), boltRun(5, 282, 291), thrower(294.5, 291, 297),

      // ── 9 · POPCORN ── a big one
      popcorn(304, 307, 321, 'gumballs'), boltRun(5, 308, 320), boltRun(8, 310, 318),

      // ── A BREATH ──
      ...again(325, 'farmgirl', 0, 'pies', 'slide'),

      // ── 10 · THE LONG RIDE HOME ── over the downs, and over every fence
      horse(364, 397, 371, 391.5), boltRun(5, 366, 369), hill(...LAST), boltHill(LAST, 374, 388), boltRun(6, 394, 394), hens(394, 399, 'ducks'),
      flagAt(404),

      shot(4, 23, { z: 39, y: 3.6, lead: 3 }),
      shot(23, 41, { z: 41, y: 5, lead: 2, minW: 12 }),
      shot(41, 60, { z: 40, y: 3.8, lead: 3 }),
      shot(60, 98, { z: 41, y: 3.8, lead: 5, minW: 14 }),
      shot(98, 111, { z: 40, y: 3.4, lead: 3 }),
      shot(146, 193, { z: 40, y: 3.8, lead: 4, minW: 13 }),
      shot(193, 236, { z: 44, y: 4.6, lead: 4, minW: 14 }),
      shot(236, 258, { z: 41, y: 4.6, lead: 2.4, minW: 12 }),
      shot(258, 299, { z: 41, y: 3.6, lead: 3.6, minW: 13 }),
      shot(299, 324, { z: 42, y: 4.4, lead: 3.4, minW: 13 }),
      shot(361, 402, { z: 42, y: 3.8, lead: 4, minW: 13 }),
    ],
  },
  {
    name: 'LEVEL 15 — THE NEW BARN',
    idea: 'everybody comes along, and everybody gets home',
    w: 394,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · GOOD MORNING ── somebody is up already, and somebody wants to play
      rooster(8.5, GROUND + 2), dog(14, 'board', 60.5), kennel(60.5, 'hen'), robot(17, 19), boltRun(5, 7, 18), boltArc(6, 10, 14, 1),

      // ── 2 · THE HORSE ── over the hills and over the fences
      horse(21, 57, 28, 50.7, 'ostrich'),
      hill(...DOWNS), boltHill(DOWNS, 31, 45), boltRun(5, 23, 27), boltRun(7, 27, 29),
      pit(51, 53), boltArc(5, 50, 54, 2), golden(8, [39]),

      // ── 3 · THE BALES ── three of them, and a wall
      checkpoint(64),
      machine('baler', 70, [66, 90]),
      stack([76.5, 81, 85.5], 90),
      boltRun(5, 65, 71), boltRun(5, 77, 85), boltCol(90, 7, 8), boltCol(92, 9, 10), boltRun(11, 94, 98), 
      // …and off the top of it, the windmill: step into a basket and go over
      hill(...BANK), boltHill(BANK, 100, 108), mill(106, 14.1), golden(16, [106]),

      // ── A BREATH ──
      ...rest(113, 'grandpa', 3),

      pile(134, 137),
      // ── 4 · THE OLD BARN ── up over a sheep, and out at the top
      indoors('barn', 139, 156, 14, { way: [GROUND, 10], up: 146.5 }),
      sheep(143, 141.5, 144.5, 'pig'), boltCol(143, 7, 10), ladder(146, 4, 9), ledge(147, 155, 9), boltRun(10, 147, 154), boltRun(5, 147, 154), boltRun(6, 147, 154),
      robot(149, 154, 'hopper', 10), hens(148, 151, 'chicks'),
      hill(...LAWN), boltHill(LAWN, 158, 163),

      // ═══ THE SECOND HALF ═══
      checkpoint(169), hopper(170, 174), boltRun(5, 172, 174), turn(178),

      // ── 5 · THE TYRE ── and then the washer. There is something under all that mud
      swing(182, 6, 'nest'), boltArc(6, 182, 187, 1), hens(191, 193, 'chicks'),
      machine('washer', 200, [195, 204], 'soap'), boltRun(5, 193, 204),
      ducks(206, 212, [[207, 5], [210, 5]], 'pigs'), boltRun(7, 207, 211), snapper(218),

      // ── 6 · THE LOFT ── up over a sheep, and the boards go
      checkpoint(222), sheep(226, 224.5, 227.5, 'pig'), boltCol(226, 7, 10),
      ledge(229, 235, 9), boltRun(10, 229, 235), loose(236, 241, 9), boltRun(10, 236, 241), ledge(242, 245, 9), golden(12, [244]), pile(233, 236),

      // ── A BREATH ──
      ...again(250, 'grandma', 1, 'pies', 'beat'),

      // ── 7 · THE CELLAR ── down in the bucket again, and out over the hay
      well(290, 302, 'honey'), boltRun(1, 294, 299), boltRun(2, 294, 299), hay(301.5, 1, true, 'pillows'), boltCol(301, 4, 6),
      bales(309, 314, 318, 324, 'cheese'), boltRun(6, 317, 325),

      // ── 8 · FASTER ── the horse knows the way home
      checkpoint(329), horse(332, 362, 339, 353.7, 'ostrich'), hill(...PADDOCK), boltHill(PADDOCK, 342, 349), pit(354, 356), boltArc(5, 353, 357, 2), hens(363, 365, 'chicks'),

      // ── 9 · THE NEW BARN ── red, and big enough for all of them
      herd([['cow', 306], ['goat', 286], ['duck', 328]], 371),
      boltRun(5, 364, 370), flagAt(379, true),
      exitAt(383.6, 7),

      shot(4, 20, { z: 39, y: 3.6, lead: 3 }),
      shot(20, 60, { z: 42, y: 3.6, lead: 4, minW: 13 }),
      shot(60, 97, { z: 43, y: 4.4, lead: 5, minW: 14 }),
      shot(97, 112, { z: 45, y: 5.4, lead: 3, minW: 14 }),
      shot(166, 192, { z: 41, y: 3.8, lead: 3.4, minW: 13 }),
      shot(192, 222, { z: 42, y: 3.6, lead: 3, minW: 14 }),
      shot(222, 248, { z: 42, y: 4.8, lead: 2.6, minW: 13 }),
      shot(287, 329, { z: 41, y: 3.8, lead: 3.4, minW: 13 }),
      shot(329, 363, { z: 42, y: 3.6, lead: 4, minW: 13 }),
      shot(363, 390, { z: 42, y: 4.4, lead: 4, minW: 13 }),
    ],
  },
];
void boltArc; void blueprint;
