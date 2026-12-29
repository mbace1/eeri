// EERI: what happens on its own in Worlds 2 to 4, one file a world.
// A part (js/world?-parts.js, which knows no three.js) carries
// `event: { type, … }`; the class of that name here is what stands in the set.
import { WORLD2 } from './world2-events.js?v=110';
import { WORLD3 } from './world3-events.js?v=110';
import { PLAY } from './play-events.js?v=110';
import { WORLD4 } from './world4-events.js?v=110';
import { WASH } from './washer.js?v=110';
import { FARM } from './farm-events.js?v=110';
import { REAP } from './combine.js?v=110';
import { BALES } from './baler.js?v=110';
import { POURS } from './mixer.js?v=110';
import { SPANS } from './cranetruck.js?v=110';
import { HOUSES } from './towercrane.js?v=110';
import { YARD } from './yard-events.js?v=110';
import { MILLS } from './mill-events.js?v=110';
import { PLAYTHINGS } from './works-events.js?v=110';
import { FAIR } from './fair-events.js?v=110';
import { BATH } from './bath-events.js?v=110';
import { HARBOUR } from './harbour-events.js?v=110';
import { NIGHTOUT } from './night-events.js?v=110';
import { TREETOP } from './treetop-events.js?v=110';
import { MARBLES } from './marble-events.js?v=110';
import { RAISING } from './raise-events.js?v=110';
import { PRIZES } from './prize-events.js?v=110';
import { REST } from './rest-events.js?v=110';
import { LAND } from './land-events.js?v=110';
import { CART } from './cart-events.js?v=110';
import { ZIP } from './zip-events.js?v=110';
import { WOODS } from './forest-events.js?v=110';
import { GANGS } from './foe-events.js?v=110';

export const EVENTS = { ...WORLD2, ...WORLD3, ...WORLD4, ...PLAY, ...WASH, ...LAND, ...FARM, ...REAP, ...REST, ...PRIZES, ...CART, ...ZIP, ...WOODS, ...BALES, ...YARD, ...MILLS, ...PLAYTHINGS, ...FAIR, ...BATH, ...HARBOUR, ...NIGHTOUT, ...TREETOP, ...RAISING, ...POURS, ...SPANS, ...HOUSES, ...GANGS, ...MARBLES };
