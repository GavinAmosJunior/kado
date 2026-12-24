// Tiny pixel-art engine: every picture on the site is a grid of letters.
const PAL = {
  r: '#d7343f', R: '#a8222f', w: '#fff7ea', W: '#e6dac6', o: '#dd7d5b', O: '#bb6143', k: '#2b2320',
  p: '#f3a58c', g: '#2f8a5b', G: '#226b47', l: '#58ad74', b: '#7a4a32', B: '#5b3524', y: '#ffca55',
  Y: '#e09f2c', c: '#8fd0e0', n: '#3b6fb5', m: '#8c5a3c', v: '#9b6fc0',
  d: '#4a4452', D: '#211e27', t: '#cf8443', q: '#8b919c', // Arro: coat, ears, tan, dapple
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

// Arro: a black dapple dachshund. Long body to the left, face to the viewer.
function arroSprite(extra = 0) { // extra = how much longer than usual
  const px = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const HAT = ['..............ww.', '.......rrrrr..ww.', '.....rrrrrrrrrr..', '....rrrrrrrrRR...', '...rrrrrrrrrrr...', '..wwwwwwwwwwwww..'];
  const HEAD = [
    '.DDdddddddddDD.',
    'DDDdddddddddDDD',
    'DDDdttdddttdDqD',
    'DqDdddddddddqqD',
    'DqqdddddddddDqD',
    'DDDddtttttddDDD',
    'DDDdttkkkttdDDD',
    'DDDdtttktttdDDD',
    'DDDddtttttddDDD',
    'DDDdddddddddDDD',
    '.DDdddddddddDD.',
  ];
  const BODY = [
    '..ddddddddddddddddd.',
    'dddqqddddddddddddddd',
    'ddqqqddqdddddddddddd',
    'dddqdddqqddddddddddd',
    'ddddddddqdddddttdttd',
    'ddddddddddddddttdttd',
    '.dddddddddddddddddd.',
  ];
  // A snow-coloured outline keeps a black dog visible against a night sky.
  const part = (...layers) => {
    const cells = new Set();
    for (const [rows, x0, y0] of layers) rows.forEach((r, y) => [...r].forEach((c, x) => { if (PAL[c]) cells.add(`${x + x0},${y + y0}`); }));
    const edge = new Set();
    for (const c of cells) { const [x, y] = c.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + a},${y + b}`; if (!cells.has(k) && y + b < 18) edge.add(k); } }
    return [...edge].map(k => { const [x, y] = k.split(','); return px(x, y, 1, 1, PAL.w); }).join('') + layers.map(l => rects(...l)).join('');
  };
  const LONG = BODY.map((r, y) => r.slice(0, 11) + Array.from({ length: extra }, (_, i) => y > 0 && y < 5 && (i * 5 + y * 3) % 17 < 3 ? 'q' : r[11]).join('') + r.slice(11));
  const leg = x => rects(['dd', 'tt', 'tt'], x, 17);
  const w = PAL.w, k = '#17141b', red = '#ff5a66', y = PAL.y;
  const heart = x => px(x, 8, 1, 1, red) + px(x + 2, 8, 1, 1, red) + px(x, 9, 3, 1, red) + px(x + 1, 10, 1, 1, red);
  const eyes = `
    <g class="eyes e-normal">${px(15, 8, 2, 2, w)}${px(20, 8, 2, 2, w)}${px(16, 9, 1, 1, k)}${px(20, 9, 1, 1, k)}</g>
    <g class="eyes e-happy">${[14, 20].map(x => px(x, 9, 1, 1, w) + px(x + 1, 8, 1, 1, w) + px(x + 2, 9, 1, 1, w)).join('')}</g>
    <g class="eyes e-shock">${[14, 20].map(x => px(x, 7, 3, 3, w) + px(x + 1, 8, 1, 1, k)).join('')}${px(18, 13, 1, 1, k)}</g>
    <g class="eyes e-cool">${px(13, 8, 11, 1, y)}${[14, 19].map(x => px(x, 9, 4, 1, k) + px(x + 1, 10, 2, 1, k) + px(x, 9, 1, 1, w)).join('')}</g>
    <g class="eyes e-angry">${px(15, 7, 2, 1, PAL.d)}${px(20, 7, 2, 1, PAL.d)}
      ${[[14, 1], [22, -1]].map(([x, s]) => px(x, 6, 1, 1, PAL.t) + px(x + s, 7, 1, 1, PAL.t) + px(x + 2 * s, 8, 1, 1, PAL.t) + px(x, 8, 1, 2, w) + px(x + s, 8, 1, 2, w) + px(x + 2 * s, 9, 1, 1, w) + px(x + s, 9, 1, 1, k)).join('')}
      <g class="grr">${px(7, 3, 1, 2, red)}${px(5, 5, 2, 1, red)}${px(9, 3, 1, 2, red)}${px(10, 5, 2, 1, red)}${px(5, 7, 2, 1, red)}${px(7, 8, 1, 2, red)}${px(10, 7, 2, 1, red)}${px(9, 8, 1, 2, red)}</g></g>
    <g class="eyes e-cute">${[14, 20].map(x => px(x, 7, 3, 3, w) + px(x + 1, 8, 1, 1, k)).join('')}${px(13, 10, 2, 1, '#f58a93')}${px(22, 10, 2, 1, '#f58a93')}${px(18, 13, 1, 2, red)}</g>
    <g class="eyes e-love">${heart(14)}${heart(20)}</g>`;
  return svg(26 + extra, 20, `
    <g class="tail">${part([['d..', 'dd.', '.dd', '..d'], 0, 8])}</g>
    <g class="legs"><g class="legA">${leg(5)}${leg(15 + extra)}</g><g class="legB">${leg(8)}${leg(19 + extra)}</g></g>
    <g class="torso">${part([LONG, 3, 11], [HEAD, 11 + extra, 5], [HAT, 10 + extra, 0])}<g transform="translate(${extra} 0)">${eyes}</g></g>`);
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
  Mum: ['r', 'y'], Dad: ['n', 'w'], Sister: ['v', 'y'], 'Brother-in-law': ['p', 'r'], Auntie: ['y', 'r'],
  Uncle: ['c', 'n'], Cousin: ['o', 'w'], Friend: ['l', 'y'], 'Someone else': ['k', 'y'],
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
