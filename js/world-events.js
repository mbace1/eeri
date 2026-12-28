// EERI: what happens on its own in Worlds 2 to 4, one file a world.
// A part (js/world?-parts.js, which knows no three.js) carries
// `event: { type, … }`; the class of that name here is what stands in the set.
import { WORLD2 } from './world2-events.js?v=104';
import { WORLD3 } from './world3-events.js?v=104';
import { PLAY } from './play-events.js?v=104';
import { WORLD4 } from './world4-events.js?v=104';
import { WASH } from './washer.js?v=104';
import { FARM } from './farm-events.js?v=104';
import { REAP } from './combine.js?v=104';
import { BALES } from './baler.js?v=104';
import { POURS } from './mixer.js?v=104';
import { SPANS } from './cranetruck.js?v=104';
import { HOUSES } from './towercrane.js?v=104';
import { YARD } from './yard-events.js?v=104';
import { MILLS } from './mill-events.js?v=104';
import { PLAYTHINGS } from './works-events.js?v=104';
import { FAIR } from './fair-events.js?v=104';
import { BATH } from './bath-events.js?v=104';
import { HARBOUR } from './harbour-events.js?v=104';
import { NIGHTOUT } from './night-events.js?v=104';
import { TREETOP } from './treetop-events.js?v=104';
import { RAISING } from './raise-events.js?v=104';
import { PRIZES } from './prize-events.js?v=104';
import { REST } from './rest-events.js?v=104';
import { LAND } from './land-events.js?v=104';
import { CART } from './cart-events.js?v=104';
import { ZIP } from './zip-events.js?v=104';
import { WOODS } from './forest-events.js?v=104';

export const EVENTS = { ...WORLD2, ...WORLD3, ...WORLD4, ...PLAY, ...WASH, ...LAND, ...FARM, ...REAP, ...REST, ...PRIZES, ...CART, ...ZIP, ...WOODS, ...BALES, ...YARD, ...MILLS, ...PLAYTHINGS, ...FAIR, ...BATH, ...HARBOUR, ...NIGHTOUT, ...TREETOP, ...RAISING, ...POURS, ...SPANS, ...HOUSES };
