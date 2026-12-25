// EERI: World 4's own parts (the lights going out). Data only: node imports this to prove
// the rooms. A part's `event` may carry: `type` (the class in world4-events.js),
// `asks` (the x's where it asks something of him), `busy` ({x, r} kept clear of
// hidden friends and drawings), `finished(grid)` (floors it leaves behind),
// `crosses(obstacle)` (true if it is the way over that one) and
// `check(room, solidAt, note)`.
import { GROUND } from './parts.js?v=71';
