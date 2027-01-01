// EERI: THE FOLK. The ones who live and work in each world, as puppets: painted parts on
// brass pins (art-src/tools/build-folk.py). What they DO is js/folk.js; this is only
// how each is put together, in the painting's own pixels, facing right.
import * as THREE from 'three';
import { cutMat } from './craft.js?v=135';

const W = 2048, H = 1024, SCALE = 0.4;
const BOX = { batBody: [1224, 462, 111, 136], batFar: [868, 766, 118, 91], batHang: [1374, 8, 119, 200], batHead: [740, 270, 157, 169], batWing: [121, 766, 207, 104], batWink: [905, 270, 156, 169], beaverArm: [186, 881, 110, 68], beaverBody: [8, 270, 150, 184], beaverHead: [503, 630, 161, 122], beaverLeg: [1653, 766, 69, 80], beaverPlank: [1357, 881, 150, 34], beaverTail: [672, 630, 136, 122], beaverWink: [333, 630, 162, 124], crabClaw: [8, 630, 183, 128], crabEye: [1343, 462, 81, 133], crabLeg: [1905, 630, 84, 111], crabPinch: [1454, 630, 177, 113], crabShell: [553, 270, 179, 176], crabSmall: [70, 881, 108, 68], crabValve: [199, 630, 126, 128], dripBody: [795, 8, 165, 225], dripFlat: [747, 462, 197, 141], dripFoot: [1896, 766, 90, 74], dripLong: [360, 8, 97, 252], dripSplash: [1425, 766, 220, 86], forkliftBody: [968, 8, 195, 224], forkliftBox: [1066, 766, 115, 88], forkliftFork: [1730, 766, 158, 79], forkliftMast: [1978, 8, 33, 188], forkliftWheel: [8, 766, 105, 107], forkliftWink: [1171, 8, 195, 224], frogBody: [465, 8, 322, 243], frogFold: [816, 630, 149, 119], frogFront: [1331, 630, 115, 115], frogKick: [1639, 630, 258, 111], frogLids: [473, 881, 126, 65], frogThroat: [1786, 462, 207, 129], hedgehogBack: [1189, 766, 59, 87], hedgehogBall: [1069, 462, 147, 141], hedgehogBerry: [607, 881, 60, 62], hedgehogBody: [1709, 8, 261, 190], hedgehogFront: [8, 881, 54, 70], hedgehogHead: [1432, 462, 146, 132], mixerDrum: [1501, 8, 200, 197], mixerFrame: [8, 8, 344, 254], mixerSplash: [607, 766, 151, 99], mixerWheel: [336, 766, 100, 101], mixerWink: [766, 766, 94, 92], moleBody: [327, 462, 166, 157], moleHand: [632, 462, 107, 143], moleHat: [1256, 766, 161, 86], moleHead: [973, 630, 171, 117], moleRing: [675, 881, 180, 55], moleWink: [1152, 630, 171, 117], mothBody: [501, 462, 123, 156], mothHead: [1253, 270, 152, 162], mothHind: [444, 766, 155, 101], mothWing: [1586, 462, 192, 130], mothWink: [1413, 270, 152, 162], owlBody: [150, 462, 169, 158], owlCone: [952, 462, 109, 141], owlFront: [1069, 270, 176, 162], owlHead: [1758, 270, 174, 160], owlWing: [8, 462, 134, 160], owlWink: [1573, 270, 177, 161], paintBody: [166, 270, 186, 176], paintBrush: [304, 881, 161, 66], paintLeg: [994, 766, 64, 90], paintLid: [1199, 881, 150, 36], paintStripe: [863, 881, 328, 39], paintWink: [360, 270, 185, 176] };

// the farm's own five, off art-src/tools/build-folk2.py: another sheet
const FARM = { barrowArm: [371, 406, 212, 35], barrowFace: [892, 294, 105, 90], barrowHay: [1284, 294, 220, 70], barrowTray: [1080, 8, 261, 134], barrowWheel: [262, 294, 104, 103], barrowWink: [1005, 294, 104, 90], canBody: [8, 8, 210, 278], canFace: [516, 294, 131, 94], canLeg: [198, 294, 56, 104], canSpout: [8, 294, 182, 104], canWet: [1642, 8, 126, 119], canWink: [655, 294, 130, 93], churnBody: [226, 8, 200, 260], churnEyes: [8, 406, 154, 48], churnLid: [1756, 294, 146, 51], churnMilk: [1641, 294, 107, 68], churnShut: [170, 406, 154, 48], churnSpring: [1776, 8, 92, 114], crowBody: [434, 8, 206, 204], crowHat: [1117, 294, 159, 72], crowHead: [1349, 8, 139, 132], crowStrut: [485, 294, 23, 102], crowWheel: [374, 294, 103, 103], crowWink: [1496, 8, 138, 131], mowerBox: [648, 8, 151, 165], mowerDome: [807, 8, 265, 163], mowerEyes: [591, 406, 63, 34], mowerGrass: [1512, 294, 121, 69], mowerShut: [662, 406, 64, 34], mowerStrut: [332, 406, 31, 43], mowerWheel: [793, 294, 91, 91] };
const SHEETS = { folk: [BOX, H], folk2: [FARM, 512] }, on = (key) => (FARM[key] ? 'folk2' : 'folk'), box = (key) => SHEETS[on(key)][0][key];

// `tall`: how high he stands, in tiles, from the ground up, of `high` painted pixels.
// `foot`: from the middle of the body down to the ground. Then every other part:
// a `-` in front of a part turns it round. `hide`: what is only there now and then.
//   name: [part, the pin on it (x, y), where that pin sits on what carries it (x, y), depth, carried by]
// pins and places are shares of the part and of its carrier, from the top left.
const BUILD = {
  mole: { tall: 1.35, high: 640, foot: 0.5, body: 'Body', on: {
    farhand: ['Hand', 0.37, 0.13, 0.86, 0.3, -0.08], hand: ['Hand', 0.37, 0.13, 0.28, 0.2, 0.12],
    head: [['Head', 'Wink'], 0.36, 0.93, 0.56, 0.07, 0.08], hat: ['Hat', 0.5, 0.92, 0.42, 0.13, 0.04, 'head'] } },
  paint: { tall: 1.35, high: 700, foot: 0.86, body: ['Body', 'Wink'], on: {
    farleg: ['Leg', 0.26, 0.15, 0.62, 0.95, -0.08], leg: ['Leg', 0.26, 0.15, 0.26, 0.95, -0.05],
    lid: ['Lid', 0.03, 0.9, 0.02, 0.03, -0.04], brush: ['Brush', 0.09, 0.36, 0.6, 0.72, 0.1] } },
  mixer: { tall: 1.6, high: 760, foot: 0.64, hide: ['face'], body: 'Frame', on: {
    drum: ['Drum', 0.5, 0.5, 0.3, 0.44, -0.06], face: ['Wink', 0.5, 0.5, 0.845, 0.44, 0.03],
    wheel1: ['Wheel', 0.5, 0.5, 0.25, 0.92, 0.06], wheel2: ['Wheel', 0.5, 0.5, 0.7, 0.92, 0.06] } },
  frog: { tall: 1.15, high: 640, foot: 0.58, hide: ['lids', 'throat', 'kick', 'farkick'], body: 'Body', on: {
    throat: ['Throat', 0.35, 0.5, 0.68, 0.62, 0.03], lids: ['Lids', 0.5, 0.5, 0.735, 0.17, 0.04],
    farkick: ['-Kick', 0.08, 0.28, 0.4, 0.72, -0.1], kick: ['-Kick', 0.08, 0.28, 0.32, 0.715, 0.08],
    fold: ['Fold', 0.79, 0.29, 0.32, 0.715, 0.08], farfront: ['Front', 0.23, 0.17, 0.64, 0.7, -0.08], front: ['Front', 0.23, 0.17, 0.555, 0.71, 0.1] } },
  crab: { tall: 1.25, high: 800, foot: 0.8, body: 'Shell', on: {
    eye1: ['Eye', 0.5, 0.94, 0.34, 0.08, -0.05], eye2: ['Eye', 0.5, 0.94, 0.64, 0.08, -0.04],
    leg1: ['Leg', 0.22, 0.16, 0.86, 0.79, -0.08], leg2: ['Leg', 0.22, 0.16, 0.7, 0.88, -0.07], leg3: ['Leg', 0.22, 0.16, 0.54, 0.92, -0.06],
    leg4: ['-Leg', 0.22, 0.16, 0.14, 0.79, -0.08], leg5: ['-Leg', 0.22, 0.16, 0.3, 0.88, -0.07], leg6: ['-Leg', 0.22, 0.16, 0.46, 0.92, -0.06],
    claw: [['Claw', 'Pinch'], 0.07, 0.78, 0.92, 0.52, 0.08], small: ['Small', 0.15, 0.33, 0.12, 0.55, 0.08] } },
  drip: { tall: 1.1, high: 640, foot: 0.68, body: ['Body', 'Flat', 'Long'], on: {
    foot2: ['Foot', 0.42, 0.3, 0.64, 0.98, -0.06], foot1: ['Foot', 0.42, 0.3, 0.34, 0.98, -0.05] } },
  owl: { tall: 1.45, high: 720, foot: 0.5, hide: ['cone'], body: 'Body', on: {
    farwing: ['Wing', 0.81, 0.13, 0.82, 0.22, -0.08], head: [['Head', 'Front', 'Wink'], 0.51, 0.97, 0.56, 0.1, 0.05], wing: ['Wing', 0.81, 0.13, 0.26, 0.2, 0.1], cone: ['Cone', 0.5, 0.1, 0.6, 1, 0.06] } },
  beaver: { tall: 1.45, high: 760, foot: 0.7, body: 'Body', on: {
    tail: ['Tail', 0.92, 0.86, 0.2, 0.86, -0.1], farleg: ['Leg', 0.3, 0.18, 0.62, 0.9, -0.08], leg: ['Leg', 0.3, 0.18, 0.36, 0.9, 0.04], fararm: ['Arm', 0.15, 0.2, 0.7, 0.24, -0.06],
    head: [['Head', 'Wink'], 0.33, 0.94, 0.54, 0.06, 0.05], plank: ['Plank', 0.3, 0.5, 0.96, 0.46, 0.09], arm: ['Arm', 0.15, 0.2, 0.36, 0.2, 0.12] } },
  hedgehog: { tall: 1.05, high: 560, foot: 0.78, hide: ['ball'], body: 'Body', on: {
    far1: ['Back', 0.57, 0.14, 0.24, 0.88, -0.1], far2: ['Front', 0.5, 0.15, 0.66, 0.9, -0.1], back: ['Back', 0.57, 0.14, 0.2, 0.9, -0.05], back2: ['Back', 0.57, 0.14, 0.4, 0.92, 0.05], front2: ['Front', 0.5, 0.15, 0.58, 0.92, 0.05], front: ['Front', 0.5, 0.15, 0.76, 0.92, 0.05],
    berry: ['Berry', 0.5, 0.9, 0.52, 0.16, 0.03], head: ['Head', 0.4, 0.93, 0.84, 0.84, 0.08], ball: ['Ball', 0.5, 0.5, 0.5, 0.62, 0.02] } },
  moth: { tall: 1.35, high: 700, foot: 0.5, body: 'Body', on: {
    farwing: ['Wing', 0.93, 0.78, 0.42, 0.16, -0.12], hind: ['Hind', 0.93, 0.1, 0.24, 0.3, 0.05], wing: ['Wing', 0.93, 0.78, 0.24, 0.24, 0.1], head: [['Head', 'Wink'], 0.32, 0.9, 0.76, 0.12, 0.06] } },
  bat: { tall: 1.3, high: 720, foot: 0.5, hide: ['hang'], body: 'Body', on: {
    farwing: ['Far', 0.93, 0.25, 0.86, 0.26, -0.08], head: [['Head', 'Wink'], 0.5, 0.97, 0.5, 0.09, 0.05], wing: ['Wing', 0.94, 0.42, 0.14, 0.26, 0.08], hang: ['Hang', 0.5, 0.03, 0.5, -0.55, 0.02] } },
  forklift: { tall: 1.5, high: 700, foot: 0.66, body: ['Body', 'Wink'], on: {
    mast: ['Mast', 0.5, 0.95, 1.02, 0.96, -0.03], fork: ['Fork', 0.1, 0.9, 1.04, 0.92, 0.04], box: ['Box', 0.5, 1, 1.5, 0.8, 0.02],
    wheel1: ['Wheel', 0.5, 0.5, 0.2, 0.93, 0.07], wheel2: ['Wheel', 0.5, 0.5, 0.78, 0.93, 0.07] } },
  barrow: { tall: 1.3, high: 665, foot: 1.12, body: 'Tray', on: {
    fararm: ['-Arm', 0.1, 0.5, 0.17, 0.26, -0.05], wheel: ['Wheel', 0.5, 0.5, 0.725, 0.94, -0.03], hay: ['Hay', 0.5, 1, 0.5, 0.08, -0.04],
    arm: ['-Arm', 0.1, 0.5, 0.2, 0.62, 0.05], face: [['Face', 'Wink'], 0.5, 0.5, 0.735, 0.4, 0.05] } },
  churn: { tall: 1.45, high: 960, foot: 0.905, hide: ['milk'], body: 'Body', on: {
    spring: ['Spring', 0.5, 0.05, 0.6, 0.98, -0.04], milk: ['Milk', 0.1, 0.85, 0.5, 0.06, -0.06], lid: ['Lid', 0.5, 0.8, 0.555, 0.05, 0.03], eyes: [['Eyes', 'Shut'], 0.5, 0.5, 0.602, 0.4, 0.04] } },
  crow: { tall: 1.7, high: 936, foot: 1.09, body: 'Body', on: {
    wheel: ['Wheel', 0.5, 0.5, 0.5, 1.36, -0.05], strut: ['Strut', 0.5, 0.09, 0.5, 0.95, 0.03], head: [['Head', 'Wink'], 0.5, 0.93, 0.5, 0.07, -0.03], hat: ['Hat', 0.5, 0.86, 0.5, 0.27, 0.03, 'head'] } },
  mower: { tall: 1.12, high: 543, foot: 0.86, body: 'Dome', on: {
    box: ['Box', 0.5, 0.5, -0.1, 0.43, -0.05], grass: ['-Grass', 0.05, 0.85, -0.16, 0.2, -0.08], eyes: [['Eyes', 'Shut'], 0.5, 0.5, 0.76, 0.54, 0.04],
    wheel1: ['Wheel', 0.5, 0.5, 0.14, 1.076, 0.05], wheel2: ['Wheel', 0.5, 0.5, 0.67, 1.076, 0.05], strut1: ['Strut', 0.5, 0.32, 0.14, 0.78, 0.08], strut2: ['Strut', 0.5, 0.32, 0.67, 0.78, 0.08] } },
  can: { tall: 1.35, high: 878, foot: 0.77, hide: ['wet'], body: 'Body', on: {
    farleg: ['Leg', 0.5, 0.18, 0.66, 0.955, -0.05], leg: ['Leg', 0.5, 0.18, 0.34, 0.955, -0.04], spout: ['Spout', 0.08, 0.6, 0.97, 0.58, 0.03], wet: ['Wet', 0.1, 0.5, 0.97, 0.46, 0.03, 'spout'], face: [['Face', 'Wink'], 0.5, 0.5, 0.55, 0.58, 0.05] } },
};

const geos = {}, front = {}, back = {};
const cut = (who, part, px, py, u) => {
  const key0 = who + part, sheet = on(key0), HH = SHEETS[sheet][1], [x, y, a, b] = box(key0), w = a / SCALE * u, h = b / SCALE * u, key = [who, part, px, py, u].join();
  if (!geos[key]) {
    const g = geos[key] = new THREE.PlaneGeometry(w, h); g.translate(w * (0.5 - px), h * (py - 0.5), 0);
    const t = g.attributes.uv; for (let i = 0; i < 4; i++) t.setXY(i, (x + t.getX(i) * a) / W, 1 - (y + (1 - t.getY(i)) * b) / HH);
  }
  front[sheet] ??= cutMat(sheet); back[sheet] ??= cutMat(sheet, { color: '#8a6f5c' });
  const o = new THREE.Group(), f = new THREE.Mesh(geos[key], front[sheet]), e = new THREE.Mesh(geos[key], back[sheet]);
  e.position.set(0.012, -0.018, -0.02); f.userData.noShadow = e.userData.noShadow = true; o.add(e, f); return o;
};

/** One of them, his feet at the origin. `p.wing.rotation.z = …` moves what is on that pin;
 *  `look('head', 1)` changes to the second picture of a part that has several. */
export class FolkPuppet {
  constructor(who, size = 1) {
    const K = BUILD[who], bare = (n) => n.replace('-', ''), u = K.tall / K.high * size, dim = (n) => { const b = box(who + bare(n)); return [b[2] / SCALE * u, b[3] / SCALE * u]; };
    this.who = who; this.u = u; this.p = {}; this.many = {}; this.home = {};
    const g = this.g = new THREE.Group(), it = this.it = new THREE.Group(); g.add(it);
    const first = (n) => (Array.isArray(n) ? n[0] : n), [bw, bh] = dim(first(K.body)); this.foot = K.foot * bh; it.position.y = this.foot; this.w = bw; this.h = bh;
    const make = (name, part, px, py) => {
      const o = new THREE.Group(), list = [].concat(part).map((n) => { const q = cut(who, bare(n), px, py, u); if (n[0] === '-') q.scale.x = -1; return q; }); o.add(...list); this.many[name] = list; list.forEach((q, k) => { q.visible = !k; }); this.p[name] = o; return o;
    };
    it.add(make('body', K.body, 0.5, 0.5)); const size0 = { body: [bw, bh, 0.5, 0.5] };
    for (const [name, [part, px, py, x, y, z, by = 'body']] of Object.entries(K.on)) {
      const o = make(name, part, px, py), [w, h, ax, ay] = size0[by]; size0[name] = [...dim(first(part)), px, py];
      o.position.set((x - ax) * w, (ay - y) * h, z); this.home[name] = o.position.clone(); (by === 'body' ? it : this.p[by]).add(o);
    }
    for (const n of K.hide || []) this.p[n].visible = false;
  }
  look(name, k) { this.many[name].forEach((o, j) => { o.visible = j === k; }); }
  show(name, on) { this.p[name].visible = on; }
  /** the ring of earth round a hole, its middle at the origin */
  earth() { const o = cut('mole', 'Ring', 0.5, 0.42, this.u * 1.15); return o; }
}
export const FOLK = Object.keys(BUILD);
