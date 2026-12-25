// EERI: THE FLOODLIGHT, World 4's own ride. The verb is to AIM.
//
// He stands on the roof behind the lamp, like whoever works the big light in a
// theatre. ▲ ▼ tip it, ◀ ▶ drive the truck. There is no button for shining: it
// shines, and what it shines on wakes up (js/world4-events.js, Garden).
//
// Near something that is asleep the lamp leans toward it by itself, a little. A
// child who is roughly right is right.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=74';
import { craftMat, craftBox } from './craft.js?v=74';
import { Truck } from './picker.js?v=74';

export const BEAM = { up: 1.05, down: -1.12, speed: 0.95, wide: 0.15, long: 17 };
const S = 1.6, HEAD = [0.24, 1.98];

export function buildFloodlightModel() {
  const root = new THREE.Group(), body = new THREE.Group(), nodes = { body };
  root.add(body);
  const box = (g, w, h, d, c, x, y, z = 0) => { const b = craftBox(w, h, d, craftMat(c, 'balsa')); b.position.set(x, y, z); g.add(b); return b; };
  box(body, 1.5, 0.75, 1, PAL.MACHINE, 0, 0.65); box(body, 0.05, 0.5, 0.7, PAL.CLOUD, -0.76, 0.7);
  const joint = (name, x, y, to = body) => { const g = nodes[name] = new THREE.Group(); g.name = name; g.position.set(x, y, 0); to.add(g); return g; };
  const mast = joint('mast', 0, 1.05); box(mast, 0.14, 0.9, 0.14, PAL.STEEL[1], 0, 0.45);
  const lamps = joint('lamps', 0, 0.85, mast); box(lamps, 0.22, 0.6, 0.7, PAL.STEEL[1], -0.15, 0);
  for (const y of [-0.15, 0.15]) for (const z of [-0.17, 0.17]) box(lamps, 0.04, 0.22, 0.24, PAL.CLOUD, -0.27, y, z);
  joint('beacon', 0.45, 1.1);
  const wheels = joint('wheels', 0, 0.25);
  for (const x of [-0.4, 0.4]) { const w = new THREE.Group(); w.position.x = x; wheels.add(w); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.05, 14), craftMat(PAL.INK, 'card')); t.rotation.x = Math.PI / 2; w.add(t); }
  return { root, nodes };
}

export class FloodTruck extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = 1.2; this.h = 3.9; this.aim = 0.55; this.aimV = 0; this.on = 0; this.want = null;
    // the model looks left. It is turned round once, here, and never again
    const spin = new THREE.Group(); spin.rotation.y = Math.PI; this.group.remove(asset.root); spin.add(asset.root); this.group.add(spin);
    asset.root.scale.setScalar(S);
    const n = this.n;
    n.boom = n.mast;                                  // what main.js listens to for the noise of work
    n.seat = new THREE.Group(); n.seat.position.set(-0.62, 1.2 * S, 0.1); this.group.add(n.seat);
    n.step = n.seat;
    // the night's own floodlights are strong enough to bleach it
    asset.root.traverse((o) => { if (o.isMesh && o.material.map) { o.material = o.material.clone(); o.material.color.setScalar(0.62); } });
    // four panes that light up. The head is turned a little to us, so they show
    n.lamps.updateWorldMatrix(true, true);
    const inv = n.lamps.matrixWorld.clone().invert(), size = new THREE.Box3();
    n.lamps.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); size.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).applyMatrix4(inv)); } });
    this.glass = new THREE.MeshBasicMaterial({ color: '#8d8a80', toneMapped: false });
    const h = size.max.y - size.min.y, d = size.max.z - size.min.z, my = (size.max.y + size.min.y) / 2;
    for (const y of [-0.23, 0.23]) for (const z of [-0.23, 0.23]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.03, h * 0.33, d * 0.33), this.glass); p.position.set(size.min.x, my + y * h, z * d); n.lamps.add(p); }
    n.lamps.rotation.order = 'ZYX';
    this.shadow.scale.set(1.5, 1, 0.75);
    // THE BEAM: a wedge of light, brightest at the lamp, soft at the sides
    const L = BEAM.long, H = 2 * (0.4 + L * Math.tan(BEAM.wide * 1.25));
    const mat = this.beamMat = new THREE.ShaderMaterial({
      uniforms: { uOn: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `uniform float uOn; varying vec2 vP; void main() {
        float w = 0.4 + vP.x * ${Math.tan(BEAM.wide).toFixed(4)}, a = 1.0 - smoothstep( 0.55, 1.12, abs( vP.y ) / w );
        gl_FragColor = vec4( vec3( 1.0, 0.84, 0.5 ) * a * uOn * mix( 0.42, 0.0, smoothstep( 0.0, 1.0, vP.x / ${L.toFixed(1)} ) ), 1.0 ); }`,
    });
    const geo = new THREE.PlaneGeometry(L, H); geo.translate(L / 2, 0, 0);
    this.beam = new THREE.Mesh(geo, mat); this.beam.renderOrder = 2.7; this.beam.userData.noShadow = this.beam.userData.staged = true;
    this.beam.position.z = 0.95; this.beam.frustumCulled = false;
  }

  get perch() { return { x: this.x - 0.6, y: this.y + 1.2 * S }; }
  /** Where the light comes from, in the world. */
  lamp() { return { x: this.x + HEAD[0] * S, y: this.y + HEAD[1] * S * this.group.scale.y }; }
  /** How squarely it is on a point: 1 in the middle of the beam, 0 outside it. */
  lights(px, py, r = 0.7) {
    if (this.on < 0.5) return 0;
    const l = this.lamp(), d = Math.hypot(px - l.x, py - l.y), a = Math.abs(Math.atan2(py - l.y, px - l.x) - this.aim);
    return d > BEAM.long - 1 ? 0 : Math.max(0, 1 - a / (BEAM.wide + r / Math.max(d, 2)));
  }

  doze() {}
  update(dt, controls) {
    this.t += dt; this.manned = !!controls && 'boomUp' in controls;
    this.roll(dt, controls ? controls.drive : 0);
    const tip = this.manned ? (controls.boomUp ? 1 : 0) - (controls.boomDown ? 1 : 0) : 0;
    this.aimV += (tip * BEAM.speed - this.aimV) * Math.min(1, 10 * dt);
    this.aim += this.aimV * dt;
    if (this.want && this.manned && !tip) {
      const l = this.lamp(), a = Math.atan2(this.want.y - l.y, this.want.x - l.x), d = a - this.aim;
      if (Math.abs(d) < 0.24) this.aim += d * Math.min(1, 3 * dt);
    }
    this.aim = Math.max(BEAM.down, Math.min(BEAM.up, this.aim));
    this.on += ((this.manned ? 1 : 0) - this.on) * Math.min(1, 7 * dt);
    this.n.lamps.rotation.set(0, -0.75, -this.aim);
    this.glass.color.set(mix('#8d8a80', '#fff6d8', this.on));
    this.animate(dt, this.vx, 0.4, 1.3);
    const l = this.lamp();
    this.beamMat.uniforms.uOn.value = this.on; this.beam.visible = this.on > 0.02;
    this.beam.position.set(l.x, l.y, 0.95); this.beam.rotation.z = this.aim;
  }
}
