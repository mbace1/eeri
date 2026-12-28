// EERI: what happens on its own in Worlds 2 to 4, one file a world.
// A part (js/world?-parts.js, which knows no three.js) carries
// `event: { type, … }`; the class of that name here is what stands in the set.
import { WORLD2 } from './world2-events.js?v=87';
import { WORLD3 } from './world3-events.js?v=87';
import { PLAY } from './play-events.js?v=87';
import { WORLD4 } from './world4-events.js?v=87';
import { WASH } from './washer.js?v=87';
import { FARM } from './farm-events.js?v=87';
import { REAP } from './combine.js?v=87';
import { BALES } from './baler.js?v=87';
import { YARD } from './yard-events.js?v=87';
import { REST } from './rest-events.js?v=87';
import { LAND } from './land-events.js?v=87';
import { CART } from './cart-events.js?v=87';
import { ZIP } from './zip-events.js?v=87';
import { WOODS } from './forest-events.js?v=87';

export const EVENTS = { ...WORLD2, ...WORLD3, ...WORLD4, ...PLAY, ...WASH, ...LAND, ...FARM, ...REAP, ...REST, ...CART, ...ZIP, ...WOODS, ...BALES, ...YARD };
