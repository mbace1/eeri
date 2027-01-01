// EERI: what happens on its own in Worlds 2 to 4, one file a world.
// A part (js/world?-parts.js, which knows no three.js) carries
// `event: { type, … }`; the class of that name here is what stands in the set.
import { WORLD2 } from './world2-events.js?v=139';
import { WORLD3 } from './world3-events.js?v=139';
import { PLAY } from './play-events.js?v=139';
import { WORLD4 } from './world4-events.js?v=139';
import { WASH } from './washer.js?v=139';
import { FARM } from './farm-events.js?v=139';
import { REAP } from './combine.js?v=139';
import { BALES } from './baler.js?v=139';
import { POURS } from './mixer.js?v=139';
import { SPANS } from './cranetruck.js?v=139';
import { HOUSES } from './towercrane.js?v=139';
import { YARD } from './yard-events.js?v=139';
import { MILLS } from './mill-events.js?v=139';
import { PLAYTHINGS } from './works-events.js?v=139';
import { FAIR } from './fair-events.js?v=139';
import { BATH } from './bath-events.js?v=139';
import { HARBOUR } from './harbour-events.js?v=139';
import { WORKS as BANGS } from './firework-events.js?v=139';
import { BLASTS } from './blast-events.js?v=139';
import { FLUMES } from './flume-events.js?v=139';
import { HOMES } from './home-events.js?v=139';
import { HIDDEN } from './secret-events.js?v=139';
import { STARS } from './star-events.js?v=139';
import { POPS } from './popcorn-events.js?v=139';
import { WHALES } from './whale-events.js?v=139';
import { NIGHTOUT } from './night-events.js?v=139';
import { TREETOP } from './treetop-events.js?v=139';
import { MARBLES } from './marble-events.js?v=139';
import { ROLLERS } from './roll-events.js?v=139';
import { RAISING } from './raise-events.js?v=139';
import { PRIZES } from './prize-events.js?v=139';
import { REST } from './rest-events.js?v=139';
import { ROWS } from './row-events.js?v=139';
import { LAND } from './land-events.js?v=139';
import { CART } from './cart-events.js?v=139';
import { ZIP } from './zip-events.js?v=139';
import { WOODS } from './forest-events.js?v=139';
import { GANGS } from './foe-events.js?v=139';

export const EVENTS = { ...STARS, ...HIDDEN, ...HOMES, ...WORLD2, ...WORLD3, ...WORLD4, ...PLAY, ...WASH, ...LAND, ...FARM, ...REAP, ...REST, ...ROWS, ...PRIZES, ...CART, ...ZIP, ...WOODS, ...BALES, ...YARD, ...MILLS, ...PLAYTHINGS, ...FAIR, ...BATH, ...HARBOUR, ...WHALES, ...POPS, ...FLUMES, ...BLASTS, ...BANGS, ...NIGHTOUT, ...TREETOP, ...RAISING, ...POURS, ...SPANS, ...HOUSES, ...GANGS, ...MARBLES, ...ROLLERS };
