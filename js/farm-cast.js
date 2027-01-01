// EERI: THE FARM'S PUPPETS. Felt animals cut from the approved sheets, joined with
// brass pins: a body, a head on a pin, legs that swing, a tail that wags.
// The rectangles come from art-src/tools/build-farm-cast.py; pins are read off the art.
import { airy, bend } from './breeze.js?v=135';
import * as THREE from 'three';
import { cutMat, craftMat } from './craft.js?v=135';

export const CAST = {
  egg: [591, 718, 118, 144], henBody: [8, 517, 232, 193], henHead: [707, 8, 190, 207], henLeg: [335, 718, 82, 144], henTail: [425, 718, 158, 144], henTalk: [8, 302, 196, 207], henWink: [212, 302, 193, 204],
  pigBody: [393, 8, 306, 243], pigHead: [487, 517, 227, 189], pigLeg: [253, 718, 74, 178], pigTail: [871, 718, 132, 91], pigTalk: [8, 718, 237, 189], pigWink: [722, 517, 230, 189],
  sheepBody: [8, 8, 377, 286], sheepHead: [248, 517, 231, 190], sheepLeg: [413, 302, 80, 195], sheepTail: [8, 915, 98, 76], sheepTalk: [740, 302, 235, 194], sheepWink: [501, 302, 231, 194], wool: [717, 718, 146, 115],
};
export const KITBOX = {
  bale: [8, 8, 403, 409], bigdoor: [568, 425, 275, 230], chimney: [419, 8, 185, 269], door: [400, 425, 160, 235], flowers: [8, 906, 246, 176], gable: [8, 425, 384, 244], gingham: [642, 677, 213, 202], hay: [670, 1090, 162, 168], loft: [840, 1090, 143, 157],
  mud0: [8, 677, 226, 221], mud1: [8, 1272, 250, 125], picEeri: [262, 906, 214, 176], picFish: [484, 906, 214, 176], picRainbow: [450, 1090, 212, 174], picSheep: [8, 1090, 212, 174], picSun: [228, 1090, 214, 174], picTractor: [706, 906, 212, 174], porch: [612, 8, 286, 246], rooster: [242, 677, 171, 218], window: [421, 677, 213, 202],
};
// one family of trees, off art-src/tools/build-front2.py
export const TREES = { birchLog: [8, 1398, 116, 301], birchStump: [219, 1900, 110, 98], birchTop: [576, 808, 430, 389], bush0: [252, 1398, 322, 275], bush1: [582, 1398, 308, 239], bush2: [8, 1707, 260, 185], chips: [276, 1707, 218, 112], oakTop: [8, 8, 906, 792], spruceLog: [132, 1398, 112, 298], spruceStump: [337, 1900, 106, 91], spruceTop: [185, 808, 383, 438], torn0: [8, 1900, 203, 104], torn1: [502, 1707, 186, 112], torn2: [696, 1707, 228, 112], wood: [8, 808, 169, 582] };
// the forest's own six, off art-src/tools/build-forest-cast.py
const FOREST = { badgerBody: [534, 250, 217, 162], badgerGift: [806, 590, 158, 86], badgerHead: [759, 250, 181, 161], badgerLeg: [1821, 8, 99, 175], badgerTail: [573, 590, 122, 113], badgerTalk: [1141, 250, 185, 161], badgerWink: [948, 250, 185, 161], bearBody: [233, 250, 218, 168], bearGift: [325, 590, 130, 123], bearHead: [957, 426, 159, 149], bearLeg: [8, 426, 70, 156], bearTail: [972, 590, 71, 70], bearTalk: [1290, 426, 162, 149], bearWink: [1124, 426, 158, 149], foxBody: [1560, 426, 217, 132], foxGift: [1460, 426, 92, 148], foxHead: [579, 426, 163, 153], foxLeg: [459, 250, 67, 166], foxTail: [234, 8, 152, 230], foxTalk: [405, 426, 166, 154], foxWink: [234, 426, 163, 154], hareBody: [8, 590, 194, 125], hareGift: [86, 426, 140, 156], hareHead: [1334, 250, 217, 157], hareHind: [474, 8, 121, 187], hareLeg: [1080, 8, 94, 181], hareTail: [210, 590, 107, 125], hareTalk: [1784, 250, 217, 157], hareWink: [1559, 250, 217, 157], mooseBody: [8, 250, 217, 168], mooseGift: [750, 426, 199, 149], mooseHead: [1182, 8, 205, 180], mooseLeg: [394, 8, 72, 191], mooseTail: [703, 590, 95, 112], mooseTalk: [1608, 8, 205, 180], mooseWink: [1395, 8, 205, 180], squirrelBody: [1785, 426, 201, 131], squirrelGift: [463, 590, 102, 121], squirrelHead: [603, 8, 150, 185], squirrelLeg: [1928, 8, 70, 170], squirrelTail: [8, 8, 218, 234], squirrelTalk: [919, 8, 153, 185], squirrelWink: [761, 8, 150, 185] };
const MOSS = { lump: [8, 8, 162, 265], moss: [178, 8, 276, 248], hang: [462, 8, 156, 234], toad: [626, 8, 161, 168], shelf: [795, 8, 216, 156], drip: [8, 281, 338, 113], leaves: [354, 281, 230, 107], pair: [592, 281, 126, 101] };
// everybody who lives on a calm stretch, off art-src/tools/build-residents.py
export const RESIDENTS = { bat: [833, 784, 429, 330], beaver: [1371, 446, 405, 330], crab: [440, 446, 438, 330], drip: [886, 446, 221, 330], farmgirl: [449, 8, 225, 430], forklift: [1270, 784, 350, 330], frog: [8, 446, 424, 330], grandma: [8, 8, 211, 430], grandpa: [227, 8, 214, 430], hedgehog: [8, 784, 455, 330], mixer: [1262, 8, 351, 330], mole: [682, 8, 232, 330], moth: [471, 784, 354, 330], owl: [1115, 446, 248, 330], paint: [922, 8, 332, 330] };
// what is in the farmhouse, off art-src/tools/build-front.py
const FURNITURE = { bed: [612, 477, 201, 141], bench: [421, 477, 183, 148], books: [262, 8, 143, 227], bunk: [495, 269, 196, 189], clock: [8, 8, 115, 253], fire: [623, 8, 186, 218], lamp: [131, 8, 123, 244], night: [254, 477, 159, 150], piano: [8, 269, 209, 200], sheepart: [255, 637, 142, 110], sofa: [8, 477, 238, 152], table: [699, 269, 158, 158], teddy: [821, 477, 109, 141], tractor: [124, 637, 123, 120], wardrobe: [413, 8, 202, 220], washing: [225, 269, 262, 196], yarn: [8, 637, 108, 127] };
// the sawmill, off art-src/tools/build-mill.py
const SAWMILL = { door: [8, 8, 235, 216], open: [251, 8, 291, 216], window: [550, 8, 190, 202], saw: [748, 8, 232, 232], ends: [8, 248, 89, 228], awning: [105, 248, 310, 89], flue: [423, 248, 136, 223], planks: [567, 248, 206, 208] };
// the houses of Worlds 1, 2 and 4, off art-src/tools/build-kits.py
const HOUSES = { stationPipes: [8, 8, 149, 260], stationDoor: [165, 8, 159, 243], houseWindow: [332, 8, 184, 233], stationChimney: [524, 8, 166, 233], houseDoor: [698, 8, 151, 231], stationWindow: [8, 276, 171, 221], depotFan: [187, 276, 206, 208], houseChimney: [401, 276, 141, 206], stationPort: [550, 276, 186, 191], houseBalcony: [744, 276, 203, 188], depotShutter: [8, 505, 203, 188], depotHalf: [219, 505, 203, 188], depotWindow: [430, 505, 208, 188], stationDial: [646, 505, 174, 176], houseGable: [8, 701, 218, 171], depotLamp: [234, 701, 196, 161], depotPort: [438, 701, 154, 154], depotTrim: [600, 701, 233, 77], houseTrim: [8, 880, 206, 62], stationTrim: [222, 880, 171, 37] };
// …the farm's second six and its new barn, off art-src/tools/build-farm-cast2.py
const YARD = { arch: [1608, 502, 148, 166], cowBody: [8, 693, 223, 160], cowGift: [1480, 502, 120, 166], cowHead: [858, 693, 186, 154], cowLeg: [944, 502, 71, 168], cowTail: [649, 502, 111, 177], cowTalk: [664, 693, 186, 157], cowWink: [470, 693, 186, 157], dogBody: [239, 693, 223, 160], dogGift: [545, 861, 82, 82], dogHead: [1223, 693, 174, 148], dogLeg: [1764, 502, 82, 163], dogTail: [1778, 693, 140, 148], dogTalk: [1590, 693, 180, 148], dogWink: [1405, 693, 177, 148], duckBody: [8, 502, 223, 183], duckGift: [596, 274, 209, 212], duckHead: [1126, 274, 197, 200], duckLeg: [1536, 274, 151, 197], duckTail: [8, 861, 143, 140], duckTalk: [915, 274, 203, 203], duckWink: [1331, 274, 197, 200], frill: [757, 861, 272, 62], gableB: [89, 8, 396, 252], goatBody: [1023, 502, 226, 168], goatGift: [1052, 693, 163, 148], goatHead: [8, 274, 186, 220], goatLeg: [813, 274, 94, 209], goatTail: [438, 861, 99, 114], goatTalk: [396, 274, 192, 220], goatWink: [202, 274, 186, 220], horseBody: [957, 8, 223, 232], horseGift: [256, 861, 174, 120], horseHead: [239, 502, 197, 180], horseLeg: [493, 8, 71, 240], horseTail: [572, 8, 163, 240], horseTalk: [444, 502, 197, 180], horseWink: [1695, 274, 197, 183], leaf: [159, 861, 89, 136], lintel: [1037, 861, 262, 58], nest: [768, 502, 168, 174], post: [8, 8, 73, 258], roosterBody: [1257, 502, 215, 168], roosterGift: [635, 861, 114, 62], roosterHead: [1564, 8, 180, 223], roosterLeg: [1854, 502, 96, 163], roosterTail: [743, 8, 206, 238], roosterTalk: [1188, 8, 180, 226], roosterWink: [1752, 8, 180, 223], vane: [1376, 8, 180, 226] };
// …and its big things: the windmill, the hay wagon, the apples, off art-src/tools/build-farm-cast3.py
const WORKS = { balePair: [627, 1082, 184, 74], apples0: [865, 792, 229, 211], apples1: [1102, 792, 231, 209], bales: [627, 1013, 184, 143], basket: [1010, 8, 413, 499], collar: [249, 1013, 114, 179], crate0: [1513, 792, 233, 183], crate1: [1754, 792, 231, 179], crateEyes: [8, 1013, 233, 179], fork: [1341, 792, 68, 200], ladder: [1417, 792, 88, 198], lantern: [371, 1013, 119, 179], load: [456, 792, 401, 212], rope: [498, 1013, 121, 167], sails: [402, 8, 600, 590], spill: [8, 792, 227, 213], swallow: [819, 1013, 160, 143], tower: [8, 8, 386, 776], trough: [987, 1013, 186, 124], wagon: [1431, 8, 577, 277], wheel: [243, 792, 205, 212] };
// what there is to play with, and what works at the sawmill, off art-src/tools/build-works2.py
const PLAY = { bandDust: [248, 1559, 197, 112], bandFrame: [8, 914, 166, 295], bandPlanks: [1824, 1403, 216, 125], bandTable: [1334, 1403, 216, 138], bandWheel: [650, 1559, 107, 107], bucket: [1341, 8, 262, 327], cock: [989, 914, 232, 191], crank: [8, 1559, 232, 113], crateBlank: [939, 1403, 188, 144], crateEmpty: [740, 1403, 191, 148], crateEyes: [1135, 1403, 191, 144], crateGreen: [844, 1217, 188, 171], crateRed: [650, 1217, 186, 171], crateSpill: [456, 1217, 186, 175], hayFlat: [1736, 1559, 269, 62], hayHigh: [254, 914, 253, 212], hayRest: [1558, 1403, 258, 133], plateA: [1232, 1559, 118, 68], plateB: [1358, 1559, 118, 68], plateC: [1484, 1559, 118, 68], plateD: [1610, 1559, 118, 68], rope: [877, 8, 45, 461], sawBench: [8, 1403, 724, 148], sawBlade: [1456, 1217, 155, 152], sawCart: [765, 1559, 238, 99], sawDust: [453, 1559, 189, 109], sawHalfA: [332, 1680, 215, 47], sawHalfB: [555, 1680, 215, 44], sawHood: [1619, 1217, 185, 151], sawLog: [1011, 1559, 213, 72], shed: [930, 8, 403, 337], shredBody: [1611, 8, 346, 305], shredChips: [168, 1217, 280, 175], shredChute: [736, 914, 245, 193], shredHopper: [1213, 1217, 235, 166], shredTyre: [1040, 1217, 165, 169], shredWheel: [515, 914, 213, 200], signArrow: [1549, 914, 153, 181], signCarrot: [1870, 914, 153, 178], signDrop: [1389, 914, 152, 181], signHen: [1229, 914, 152, 181], signPig: [1710, 914, 152, 179], signTractor: [8, 1217, 152, 178], tyre: [8, 8, 496, 898], vaneArrow: [8, 1680, 316, 55], vanePole: [182, 914, 64, 283], wellHouse: [512, 8, 357, 480] };
// what stands in the other houses, off art-src/tools/build-rooms.py
const ROOMS = { depotBucket: [961, 287, 164, 206], depotCart: [674, 717, 224, 120], depotGifts: [1822, 287, 162, 193], depotLamp: [1624, 287, 190, 199], depotNap: [176, 521, 230, 186], depotTape: [8, 717, 197, 157], depotTrolley: [1450, 8, 158, 230], houseLamp: [1292, 287, 158, 201], housePaint: [8, 8, 137, 271], housePlant: [1864, 8, 158, 226], houseRobot: [153, 8, 187, 271], houseRug: [213, 717, 247, 128], houseSofa: [1491, 521, 258, 169], houseToolbox: [1757, 521, 186, 163], millBench: [1075, 521, 233, 173], millBroom: [1279, 8, 163, 234], millDust: [906, 717, 195, 118], millLamp: [8, 521, 160, 188], millPencil: [498, 287, 89, 224], millPlanks: [1109, 717, 188, 111], millRollers: [468, 717, 198, 128], owlBody: [8, 287, 237, 226], owlFeet: [1774, 717, 154, 53], owlHead: [253, 287, 237, 225], owlSpecs: [1535, 717, 231, 96], owlWingL: [1458, 287, 158, 200], owlWingR: [1133, 287, 151, 204], owlWink: [1616, 8, 240, 227], stationFish: [840, 521, 227, 177], stationGauge: [414, 521, 181, 185], stationLamp: [781, 287, 172, 211], stationPipe: [1305, 717, 222, 102], stationPump: [663, 8, 172, 243], stationWheel: [1316, 521, 167, 171], treeBed: [603, 521, 229, 182], treeBooks: [1065, 8, 206, 235], treeClock: [348, 8, 143, 269], treeLantern: [595, 287, 178, 215], treeStove: [499, 8, 156, 261], treeTable: [843, 8, 214, 241] };
// the seesaw, the hay lift and the balloon, off art-src/tools/build-fair.py; what is Ade's, off build-ade-things.py
const FAIR = { bag: [8, 705, 128, 148], barrel: [402, 8, 322, 322], beam: [8, 966, 255, 64], cord: [271, 966, 245, 19], deck: [144, 705, 460, 142], envelope: [8, 8, 386, 413], flame: [851, 429, 127, 153], plank: [8, 861, 869, 97], pulley: [400, 429, 232, 232], rope: [640, 429, 33, 230], sack: [681, 429, 162, 200], sacks: [8, 429, 384, 268], wicker: [612, 705, 271, 122] };
export const HERS = { adeBalloon: [8, 8, 466, 702], adeBasket: [288, 718, 233, 158], badgeAde: [8, 718, 272, 268], badgeEeri: [482, 8, 268, 288] };
// the car wash, the sprinkler and the waterwheel, off build-bath.py
const BATH = { brush: [8, 8, 215, 406], buckets: [1518, 8, 261, 302], chute: [1211, 422, 533, 198], coil: [993, 422, 210, 200], curtain: [8, 422, 367, 274], fan: [8, 704, 316, 196], foam: [796, 704, 804, 125], frame: [625, 8, 407, 339], friend: [771, 422, 214, 200], grate: [8, 908, 445, 86], hose: [697, 908, 306, 57], roller: [332, 704, 456, 176], spin: [461, 908, 228, 86], splash: [383, 422, 380, 249], stand: [1040, 8, 470, 307], wheel: [231, 8, 386, 393] };
// …and the harbour: art-src/tools/build-harbour.py prints it
const PORT = { barrel: [8, 1216, 257, 173], duck: [981, 1004, 267, 196], fall: [8, 8, 452, 768], funnel: [273, 1216, 110, 106], gate: [1033, 8, 353, 533], gold: [1256, 1004, 248, 187], hull: [8, 1004, 698, 204], lily: [609, 784, 210, 208], lip: [1046, 784, 806, 206], lock: [468, 8, 557, 723], octopus: [1394, 8, 346, 269], planks: [279, 784, 322, 210], puffer: [714, 1004, 259, 202], ring: [1748, 8, 232, 233], stripy: [8, 784, 263, 212], turn: [827, 784, 211, 208], turtle: [1512, 1004, 310, 186] };
// …and a night out: art-src/tools/build-night.py prints it
const NIGHT = { belfry: [8, 752, 375, 289], bell: [1230, 752, 131, 174], cloud: [391, 752, 239, 265], face: [647, 8, 377, 423], foot: [842, 752, 380, 190], kiosk: [8, 8, 631, 736], moon: [1032, 8, 301, 406], roof: [1341, 8, 408, 340], star: [638, 752, 196, 200] };
// half a house, and a girder on the crane's chain, off art-src/tools/build-raise.py
const RAISING = { beam: [878, 8, 810, 279], chain: [815, 8, 55, 293], face: [8, 1046, 810, 215], half: [8, 8, 799, 1030], hook: [1696, 8, 159, 278], spread: [826, 1046, 334, 177] };
// a village up in the trees, off art-src/tools/build-treetop.py
const TREETOP = { bucket: [8, 1003, 288, 389], house: [8, 8, 721, 987], hut: [1343, 8, 573, 501], shelf: [478, 1003, 440, 212], tower: [737, 8, 598, 977], wheel: [304, 1003, 166, 249] };
// what they dress up as, off art-src/tools/build-costumes.py
const DRESSES = { badgerBody: [656, 661, 195, 146], badgerHead: [859, 661, 163, 145], badgerTail: [489, 967, 110, 102], barn: [776, 273, 203, 183], bearBody: [1518, 483, 196, 151], bearHead: [653, 820, 143, 134], bearTail: [996, 967, 64, 63], boat: [338, 820, 307, 136], chest: [1460, 8, 204, 210], coach: [326, 661, 322, 147], cowBody: [1030, 661, 201, 144], cowGift: [210, 661, 108, 149], cowHead: [8, 820, 167, 139], cowTail: [949, 483, 100, 159], digger: [8, 273, 236, 202], dogBody: [1239, 661, 201, 144], dogHead: [804, 820, 157, 133], dogTail: [969, 820, 126, 133], duckBody: [363, 483, 201, 165], duckHead: [987, 273, 177, 180], duckTail: [1253, 820, 129, 126], engine: [1448, 661, 330, 143], engineBig: [1068, 967, 55, 57], engineRod: [1243, 967, 145, 25], foxBody: [1390, 820, 195, 119], foxHead: [183, 820, 147, 138], foxTail: [1881, 8, 137, 207], goatBody: [1722, 483, 203, 151], goatHead: [422, 273, 167, 198], goatTail: [392, 967, 89, 103], hareBody: [1782, 820, 175, 112], hareHead: [1786, 661, 195, 141], hareTail: [8, 967, 96, 112], henBody: [1172, 273, 209, 174], henHead: [597, 273, 171, 186], henTail: [1103, 820, 142, 130], horseBody: [1672, 8, 201, 209], horseGift: [112, 967, 157, 108], horseHead: [764, 483, 177, 162], horseTail: [908, 8, 147, 216], mooseBody: [1315, 483, 195, 151], mooseHead: [572, 483, 184, 162], mooseTail: [607, 967, 86, 101], mower: [1057, 483, 250, 154], mowerEyes: [1131, 967, 104, 55], mowerWheel: [277, 967, 107, 107], pigBody: [625, 8, 275, 219], pigHead: [8, 483, 204, 170], pigTail: [701, 967, 119, 82], roosterBody: [8, 661, 194, 151], roosterHead: [252, 273, 162, 201], roosterTail: [1063, 8, 185, 214], sheepBody: [8, 8, 339, 257], sheepHead: [1719, 273, 208, 171], sheepTail: [828, 967, 88, 68], squirrelBody: [1593, 820, 181, 118], squirrelHead: [220, 483, 135, 166], squirrelTail: [1256, 8, 196, 211], tank: [1389, 273, 322, 173], tankWheel: [924, 967, 64, 66], tractor: [355, 8, 262, 236] };
// what works away behind him (js/clockwork.js), off art-src/tools/build-clockwork.py
const GEARS = { belt: [305, 2010, 599, 131], cabin: [661, 904, 662, 623], chain: [667, 1577, 23, 209], rooster: [112, 1577, 349, 286], pole: [8, 1577, 96, 425], plate0: [1284, 2010, 177, 101], arrow: [8, 2168, 473, 83], plate1: [1469, 2010, 177, 101], plate2: [912, 2010, 178, 102], plate3: [1098, 2010, 178, 102], container: [1142, 1577, 221, 174], crane: [889, 8, 645, 667], fishA: [489, 2168, 107, 78], fishB: [806, 2168, 104, 71], fishC: [687, 2168, 111, 73], gearBig: [955, 1577, 179, 179], gearSmall: [166, 2010, 131, 131], hopper: [698, 1577, 249, 181], needle: [1738, 1577, 156, 156], pump: [8, 904, 645, 665], rock: [1371, 1577, 194, 169], roller: [1573, 1577, 157, 161], sheave: [604, 2168, 75, 75], silo: [483, 8, 398, 885], tank: [1331, 904, 667, 436], tower: [8, 8, 467, 888], trestle: [469, 1577, 190, 229], valve: [8, 2010, 150, 150] };
const SHEET = { clockwork: [GEARS, 2048, 2304], costumes: [DRESSES, 2048, 1280], raise: [RAISING, 2048, 1280], treetop: [TREETOP, 2048, 1536], nightout: [NIGHT, 2048, 1280], harbour: [PORT, 2048, 1536], bath: [BATH, 2048, 1024], fair: [FAIR, 1024, 1280], ade: [HERS, 1024, 1024], works2: [PLAY, 2048, 1792], rooms: [ROOMS, 2048, 1024], farm_cast3: [WORKS, 2048, 1280], farm_cast2: [YARD, 2048, 1024], forest_cast: [FOREST, 2048, 768], houses: [HOUSES, 1024, 1024], mill_kit: [SAWMILL, 1024, 512], farm_home: [FURNITURE, 1024, 1024], residents: [RESIDENTS, 2048, 1280], bigtree: [MOSS, 1024, 512], trees: [TREES, 1024, 2048], farm_cast: [CAST, 1024, 1024], farm_kit: [KITBOX, 1024, 2048] };

/** a part of a picture under a name of its own: [from the left, from the top, wide, tall] in its own pixels */
export const part = (sheet, name, as, [x, y, w, h]) => { const T = SHEET[sheet][0], q = T[name]; T[as] ??= [q[0] + x, q[1] + y, w, h]; return as; };
/** how wide a piece is at this height */
export const wideOf = (sheet, n, h) => { const [, , a, b] = SHEET[sheet][0][n]; return h * a / b; };
/** A lamp on a bracket is two things: what is screwed to the wall, and what swings from it.
 *  [the lamp's rectangle in the picture, where its ring is, how wide and how far down the plate goes] */
const HINGE = { treeLantern: [60, 96, 178, 215, 125, 33, 124], depotLamp: [34, 86, 190, 199, 111, 33, 124], lantern: [28, 63, 119, 179, 75, 27, 90] };
/** …as [everything, the part that swings], hung from the middle of its top */
export function hinged(sheet, name, h) {
  const q = HINGE[name]; if (!q) { const o = piece(sheet, name, 0, 0.5, 0, h); return [o, o]; }
  const [, , w, H] = SHEET[sheet][0][name], [x0, y0, x1, y1, ring, foot, end] = q, u = h / H, g = new THREE.Group();
  part(sheet, name, `${name}Arm`, [0, 0, w, y0]); part(sheet, name, `${name}Foot`, [0, y0, foot, end - y0]); part(sheet, name, `${name}Lamp`, [x0, y0, x1 - x0, y1 - y0]);
  g.add(piece(sheet, `${name}Arm`, w * u, 0.5, 0)); const f = piece(sheet, `${name}Foot`, foot * u, 0, 0); f.position.set(-w * u / 2, -y0 * u, 0); g.add(f);
  const l = piece(sheet, `${name}Lamp`, (x1 - x0) * u, (ring - x0) / (x1 - x0), 0); l.position.set((ring - w / 2) * u, -y0 * u, 0.01); g.add(l); return [g, l];
}

/** one piece as a flat shape `w` wide, its pin (px, py: shares of it, from the top left) at the origin */
// what the wind moves (js/breeze.js): a treetop goes over as a whole, a bush from its foot, what hangs from its foot up
const LEAFY = { trees: (n) => (/Top$/.test(n) ? (x, y) => 0.1 + 0.26 * y : /^bush/.test(n) ? (x, y) => 0.24 * y * y : /^torn/.test(n) ? (x, y) => 0.1 * (1 - y) : null), bigtree: (n) => (n === 'hang' ? (x, y) => 0.22 * (1 - y) ** 1.5 : null) };
export function pieceGeo(sheet, name, w, px = 0.5, py = 0.5, h = 0) {
  const [T, W, H] = SHEET[sheet], [x, y, a, b] = T[name]; h = h || w * b / a; w = w || h * a / b;
  const how = LEAFY[sheet]?.(name), g = new THREE.PlaneGeometry(w, h, how ? 4 : 1, how ? 4 : 1); g.translate(w * (0.5 - px), h * (py - 0.5), 0);
  const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * a) / W, 1 - (y + (1 - u.getY(i)) * b) / H);
  return how ? bend(g, (q, r) => how(q, r) * Math.min(1, 0.35 + h * 0.13)) : g;
}
/** where a piece is on its sheet, as shares of it: left, top, wide and tall, and in pixels */
export const pieceRect = (sheet, name) => { const [T, W, H] = SHEET[sheet], [x, y, w, h] = T[name]; return { u: x / W, du: w / W, v: 1 - y / H, dv: h / H, w, h }; };
const mats = {};
const BACK = { costumes: '#b98a55', raise: '#8a6440', bigtree: '#33201a', treetop: '#5b4630', trees: '#3d4a2c' };
const mat = (sheet, back) => (mats[sheet + !!back] ??= airy(cutMat(sheet, back ? { color: BACK[sheet] || '#a5805c' } : {})));
/** …and as a cut-out: the picture, and the edge of the card it is glued to */
export function piece(sheet, name, w, px, py, h) {
  const g = new THREE.Group(), geo = pieceGeo(sheet, name, w, px, py, h);
  const f = new THREE.Mesh(geo, mat(sheet)), b = new THREE.Mesh(geo, mat(sheet, true)); b.position.set(0.015, -0.02, -0.05);
  f.userData.noShadow = b.userData.noShadow = true; g.add(b, f); return g;
}

/** What is on the side of a cliff in the wood: card torn off it in places, ivy, moss */
export function overgrown({ c0, c1, top }) {
  const g = new THREE.Group(), w = c1 + 1 - c0, h = top - 4;
  for (const [sheet, n, x, y, k] of [['trees', 'torn0', 0, 0.74, 2.3], ['trees', 'torn1', 1, 0.5, 2.1], ['trees', 'torn2', 0, 0.24, 2.2], ['bigtree', 'hang', 0.3, 0.86, 1.1], ['bigtree', 'hang', 0.82, 0.84, 1.3], ['bigtree', 'shelf', 0.62, 0.3, 1.1], ['bigtree', 'leaves', 0.7, 0.07, 1.6]]) {
    const o = piece(sheet, n, k, 0.5, 0.5); o.position.set(c0 + (x === 0 ? k / 2 + 0.06 : x === 1 ? w - k / 2 - 0.06 : x * w), 4 + y * h, 0.84); g.add(o);
  }
  return g;
}

/** A head of felt leaves, `r` round: one oak top in front of the others.
 *  Gives back every one with where it hangs, for whoever wants to shake them. */
export function leafage(g, r, extra = []) {
  return [[-0.62, -0.3, 1.7, 0.16, -0.5], [0.66, -0.26, 1.7, -0.16, -0.46], [0, -0.02, 2.3, 0, -0.2], ...extra].map(([x, y, w, a, z], k) => {
    const o = piece('trees', 'oakTop', w * r, 0.5, 0.5); o.position.set(x * r, y * r, z); o.rotation.z = a; if (k % 2) o.scale.x = -1; g.add(o); return { one: o, x: x * r, y: y * r, k: 1 + z };
  });
}

// [piece, width, the pin on it, where that pin sits on the body], in shares of the body's width, facing right
const BUILD = {
  sheep: { body: 1.9, leg: 0.95, tall: 1.25, head: ['Head', 0.58, 0.34, 0.73, 0.39, 0.07], tail: ['Tail', 0.25, 0.71, 0.43, -0.4, 0.05], legs: [0.155, 0.57, 0.18, [-0.27, 0.24], -0.27], foot: 0.66 },
  hen: { body: 0.82, head: ['Head', 0.6, 0.18, 0.65, 0.35, 0.09], tail: ['Tail', 0.42, 0.86, 0.49, -0.4, 0.05], legs: [0.21, 0.46, 0.17, [-0.2, 0.26], -0.3], foot: 0.6 },
  pig: { body: 1.02, head: ['Head', 0.68, 0.19, 0.68, 0.36, 0.05], tail: ['Tail', 0.32, 0.83, 0.58, -0.45, 0.02], legs: [0.16, 0.51, 0.18, [-0.26, 0.28], -0.25], foot: 0.565 },
};

// …the forest's, measured off the art: [piece, width, pin, where on the body], and a leg may say how tall it is
const wood = (body, foot, head, tail, legs, hind) => ({ sheet: 'forest_cast', body, foot, head: ['Head', ...head], tail: ['Tail', ...tail], legs, hind });
Object.assign(BUILD, {
  moose: wood(2.1, 0.68, [1.22, 0.32, 0.83, 0.39, 0.1], [0.24, 0.85, 0.5, -0.45, 0.06], [0.185, 0.5, 0.12, [-0.26, 0.25], -0.165, 0.585]),
  bear: wood(2.35, 0.576, [0.67, 0.12, 0.66, 0.34, 0.076], [0.2, 0.8, 0.5, -0.45, 0.02], [0.193, 0.48, 0.17, [-0.266, 0.27], -0.243, 0.405]),
  fox: wood(1.15, 0.528, [0.73, 0.17, 0.785, 0.26, 0.24], [0.545, 0.88, 0.88, -0.42, 0.054], [0.18, 0.5, 0.15, [-0.3, 0.19], -0.125, 0.476]),
  hare: wood(0.95, 0.54, [1.28, 0.5, 0.75, 0.308, 0.19], [0.267, 0.85, 0.53, -0.445, 0.06], [0.289, 0.43, 0.137, [-0.27, 0.257], -0.1, 0.5], [0.345, 0.64, 0.153, 0.553]),
  squirrel: wood(0.66, 0.613, [0.59, 0.26, 0.87, 0.349, 0.24], [0.86, 0.74, 0.85, -0.44, 0.06], [0.217, 0.49, 0.14, [-0.3, 0.239], -0.095, 0.59]),
  badger: wood(1.3, 0.579, [0.67, 0.15, 0.75, 0.333, 0.1], [0.29, 0.82, 0.67, -0.445, 0.04], [0.27, 0.47, 0.17, [-0.31, 0.262], -0.207, 0.44]),
});

const yard = (body, foot, head, tail, legs, extra) => ({ ...wood(body, foot, head, tail, legs), sheet: 'farm_cast2', extra });
Object.assign(BUILD, {
  cow: yard(2.15, 0.592, [0.8125, 0.298, 0.86, 0.44, 0.13], [0.3875, 0.81, 0.1, -0.408, 0.196], [0.18, 0.5, 0.15, [-0.262, 0.308], -0.25, 0.41], [0.325, 0.175, 0.143, 0.42, 0.13, 0.1]),
  horse: yard(1.72, 1.112, [0.818, 0.376, 0.668, 0.42, 0.2], [0.479, 0.898, 0.189, -0.42, -0.12], [0.234, 0.48, 0.129, [-0.3, 0.25], -0.39, 0.797], [0.517, 0.5, 0.5, -0.05, -0.16, 0.04]),
  goat: yard(1.4, 0.668, [0.8, 0.32, 0.761, 0.42, 0.18], [0.2557, 0.746, 0.715, -0.44, 0.13], [0.24, 0.515, 0.148, [-0.309, 0.3], -0.2176, 0.542]),
  dog: yard(1.1, 0.49, [0.68, 0.269, 0.82, 0.302, 0.2], [0.371, 0.83, 0.733, -0.43, 0.08], [0.193, 0.465, 0.19, [-0.29, 0.24], -0.178, 0.382]),
  duck: yard(0.92, 0.622, [0.779, 0.296, 0.853, 0.36, 0.3], [0.305, 0.77, 0.593, -0.45, 0.02], [0.31, 0.46, 0.135, [-0.255, 0.21], -0.25, 0.405]),
  rooster: yard(0.86, 0.563, [0.735, 0.244, 0.635, 0.25, 0.38], [0.71, 0.864, 0.68, -0.38, 0.15], [0.213, 0.455, 0.155, [-0.29, 0.155], -0.261, 0.36]),
});

/** …the same joints, for somebody who only wears it (js/costumes.js) */
export const joints = (kind) => BUILD[kind];
export const rectOf = (sheet, name) => SHEET[sheet][0][name];

export class Puppet {
  /** `size` makes the whole of it bigger; its feet are at the origin */
  constructor(kind, size = 1) {
    const K = this.K = BUILD[kind], W = K.body * size; this.W = W; this.kind = kind;
    const g = this.g = new THREE.Group(), it = this.it = new THREE.Group(); g.add(it); it.position.y = this.y0 = K.foot * W;
    const S = K.sheet || 'farm_cast', pin = (p, w, px, py, x, y, z, h = 0) => { const o = piece(S, kind + p, w * W, px, py, h * W); o.position.set(x * W, y * W, z); it.add(o); return o; };
    const [lw, lx, ly, at, y, lh = 0] = K.legs, leg = (x, k, up, z) => (K.hind && !k ? pin('Hind', K.hind[0], K.hind[1], K.hind[2], x, y + up, z, K.hind[3]) : pin('Leg', lw, lx, ly, x, y + up, z, lh));
    this.legs = [...at.map((x, k) => leg(x + 0.05, k, 0.02, -0.16)), ...at.map((x, k) => leg(x - (K.sheet ? 0 : 0.03), k, 0, 0.1))];
    this.tail = pin('Tail', ...K.tail.slice(1), -0.06); pin('Body', 1, 0.5, 0.5, 0, 0, 0); if (K.extra) this.gift = pin('Gift', ...K.extra);
    const [, w, px, py, x, yy] = K.head; this.head = new THREE.Group(); this.head.position.set(x * W, yy * W, 0.14); it.add(this.head);
    this.faces = ['Head', 'Wink', 'Talk'].map((f) => { const o = piece(S, kind + f, w * W, px, py); this.head.add(o); return o; });
    this.s = 1; this.v = 0; this.talk = 0; this.t = Math.random() * 9; this.face(0);
  }

  face(k) { if (k === this.now) return; this.now = k; this.faces.forEach((f, j) => { f.visible = j === k; }); }
  /** squash it: it comes back by itself */
  squash(k) { this.v -= k; }
  /** `walk`: how fast its feet are going. `nod`: head down */
  update(dt, { walk = 0, nod = 0, still = false, asleep = false } = {}) {
    this.t += dt; this.talk = Math.max(0, this.talk - dt);
    this.v += ((1 - this.s) * 260 - this.v * 13) * Math.min(dt, 0.03); this.s = Math.max(0.5, Math.min(1.4, this.s + this.v * Math.min(dt, 0.03)));
    const k = still ? 1 : this.s; this.it.scale.set(1 + (1 - k) * 0.55, k, 1);
    const p = this.t * Math.max(5, walk * 5.2), a = still ? 0 : Math.min(0.55, walk * 0.3);
    this.legs.forEach((l, j) => { l.rotation.z = Math.sin(p + (j % 3 ? Math.PI : 0)) * a; });
    this.it.position.y = this.y0 * (1 - (1 - k) * 0.6) + (still ? 0 : Math.abs(Math.sin(p)) * a * 0.09); this.it.rotation.z = still ? 0 : Math.sin(p) * a * 0.05;
    this.head.rotation.z = -nod + (still ? 0 : Math.sin(this.t * 1.7) * 0.05 + (this.talk ? Math.sin(this.t * 24) * 0.07 : 0));
    this.tail.rotation.z = still ? 0 : Math.sin(this.t * (this.talk ? 20 : 4)) * (this.talk ? 0.35 : 0.12);
    this.face(this.talk ? 2 : asleep || (this.t * 0.29) % 1 > 0.965 ? 1 : 0);
  }
}

/** THE HAYSTACK: what the loader digs on the farm. The same states the bank has
    (js/pieces.js), a row of round bales off the top each time. */
export function buildHayModel(rows, width) {
  const root = new THREE.Group(), nodes = {}, n = Math.max(2, Math.round(width * 0.8)), d = width / n * 1.16;
  for (let s = 0; s < rows; s++) {
    const g = nodes[`state${s}`] = new THREE.Group(), h = rows - s; g.name = `state${s}`; root.add(g);
    const core = new THREE.Mesh(new THREE.BoxGeometry(width - 0.5, h - 0.35, 1.2), craftMat('#c98f2c', 'felt')); core.position.set(width / 2, (h - 0.35) / 2, 0); g.add(core);
    for (let r = 0; r < h; r++) for (let k = 0; k < n + (r % 2); k++) {
      const x = r % 2 ? Math.min(width - d * 0.42, Math.max(d * 0.42, k * width / n)) : (k + 0.5) * width / n;
      for (const [z, q] of [[-0.55, 1], [0.7 + (k % 2) * 0.05, 1.04]]) { const o = piece('farm_kit', 'bale', d * q, 0.5, 0.5); o.position.set(x, r + d * 0.47, z); o.rotation.z = (k * 2.4 + r) % 6; g.add(o); }
      const c = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.46, d * 0.46, 1.2, 20, 1, true), craftMat('#e0a93c', 'felt')); c.rotation.x = Math.PI / 2; c.position.set(x, r + d * 0.47, 0.06); g.add(c);
    }
    for (let k = 0; k < 4 + s * 3; k++) { const o = piece('farm_kit', 'hay', 0.5 + (k % 3) * 0.15, 0.5, 1); o.position.set((k * 1.37) % width, 0, 0.86); g.add(o); }
  }
  return { root, nodes };
}
