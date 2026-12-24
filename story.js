// Arro's peace offering: a short pixel film, drawn frame by frame on an 80x100 canvas.
const Story = (() => {
  const W = 80, H = 100;
  const cv = el('canvas', { width: W, height: H, 'aria-hidden': 'true' }), g = cv.getContext('2d');
  const P = (x, y, w, h, c) => { g.fillStyle = PAL[c] || c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const rows = (rs, x, y, keep) => rs.forEach((r, j) => [...r].forEach((c, i) => { if (PAL[c] && (!keep || keep(i, j))) P(x + i, y + j, 1, 1, c); }));
  const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const ease = k => k * k * (3 - 2 * k), arc = (k, h) => -4 * h * k * (1 - k), mix = (a, b, k) => a + (b - a) * k;
  const flick = (t, hz) => Math.floor(t * hz) % 2;

  // Turn the page's own SVG sprites into plain rectangles, so Arro looks the same in the film.
  const cache = {};
  const parts = (key, markup) => cache[key] ??= [...new DOMParser().parseFromString(markup(), 'text/html').querySelectorAll('rect')].map(r => {
    const n = a => +r.getAttribute(a), at = s => r.closest(s);
    return { x: n('x'), y: n('y'), w: n('width'), h: n('height'), c: r.getAttribute('fill'), tail: !!at('.tail'), leg: at('.legA') ? 1 : at('.legB') ? 2 : 0, eyes: at('.eyes')?.classList[1].slice(2), extra: !!at('.bulb, .star') };
  });
  // x = left edge, feet = the line he stands on
  function dog(t, x, feet, mood, { extra = 0, walk = false, bob = 0 } = {}) {
    extra = Math.round(extra); const step = walk ? flick(t, 7) : -1, up = walk ? step : bob;
    for (const r of parts('dog' + extra, () => arroSprite(extra))) {
      if (r.eyes && r.eyes !== mood) continue;
      let y = r.y + Math.round(feet) - 20, dx = r.eyes ? extra : 0;
      if (r.leg) y -= walk && r.leg === step + 1 ? 1 : 0; else y -= up;
      if (r.tail) y -= flick(t, 5);
      P(x + r.x + dx, y, r.w, r.h, r.c);
    }
  }
  const tree = (x, y, t) => parts('tree', treeSprite).forEach(r => { if (!r.extra || t != null) P(x + r.x, y + r.y, r.w, r.h, r.extra && r.h === 1 && r.y > 4 && flick(t + r.x * .3, 2) ? 'y' : r.c); });

  const GIFT = ['..y...y..', '.yyy.yyy.', '...yyy...', 'rrrryrrrr', 'RRRRYRRRR', 'rrrryrrrr', 'rwrryrrwr', 'rrrryrrrr', 'RRRRYRRRR'];
  const CAT = ['.o........o.', '.oo......oo.', '.oooooooooo.', 'oooOooooOooo', 'ooOOooooOOoo', 'oowkoooowkoo', 'oooooppooooo', 'ooowwwwwwooo', '.oooooooooo.', '..rrrrrrrr..', '.oooooooooo.', '.ooowwwwooo.', '.ooowwwwooo.'];
  const SOCK = ['rrr..', 'www..', 'rrr..', 'www..', 'rrrr.', 'rrrrr', '.wwww'];
  const HEART = ['.r.r.', 'rrrrr', '.rrr.', '..r..'];
  const present = (x, y, bites = []) => rows(GIFT, x, y, (i, j) => bites.every(([a, b, r]) => Math.hypot(i - a, j - b) > r));
  const night = (top = '#123b35', low = '#1d524a') => { P(0, 0, W, H, top); P(0, 46, W, H, low); for (let i = 0; i < 22; i++) P(i * 37 % W, i * 23 % 44, 1, 1, i % 3 ? '#ffffff55' : 'w'); };
  const snowfall = (t, n = 34, wind = 3) => { for (let i = 0; i < n; i++) P(((i * 31 + t * wind * (1 + i % 3) + Math.sin(t + i) * 2) % W + W) % W, (i * 17 + t * (9 + i % 4 * 4)) % H, 1, 1, 'w'); };
  const moon = (x, y, r) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); P(x - w, y + j, w * 2, 1, 'w'); } P(x - r * .5, y - r * .4, 4, 4, 'W'); P(x + r * .3, y + r * .2, 5, 5, 'W'); P(x - r * .1, y + r * .55, 3, 3, 'W'); };
  const sparkle = (x, y, t) => { const s = flick(t, 3); P(x - s, y, 1 + s * 2, 1, 'y'); P(x, y - s, 1, 1 + s * 2, 'y'); };

  // film(t) draws a scene t seconds in; lines = [when, caption]; cues = [when, sound]
  const crunch = () => { hiss(0, .09, 1800, .3); hiss(.1, .09, 1300, .3); };
  const bark = () => { blip(330, .1, 'sawtooth', 130, 0, .06); blip(330, .1, 'sawtooth', 130, .16, .06); };
  const BITES = [[8, 1, 3.4], [0, 3, 3.6], [8, 7, 3.4]];
  const SCENES = [
    { // Gavin's desk
      dur: 6.6, tune: [262, 0, 330, 0, 294, 0, 247, 0],
      lines: [[0, 'Gavin was too busy to buy your present.'], [3.2, 'So I said I would go. He didn’t hear me.']],
      cues: [[.6, () => blip(980, .3, 'square', 1040, 0, .025)], [1.8, () => blip(980, .3, 'square', 1040, 0, .025)], [3.3, bark]],
      film(t) {
        P(0, 0, W, H, '#4a3547'); P(0, 78, W, 22, '#7a5238'); for (let i = 0; i < 4; i++) P(0, 82 + i * 5, W, 1, '#6b4630');
        P(5, 12, 26, 28, 'm'); P(7, 14, 22, 24, '#16323f'); for (let i = 0; i < 12; i++) P(7 + (i * 7) % 22, 14 + (i * 11 + t * 7) % 24, 1, 1, 'w'); P(17, 14, 2, 24, 'm'); P(7, 25, 22, 2, 'm');
        P(36, 36, 15, 12, 'k'); P(37, 37, 13, 10, flick(t, 3) ? '#8fd0e0' : '#7cc0d2'); P(65, 36, 14, 12, 'k'); P(66, 37, 12, 10, '#58ad74');
        for (let i = 0; i < 4; i++) { P(39, 39 + i * 2, 4 + (i * 5 + Math.floor(t * 4)) % 7, 1, 'n'); P(67 + i * 3, 45 - (i * 3 + Math.floor(t * 2)) % 7, 2, 1 + (i * 3 + Math.floor(t * 2)) % 7, 'g'); }
        P(42, 48, 3, 4, 'k'); P(71, 48, 3, 4, 'k'); P(33, 52, 47, 3, 'b'); P(35, 55, 3, 24, 'B'); P(76, 55, 3, 24, 'B');
        // Gavin from behind, typing
        const s = flick(t, 8); P(50, 47 + s, 4, 5, 'p'); P(64, 48 - s, 4, 5, 'p'); P(50, 50, 18, 14, 'n'); P(56, 45, 6, 5, 'p'); P(53, 34, 12, 11, 'k'); P(52, 37, 14, 6, 'k'); P(55, 32, 3, 2, 'k'); P(60, 32, 4, 2, 'k');
        P(49, 58, 20, 18, '#2b2733'); P(51, 56, 16, 2, '#2b2733'); P(57, 76, 4, 6, 'k'); P(52, 82, 14, 2, 'k');
        const pile = Math.min(9, 3 + Math.floor(t * 1.2)); for (let i = 0; i < pile; i++) P(70 + i % 2, 88 - i * 3, 9, 2, i % 2 ? 'W' : 'w');
        const go = ease(seg(t, 5, 6.5)), hopping = t > 3.2 && t < 4 ? arc((t - 3.2) * 2.5 % 1, 6) : 0;
        dog(t, 5 + go * 80, 94 + hopping, t > 3.2 && t < 4.6 ? 'shock' : t > 4.6 ? 'cute' : 'shock', { walk: go > 0 });
        if (t > 3.2 && t < 4) { P(33, 74, 4, 1, 'w'); P(33, 78, 5, 1, 'w'); P(33, 82, 4, 1, 'w'); }
      },
    },
    { // snow taller than he is
      dur: 7, tune: [330, 0, 294, 0, 262, 0, 294, 0],
      lines: [[0, 'The snow was taller than me.'], [3.6, 'So I swam.']],
      cues: [[1.6, () => blip(500, .5, 'triangle', 120)], ...[3.7, 4.3, 4.9, 5.5, 6.1].map(a => [a, () => hiss(0, .16, 900, .16)])],
      film(t) {
        night(); moon(62, 18, 8); P(0, 62, W, 40, '#2f6a60'); tree(50, 42); tree(4, 46); tree(66, 48);
        P(0, 72, W, 30, 'W');
        const sink = ease(seg(t, 1.2, 2.6)) * 13 - ease(seg(t, 3.5, 3.9)) * 6, swim = t > 3.6;
        const x = mix(-24, 20, ease(seg(t, 0, 2.6))) + Math.max(0, t - 3.6) * 9;
        dog(t, x, 82 + sink + (swim ? Math.sin(t * 9) * 1.5 : 0), t < 1.4 ? 'cute' : 'shock', { walk: t < 1.4 });
        for (let i = 0; i < W; i++) { const y = 80 + Math.round(Math.sin(i * .14) * 1.4 + (swim ? Math.sin(i * .5 - t * 9) * Math.max(0, 1 - Math.abs(i - x - 14) / 26) * 1.6 : 0)); P(i, y, 1, H - y, 'w'); }
        for (let i = 0; i < 6; i++) P(8 + i * 13, 90 + i * 5 % 8, 3, 1, 'W');
        if (swim) { const k = t * 1.7 % 1; for (let i = 0; i < 5; i++) P(x + 26 + i * 2 * k, 78 + arc(k, 5 + i * 2), 1, 1, 'w'); }
        snowfall(t);
      },
    },
    { // the shelf
      dur: 9.6, tune: [392, 0, 330, 392, 440, 0, 392, 0],
      lines: [[0, 'I found the perfect present. On the top shelf.'], [3.1, 'No problem. I’m good at stretching.'], [5.4, 'Sideways.'], [7.5, 'It still worked.']],
      cues: [[1.2, () => blip(300, .12, 'square', 520)], [2, () => blip(300, .12, 'square', 520)], [3.6, () => blip(140, 2, 'triangle', 520, 0, .07)], [5.7, () => { blip(90, .25, 'square', 50, 0, .09); hiss(0, .1, 700, .3); }], [6.9, () => { blip(160, .15, 'square', 70, 0, .08); }], [7.5, tada]],
      film(t) {
        P(0, 0, W, H, '#7c3038'); for (let i = 0; i < 9; i++) P(i * 10, 0, 4, 78, '#86363e'); P(0, 78, W, 22, '#c99a63'); P(0, 78, W, 2, 'm');
        for (let i = 0; i < 10; i++) { P(i * 8 + 3, 5 + (i % 3), 2, 2, ['y', 'r', 'c', 'l'][(i + flick(t, 2)) % 4]); } P(0, 4, W, 1, '#4d1c22');
        const j = t > 5.7 && t < 6.5 ? flick(t, 22) * 2 - 1 : 0;
        P(32 + j, 20, 2, 64, 'B'); P(74 + j, 20, 3, 64, 'B'); for (const y of [34, 52]) P(30 + j, y, 48, 3, 'b');
        P(38 + j, 45, 7, 7, 'n'); P(40 + j, 47, 3, 3, 'y'); P(49 + j, 46, 6, 6, 'l'); P(57 + j, 43, 6, 9, 'v'); P(58 + j, 41, 4, 2, 'y'); P(66 + j, 47, 5, 5, 'o'); P(63 + j, 27, 8, 7, 'c'); P(65 + j, 24, 4, 3, 'w');
        const extra = ease(seg(t, 3.6, 5.7)) * 47, jump = [1.2, 2].reduce((a, b) => a + (t > b && t < b + .5 ? arc((t - b) * 2, 7) : 0), 0);
        dog(t, 0, 90 + jump, t < 3.1 ? 'shock' : t < 5.4 ? 'cute' : t < 7.3 ? 'shock' : 'cute', { extra });
        const f = seg(t, 6.4, 6.9), y = mix(25, 72, f * f) + (t > 6.9 ? arc(seg(t, 6.9, 7.3), 5) : 0);
        present(42 + j, y); if (t < 6.4) { sparkle(39, 24, t); sparkle(54, 28, t + .2); } if (t > 7.5) { sparkle(38, 66, t); sparkle(55, 70, t + .2); }
      },
    },
    { // the till
      dur: 8.6, tune: [330, 0, 0, 392, 330, 0, 262, 0],
      lines: [[0, 'I had no money. I’m a dog.'], [2.8, 'So I paid with Gavin’s left sock.'], [5.8, 'I even got change.']],
      cues: [[1.4, () => blip(700, .25, 'triangle', 420)], [3.2, () => blip(260, .5, 'triangle', 620)], [5.6, () => { blip(1320, .12, 'square', null, 0, .05); blip(1760, .3, 'square', null, .1, .05); }], [6.3, () => [0, .12, .24].forEach(a => blip(2100, .08, 'triangle', 1700, a))]],
      film(t) {
        P(0, 0, W, H, '#226b47'); for (let i = 0; i < 6; i++) P(0, i * 13, W, 1, '#1e5f3f'); P(0, 82, W, 18, '#c99a63');
        P(6, 14, 22, 16, 'B'); P(8, 16, 18, 12, 'y'); rows(HEART, 14, 20); P(44, 12, 30, 2, 'B'); P(48, 5, 5, 7, 'r'); P(57, 7, 7, 5, 'c'); P(67, 4, 4, 8, 'v');
        rows(CAT, 52, 45 + (t > 1.2 && t < 1.9 ? 1 : 0)); if (t % 3 > 2.8) P(54, 50, 8, 1, 'o');
        P(68, 44, 11, 14, 'q'); P(70, 46, 7, 4, t > 5.6 ? 'l' : 'k'); for (let i = 0; i < 6; i++) P(70 + i % 3 * 3, 52 + (i > 2 ? 3 : 0), 2, 2, 'w'); if (t > 5.6) P(66, 56, 13, 3, 'Y');
        P(33, 58, 47, 3, 'm'); P(35, 61, 45, 25, 'b'); for (let i = 0; i < 4; i++) P(39 + i * 11, 65, 7, 16, 'B');
        present(35, 49);
        const k = ease(seg(t, 3.2, 3.9)); if (t > 3) rows(SOCK, mix(17, 46, k), mix(72, 52, k) + arc(k, 20));
        dog(t, 3, 92, t < 2.8 ? 'shock' : t < 4.4 ? 'cute' : t < 6.6 ? 'shock' : 'cool');
        if (t > 6.2) for (let i = 0; i < 3; i++) { const c = seg(t, 6.2 + i * .15, 7 + i * .15); if (c < 1) P(mix(60, 22, c), mix(54, 88, c) + arc(c, 14), 2, 2, 'y'); else P(20 + i * 4, 92, 2, 1, 'y'); }
      },
    },
    { // the sausage
      dur: 8.6, tune: [294, 0, 0, 0, 277, 0, 0, 0],
      lines: [[0, 'On the way home I met someone who looked like me.'], [3.6, 'It was a sausage.'], [5.6, 'Neither of us knew what to say.']],
      cues: [[2.4, () => blip(600, .3, 'triangle', 300)], [5.8, () => blip(880, .07, 'square')], [6.5, () => blip(990, .07, 'square')]],
      film(t) {
        night('#1b2a4a', '#2a3d63'); for (let i = 0; i < 6; i++) { const h = [30, 22, 34, 26, 38, 24][i]; P(i * 14 - 2, 74 - h, 13, h, '#16213c'); for (let k = 0; k < 6; k++) if ((i * 3 + k * 5) % 4) P(i * 14 + 1 + k % 2 * 5, 77 - h + Math.floor(k / 2) * 7, 3, 3, (i + k) % 3 ? 'y' : '#33456e'); }
        P(0, 74, W, 26, 'w'); P(0, 74, W, 2, 'W');
        P(40, 34, 38, 4, 'r'); for (let i = 0; i < 5; i++) P(44 + i * 8, 34, 4, 6, 'w'); for (let i = 0; i < 4; i++) P(40 + i * 8, 38, 4, 2, 'r'); P(42, 38, 2, 38, 'B'); P(75, 38, 2, 38, 'B'); P(40, 76, 38, 16, 'm'); P(40, 76, 38, 2, 'b');
        // the sausage, in its bun
        P(44, 70, 30, 6, 't'); P(43, 71, 32, 4, 't'); P(41, 66, 36, 5, '#b8472f'); P(42, 65, 34, 7, '#b8472f'); P(43, 66, 30, 1, '#d96a4c'); for (let i = 0; i < 8; i++) P(45 + i * 3.5, 67 + i % 2, 3, 1, 'y'); P(44, 72, 30, 4, '#e0a862');
        if (t > 5.8) { const shut = t % 1.4 > 1.25; for (const x of [44, 50]) if (!shut) { P(x, 66, 3, 3, 'w'); P(x + (t > 7.2 ? 2 : 0), 67, 1, 1, 'k'); } else P(x, 67, 3, 1, 'k'); }
        const k = seg(t, 0, 2.4), x = mix(-30, 9, k);
        dog(t, x, 92, t < 2.4 ? 'cute' : t > 7.2 ? 'normal' : 'shock', { walk: k < 1 }); present(x + 2, 74 - (k < 1 ? flick(t, 7) : 0));
        snowfall(t, 22, 1);
      },
    },
    { // three bites
      dur: 8.4, tune: [262, 0, 330, 0, 392, 0, 330, 0],
      lines: [[0, 'It was a long walk. The present smelled really good.'], [3.4, 'I took one small bite.'], [5.7, 'Okay. Three.']],
      cues: [[3.6, crunch], [5.8, crunch], [6.5, crunch]],
      film(t) {
        night('#1a2348', '#2b3768'); moon(42, 40, 25);
        const d = t * 9; for (let i = 0; i < 3; i++) tree(((i * 38 - d * .5) % 114 + 114) % 114 - 24, 50);
        for (let i = 0; i < W; i++) { const y = 82 + Math.round(Math.sin((i + d) * .07) * 2); P(i, y, 1, H, 'w'); } for (let i = 0; i < 6; i++) P(((i * 17 - d) % 102 + 102) % 102 - 10, 90 + i * 3 % 8, 4, 1, 'W');
        const at = [3.6, 5.8, 6.5], n = at.filter(a => t > a).length, last = at[n - 1], x = 26, y = 86 + Math.round(Math.sin((40 + d) * .07) * 2);
        const chew = last && t - last < .8;
        dog(t, x, y, chew ? 'cute' : n > 2 ? 'cute' : n ? 'shock' : 'cute', { walk: !chew, bob: chew ? flick(t, 8) : 0 });
        present(x + 2, y - 18 - (chew ? 0 : flick(t, 7)), BITES.slice(0, n));
        if (last && t - last < .7) { const c = (t - last) / .7; for (let i = 0; i < 9; i++) P(x + 9 + (i - 4) * 3 * c, y - 14 + arc(c, 6 + i % 3 * 3) + c * 14, 1, 1, i % 2 ? 'r' : 'y'); }
        snowfall(t, 22);
      },
    },
    { // the box
      dur: 11.5, tune: [330, 392, 523, 392, 440, 523, 392, 0],
      lines: [[0, 'So, here is your present.'], [2.5, 'It’s an empty box. I’m sorry.'], [5, 'Wait.'], [6.6, 'There. Now it has a dog in it.'], [9.4, () => `Merry Christmas, ${firstName() || 'you'}. Gavin still owes you a present.`]],
      cues: [[2.5, () => blip(300, .5, 'triangle', 140)], [5.2, () => blip(200, .5, 'triangle', 620)], [5.9, () => { hiss(0, .15, 600, .3); blip(90, .2, 'square', 50); }], [6.6, () => { bark(); tada(); }], [9.4, tada]],
      film(t) {
        P(0, 0, W, H, '#8a4a36'); for (let i = 0; i < 8; i++) P(i * 11 + 4, 0, 1, 80, '#7e422f'); P(0, 80, W, 20, '#5e3626'); P(4, 88, 72, 9, 'r'); P(7, 90, 66, 5, 'R');
        P(2, 38, 26, 42, 'O'); P(0, 35, 30, 4, 'w'); P(7, 50, 16, 30, 'k'); for (let i = 0; i < 5; i++) { const h = 6 + (i * 7 + Math.floor(t * 8) * 5) % 9; P(8 + i * 3, 80 - h, 3, h, 'o'); P(9 + i * 3, 80 - h * .5, 1, h * .5, 'y'); }
        for (const [x, c] of [[4, 'r'], [13, 'g'], [22, 'c']]) { P(x, 39, 4, 7, c); P(x, 39, 4, 1, 'w'); P(x + 2, 46, 4, 2, c); }
        tree(57, 54, t);
        const inBox = t > 5.9, k = ease(seg(t, 5.2, 5.9)), pop = t > 6.6 ? ease(seg(t, 6.6, 6.8)) : 0, squash = t > 5.9 && t < 6.1 ? 1 : 0;
        const bx = 38, by = 76 + squash; P(bx, by - 2, 32, 5, '#7a1c26');
        const x = mix(2, 41, k), feet = inBox ? 107 - pop * 29 + (pop ? flick(t, 3) : 0) : 95 + arc(k, 34) + k * 6;
        if (!inBox) { box(); dog(t, x, feet, t < 2.5 ? 'cute' : t < 5 ? 'normal' : 'shock'); }
        else { g.save(); g.beginPath(); g.rect(0, 0, W, by + 3); g.clip(); dog(t, x, feet, t > 6.6 ? 'cute' : 'normal'); g.restore(); box(); }
        function box() { P(bx, by + 2, 32, 19, 'r'); P(bx, by + 18, 32, 3, 'R'); P(bx + 14, by + 2, 5, 19, 'y'); P(bx + 14, by + 18, 5, 3, 'Y'); P(bx + 5, by + 8, 2, 2, 'w'); P(bx + 24, by + 12, 2, 2, 'w'); P(bx - 3, by, 35 + 3, 3, 'R'); P(bx + 14, by, 5, 3, 'Y'); }
        if (t > 2.5 && t < 5) { const f = (t - 2.5) / 2.5; P(54 + Math.sin(t * 7) * 5, 74 - f * 40, 1 + flick(t, 9) * 2, 1, 'W'); }
        if (t > 6.8) for (let i = 0; i < 5; i++) { const f = ((t - 6.8) * .45 + i * .21) % 1; if (t - 6.8 > i * .4) rows(HEART, 38 + i * 7 + Math.sin(t * 2 + i) * 2, 62 - f * 46); }
      },
    },
  ];

  /* ---------- the player ---------- */
  function play(back) {
    // a fresh sound context, so the receipt's jingle stops here
    if (ac) { ac.close(); try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { ac = null; } }
    let n = 0, t = 0, last = -1, prev = 0, raf = 0, said = '', beat = -1, ended = false;
    const bars = el('div', { className: 'bars', 'aria-hidden': 'true' }, ...SCENES.map(() => el('i', {}, el('b'))));
    const cap = el('p', { className: 'cap', 'aria-live': 'polite' }), tip = el('p', { className: 'tip', textContent: 'Tap to skip ahead' });
    const out = el('button', { type: 'button', className: 'out', textContent: 'Close', onclick: close });
    const end = el('div', { className: 'end', hidden: true }, el('button', { type: 'button', className: 'btn', textContent: 'Back to my receipt', onclick: close }), el('button', { type: 'button', className: 'quiet', textContent: 'Watch it again', onclick() { jump(0, 0); } }));
    const box = el('section', { id: 'story', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Arro’s story', tabIndex: -1 }, el('div', { className: 'top' }, bars, out), cv, el('div', { className: 'talk' }, cap, tip, end));
    const lines = () => SCENES[n].lines, line = () => lines().filter(l => t >= l[0]).length - 1;
    const still = i => (lines()[i + 1]?.[0] ?? SCENES[n].dur) - .05; // with reduced motion: one still picture per line
    function jump(scene, i) { n = scene; ended = false; end.hidden = true; box.classList.remove('ended'); t = calm ? still(i) : lines()[i][0]; last = t - .001; beat = -1; paint(); }
    function next() { const i = line(); if (i + 1 < lines().length) jump(n, i + 1); else if (n + 1 < SCENES.length) jump(n + 1, 0); else finale(); }
    function before() { const i = line(); if (i > 0) jump(n, i - 1); else if (n > 0) jump(n - 1, 0); else jump(0, 0); }
    function finale() { if (ended) return; ended = true; end.hidden = false; box.classList.add('ended'); tip.hidden = true; $('.btn', end).focus({ preventScroll: true }); }
    function paint() {
      g.clearRect(0, 0, W, H); SCENES[n].film(t);
      const l = lines()[Math.max(0, line())][1], text = typeof l === 'function' ? l() : l;
      if (text !== said) { said = text; cap.textContent = text; kick(cap, 'pop'); }
      [...bars.children].forEach((b, i) => { b.firstChild.style.transform = `scaleX(${i < n ? 1 : i > n ? 0 : Math.min(1, t / SCENES[n].dur)})`; });
      tip.hidden = n > 0 || ended;
    }
    function frame(now) {
      const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; t += dt;
      for (const [a, f] of SCENES[n].cues) if (a > last && a <= t) f();
      last = t; const b = Math.floor(t / .3); if (b !== beat && !ended) { beat = b; const f = SCENES[n].tune[b % 8]; if (f) { blip(f, .22, 'triangle', null, 0, .035); if (b % 4 === 0) blip(f / 2, .3, 'triangle', null, 0, .03); } }
      if (t >= SCENES[n].dur) { if (n + 1 < SCENES.length) jump(n + 1, 0); else finale(); }
      paint(); raf = requestAnimationFrame(frame);
    }
    const keys = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' || (e.key === ' ' && e.target === box)) { e.preventDefault(); next(); } else if (e.key === 'ArrowLeft') before(); };
    function close() { cancelAnimationFrame(raf); removeEventListener('keydown', keys); box.remove(); $('#app').inert = false; document.documentElement.style.overflow = ''; document.body.classList.remove('telling'); back?.focus({ preventScroll: true }); }
    box.addEventListener('click', e => { if (e.target.closest('button') || ended) return; e.clientX < innerWidth * .28 ? before() : next(); });
    addEventListener('keydown', keys);
    toast.classList.remove('on'); document.body.classList.add('telling'); document.documentElement.style.overflow = 'hidden'; $('#app').inert = true;
    document.body.append(box); box.focus({ preventScroll: true }); jump(0, 0);
    if (!calm) { prev = performance.now(); raf = requestAnimationFrame(frame); }
  }
  return { play, SCENES, draw(n, t) { g.clearRect(0, 0, W, H); SCENES[n].film(t); return cv; } };
})();
