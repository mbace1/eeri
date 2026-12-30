// EERI: what happens on its own in Worlds 2 to 4, one file a world.
// A part (js/world?-parts.js, which knows no three.js) carries
// `event: { type, … }`; the class of that name here is what stands in the set.
import { WORLD2 } from './world2-events.js?v=130';
import { WORLD3 } from './world3-events.js?v=130';
import { PLAY } from './play-events.js?v=130';
import { WORLD4 } from './world4-events.js?v=130';
import { WASH } from './washer.js?v=130';
import { FARM } from './farm-events.js?v=130';
import { REAP } from './combine.js?v=130';
import { BALES } from './baler.js?v=130';
import { POURS } from './mixer.js?v=130';
import { SPANS } from './cranetruck.js?v=130';
import { HOUSES } from './towercrane.js?v=130';
import { YARD } from './yard-events.js?v=130';
import { MILLS } from './mill-events.js?v=130';
import { PLAYTHINGS } from './works-events.js?v=130';
import { FAIR } from './fair-events.js?v=130';
import { BATH } from './bath-events.js?v=130';
import { HARBOUR } from './harbour-events.js?v=130';
import { WORKS as BANGS } from './firework-events.js?v=130';
import { BLASTS } from './blast-events.js?v=130';
import { FLUMES } from './flume-events.js?v=130';
import { HIDDEN } from './secret-events.js?v=130';
import { STARS } from './star-events.js?v=130';
import { POPS } from './popcorn-events.js?v=130';
import { WHALES } from './whale-events.js?v=130';
import { NIGHTOUT } from './night-events.js?v=130';
import { TREETOP } from './treetop-events.js?v=130';
import { MARBLES } from './marble-events.js?v=130';
import { ROLLERS } from './roll-events.js?v=130';
import { RAISING } from './raise-events.js?v=130';
import { PRIZES } from './prize-events.js?v=130';
import { REST } from './rest-events.js?v=130';
import { ROWS } from './row-events.js?v=130';
import { LAND } from './land-events.js?v=130';
import { CART } from './cart-events.js?v=130';
import { ZIP } from './zip-events.js?v=130';
import { WOODS } from './forest-events.js?v=130';
import { GANGS } from './foe-events.js?v=130';

export const EVENTS = { ...STARS, ...HIDDEN, ...WORLD2, ...WORLD3, ...WORLD4, ...PLAY, ...WASH, ...LAND, ...FARM, ...REAP, ...REST, ...ROWS, ...PRIZES, ...CART, ...ZIP, ...WOODS, ...BALES, ...YARD, ...MILLS, ...PLAYTHINGS, ...FAIR, ...BATH, ...HARBOUR, ...WHALES, ...POPS, ...FLUMES, ...BLASTS, ...BANGS, ...NIGHTOUT, ...TREETOP, ...RAISING, ...POURS, ...SPANS, ...HOUSES, ...GANGS, ...MARBLES, ...ROLLERS };
