// EERI: THE FLOODLIGHT, World 4's own ride. The verb is to AIM.
//
// He stands on the roof behind the lamp, like whoever works the big light in a
// theatre. ▲ ▼ tip it, ◀ ▶ drive the truck. There is no button for shining: it
// shines, and what it shines on wakes up (js/world4-events.js, Garden).
//
// Near something that is asleep the lamp leans toward it by itself, a little. A
// child who is roughly right is right.
import * as THREE from 'three';
import { mix } from './palette.js?v=125';
import { Truck } from './picker.js?v=125';
import { LAMPS } from './night-kinds.js?v=125';

export const BEAM = { up: 1.05, down: -1.12, speed: 0.95, wide: 0.15, long: 17 };
export class FloodTruck extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = 1.2; this.h = 3.9; this.aim = 0.55; this.aimV = 0; this.on = 0; this.want = null;
    const n = this.n; this.head = asset.head; this.glass = asset.glass;
    n.boom = n.mast;                                  // what main.js listens to for the noise of work
    n.seat = new THREE.Group(); n.seat.position.set(-0.92, 1.5, 0.1); this.group.add(n.seat);
    n.step = n.seat;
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

  get perch() { return { x: this.x - 0.9, y: this.y + 1.5 }; }
  /** Where the light comes from, in the world. */
  lamp() { return { x: this.x + this.head[0], y: this.y + this.head[1] * this.group.scale.y }; }
  /** How squarely it is on a point: 1 in the middle of the beam, 0 outside it. */
  lights(px, py, r = 0.7) {
    if (this.on < 0.5) return 0;
    const l = this.lamp(), d = Math.hypot(px - l.x, py - l.y), a = Math.abs(Math.atan2(py - l.y, px - l.x) - this.aim);
    return d > BEAM.long - 1 ? 0 : Math.max(0, 1 - a / (BEAM.wide + r / Math.max(d, 2)));
  }

  dress(how, w) { this.how = how; this.kit = LAMPS[how](this, w); }      // js/night-kinds.js
  debug() { return this.kit?.debug() ?? null; }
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
    this.n.lamps.rotation.set(0, -0.75, this.aim);
    this.glass.color.set(mix('#8d8a80', '#fff6d8', this.on));
    this.animate(dt, this.vx, 0.4, 1.3);
    const l = this.lamp();
    this.beamMat.uniforms.uOn.value = this.on * (this.kit?.beam ?? 1); this.beam.visible = this.on > 0.02;
    this.beam.position.set(l.x, l.y, 0.95); this.beam.rotation.z = this.aim;
    this.kit?.step(dt);
  }
}
