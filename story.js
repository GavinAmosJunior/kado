// How Arro got the present: a short pixel film, drawn frame by frame on an 80x100 canvas.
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

  const CAT = ['.o........o.', '.oo......oo.', '.oooooooooo.', 'oooOooooOooo', 'ooOOooooOOoo', 'oowkoooowkoo', 'oooooppooooo', 'ooowwwwwwooo', '.oooooooooo.', '..rrrrrrrr..', '.oooooooooo.', '.ooowwwwooo.', '.ooowwwwooo.'];
  const HEART = ['.r.r.', 'rrrrr', '.rrr.', '..r..'];
  // the very same present they get to open afterwards; lid = how far it is lifted, s = size
  const present = (x, y, lid = 0, s = 1) => { const put = (rs, y0) => rs.forEach((r, j) => [...r].forEach((c, i) => { if (PAL[c]) P(x + i * s, y + (y0 + j) * s, s, s, c); })); put(GIFT_BOX, 7); if (lid) P(x + s, y + 7 * s, 11 * s, s, 'k'); put(GIFT_LID, -lid); };
  const card = (x, y) => { P(x, y, 9, 6, 'n'); P(x, y + 1, 9, 1, 'k'); P(x + 1, y + 3, 2, 2, 'y'); P(x + 5, y + 4, 3, 1, 'w'); };
  const night = (top = '#123b35', low = '#1d524a') => { P(0, 0, W, H, top); P(0, 46, W, H, low); for (let i = 0; i < 22; i++) P(i * 37 % W, i * 23 % 44, 1, 1, i % 3 ? '#ffffff55' : 'w'); };
  const snowfall = (t, n = 34, wind = 3) => { for (let i = 0; i < n; i++) P(((i * 31 + t * wind * (1 + i % 3) + Math.sin(t + i) * 2) % W + W) % W, (i * 17 + t * (9 + i % 4 * 4)) % H, 1, 1, 'w'); };
  const moon = (x, y, r) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); P(x - w, y + j, w * 2, 1, 'w'); } P(x - r * .5, y - r * .4, 4, 4, 'W'); P(x + r * .3, y + r * .2, 5, 5, 'W'); P(x - r * .1, y + r * .55, 3, 3, 'W'); };
  const sparkle = (x, y, t) => { const s = flick(t, 3); P(x - s, y, 1 + s * 2, 1, 'y'); P(x, y - s, 1, 1 + s * 2, 'y'); };

  // film(t) draws a scene t seconds in; lines = [when, caption]; cues = [when, sound]
  const crunch = () => { hiss(0, .09, 1800, .3); hiss(.1, .09, 1300, .3); };
  const bark = () => { blip(330, .1, 'sawtooth', 130, 0, .06); blip(330, .1, 'sawtooth', 130, .16, .06); };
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
        const f = seg(t, 6.4, 6.9), y = mix(19, 66, f * f) + (t > 6.9 ? arc(seg(t, 6.9, 7.3), 5) : 0);
        present(40 + j, y); if (t < 6.4) { sparkle(37, 22, t); sparkle(56, 17, t + .2); } if (t > 7.5) { sparkle(36, 64, t); sparkle(56, 62, t + .2); }
      },
    },
    { // the till
      dur: 8.6, tune: [330, 0, 0, 392, 330, 0, 262, 0],
      lines: [[0, 'I had no money. I’m a dog.'], [2.8, 'So I took Gavin’s credit card.'], [5.8, 'He doesn’t know yet.']],
      cues: [[1.4, () => blip(700, .25, 'triangle', 420)], [3.2, () => blip(260, .5, 'triangle', 620)], [5.6, () => { blip(1320, .12, 'square', null, 0, .05); blip(1760, .3, 'square', null, .1, .05); }]],
      film(t) {
        P(0, 0, W, H, '#226b47'); for (let i = 0; i < 6; i++) P(0, i * 13, W, 1, '#1e5f3f'); P(0, 82, W, 18, '#c99a63');
        P(6, 14, 22, 16, 'B'); P(8, 16, 18, 12, 'y'); rows(HEART, 14, 20); P(44, 12, 30, 2, 'B'); P(48, 5, 5, 7, 'r'); P(57, 7, 7, 5, 'c'); P(67, 4, 4, 8, 'v');
        rows(CAT, 52, 45 + (t > 1.2 && t < 1.9 ? 1 : 0)); if (t % 3 > 2.8) P(54, 50, 8, 1, 'o');
        P(68, 44, 11, 14, 'q'); P(70, 46, 7, 4, t > 5.6 ? 'l' : 'k'); for (let i = 0; i < 6; i++) P(70 + i % 3 * 3, 52 + (i > 2 ? 3 : 0), 2, 2, 'w'); if (t > 5.6) P(66, 56, 13, 3, 'Y');
        P(33, 58, 47, 3, 'm'); P(35, 61, 45, 25, 'b'); for (let i = 0; i < 4; i++) P(39 + i * 11, 65, 7, 16, 'B');
        present(34, 43);
        const k = ease(seg(t, 3.2, 3.9)); if (t > 2.8 && t < 5.4) card(mix(22, 62, k), mix(82, 47, k) + arc(k, 20));
        dog(t, 3, 92, t < 2.8 ? 'shock' : t < 4.4 ? 'cute' : t < 6.6 ? 'shock' : 'cool');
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
        dog(t, x, 92, t < 2.4 ? 'cute' : t > 7.2 ? 'normal' : 'shock', { walk: k < 1 }); present(x - 3, 69 - (k < 1 ? flick(t, 7) : 0));
        snowfall(t, 22, 1);
      },
    },
    { // just checking
      dur: 8.4, tune: [262, 0, 330, 0, 392, 0, 330, 0],
      lines: [[0, 'It was a long walk. The present smelled really good.'], [3.4, 'I opened it. Just to check.'], [6, 'It’s fine. Everything is fine.']],
      cues: [[3.6, () => blip(300, .25, 'triangle', 620)], [4.2, crunch], [4.7, crunch], [5.2, crunch], [5.8, () => blip(500, .12, 'square', 200)]],
      film(t) {
        night('#1a2348', '#2b3768'); moon(42, 40, 25);
        const stop = Math.min(t, 3.4) + Math.max(0, t - 6.6), d = stop * 9, walk = t < 3.4 || t > 6.6; for (let i = 0; i < 3; i++) tree(((i * 38 - d * .5) % 114 + 114) % 114 - 24, 50);
        for (let i = 0; i < W; i++) P(i, 82 + Math.round(Math.sin((i + d) * .07) * 2), 1, H, 'w'); for (let i = 0; i < 6; i++) P(((i * 17 - d) % 102 + 102) % 102 - 10, 90 + i * 3 % 8, 4, 1, 'W');
        const x = 28, y = 86 + Math.round(Math.sin((40 + d) * .07) * 2), eat = t > 4.1 && t < 5.6, lid = Math.round((ease(seg(t, 3.6, 4)) - ease(seg(t, 5.6, 5.8))) * 7);
        dog(t, x, y, eat || t < 3.4 ? 'cute' : 'shock', { walk, bob: eat ? flick(t, 8) : 0 });
        present(x - 3, y - 23 - (walk ? flick(t, 7) : 0), lid);
        if (eat) { const c = t * 2 % 1; for (let i = 0; i < 9; i++) P(x + 4 + (i - 4) * 3 * c, y - 20 + arc(c, 8 + i % 3 * 3) + c * 10, 1, 1, i % 2 ? 'O' : 't'); }
        if (t > 4.6) { P(x + 15, y - 7, 1, 1, 'w'); P(x + 21, y - 8, 1, 1, 'w'); P(x + 19, y - 5, 1, 1, 'w'); }
        snowfall(t, 22);
      },
    },
    { // home, and the present
      dur: 9.6, tune: [330, 392, 523, 392, 440, 523, 392, 0],
      lines: [[0, 'I’m home! I got you something.'], [2.8, 'Close your eyes.'], [4.6, 'Don’t look.'], [7.4, 'Okay. Open it.']],
      cues: [[3.6, () => blip(200, .08, 'square', 90, 0, .08)], [4.6, () => hiss(0, .2, 1500, .2)], [5.1, () => hiss(0, .2, 2200, .2)], [5.7, () => blip(200, .4, 'triangle', 620)], [6.2, () => { hiss(0, .15, 600, .3); blip(90, .2, 'square', 50); }], [6.6, () => hiss(0, .1, 900, .3)], [7.2, () => blip(700, .08, 'square', 1100)], [7.4, tada]],
      film(t) {
        if (t > 3.6 && t < 7.2) { // lights off: only his eyes
          P(0, 0, W, H, '#0b1614'); const k = ease(seg(t, 4.6, 5.6)), up = seg(t, 5.7, 6.2), x = mix(14, 38, k), y = 82 + (up ? arc(up, 24) - 4 * up : 0);
          if (t < 6.2) for (const e of [0, 6]) if (t % 1.3 < 1.18) { P(x + e, y, 3, 3, 'w'); P(x + e + 1 + (t > 4 && t < 4.5 ? 1 : 0), y + 1, 1, 1, 'k'); } else P(x + e, y + 1, 3, 1, 'W');
          return;
        }
        P(0, 0, W, H, '#8a4a36'); for (let i = 0; i < 8; i++) P(i * 11 + 4, 0, 1, 80, '#7e422f'); P(0, 80, W, 20, '#5e3626'); P(4, 88, 72, 9, 'r'); P(7, 90, 66, 5, 'R');
        P(2, 38, 26, 42, 'O'); P(0, 35, 30, 4, 'w'); P(7, 50, 16, 30, 'k'); for (let i = 0; i < 5; i++) { const h = 6 + (i * 7 + Math.floor(t * 8) * 5) % 9; P(8 + i * 3, 80 - h, 3, h, 'o'); P(9 + i * 3, 80 - h * .5, 1, h * .5, 'y'); }
        for (const [x, c] of [[4, 'r'], [13, 'g'], [22, 'c']]) { P(x, 39, 4, 7, c); P(x, 39, 4, 1, 'w'); P(x + 2, 46, 4, 2, c); }
        tree(57, 54, t);
        if (t < 3.6) { const k = ease(seg(t, 0, 1.4)), x = mix(-34, 22, k); dog(t, x, 95, t < 2.8 ? 'cute' : 'shock', { walk: k < 1 }); present(x - 3, 72 - (k < 1 ? flick(t, 7) : 0)); }
        else { const w = t % 1.6 < .3 ? flick(t, 14) : 0; present(20 + w, 48, 0, 3); sparkle(14, 56, t); sparkle(66, 50, t + .2); }
      },
    },
  ];

  /* ---------- the player ---------- */
  function play(done) {
    // a fresh sound context, so the receipt's jingle stops here
    if (ac) { ac.close(); try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { ac = null; } }
    let n = 0, t = 0, last = -1, prev = 0, raf = 0, said = '', beat = -1;
    const bars = el('div', { className: 'bars', 'aria-hidden': 'true' }, ...SCENES.map(() => el('i', {}, el('b'))));
    const cap = el('p', { className: 'cap', 'aria-live': 'polite' }), tip = el('p', { className: 'tip', textContent: 'Tap to skip ahead' });
    const out = el('button', { type: 'button', className: 'out', textContent: 'Skip', onclick: close });
    const box = el('section', { id: 'story', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Arro’s story', tabIndex: -1 }, el('div', { className: 'top' }, bars, out), cv, el('div', { className: 'talk' }, cap, tip));
    const lines = () => SCENES[n].lines, line = () => lines().filter(l => t >= l[0]).length - 1;
    const still = i => (lines()[i + 1]?.[0] ?? SCENES[n].dur) - .05; // with reduced motion: one still picture per line
    function jump(scene, i) { n = scene; t = calm ? still(i) : lines()[i][0]; last = t - .001; beat = -1; paint(); }
    function next() { const i = line(); if (i + 1 < lines().length) jump(n, i + 1); else if (n + 1 < SCENES.length) jump(n + 1, 0); else return close(); }
    function before() { const i = line(); if (i > 0) jump(n, i - 1); else if (n > 0) jump(n - 1, 0); else jump(0, 0); }
    function paint() {
      g.clearRect(0, 0, W, H); SCENES[n].film(t);
      const l = lines()[Math.max(0, line())][1], text = typeof l === 'function' ? l() : l;
      if (text !== said) { said = text; cap.textContent = text; kick(cap, 'pop'); }
      [...bars.children].forEach((b, i) => { b.firstChild.style.transform = `scaleX(${i < n ? 1 : i > n ? 0 : Math.min(1, t / SCENES[n].dur)})`; });
      tip.hidden = n > 0;
    }
    function frame(now) {
      const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; t += dt;
      for (const [a, f] of SCENES[n].cues) if (a > last && a <= t) f();
      last = t; const b = Math.floor(t / .3); if (b !== beat) { beat = b; const f = SCENES[n].tune[b % 8]; if (f) { blip(f, .22, 'triangle', null, 0, .035); if (b % 4 === 0) blip(f / 2, .3, 'triangle', null, 0, .03); } }
      if (t >= SCENES[n].dur) { if (n + 1 < SCENES.length) jump(n + 1, 0); else return close(); }
      paint(); raf = requestAnimationFrame(frame);
    }
    const keys = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' || (e.key === ' ' && e.target === box)) { e.preventDefault(); next(); } else if (e.key === 'ArrowLeft') before(); };
    function close() { cancelAnimationFrame(raf); removeEventListener('keydown', keys); box.remove(); $('#app').inert = false; document.documentElement.style.overflow = ''; document.body.classList.remove('telling'); done?.(); }
    box.addEventListener('click', e => { if (e.target.closest('button')) return; e.clientX < innerWidth * .28 ? before() : next(); });
    addEventListener('keydown', keys);
    toast.classList.remove('on'); document.body.classList.add('telling'); document.documentElement.style.overflow = 'hidden'; $('#app').inert = true;
    document.body.append(box); box.focus({ preventScroll: true }); jump(0, 0);
    if (!calm) { prev = performance.now(); raf = requestAnimationFrame(frame); }
  }
  return { play, SCENES, draw(n, t) { g.clearRect(0, 0, W, H); SCENES[n].film(t); return cv; } };
})();
