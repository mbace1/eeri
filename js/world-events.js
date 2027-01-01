// EERI: what happens on its own in Worlds 2 to 4, one file a world.
// A part (js/world?-parts.js, which knows no three.js) carries
// `event: { type, … }`; the class of that name here is what stands in the set.
import { WORLD2 } from './world2-events.js?v=141';
import { WORLD3 } from './world3-events.js?v=141';
import { PLAY } from './play-events.js?v=141';
import { WORLD4 } from './world4-events.js?v=141';
import { WASH } from './washer.js?v=141';
import { FARM } from './farm-events.js?v=141';
import { REAP } from './combine.js?v=141';
import { BALES } from './baler.js?v=141';
import { POURS } from './mixer.js?v=141';
import { SPANS } from './cranetruck.js?v=141';
import { HOUSES } from './towercrane.js?v=141';
import { YARD } from './yard-events.js?v=141';
import { MILLS } from './mill-events.js?v=141';
import { PLAYTHINGS } from './works-events.js?v=141';
import { FAIR } from './fair-events.js?v=141';
import { BATH } from './bath-events.js?v=141';
import { HARBOUR } from './harbour-events.js?v=141';
import { WORKS as BANGS } from './firework-events.js?v=141';
import { BLASTS } from './blast-events.js?v=141';
import { FLUMES } from './flume-events.js?v=141';
import { HOMES } from './home-events.js?v=141';
import { HIDDEN } from './secret-events.js?v=141';
import { STARS } from './star-events.js?v=141';
import { POPS } from './popcorn-events.js?v=141';
import { WHALES } from './whale-events.js?v=141';
import { NIGHTOUT } from './night-events.js?v=141';
import { TREETOP } from './treetop-events.js?v=141';
import { MARBLES } from './marble-events.js?v=141';
import { ROLLERS } from './roll-events.js?v=141';
import { RAISING } from './raise-events.js?v=141';
import { PRIZES } from './prize-events.js?v=141';
import { REST } from './rest-events.js?v=141';
import { ROWS } from './row-events.js?v=141';
import { LAND } from './land-events.js?v=141';
import { CART } from './cart-events.js?v=141';
import { ZIP } from './zip-events.js?v=141';
import { WOODS } from './forest-events.js?v=141';
import { GANGS } from './foe-events.js?v=141';

export const EVENTS = { ...STARS, ...HIDDEN, ...HOMES, ...WORLD2, ...WORLD3, ...WORLD4, ...PLAY, ...WASH, ...LAND, ...FARM, ...REAP, ...REST, ...ROWS, ...PRIZES, ...CART, ...ZIP, ...WOODS, ...BALES, ...YARD, ...MILLS, ...PLAYTHINGS, ...FAIR, ...BATH, ...HARBOUR, ...WHALES, ...POPS, ...FLUMES, ...BLASTS, ...BANGS, ...NIGHTOUT, ...TREETOP, ...RAISING, ...POURS, ...SPANS, ...HOUSES, ...GANGS, ...MARBLES, ...ROLLERS };
