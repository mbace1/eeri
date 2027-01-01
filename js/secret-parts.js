// EERI: THE HIDDEN ROOMS. One behind each world, for whoever has its three stars (js/star-parts.js). Up at the
// top of the star steps a paper door opens, and behind it hang two great pale pictures (and two
// others the next time: there are three pairs to a world). He weighs next to nothing
// in there, and whatever he floats past gets its colour back. That is all there is to do, and nothing can go wrong.
//
// Data only: the save and the proofs import this. What it looks like is js/secret-events.js.
import { ground, startAt, flagAt, checkpoint, shot, GROUND, H } from './parts.js?v=144';

export const SECRET_AT = 30, SECRETS = 6, PAID = 30;       // the slots they are played from, and what a picture is worth
export const PAINT = { k: '#3d3a44', y: '#ffc22e', r: '#e2503f', o: '#f08a34', b: '#3f7fc4', l: '#9fd8ee', g: '#63b04a', d: '#2f7a4a', w: '#fffdf4', p: '#f5a3b8', n: '#9a6438', s: '#a4aeb8', u: '#7d5bb0', t: '#e9c792' };
// sixteen across and eleven up; a dot is sky, and stays paper
export const PICTURES = [[
  { name: 'digger', art: [
    '....yyyy........', '...yyyyyy.......', '..yyy..yyy......', '..yy....yyrrrrr.', '..yy.....yyllyr.', '..ss....yyyllyy.', '.ssss...yyyyyyyy', '.sss....yyyyyyyy', '.s.s...kkkkkkkkk', '......kkskskskkk', '.......kkkkkkkkk'] },
  { name: 'house', art: [
    '..........nn....', '.......r..nn....', '.....rrrrrnn....', '....rrrrrrrr....', '...rrrrrrrrrr...', '..rrrrrrrrrrrr..', '...wwwwwwwwww...', '...wllwwwwllw...', '...wllwbbwllw...', '...wwwwbbwwww...', '.gggwwwbywwwggg.'] },
  { name: 'hammer', art: [
    '..ssssssss......', '.sssssssssss....', 'sssssssssssss...', 'ss..sssssss.ss..', '.....nnn.....s..', '.....nnn........', '.....nnn........', '.....nnn........', '.....rrr........', '.....rrr........', '.....rrr........'] },
  { name: 'helmet', art: [
    '................', '.....yyyyyy.....', '....yyywwyyy....', '...yyyywwyyyy...', '..yyyyywwyyyyy..', '..yyyyywwyyyyy..', '.yyyyyywwyyyyyy.', '.yyyyyyyyyyyyyy.', 'oooooooooooooooo', '.oooooooooooooo.', '................'] },
  { name: 'cone', art: [
    '.......oo.......', '.......oo.......', '......oooo......', '......wwww......', '.....wwwwww.....', '.....oooooo.....', '....oooooooo....', '....wwwwwwww....', '...wwwwwwwwww...', '...oooooooooo...', '.oooooooooooooo.'] },
  { name: 'dog', art: [
    '..........nnnn..', '.........nnnnnn.', '.........nnwknnn', 'n........nnnnnkk', 'nn.......nnnnnn.', '.nnnnnnnnrrrr...', '..nnnnnnnnnn....', '..nnwwwwwnnn....', '..nnnwwwnnnn....', '..nn.nn.nn.nn...', 'gnngnnggnngnnggg'] },
], [
  { name: 'duck', art: [
    '....yyyy........', '...yyyyyy.......', '...ykyyyy.......', 'ooooyyyyy.......', '.oooyyyyy.....y.', '....yyyy....yyy.', '...yyyyyyyyyyyy.', '..yyyyooooyyyyy.', '..yyyyyoooyyyy..', '...yyyyyyyyyy...', 'llllllllllllllll'] },
  { name: 'boat', art: [
    '.......n........', '.......nr.......', '.......nrrr.....', '....wwwn........', '...wwwwnww......', '..wwwwwnwww.....', '.wwwwwwnwwww....', '.......n........', '.rrrrrrrrrrrrr..', '..rrrwrwrwrrr...', 'bbbbbbbbbbbbbbbb'] },
  { name: 'fish', art: [
    '......bbbb......', '....oooooooo..o.', '...oooowooooooo.', '..ooooowoooo.oo.', '.ookoooowooo..o.', '.oooooooowoo..o.', '.ooooooowooo.oo.', '..oooooowooooooo', '...oooowoooo..o.', '.....bbbb.......', 'llllllllllllllll'] },
  { name: 'whale', art: [
    '...l..l.........', '....ll..........', '....ll........b.', '..bbbbbb....b.bb', '.bbbbbbbbb..bbb.', 'bbbbbbbbbbb..b..', 'bkbbbbbbbbbbbb..', 'bbbbbbbbbbbbbb..', 'wwwwwwbbbbbbb...', '.wwwwwwwbbbb....', 'llllllllllllllll'] },
  { name: 'umbrella', art: [
    '.......nn.......', '.....rryyrr.....', '...rrryyyyrrr...', '..rrrryyyyrrrr..', '.rrrryyyyyyrrrr.', 'rrrrryyyyyyrrrrr', 'r..rr..nn..rr..r', '.......nn.......', '.......nn.......', '....nn.nn.......', '....nnnnn.......'] },
  { name: 'octopus', art: [
    '.....uuuuuu.....', '....uuuuuuuu....', '...uuuuuuuuuu...', '...uuwwuuwwuu...', '...uuwkuukwuu...', '...uuuuuuuuuu...', '....uurrrruu....', '...uuuuuuuuuu...', '.uuu.uuuuuu.uuu.', 'uu..uu.uu.uu..uu', 'u..uu..uu..uu..u'] },
], [
  { name: 'mushroom', art: [
    '.....rrrrrr.....', '...rrrwwrrrrr...', '..rrrrwwrrrwwr..', '.rrwwrrrrrrwwrr.', '.rrwwrrrwwrrrrr.', '.rrrrrrrwwrrrrr.', '...tttttttttt...', '.....wwwwww.....', '.....wwwwww.....', '.....wwwwww..g..', '.ggggwwwwwwgggg.'] },
  { name: 'owl', art: [
    '...n........n...', '...nn......nn...', '...nnnnnnnnnn...', '...nwwwnnwwwn...', '...nwkwnnwkwn...', '...nwwwoowwwn...', '..nnnnnoonnnnn..', '..nnttttttttnn..', '..nnttttttttnn..', '...ntttttttn....', 'nnnnnoonoonnnnnn'] },
  { name: 'hedgehog', art: [
    '......n.n.n.....', '....nnnnnnnn....', '...nnnnnnnnnn...', '..nnnnnnnnnnnn..', '..nnnnnnnnntttt.', '.nnnnnnnnntttktt', '.nnnnnnnnntttttk', '..nnnnnnntttttt.', '..tttttttttttt..', '...tt.....tt....', 'gggggggggggggggg'] },
  { name: 'tree', art: [
    '.......gg.......', '......gggg......', '.....ggrrgg.....', '....gggggggg....', '......gggg......', '.....gggggg.....', '...yrggggggry...', '..gggggggggggg..', '.ggggggrrgggggg.', '......nnnn......', 'ggggggnnnngggggg'] },
  { name: 'butterfly', art: [
    '..k........k....', '...k......k.....', '.ooo.k..k.ooo...', 'ooooo.kk.ooooo..', 'oowwookkoowwoo..', 'oowwookkoowwoo..', '.oooookkooooo...', '..yyyykkyyyy....', '.yybbykkybbyy...', '.yybbykkybbyy...', '..yyy.kk.yyy....'] },
  { name: 'acorn', art: [
    '.......dd.......', '.......nn.......', '.....nnnnnn.....', '...nnnnnnnnnn...', '..nnnnnnnnnnnn..', '..nnnnnnnnnnnn..', '...otttttttto...', '...otttttttto...', '....oottttoo....', '.....oottoo.....', '.......oo.......'] },
], [
  { name: 'rocket', art: [
    '.......rr.......', '......rrrr......', '......wwww......', '.....wwllww.....', '.....wllllw.....', '.....wwllww.....', '.....wwwwww.....', '....rwwwwwwr....', '...rrwwwwwwrr...', '...rr.oyyo.rr...', '......oyyo......'] },
  { name: 'moon', art: [
    '.....yyyyy....w.', '...yyyyy........', '..yyyyy....w....', '..yyyy....www...', '.yyyy......w....', '.yyyy...........', '.yyyyy.......w..', '..yyyyy.....yy..', '..yyyyyyyyyyyy..', '...yyyyyyyyyy...', '.....yyyyyy.....'] },
  { name: 'star', art: [
    '.......yy.......', '.......yy.......', '......yyyy......', '......yyyy......', 'yyyyyyyyyyyyyyyy', '..yyyykyykyyyy..', '...yyykyykyyy...', '...yyyyyyyyyy...', '..yyyyyyyyyyyy..', '..yyyy.yy.yyyy..', '.yyy........yyy.'] },
  { name: 'planet', art: [
    '.....uuuuu....w.', '...uuuuuuuuu....', '..uuupppuuuuu...', '..uuuuuuuuuuu.yy', '..uuuuuuuuuyyyy.', '..uuuuyyyyyyuu..', '.yyyyyyyuuuuu...', 'yyyuuuuuupppu...', '...uuuuuuuuu....', '.w...uuuuu......', '................'] },
  { name: 'robot', art: [
    '.......rr.......', '......ssss......', '....ssssssss....', '....syyssyys....', '....ssssssss....', '......ssss......', '.r.bbbbbbbbbb.r.', '.ssbbbyyyybbbss.', '.r.bbbbbbbbbb.r.', '....kk....kk....', '...kkk....kkk...'] },
  { name: 'cat', art: [
    '..o..o..........', '..oooo..........', '.okooko......oo.', '.oooooo.......o.', '.ooppoo.......o.', '..oooo.......oo.', '..bbbboooooooo..', '..oooooooooooo..', '..oooooooooooo..', '..oo.oo...oo.oo.', 'nnnnnnnnnnnnnnnn'] },
], [
  { name: 'pig', art: [
    '...pp...........', '..pppppp.......p', '.pppppppppppp.pp', '.pkppppppppppppp', 'rrpppppppppppp..', 'rrpppppppppppp..', '.ppppppppppppp..', '..pppppppppppp..', '...pppppppppp...', '...pp.pp.pp.pp..', 'gggppgppgppgppgg'] },
  { name: 'tractor', art: [
    '......rrrrrrrr..', '......r..lll.r..', '......r..lll.r..', '..s...r..lll.r..', '..s...r..lllrr..', '.rrrrrrrrrrkkkk.', '.rrrrrrrrrkkkkkk', '.rrrrrrrrrkkyykk', '..kkk....rkkyykk', '..kyk.....kkkkkk', 'ggkkkgggggkkkkgg'] },
  { name: 'sheep', art: [
    '.....wwwwww.....', '...wwwwwwwwww...', '..wwwwwwwwwkkk..', '.wwwwwwwwwkkkkk.', '.wwwwwwwwwkkwkk.', '.wwwwwwwwwkkkkk.', '.wwwwwwwwwwkkk..', '..wwwwwwwwwww...', '...wwwwwwwww....', '...kk.....kk....', 'gggkkgggggkkgggg'] },
  { name: 'apple', art: [
    '........n.gg....', '.......n.ggg....', '...rrr.n.rrr....', '..rrrrrrrrrrr...', '.rrwwrrrrrrrrr..', '.rrwrrrrrrrrrr..', '.rrrrrrrrrrrrr..', '.rrrrrrrrrrrrr..', '..rrrrrrrrrrr...', '...rrrrrrrrr....', '....rrr.rrr.....'] },
  { name: 'hen', art: [
    '..rrr...........', '..wwww..........', '.wwkww........w.', 'oowwww......www.', '..rwww.....wwww.', '..rwwwwwwwwwwww.', '..wwwwwssswwww..', '..wwwwwwssswww..', '...wwwwwwwwww...', '.....oo..oo.....', 'ggggoogggooggggg'] },
  { name: 'carrot', art: [
    '....gg..gg..gg..', '.....gg.gg.gg...', '......gggggg....', '....oooooooo....', '....oowwoooo....', '....oooooooo....', '.....ooowwo.....', '.....oooooo.....', '......oooo......', '......oooo......', '.......oo.......'] },
], [
  { name: 'dumper', art: [
    'yy..............', 'yyyyyyyyy.......', '.yyyyyyyyy......', '.yyyyyyyyy.bbbb.', '..yyyyyyyy.bllb.', '..yyyyyyyy.bllbb', '...yyyyyyy.bbbbb', 'kkkkkkkkkkkbbbbb', '..kkk..kkk..kkk.', '..ksk..ksk..ksk.', '..kkk..kkk..kkk.'] },
  { name: 'crane', art: [
    '......oo........', '.....oooo.......', 'oooooooooooooooo', 'oo..oollo....s..', '....oollo....s..', '....oooo.....s..', '.....oo.....kkk.', '.....oo.....rrr.', '.....oo.....rrr.', '.....oo.........', '...ssssss.......'] },
  { name: 'forklift', art: [
    '....yyyyy..k....', '....y...y..k....', '....y...y..k.nnn', '....y...y..k.nnn', '....yyyyyyyk.nnn', '.yyyyyyyyyyk.nnn', '.yyyyyyyyyykssss', '.yyyyyyyyyyk....', '.ykkkyyykkkk....', '..ksk...ksk.....', '..kkk...kkk.....'] },
  { name: 'bucket', art: [
    '......tttt......', '....tttttttt....', '..tttttttttttt..', '.ssssssssssssss.', '..rrrrrrrrrrrr..', '..rwrrrrrrrrrr..', '..rwrrrrrrrrrr..', '...rwrrrrrrrr...', '...rwrrrrrrrr...', '....rrrrrrrr....', '....ssssssss....'] },
  { name: 'roller', art: [
    '......rrrrrrrrr.', '.......k.....k..', '.......k.....k..', '.......k..k..k..', '....yyyyyyyyyyy.', '....yyyyyyyyyyy.', '.sssyyyyyyyykkk.', 'sssssyyyyyykkkkk', 'sskssyyyyyykkskk', 'sssss......kkkkk', '.sss........kkk.'] },
  { name: 'lights', art: [
    '....kkkkkkkk....', '....kkrrrrkk....', '....kkrrrrkk....', '....kkkkkkkk....', '....kkyyyykk....', '....kkyyyykk....', '....kkkkkkkk....', '....kkggggkk....', '....kkggggkk....', '....kkkkkkkk....', '.......ss.......'] },
]];
export const LOOK = ['planks', 'rings', 'leaves', 'clouds', 'pies', 'tyres'];
export const WIDE = 16, TALL = 11, LOW = 1;                 // the picture's own size, and how far off the ground it hangs
/** the coloured cells of a picture that hangs with its left edge at `x`: [x, y, letter] */
export const cellsOf = (x, art) => art.flatMap((r, k) => [...r].map((c, i) => [x + i + 0.5, GROUND + LOW + TALL - k - 0.5, c])).filter((q) => q[2] !== '.');
// what he stands on in front of it
export const stepsOf = (x) => [[x + 2.6, GROUND + 4], [x + 8, GROUND + 6.4], [x + 13.4, GROUND + 4]];

const picture = (x, w, k) => ({
  kind: 'picture', x,
  event: {
    type: 'Picture', x, w, k, how: PICTURES[w][k].name, look: LOOK[w], cells: cellsOf(x, PICTURES[w][k].art), steps: stepsOf(x), asks: [x, x + WIDE], busy: { x: x + WIDE / 2, r: WIDE / 2 + 1.4, clear: true },
    check: (r, solidAt, note) => {
      const { art, name } = PICTURES[w][k]; if (art.length !== TALL || art.some((l) => l.length !== WIDE || /[^.kyroblgdwpnsut]/.test(l))) note(`the ${name} is not ${WIDE} by ${TALL}`);
      for (let c = x; c < x + WIDE; c++) for (let cy = GROUND; cy < H; cy++) if (solidAt(c, cy)) { note(`the ${name} has something in front of it`); return; }
    },
  },
});

export const PAIRS = 3;
/** `t`: which pair of the three */
export const secretCode = (w, t = 0) => `${w + 1}!${t % PAIRS || ''}`, isSecret = (code) => code?.[1] === '!';
export const secretRoom = (w, t = 0) => ({
  name: 'HIDDEN ROOM', idea: 'colour it in', w: 72,
  parts: [ground(), startAt(4), picture(9, w, t * 2), picture(35, w, t * 2 + 1), checkpoint(30), shot(0, 62, { z: 38, aim: 9.7, minW: 17 }), flagAt(60)],
});
