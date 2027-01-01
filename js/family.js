// EERI: THE FARM FAMILY, in parts on brass pins (art-src/tools/build-family.py): a girl in
// a yellow raincoat, a grandma and a grandpa. They blink, talk, wave, and drink their coffee.
import * as THREE from 'three';
import { cutMat } from './craft.js?v=138';

const W = 1024, H = 768, K = 0.6;
// [x, y, w, h, and where its pin is, in shares of it]
const BOX = { farmgirlArm: [8, 217, 54, 157, 0.644, 0.084], farmgirlHat: [367, 382, 213, 140, 0.501, 0.496], farmgirlHead: [8, 8, 166, 201, 0.601, 0.615], farmgirlLeg: [70, 217, 67, 157, 0.532, 0.103], farmgirlMug: [8, 541, 148, 98, 0.251, 0.135], farmgirlTalk: [356, 8, 165, 201, 0.600, 0.612], farmgirlTorso: [529, 8, 115, 185, 0.526, 0.883], farmgirlWink: [182, 8, 166, 201, 0.601, 0.615], grandmaArm: [588, 382, 56, 133, 0.681, 0.104], grandmaHead: [577, 217, 171, 151, 0.565, 0.908], grandmaLeg: [944, 382, 56, 110, 0.383, 0.137], grandmaMug: [309, 541, 136, 92, 0.204, 0.149], grandmaTalk: [189, 382, 170, 150, 0.567, 0.912], grandmaTorso: [652, 8, 155, 175, 0.516, 0.921], grandmaWink: [756, 217, 170, 151, 0.565, 0.904], grandpaArm: [145, 217, 59, 156, 0.586, 0.100], grandpaHat: [728, 382, 208, 129, 0.499, 0.498], grandpaHead: [8, 382, 173, 151, 0.478, 0.881], grandpaLeg: [652, 382, 68, 130, 0.558, 0.167], grandpaMug: [164, 541, 137, 93, 0.223, 0.161], grandpaTalk: [395, 217, 174, 152, 0.479, 0.881], grandpaTorso: [815, 8, 154, 169, 0.510, 0.900], grandpaWink: [212, 217, 175, 152, 0.483, 0.881] };
// how each is put together, in the pixels of the drawing, up from the hips and facing right:
// the size of the body, of arms and legs, of the head; then where the pins sit on the body
const BUILD = {
  farmgirl: { body: [0.62, 0.558], arm: 0.6, leg: 0.6, head: 0.72, neck: [0, 225], sh: [-37, 50, 185], hip: [-47, 38], down: 232, hat: [-48, 166, 0.95], hop: 1 },
  grandma: { body: [0.62, 0.62], arm: 0.66, leg: 0.72, head: 0.72, neck: [-3, 253], sh: [-41, 51, 209], hip: [-51, 51], down: 160, mug: true, hop: 0.3 },
  grandpa: { body: [0.66, 0.66], arm: 0.62, leg: 0.66, head: 0.72, neck: [3, 225], sh: [-60, 62, 185], hip: [-65, 62], down: 180, hat: [-36, 184, 0.97], mug: true, hop: 0.3 },
};
let front, back;
function part(name, kx, ky, z) {
  front ??= cutMat('family'); back ??= cutMat('family', { color: '#8a6f5c' });
  const [x, y, a, b, px, py] = BOX[name], w = a / K * kx, h = b / K * ky, geo = new THREE.PlaneGeometry(w, h); geo.translate(w * (0.5 - px), h * (py - 0.5), 0);
  const u = geo.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (x + u.getX(i) * a) / W, 1 - (y + (1 - u.getY(i)) * b) / H);
  const g = new THREE.Group(), f = new THREE.Mesh(geo, front), e = new THREE.Mesh(geo, back); e.position.set(3, -4, -3); f.userData.noShadow = e.userData.noShadow = true; g.add(e, f); g.position.z = z; return g;
}

export const isFamily = (name) => !!BUILD[name];
export class Person {
  /** `tall` tiles from the boots to the top of the head; the feet are at the origin */
  constructor(name, tall, { mug = !!BUILD[name].mug } = {}) {
    const Q = BUILD[name], g = this.g = new THREE.Group(), it = this.it = new THREE.Group(), P = (n, kx, ky, x, y, z, on = it) => { const o = part(name + n, kx, ky, z); o.position.x = x; o.position.y = y; on.add(o); return o; };
    const [bx, by] = Q.body, foot = Q.down * Q.leg, sh = Q.sh[2] * by;
    this.legs = [P('Leg', Q.leg, Q.leg, Q.hip[1] * bx, 0, -14), P('Leg', Q.leg, Q.leg, Q.hip[0] * bx, 0, -8)];
    this.far = P('Arm', Q.arm, Q.arm, Q.sh[1] * bx, sh, -20); P('Torso', bx, by, 0, 0, 0);
    this.near = P(mug ? 'Mug' : 'Arm', Q.arm, Q.arm, Q.sh[0] * bx, sh, 24); this.mug = mug;
    this.head = new THREE.Group(); this.head.position.set(Q.neck[0] * bx, Q.neck[1] * by, 10); it.add(this.head);
    this.faces = ['Head', 'Wink', 'Talk'].map((f) => P(f, Q.head, Q.head, 0, 0, 0, this.head));
    if (Q.hat) { this.hat = P('Hat', Q.head * Q.hat[2], Q.head * Q.hat[2], Q.hat[0] * Q.head, Q.hat[1] * Q.head, 6, this.head); }
    const high = foot + Q.neck[1] * by + (Q.hat ? 225 : 233) * Q.head, k = tall / high; it.scale.setScalar(k); it.position.y = foot * k; g.add(it);
    this.hop = Q.hop; this.t = tall * 7; this.up = 0; this.face(0);
  }

  face(k) { if (k === this.now) return; this.now = k; this.faces.forEach((f, j) => { f.visible = j === k; }); }
  /** `hello`: waving, and saying so. `air`: how far up he has hopped, 0 to 1 */
  update(dt, { hello = false, air = 0, still = false } = {}) {
    this.t += dt; const T = this.t; this.up += ((hello ? 1 : 0) - this.up) * (still ? 1 : Math.min(1, dt * 9)); const u = this.up;
    const sip = this.mug && !hello && !still ? Math.max(0, Math.sin(T * 0.7) - 0.8) * 5 : 0;                     // now and then
    this.far.rotation.z = 0.16 + u * 2.25 + (still ? 0 : u * Math.sin(T * 11) * 0.3 + Math.sin(T * 1.3) * 0.04);
    this.near.rotation.z = this.mug ? sip * 0.34 + (still ? 0 : Math.sin(T * 1.3) * 0.02) : -0.1 - air * 0.7 + (still ? 0 : Math.sin(T * 1.3 + 1) * 0.04);
    this.head.rotation.z = still ? 0 : Math.sin(T * 1.1) * 0.03 + u * Math.sin(T * 5.5) * 0.06 - sip * 0.05;
    this.legs[0].rotation.z = air * 0.4; this.legs[1].rotation.z = -air * 0.4;
    this.face(hello && (still || Math.sin(T * 13) > -0.45) ? 2 : sip > 0.3 || (T * 0.27) % 1 > 0.965 ? 1 : 0);
  }
}
