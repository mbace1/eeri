// EERI: what happens on its own in Worlds 2 to 4, one file a world.
// A part (js/world?-parts.js, which knows no three.js) carries
// `event: { type, … }`; the class of that name here is what stands in the set.
import { WORLD2 } from './world2-events.js?v=100';
import { WORLD3 } from './world3-events.js?v=100';
import { PLAY } from './play-events.js?v=100';
import { WORLD4 } from './world4-events.js?v=100';
import { WASH } from './washer.js?v=100';
import { FARM } from './farm-events.js?v=100';
import { REAP } from './combine.js?v=100';
import { BALES } from './baler.js?v=100';
import { POURS } from './mixer.js?v=100';
import { SPANS } from './cranetruck.js?v=100';
import { HOUSES } from './towercrane.js?v=100';
import { YARD } from './yard-events.js?v=100';
import { MILLS } from './mill-events.js?v=100';
import { PLAYTHINGS } from './works-events.js?v=100';
import { FAIR } from './fair-events.js?v=100';
import { BATH } from './bath-events.js?v=100';
import { HARBOUR } from './harbour-events.js?v=100';
import { REST } from './rest-events.js?v=100';
import { LAND } from './land-events.js?v=100';
import { CART } from './cart-events.js?v=100';
import { ZIP } from './zip-events.js?v=100';
import { WOODS } from './forest-events.js?v=100';

export const EVENTS = { ...WORLD2, ...WORLD3, ...WORLD4, ...PLAY, ...WASH, ...LAND, ...FARM, ...REAP, ...REST, ...CART, ...ZIP, ...WOODS, ...BALES, ...YARD, ...MILLS, ...PLAYTHINGS, ...FAIR, ...BATH, ...HARBOUR, ...POURS, ...SPANS, ...HOUSES };
