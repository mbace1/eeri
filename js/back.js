// EERI: WHICH SIDE OF THE SET WE ARE ON. Nothing in a level knows about this: the picture is turned
// over like a card (js/flip.js), left and right change places in js/input.js, and what is painted on
// card shows the card instead. This file has no three.js, so anybody can ask.
export const BACK = { on: false, u: { value: 0 } };
const words = new Set();
const side = (t) => { t.wrapS = 1000; t.repeat.x = BACK.on ? -1 : 1; t.offset.x = BACK.on ? 1 : 0; };      // 1000: THREE.RepeatWrapping
/** a texture with writing on it: it is turned back again, so he can read it from either side */
export const written = (t) => { words.add(t); side(t); return t; };
export function turnOver(on) { BACK.on = on; BACK.u.value = on ? 1 : 0; words.forEach(side); }

/** In a fragment shader: what the back of a painted card looks like. Brown, ribbed, with the
 *  picture pressed through it, and the pencil line it was cut along. `uBack` is 0 or 1. */
export const CARD = `
uniform float uBack;
vec3 backOf( vec3 c, vec2 uv, vec2 size ) {
  float l = dot( c, vec3( 0.3, 0.59, 0.11 ) ), x = uv.x * size.x, w = fwidth( x );
  float rib = sin( x * 0.42 ) * ( 1.0 - smoothstep( 2.0, 6.0, w ) );
  float cut = clamp( ( abs( dFdx( l ) ) + abs( dFdy( l ) ) ) * 2.6, 0.0, 0.42 );      // where the picture has a line, the card has a dent
  // every piece was cut from its own coloured card, and you can still tell: all one brown looked like a set nobody had painted
  vec3 own = clamp( c / max( l, 0.14 ), 0.35, 1.75 );
  return vec3( 0.86, 0.64, 0.42 ) * mix( vec3( 1.0 ), own, 0.55 ) * ( 0.62 + 0.52 * l + 0.05 * rib - cut );
}
`;
