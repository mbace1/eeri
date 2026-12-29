// EERI: THE WIND, the half of it a picture needs: the sum in the shader, and which corners it moves.
// When it blows is js/breeze.js. **Nothing in here may import three**: js/artprops.js uses it, the
// editor's page reads that by way of js/rooms.js, and it has no import map (test/dev-menu.mjs asks).
const { min, max } = Math;
const vec = (x, y, z, w) => ({ x, y, z, w, set(x, y, z, w) { Object.assign(this, { x, y, z, w }); } });
export const AIR = { uAir: { value: vec(0, -99, 0, 0) }, uFoot: { value: vec(-99, 0, 0) } };
export const WIDE = 5.5;                                      // half a gust, in tiles

// `aSoft` is how far this corner goes in a full gust (tiles); a sheet without it stands still
const GLSL = `attribute float aSoft; uniform vec4 uAir; uniform vec3 uFoot;
vec3 blown( vec3 p, mat4 place ) {
  if ( aSoft <= 0.0 || uAir.w <= 0.0 ) return p;
  vec3 at = ( place * vec4( p, 1.0 ) ).xyz; float t = uAir.x, d = ( at.x - uAir.y ) / ${WIDE.toFixed(1)}, g = uAir.z * exp( - d * d );
  float w = 0.16 * sin( t * 1.15 + at.x * 0.45 ) + 0.09 * sin( t * 2.3 + at.x * 1.6 + at.y * 0.7 ) + g * ( 0.9 + 0.22 * sin( t * 8.5 + at.x * 2.4 + at.y * 1.7 ) );
  float n = ( at.x - uFoot.x ) / 1.3, m = ( at.y - uFoot.y ) / 3.2; w += uFoot.z * exp( - n * n - m * m ) * step( -4.6, at.z );
  p.x += aSoft * w * sign( place[0][0] ); p.y -= aSoft * abs( w ) * 0.16; return p;
}\n`;
/** Let the wind into a material: call it from its onBeforeCompile. */
export function blow(sh) {
  Object.assign(sh.uniforms, AIR);
  sh.vertexShader = GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = blown( transformed, modelMatrix );');
}

/** A flat piece with roots: `soft(x, y)` for each of its corners, in shares of its width and height, 0…1 from its foot. */
export function bend(geo, soft) {
  const p = geo.attributes.position, uv = geo.attributes.uv; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < p.count; i++) { x0 = min(x0, p.getX(i)); x1 = max(x1, p.getX(i)); y0 = min(y0, p.getY(i)); y1 = max(y1, p.getY(i)); }
  const a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = soft((p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0), uv.getX(i), uv.getY(i));
  geo.setAttribute('aSoft', new p.constructor(a, 1)); return geo;
}
/** …and its material. One program for each kind of material, however many of them there are. */
export function airy(m) { m.onBeforeCompile = blow; m.customProgramCacheKey = () => 'airy'; return m; }
