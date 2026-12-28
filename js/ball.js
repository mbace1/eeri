// EERI: THE BALL. He has one in his pocket, and Ⓑ throws it.
//
// It took the whistle's place (owner, 2026-12-27: "whistling is annoying"). The
// whistle was a noise that something then happened after. The ball GOES there:
// he sees it leave, sees what it hits, and that is what opens, wakes or falls.
//
// The throw is aimed for him. Whatever is worth hitting and near is where it
// goes, and with nothing there it goes a good way and bounces. Then it comes
// back to his hand by itself, so there is never a ball to go and look for.
import * as THREE from 'three';

export const R = 0.3;
const G = 26, OUT = 1.5;                 // how long it stays out, in seconds
// felt, and the white line that goes round it
const felts = {};
function feltMap(kind) {
  if (felts[kind]) return felts[kind]; let felt;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  if (kind === 'star') return (felts[kind] = starMap(c, g));
  g.fillStyle = '#d7ec3a'; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? '#c3d92b' : '#e6f56a'; g.fillRect((i * 97.3) % 256, (i * 53.7) % 128, 2, 1); }
  g.strokeStyle = '#fffdf0'; g.lineWidth = 9; g.beginPath();
  for (let x = -4; x <= 260; x += 4) g.lineTo(x, 64 + Math.sin(x / 256 * Math.PI * 4) * 34);
  g.stroke();
  felt = new THREE.CanvasTexture(c); felt.colorSpace = THREE.SRGBColorSpace; return (felts[kind] = felt);
}
// ADE'S (art PR #39, ade/ball.png): coral felt, a cream band round the middle sewn down on both sides, a violet star on it
function starMap(c, g) {
  const speck = (a, b, y0, y1) => { for (let i = 0; i < 1800; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect((i * 97.3) % 256, y0 + (i * 53.7) % (y1 - y0), 2, 1); } };
  g.fillStyle = '#ff6f68'; g.fillRect(0, 0, 256, 128); speck('#ee5f5a', '#ff8a82', 0, 128);
  g.fillStyle = '#fbeccb'; g.fillRect(0, 42, 256, 44); speck('#f1dfb8', '#fff6e0', 42, 86);
  g.fillStyle = '#fffaf0'; for (const y of [40, 85]) for (let x = 2; x < 256; x += 11) g.fillRect(x, y, 7, 3);
  for (const x of [32, 96, 160, 224]) { g.fillStyle = '#6d4aa0'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6.5 : 16, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r * 0.9, 65 + Math.sin(a) * r); } g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Ball {
  constructor(scene, kind = 'line') {
    this.g = new THREE.Mesh(new THREE.SphereGeometry(R, 22, 14), new THREE.MeshLambertMaterial({ map: feltMap(kind), emissive: kind === 'star' ? '#7a2a28' : '#6b7a10', emissiveIntensity: 0.45 }));
    this.g.name = 'ball'; this.g.castShadow = true; this.g.visible = false; scene.add(this.g);
    this.state = 'pocket'; this.x = this.y = this.z = this.vx = this.vy = 0; this.hw = R; this.ball = true;
  }

  get out() { return this.state !== 'pocket'; }
  get flying() { return this.state === 'fly'; }
  pocket() { this.state = 'pocket'; this.g.visible = false; this.at = null; }

  /** Away it goes: to `at` ({x, y, z?}, its middle), or just a good way. */
  fling(x, y, face, at = null, k = 1) {
    Object.assign(this, { x, y, z: 0.2, vz: 0, state: 'fly', t: 0, at, k });
    if (at) {
      const T = Math.max(0.24, Math.min(0.7, Math.hypot(at.x - x, at.y - y) / 15));
      this.vx = (at.x - x) / T; this.vy = (at.y - R - y + G * T * T / 2) / T; this.vz = ((at.z ?? 0) - 0.2) / T;
    } else { this.vx = 12 * face * k; this.vy = 5 * k; }
    this.g.visible = true; this.g.scale.setScalar(k);
  }

  /** It hit something: off it comes, and home. */
  knock() { this.vx *= -0.45; this.vy = 6; this.vz = 0; this.at = null; this.t = Math.max(this.t, OUT - 0.45); }

  /** `him` is where his hand is. Returns 'bounce' or 'home' on the frame it is. */
  update(dt, level, him) {
    if (this.state === 'pocket') return null;
    this.t += dt; let ev = null;
    if (this.state === 'fly') {
      const box = { x: this.x, y: this.y, hw: R * 0.8, h: R * 1.8 };
      this.vy -= G * dt; this.z += this.vz * dt;
      const mx = level.moveX(box, this.vx * dt); this.x = box.x = mx.x;
      if (mx.hit) { this.vx *= -0.55; this.vz = 0; ev = 'bounce'; }
      const my = level.moveY(box, this.vy * dt); this.y = my.y;
      if (my.hit) { if (Math.abs(this.vy) > 4) ev = 'bounce'; this.vy *= -0.6; this.vx *= 0.85; this.vz = 0; }
      if (this.t > OUT || this.y < 0.7) { this.state = 'home'; this.t = 0; this.from = { x: this.x, y: this.y, z: this.z }; }
    } else {
      const k = Math.min(1, this.t / 0.32), e = k * k * (3 - 2 * k), f = this.from;
      this.x = f.x + (him.x - f.x) * e; this.y = f.y + (him.y - f.y) * e + Math.sin(k * Math.PI) * 1.4; this.z = f.z * (1 - e) + 0.3 * e;
      if (k >= 1) { this.pocket(); return 'home'; }
    }
    this.g.position.set(this.x, this.y + R * this.k, this.z); this.g.rotation.z -= this.vx * dt / R; this.g.rotation.x += dt * 5;
    return ev;
  }
}
