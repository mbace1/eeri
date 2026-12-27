// EERI: THE MAGIC. What a site looks like when it has a rule of its own.
//
//   m  the moon: he hangs in the air. A paper moon and stars come down on strings
//   s  snow: his boots slide. It lies on every ledge and it keeps falling
//   t  tiny: he is as small as a mouse, and the set is enormous
//
// How each one FEELS is in kid.js (Player.rule); this file is only the picture.
import * as THREE from 'three';

const TOP = '#=G', FLAKES = 150, WIDE = 48;
const basic = (o) => new THREE.MeshBasicMaterial(o);

export class Magical {
  constructor(scene, reduced) {
    this.scene = scene; this.reduced = reduced; this.t = 0; this.rule = ''; this.up = 1; this.floor = null; this.moving = false;
    this.sky = new THREE.Group(); this.sky.name = 'rule:moon'; this.sky.visible = false; scene.add(this.sky);
    const card = new THREE.MeshLambertMaterial({ color: '#ffe9a3', emissive: '#ffd766', emissiveIntensity: 0.55 }), dent = new THREE.MeshLambertMaterial({ color: '#e9c873', emissive: '#d9ac4a', emissiveIntensity: 0.4 }), string = basic({ color: '#efe4c4' });
    const hang = (x, y, make) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.userData.x = x; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 12, 5), string); s.position.y = 6; g.add(s); make(g); this.sky.add(g); return g; };
    this.bits = [hang(3.1, 5.6, (g) => {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.16, 40), card); d.rotation.x = Math.PI / 2; g.add(d);
      for (const [x, y, r] of [[-0.5, 0.45, 0.34], [0.45, -0.1, 0.26], [-0.25, -0.65, 0.22], [0.55, 0.7, 0.16]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 20), dent); c.position.set(x, y, 0.09); g.add(c); }
    })];
    const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? 0.17 : 0.4; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const sg = new THREE.ExtrudeGeometry(star, { depth: 0.08, bevelEnabled: false });
    for (const [x, y] of [[-4.4, 6.1], [-2, 7.1], [0.2, 5.7], [6, 6.9], [8.6, 5.9], [-7.4, 7], [12.4, 6.6], [15.6, 5.8], [-11, 6], [19, 7], [-15.4, 7.1], [-19.6, 5.9]]) this.bits.push(hang(x, y, (g) => g.add(new THREE.Mesh(sg, card))));
    // flakes: little paper dots, and few enough for a phone
    this.pos = new Float32Array(FLAKES * 3); this.fl = Array.from({ length: FLAKES }, (_, i) => ({ x: ((i * 7.31) % 26) - 13, y: (i * 3.17) % 15, z: -1.6 + ((i * 1.93) % 5), v: 0.9 + (i % 7) * 0.16, p: i }));
    this.snow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(this.pos, 3)), new THREE.PointsMaterial({ color: '#ffffff', size: 0.15, transparent: true, opacity: 0.95, map: dot(), alphaTest: 0.3, depthWrite: false }));
    this.snow.frustumCulled = false; this.snow.visible = false; this.snow.name = 'rule:snow'; scene.add(this.snow);
  }

  set(rule, level) {
    this.rule = rule; this.floor = null; this.sky.visible = rule === 'm'; this.snow.visible = rule === 's';
    if (this.caps) { this.scene.remove(this.caps); this.caps.geometry.dispose(); this.caps.material.dispose(); this.caps.dispose(); this.caps = null; }
    if (rule !== 's') return;
    // it lies on everything that is simply ground. What moves, breaks or bounces is kept swept
    const at = [], ch = (c, cy) => level.underfoot(c + 0.5, cy + 0.5);
    for (let c = 0; c < level.w; c++) for (let cy = 1; cy < 17; cy++) if (TOP.includes(ch(c, cy)) && !level.solidCell(c, cy + 1) && ch(c, cy + 1) !== '~') at.push([c, cy + 1]);
    const g = new THREE.SphereGeometry(0.62, 10, 6, 0, 6.3, 0, 1.57); g.scale(1, 0.26, 1.35);
    this.caps = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#a9c6e6', emissiveIntensity: 0.35 }), at.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    at.forEach(([c, y], i) => { const k = (c * 37 % 11) / 11; this.caps.setMatrixAt(i, m.compose(p.set(c + 0.5, y - 0.03, -0.25), q, s.set(1, 0.8 + k * 0.7, 1))); });
    this.caps.name = 'rule:caps'; this.caps.receiveShadow = true; this.scene.add(this.caps);
  }

  /** `still`: he is standing on something, so `y` is a floor and not a jump */
  update(dt, x, y, still = true) {
    if (!this.rule) return;
    this.t += this.reduced ? 0 : dt;
    if (this.rule === 'm') {
      // THEY HANG IN THE WORLD AND HE RUNS BY UNDERNEATH. They used to be tied to
      // his feet, so the whole sky jumped every time he did (owner, 2026-12-27).
      // Whatever goes out on one side comes back in on the other, out of sight; and
      // the lot goes up or down only when he has moved to another floor for good.
      const wrap = (v) => ((v % WIDE) + WIDE) % WIDE;
      this.sky.position.set(0, this.up, -1.75); this.bits.forEach((b) => { b.position.x = x - WIDE / 2 + wrap(b.userData.x - x); });
      if (still) this.floor = y;
      if (this.floor === null || Math.abs(this.floor - 3 - this.up) > 9) { this.floor ??= y; this.up = this.floor - 3; }
      else { const d = this.floor - 3 - this.up; if (Math.abs(d) > 2) this.moving = true; if (Math.abs(d) < 0.05) this.moving = false; if (this.moving) this.up += d * Math.min(1, dt * 1.1); }
      this.bits.forEach((b, i) => { b.rotation.z = Math.sin(this.t * 0.8 + i * 1.7) * 0.05; b.children[1].rotation.y = i ? Math.sin(this.t + i) * 0.6 : 0; }); }
    if (this.rule === 's') {
      this.fl.forEach((f, i) => {
        const wrap = (v, n) => ((v % n) + n) % n, fy = wrap(f.y - this.t * f.v, 15), fx = wrap(f.x + Math.sin(this.t * 0.9 + f.p) * 0.5 - x, 26);
        this.pos[i * 3] = x - 13 + fx; this.pos[i * 3 + 1] = y - 8 + fy; this.pos[i * 3 + 2] = f.z;
      });
      this.snow.geometry.attributes.position.needsUpdate = true;
    }
  }
}
let dotMap = null;
function dot() {
  if (dotMap) return dotMap;
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); dotMap = new THREE.CanvasTexture(c); return dotMap;
}
