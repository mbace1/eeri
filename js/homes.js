// EERI: WHERE SOMEBODY LIVES, and how he is told.
//
// The owner, 2027-01-01: "I had a dog run after me and I was looking for a dog house that never came." So whoever runs
// after him has a home further along, and says so: a card over its head with a picture of the place. It comes up when
// they meet, now and then on the way, and when the place is in sight an arrow bobs over the roof. Then they are home.
import * as THREE from 'three';
import { GROUND } from './parts.js?v=135';
import { craftMat, craftBox } from './craft.js?v=135';
import { arrowCard } from './gizmos.js?v=135';
import { Fluff, bit } from './farm-events.js?v=135';

const cards = new Map(), { abs, sin, min, max } = Math;
/** the picture: a little house of the right sort, on a card with a tail */
function card(kind) {
  if (cards.has(kind)) return cards.get(kind);
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'), fill = (col, f) => { g.fillStyle = col; g.beginPath(); f(); g.fill(); };
  g.translate(128, 112); g.lineJoin = 'round';
  const bub = () => { g.beginPath(); g.ellipse(0, 0, 112, 98, 0, 0, 7); }; g.fillStyle = '#2a2018'; bub(); g.fill(); fill('#2a2018', () => { g.moveTo(-34, 84); g.lineTo(4, 138); g.lineTo(38, 80); });
  g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(0, 0, 103, 89, 0, 0, 7); g.fill(); fill('#fffaf0', () => { g.moveTo(-24, 80); g.lineTo(4, 122); g.lineTo(28, 78); });
  const [wall, roof, big] = { dog: ['#f0c98c', '#e2503f', 0], goat: ['#c99a62', '#4f9a5a', 0], hen: ['#ffe9a8', '#2f9aa8', 0], pig: ['#e2604a', '#9fb2c4', 0], barn: ['#dd4a36', '#fff3d6', 1] }[kind];
  const W = big ? 66 : 48, H = big ? 50 : 44; fill(wall, () => g.rect(-W, -12, W * 2, H + 12 - 0)); fill(wall, () => { g.moveTo(-W, -10); g.lineTo(0, big ? -58 : -52); g.lineTo(W, -10); });
  g.strokeStyle = roof; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(-W - 10, -4); if (big) { g.lineTo(-W * 0.62, -42); g.lineTo(0, -62); g.lineTo(W * 0.62, -42); } else g.lineTo(0, -58); g.lineTo(W + 10, -4); g.stroke();
  if (big) { g.strokeStyle = '#fff3d6'; g.lineWidth = 6; g.strokeRect(-26, 2, 52, 46); g.beginPath(); g.moveTo(-26, 2); g.lineTo(26, 48); g.moveTo(26, 2); g.lineTo(-26, 48); g.stroke(); } else fill('#4a372b', () => { g.moveTo(-20, H); g.lineTo(-20, 14); g.arc(0, 14, 20, Math.PI, 0); g.lineTo(20, H); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }); cards.set(kind, m); return m;
}

/** The card over somebody's head. `up`: they are on their way home. */
export class Wish {
  constructor(scene, kind) { this.m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5).translate(0, 0.75, 0), card(kind)); this.m.renderOrder = 8; this.m.visible = false; this.m.userData.noShadow = true; scene.add(this.m); this.t = 99; this.k = 0; this.was = false; }
  update(dt, x, y, up, still) {
    if (up && !this.was) this.t = 0; this.was = up; this.t += dt; if (this.t > 11) this.t = 0;      // four seconds of it, and a rest
    const on = up && this.t < 4; this.k += ((on ? 1 : 0) - this.k) * min(1, dt * 9); this.m.visible = this.k > 0.03; if (!this.m.visible) return;
    this.m.scale.setScalar(this.k); this.m.position.set(x, y + (still ? 0 : sin(this.t * 3.2) * 0.07), 0.7);
  }
}

/** The arrow over a roof, when there is somebody to bring to it and it is in the picture. */
export class Roof {
  constructor(scene, x, y) { this.x = x; this.y = y; this.a = arrowCard(1.05, '#ffffff', '#e2503f'); this.a.rotation.z = Math.PI; this.a.visible = false; scene.add(this.a); this.t = 0; }
  update(dt, X, want, still) { this.t += dt; this.a.visible = want && abs(X - this.x) < 15; this.a.position.set(this.x, this.y + (still ? 0 : abs(sin(this.t * 3.4)) * 0.35), 0.5); }
}

const LOOK = { dog: ['#fff0d2', '#d9503f', 'bone'], goat: ['#e0b27a', '#4f9a5a', 'apple'], hen: ['#ffe2a0', '#2f9aa8', 'egg'] };
/** A house for one, with its name over the door: a bone, an apple, an egg. */
export class Home {
  constructor(scene, x, kind) {
    const g = this.g = new THREE.Group(), [w, r, sign] = LOOK[kind], wall = craftMat(w, 'balsa'), red = craftMat(r), dark = craftMat('#4a372b'), W = kind === 'goat' ? 2.5 : 2.1, H = 1.45, PI = Math.PI; this.x = x; g.position.set(x, GROUND, -1.25); scene.add(g);
    const b = craftBox(W, H, 1.3, wall); b.position.y = H / 2; g.add(b);
    const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, W * 0.44); const end = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.2, bevelEnabled: false }), wall); end.position.set(0, H, -0.6); g.add(end);
    for (const s of [-1, 1]) { const a = Math.atan(0.88), L = W / 2 / Math.cos(a) + 0.35, o = craftBox(L, 0.16, 1.7, red); o.position.set(s * (W / 4 + 0.06), H + W * 0.22 + 0.05, 0); o.rotation.z = -s * a; g.add(o); }
    const door = new THREE.Mesh(new THREE.CircleGeometry(0.46, 28), dark), sill = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.66), dark); door.position.set(0, 0.68, 0.665); sill.position.set(0, 0.34, 0.66); g.add(door, sill);
    const s = new THREE.Group(), white = craftMat('#fffaf0'), ball = (rr, sy, m, px = 0, py = 0) => { const o = new THREE.Mesh(new THREE.SphereGeometry(rr, 18, 12), m); o.scale.set(1, sy, 0.5); o.position.set(px, py, 0); s.add(o); };
    if (sign === 'bone') { s.add(craftBox(0.46, 0.13, 0.07, white)); for (const p of [-1, 1]) for (const q of [-1, 1]) ball(0.11, 1, white, p * 0.25, q * 0.07); } else if (sign === 'egg') ball(0.2, 1.3, white); else { ball(0.2, 0.95, craftMat('#e2503f')); const l = craftBox(0.16, 0.07, 0.05, craftMat('#3f9a4a')); l.position.set(0.1, 0.23, 0); l.rotation.z = 0.5; s.add(l); }
    s.position.set(0, H + 0.22, 0.72); g.add(s);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.2, 22), craftMat('#3f8fd0')); bowl.position.set(W / 2 + 0.35, 0.1, 0.7); g.add(bowl);
    g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); this.roof = new Roof(scene, x, GROUND + H + W * 0.44 + 1.15); this.hop = 0; void PI;
    const heart = new THREE.Shape(); heart.moveTo(0, -0.12); heart.bezierCurveTo(-0.24, 0.06, -0.12, 0.2, 0, 0.08); heart.bezierCurveTo(0.12, 0.2, 0.24, 0.06, 0, -0.12); this.hearts = new Fluff(scene, bit(new THREE.ShapeGeometry(heart), ['#ef5b6b', '#ff9bb0']), 14);
  }
  cheer() { this.hop = 1; this.hearts.puff(this.x, GROUND + 1.9, 10, 0.7); }
  update(dt, X, want, still) { this.roof.update(dt, X, want, still); this.hearts.update(dt); this.hop = max(0, this.hop - dt * 1.5); this.g.scale.set(1 - this.hop * 0.05 * sin(this.hop * 20), 1 + (still ? 0 : this.hop * 0.09 * sin(this.hop * 20)), 1); }
}
