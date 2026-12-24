// Tiny pixel-art engine: every picture on the site is a grid of letters.
const PAL = {
  r: '#d7343f', R: '#a8222f', w: '#fff7ea', W: '#e6dac6', o: '#dd7d5b', O: '#bb6143', k: '#2b2320',
  p: '#f3a58c', g: '#2f8a5b', G: '#226b47', l: '#58ad74', b: '#7a4a32', B: '#5b3524', y: '#ffca55',
  Y: '#e09f2c', c: '#8fd0e0', n: '#3b6fb5', m: '#8c5a3c', v: '#9b6fc0',
};
function rects(rows, x0 = 0, y0 = 0) {
  let s = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x]; let n = 1;
      while (row[x + n] === c) n++;
      if (PAL[c]) s += `<rect x="${x + x0}" y="${y + y0}" width="${n}" height="1" fill="${PAL[c]}"/>`;
      x += n;
    }
  });
  return s;
}
const svg = (w, h, inner, cls = '') =>
  `<svg class="px ${cls}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${inner}</svg>`;
const sprite = (rows, cls) => svg(Math.max(...rows.map(r => r.length)), rows.length, rects(rows), cls);

function kadoSprite() {
  const hat = rects([
    '..............ww.',
    '.......rrrrr..ww.',
    '.....rrrrrrrrrr..',
    '....rrrrrrrrRR...',
    '...rrrrrrrrrrr...',
    '..wwwwwwwwwwwww..',
  ], 1, 0);
  const body = rects([
    '...ooooooooooo...',
    '...ooooooooooo...',
    '...ooooooooooo...',
    '...ooooooooooo...',
    '...ooooooooooo...',
    '...oppoooooppo...',
    '...ooooooooooo...',
    '...OOOOOOOOOOO...',
  ], 1, 6);
  const px = (x, y, w, h, f = PAL.k) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const eyes = `
    <g class="eyes e-normal">${px(6, 8, 1, 2)}${px(12, 8, 1, 2)}</g>
    <g class="eyes e-happy">${px(5, 9, 1, 1)}${px(6, 8, 1, 1)}${px(7, 9, 1, 1)}${px(11, 9, 1, 1)}${px(12, 8, 1, 1)}${px(13, 9, 1, 1)}</g>
    <g class="eyes e-shock">${px(5, 7, 3, 3, PAL.w)}${px(11, 7, 3, 3, PAL.w)}${px(6, 8, 1, 1)}${px(12, 8, 1, 1)}${px(9, 11, 1, 1)}</g>
    <g class="eyes e-cool">${px(4, 8, 11, 1)}${px(5, 9, 3, 1)}${px(11, 9, 3, 1)}${px(5, 8, 1, 1, PAL.w)}${px(11, 8, 1, 1, PAL.w)}${px(9, 11, 3, 1)}</g>
    <g class="eyes e-love">${px(5, 7, 1, 1, PAL.r)}${px(7, 7, 1, 1, PAL.r)}${px(5, 8, 3, 1, PAL.r)}${px(6, 9, 1, 1, PAL.r)}${px(11, 7, 1, 1, PAL.r)}${px(13, 7, 1, 1, PAL.r)}${px(11, 8, 3, 1, PAL.r)}${px(12, 9, 1, 1, PAL.r)}</g>`;
  return svg(19, 17, `
    <g class="legs"><g class="legA">${px(5, 14, 1, 3, PAL.O)}${px(11, 14, 1, 3, PAL.O)}</g><g class="legB">${px(7, 14, 1, 3, PAL.O)}${px(13, 14, 1, 3, PAL.O)}</g></g>
    <g class="torso">
      <g class="armL">${px(2, 10, 2, 2, PAL.o)}</g><g class="armR">${px(15, 10, 2, 2, PAL.o)}</g>
      ${body}${eyes}<g class="hat">${hat}</g>
    </g>`);
}

// Tree: 21 wide. Bulbs and ornament spots are grid coordinates.
const TREE_HALF = [0, 1, 2, 3, 2, 3, 4, 5, 6, 4, 5, 6, 7, 8, 6, 7, 8, 9, 10];
const BULBS = [[10, 7], [8, 9], [12, 10], [6, 12], [10, 12], [14, 13], [7, 15], [12, 16], [4, 17], [9, 18], [16, 18], [5, 21], [11, 20], [14, 21], [2, 22], [18, 22]];
function treeSprite() {
  let s = '';
  TREE_HALF.forEach((h, i) => {
    const y = i + 4, last = TREE_HALF[i + 1] === undefined || TREE_HALF[i + 1] < h;
    for (let x = 10 - h; x <= 10 + h; x++) {
      const edge = last && (x < 10 - h + 3 || x > 10 + h - 2);
      const f = edge ? PAL.w : x > 10 + h * .35 ? PAL.G : (x * 7 + y * 5) % 11 === 0 ? PAL.l : PAL.g;
      s += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${f}"/>`;
    }
  });
  s += rects(['bbB', 'bbB', 'bbB'], 9, 23);
  const cols = [PAL.y, PAL.r, PAL.c, PAL.w];
  s += BULBS.map(([x, y], i) => `<rect class="bulb" data-i="${i}" x="${x}" y="${y}" width="1" height="1" fill="${cols[i % 4]}"/>`).join('');
  s += `<g class="star">${rects(['..y..', 'yyyyy', '.yyy.', '.y.y.'], 8, 0)}</g>`;
  s += '<g class="hung"></g>';
  return svg(21, 26, s);
}

const GIFT_LID = ['..yy.....yy..', '.yYYy...yYYy.', '.yYYyy.yyYYy.', '...yyyyyyy...', 'rrrrryyyrrrrr', 'rrrrryyyrrrrr', 'RRRRRYYYRRRRR'];
const GIFT_BOX = ['.rrrryyyrrrr.', '.rrrryyyrrrr.', '.rwrryyyrrwr.', '.rrrryyyrrrr.', '.rrrryyyrrrr.', '.rrwryyyrwrr.', '.rrrryyyrrrr.', '.RRRRYYYRRRR.'];
const giftSprite = () => svg(13, 15, `<g class="box">${rects(GIFT_BOX, 0, 7)}</g><g class="lid">${rects(GIFT_LID)}</g>`);

const MOON = ['...wwwwww...', '.wwwwwwwwww.', '.wwWWwwwwww.', 'wwwWWwwwwwww', 'wwwwwwwwWwww', 'wwwwwwwwwwww', 'wwWwwwwwwwww', 'wwwwwwWWwwww', '.wwwwwWWwww.', '.wwwwwwwwww.', '...wwwwww...'];
const moonSprite = () => svg(12, 11, rects(MOON) + `<g class="shades"><rect x="1" y="4" width="10" height="1" fill="${PAL.k}"/><rect x="2" y="5" width="3" height="1" fill="${PAL.k}"/><rect x="7" y="5" width="3" height="1" fill="${PAL.k}"/><rect x="5" y="8" width="3" height="1" fill="${PAL.k}"/></g>`);

function walletSprite() {
  const k = (x, y, w = 1, h = 1, f = PAL.k) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  return svg(16, 13, `<g class="cash">${rects(['lllllllll', 'lggggwggl', 'lgggggggl'], 3, 0)}</g>` +
    rects(['.mmmmmmmmmmmmmm.', 'mmmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmmm', 'mmmmmmmmmmmmmmmm', 'bbbbbbbbbbbbbbbb', '.bbbbbbbbbbbbbb.'], 0, 3) +
    `<g class="w-ok">${k(4, 6, 1, 2)}${k(11, 6, 1, 2)}${k(6, 9)}${k(7, 10, 2)}${k(9, 9)}</g>
     <g class="w-meh">${k(4, 6, 1, 2)}${k(11, 6, 1, 2)}${k(6, 9, 4)}</g>
     <g class="w-cry">${k(3, 7, 3)}${k(10, 7, 3)}${k(6, 10)}${k(7, 9, 2)}${k(9, 10)}${k(4, 8, 1, 3, PAL.c)}${k(11, 8, 1, 3, PAL.c)}</g>`);
}

const ORN = {
  Mum: ['r', 'y'], Dad: ['n', 'w'], Sister: ['v', 'y'], Brother: ['g', 'r'], Grandma: ['p', 'r'],
  Grandpa: ['m', 'y'], Auntie: ['y', 'r'], Uncle: ['c', 'n'], Cousin: ['o', 'w'], 'Someone else': ['k', 'y'],
};
function ornamentRows([a, b], i) {
  const pats = [
    ['aaaaaaa', 'bbbbbbb', 'aaaaaaa'], ['aabaaba', 'abaabaa', 'aabaaba'],
    ['baababa', 'aaaaaaa', 'abababa'], ['aabbbaa', 'aabbbaa', 'aabbbaa'], ['aaabaaa', 'aabbbaa', 'aaabaaa'],
  ][i % 5];
  return ['...YY..', '...yy..', '..aaaa.', '.aaaaaa', ...pats, '.aaaaaa', '..aaaa.']
    .map(r => r.replace(/a/g, a).replace(/b/g, b));
}
const ornament = (key) => sprite(ornamentRows(ORN[key], Object.keys(ORN).indexOf(key)));

const sleighSprite = () => sprite([
  'y.................yy',
  'rr...............yy.',
  'rrr.............rr..',
  'rrrrrrrrrrrrrrrrrr..',
  'rryyyyyyyyyyyyyyrr..',
  '.rrrrrrrrrrrrrrrr...',
  '..RRRRRRRRRRRRRR....',
  '...Y...Y....Y......Y',
  'YYYYYYYYYYYYYYYYYYY.',
]);
