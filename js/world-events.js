// EERI: what happens on its own in Worlds 2 to 4, one file a world.
// A part (js/world?-parts.js, which knows no three.js) carries
// `event: { type, … }`; the class of that name here is what stands in the set.
import { WORLD2 } from './world2-events.js?v=102';
import { WORLD3 } from './world3-events.js?v=102';
import { PLAY } from './play-events.js?v=102';
import { WORLD4 } from './world4-events.js?v=102';
import { WASH } from './washer.js?v=102';
import { FARM } from './farm-events.js?v=102';
import { REAP } from './combine.js?v=102';
import { BALES } from './baler.js?v=102';
import { POURS } from './mixer.js?v=102';
import { SPANS } from './cranetruck.js?v=102';
import { HOUSES } from './towercrane.js?v=102';
import { YARD } from './yard-events.js?v=102';
import { MILLS } from './mill-events.js?v=102';
import { PLAYTHINGS } from './works-events.js?v=102';
import { FAIR } from './fair-events.js?v=102';
import { BATH } from './bath-events.js?v=102';
import { HARBOUR } from './harbour-events.js?v=102';
import { NIGHTOUT } from './night-events.js?v=102';
import { TREETOP } from './treetop-events.js?v=102';
import { REST } from './rest-events.js?v=102';
import { LAND } from './land-events.js?v=102';
import { CART } from './cart-events.js?v=102';
import { ZIP } from './zip-events.js?v=102';
import { WOODS } from './forest-events.js?v=102';

export const EVENTS = { ...WORLD2, ...WORLD3, ...WORLD4, ...PLAY, ...WASH, ...LAND, ...FARM, ...REAP, ...REST, ...CART, ...ZIP, ...WOODS, ...BALES, ...YARD, ...MILLS, ...PLAYTHINGS, ...FAIR, ...BATH, ...HARBOUR, ...NIGHTOUT, ...TREETOP, ...POURS, ...SPANS, ...HOUSES };
