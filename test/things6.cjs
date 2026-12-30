// EERI: every machine he drives (js/toys.js), one after another: he can get into it, he is
// where you can see him, the wheels go round, and no part of it hangs into the ground.
module.exports = async ({ open, ok }) => {
  const J = JSON.stringify, want = process.argv[3];
  const LIST = [['1-1', 'digger'], ['1-2', 'roller'], ['1-3', 'crane'], ['2-1', 'pump truck'], ['2-2', 'washer'], ['3-1', 'tree feller'], ['3-2', 'lift'], ['4-1', 'wheel loader'], ['4-2', 'lamp truck'], ['5-1', 'tractor'], ['5-2', 'combine'], ['5-3', 'bale loader']];
  await Promise.all([0, 1, 2].map(async (lane) => { for (const [slug, name] of LIST.filter((_, k) => k % 3 === lane && (!want || LIST[k][0] === want))) {
    const p = await open(slug);
    const a = await p.evaluate(() => {
      const X = () => __eeri.exc, o = {}, low = () => {
        let y = 99, right = -99; X().group.updateMatrixWorld(true);
        X().group.traverse((q) => { if (!q.isMesh || q === X().shadow || /^(lamp|halo)$/.test(q.name)) return; q.geometry.computeBoundingBox(); const b = q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld); y = Math.min(y, b.min.y - X().y); right = Math.max(right, b.max.x - X().x); });      // a glow (js/light.js) is no part of it
        return [+y.toFixed(2), +right.toFixed(1)];
      };
      o.asleep = 0; for (let k = 0; k < 30; k++) { play([], 22); o.asleep = Math.min(o.asleep, low()[0]); }      // …all the way round its swing
      __eeri.debug.setPos(X().x - 0.6, 4.02); play([], 20); o.asleep = Math.min(o.asleep, low()[0]);
      play(['action'], 3); play([], 90); o.mode = __eeri.mode(); o.low = low()[0]; o.reach = low()[1];
      const k = P.kid.group.getWorldPosition(P.kid.group.position.clone()); o.dx = +(k.x - X().x).toFixed(2); o.dy = +(k.y - X().y).toFixed(2);
      const w = X().n.wheels.children, was = w.map((q) => q.rotation.z), x = X().x; play(['right'], 40); if (Math.abs(X().x - x) < 0.3) play(['left'], 60); o.moved = +(X().x - x).toFixed(2); o.turned = w.length && w.every((q, i) => q.rotation.z !== was[i]);
      o.bad = []; X().group.traverse((q) => { if (q.isMesh && !(q.geometry.attributes.position.count > 0 && Number.isFinite(q.geometry.attributes.position.array[0]))) o.bad.push(q.type); });
      return o;
    });
    ok(`${name}: he gets in, and it drives with its wheels turning`, a.mode === 'riding' && Math.abs(a.moved) > 0.3 && a.turned, J(a));
    ok(`${name}: no part of it is in the ground, asleep or awake`, a.asleep > -0.2 && a.low > -0.2, J(a));
    ok(`${name}: he is on it, and not in the floor of it`, a.dy > 0.5 && a.dy < 2.6 && Math.abs(a.dx) < 2.9 && !a.bad.length, J(a));
    await p.context().close();
  } }));
};
