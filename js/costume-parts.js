// EERI: DRESSING UP. Cardboard costumes out of a prize machine, paid for with bolts: something for a
// hundred and forty bolts a level to be good for. Data only (node reads this too, for the tests).
//
// It never stands in the way (DESIGN §4.3): the machine is beside the path, nobody has to stop, and a
// costume is a present with one small use. It takes the first three bumps for him.
export const PRICE = 50, BUMPS = 3;
/** a game saved before there was a machine starts with something in the purse, and not with everything */
export const GIFT = 300;
/** the order they come out in. He does not know it: to him it is a surprise every time */
export const COSTUMES = ['digger', 'cow', 'engine', 'fox', 'barn', 'duck', 'tractor', 'moose', 'boat', 'sheep', 'mower', 'horse', 'tank', 'bear', 'rooster',
  'coach', 'pig', 'chest', 'squirrel', 'hen', 'hare', 'dog', 'badger', 'goat'];
export const next = (own) => COSTUMES.find((n) => !own.includes(n)) || null;

/** the machine, `x` its middle; the button he jumps on stands beside it */
export const BUTTON = { dx: 1.55, r: 0.62, h: 0.26 };
export const prize = (x, y = 0) => ({ kind: 'prize', x, event: { type: 'Prize', x, up: y, asks: [x + BUTTON.dx], busy: { x: x + 0.6, r: 2 } } });
