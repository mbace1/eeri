// EERI — a machine having a nap (owner, 2026-12-23: "make the digger asleep
// and friendly").
//
// The first machines a six-year-old meets used to swing at him: he had to
// read a work cycle, wait for the lift, and dash in. He got stuck exactly
// there. So in World 1 a machine nobody is driving is ASLEEP. Nothing about
// it can hurt you, and everything about it says so without a word:
//
//   · its arm is down and it BREATHES, slowly, instead of idling
//   · paper Zs float up off the cab
//   · no beacon and no exhaust: those mean "working" on this site
//   · walk up and it STIRS, lifting its arm a little, like a dog that has
//     heard you. That is the invitation to climb in.
//   · climb in and it wakes with a hop (and main.js toots the horn)
//
// The work cycle is not deleted. It is what machines do in Worlds 2–4, once
// "a machine is a friend" is something the player already knows.

import * as THREE from 'three';

// one paper Z, cut as a single shape so it reads as card and not as type
function zGeometry(s, t) {
  const p = new THREE.Shape();
  const pts = [[0, 1], [1, 1], [1, 1 - t], [0.42, t], [1, t], [1, 0], [0, 0],
    [0, t], [0.58, 1 - t], [0, 1 - t]];
  pts.forEach(([x, y], i) => {
    const X = (x - 0.5) * s, Y = (y - 0.5) * s;
    if (i) p.lineTo(X, Y); else p.moveTo(X, Y);
  });
  return new THREE.ExtrudeGeometry(p, { depth: 0.07, bevelEnabled: false });
}

const N = 3;
const LIFE = 3.4;          // seconds one Z takes to float away

export class Nap {
  constructor(machine, still = false) {
    this.m = machine;
    this.still = still;     // prefers-reduced-motion: the Zs hang, unmoving
    this.group = new THREE.Group();
    this.t = 0;
    this.stir = 0;          // 0 fast asleep … 1 it has noticed you
    this.gone = 0;          // counts up once woken; the Zs shrink away
    this.zs = [];
    for (let i = 0; i < N; i++) {
      // paper white on an ink backing: over a pale sky the card alone vanished
      const z = new THREE.Mesh(zGeometry(0.7, 0.26), new THREE.MeshBasicMaterial({ color: '#fff6e0' }));
      const ink = new THREE.Mesh(zGeometry(0.88, 0.36), new THREE.MeshBasicMaterial({ color: '#4a3a2c' }));
      ink.position.z = -0.08; z.add(ink);
      this.zs.push(z); this.group.add(z);
    }
  }

  update(dt, playerX) {
    const m = this.m;
    this.t += dt;
    if (!m.asleep) {
      this.gone = Math.min(1, this.gone + dt / 0.3);
      if (this.gone >= 1) { this.group.visible = false; return; }
    }
    const want = Math.abs(playerX - m.x) < 4.5 ? 1 : 0;
    this.stir += (want - this.stir) * Math.min(1, 3 * dt);
    m.stir = this.stir;

    for (let i = 0; i < N; i++) {
      const k = this.still ? (i + 0.6) / N : (this.t / LIFE + i / N) % 1;
      const z = this.zs[i];
      z.position.set(
        m.x - m.face * 0.3 + k * 1.1 + Math.sin(k * 7 + i) * 0.16,
        m.y + m.h + 0.35 + k * 2.1, 0.7);
      z.rotation.z = Math.sin(k * 5 + i * 2) * 0.22;
      // in small, out small: it never pops into or out of the picture
      const s = Math.min(1, k * 5, (1 - k) * 4) * (0.55 + k * 0.6);
      z.scale.setScalar(Math.max(0.001, s * (1 - this.gone)));
    }
  }
}
