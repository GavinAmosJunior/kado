const API = 'https://bctsmtobuihrqyqghgdu.supabase.co/functions/v1/christmas-wishes';
const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const newId = () => crypto.randomUUID ? crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'html') n.innerHTML = v; // only ever given our own sprites
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k in n && k !== 'list') n[k] = v; else n.setAttribute(k, v);
  }
  n.append(...kids.filter(k => k != null)); return n;
};

/* ---------- state (kept if the page reloads mid-way) ---------- */
const blank = () => ({ id: newId(), step: 0, name: '', relation: '', orn: '', gift: '', message: '' });
let S = blank();
try { S = { ...S, ...JSON.parse(sessionStorage.getItem('kado') || '{}') }; } catch {}
if (S.orn && !ORN[S.orn]) { S.orn = S.relation = ''; S.step = Math.min(S.step, 2); }
if (S.orn === 'Sister' || S.orn === 'Brother-in-law') S.relation = S.orn;
const save = () => { try { sessionStorage.setItem('kado', JSON.stringify(S)); } catch {} };

/* ---------- actors ---------- */
const kado = $('#kado'), gift = $('#gift'), tree = $('#tree'), moon = $('#moon'), scene = $('#scene'), bubble = $('#bubble');
kado.innerHTML = arroSprite(); gift.innerHTML = giftSprite(); tree.innerHTML = treeSprite(); moon.innerHTML = moonSprite();
const LIGHTS = ['#ffca55', '#e8505a', '#8fd0e0', '#ff9f7c', '#7fd39a', '#ffca55'];
$('#lights').innerHTML = LIGHTS.map(c => `<i style="--c:${c}"></i>`).join('');
const isLong = () => document.body.classList.contains('long');
const mood = m => { kado.dataset.mood = isLong() ? 'cute' : m; };
function stretch(on) { document.body.classList.toggle('long', on); kado.innerHTML = arroSprite(on ? 30 : 0); mood('normal'); }
mood('normal');
const kick = (n, cls) => { n.classList.remove(cls); void n.getBoundingClientRect(); n.classList.add(cls); };
// When the bubble is scrolled out of view, Arro's line also pops up at the top of the screen.
const toast = el('div', { id: 'toast', 'aria-hidden': 'true' }); document.body.append(toast); let toastT;
addEventListener('scroll', () => { if (bubble.hidden || bubble.getBoundingClientRect().bottom >= 40) toast.classList.remove('on'); }, { passive: true });
function say(text, m) {
  $('#say').textContent = text; bubble.hidden = false; kick(bubble, 'pop');
  if (m) mood(m);
  toast.classList.remove('on');
  if (bubble.getBoundingClientRect().bottom < 40) { toast.textContent = text; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 3200); }
}
const hop = () => { kick(kado, 'hop'); blip(420, .08, 'square', 640); };
kado.addEventListener('animationend', e => { if (e.target === kado) kado.classList.remove('hop', 'enter', 'grow'); });
function decorate() {
  const lit = S.message ? Math.max(3, Math.min(BULBS.length, Math.ceil(S.message.length / 3))) : 0;
  tree.querySelectorAll('.bulb').forEach((b, i) => b.classList.toggle('on', i < lit));
  $('.star', tree).classList.toggle('on', S.step >= 6);
  $('.hung', tree).innerHTML = S.orn ? `<g transform="translate(6.5 11) scale(.78)">${rects(ornamentRows(ORN[S.orn], Object.keys(ORN).indexOf(S.orn)))}</g>` : '';
  [...$('#lights').children].forEach((n, i) => n.classList.toggle('on', i < S.step));
  $('#lights').setAttribute('aria-label', `Step ${Math.min(S.step, 6)} of 6`);
}

/* ---------- sound: little square-wave blips, made on the spot ---------- */
let ac, loud = true;
function blip(f, d = .08, type = 'square', to, at = 0, vol = .045) {
  if (!loud || !ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
addEventListener('pointerdown', () => {
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch {}
}, { capture: true });
const tada = () => [523, 659, 784, 1047].forEach((f, i) => blip(f, .16, 'square', null, i * .08));
const E = 659, G = 784, C = 523, D = 587, F = 698;
const JINGLE = [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, .5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, .5], [F, 1], [E, 1], [E, 1], [E, .5], [E, .5], [G, 1], [G, 1], [F, 1], [D, 1], [C, 4]];
function hiss(at, d, freq, vol) {
  if (!loud || !ac) return;
  const t = ac.currentTime + at, n = Math.ceil(ac.sampleRate * d), buf = ac.createBuffer(1, n, ac.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  src.connect(f).connect(g).connect(ac.destination); src.start(t);
}
function printer() { for (let i = 0; i < 14; i++) { const t = i * 2.6 / 14; hiss(t, .12, 2600 + (i % 3) * 500, .16); blip(i % 2 ? 150 : 170, .11, 'sawtooth', 130, t, .03); } hiss(2.65, .28, 4500, .3); }
function jingle(t = 0) { for (const [f, b] of JINGLE) { blip(f, b * .26, 'square', null, t, .035); blip(f / 2, .1, 'triangle', null, t, .05); t += b * .28; } }
$('#sound').onclick = e => { loud = !loud; e.target.textContent = loud ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', loud); if (!loud && ac) { ac.close(); ac = null; } };

/* ---------- snow + confetti ---------- */
const snow = $('#snow'), fx = $('#fx'), sx = snow.getContext('2d'), fc = fx.getContext('2d');
let W, H, flakes = [], bits = [], storm = 1, last = 0, fxDirty = false;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  for (const [c, x] of [[snow, sx], [fx, fc]]) { c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
  const n = Math.min(110, Math.round(W * H / 6500));
  flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, s: pick([3, 3, 4, 6]), v: 18 + Math.random() * 34, p: Math.random() * 6 }));
  const step = 12, cols = Math.ceil(W / step); let p = `M0 24`;
  for (let i = 0; i < cols; i++) { const y = Math.round((Math.sin(i * .22 + .6) + Math.sin(i * .09) * .8 + 1.6) * 1.6) * 3; p += `V${Math.max(0, Math.min(18, y))}H${(i + 1) * step}`; }
  const e = $('#edge'); e.setAttribute('viewBox', `0 0 ${cols * step} 24`); e.innerHTML = `<path d="${p}V24Z" fill="#fff7ea" shape-rendering="crispEdges"/>`;
  if (calm) drawSnow(0);
}
function drawSnow(dt) {
  sx.clearRect(0, 0, W, H); sx.fillStyle = '#fff7ea';
  for (const f of flakes) {
    f.y += f.v * dt * storm; f.p += dt; f.x += Math.sin(f.p) * 10 * dt + (storm > 1 ? 60 * dt : 0);
    if (f.y > H) { f.y = -8; f.x = Math.random() * W; } if (f.x > W) f.x = 0;
    sx.globalAlpha = f.s > 4 ? .95 : .5; sx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
  }
}
function burst(x, y, n = 16, colors = ['#fff7ea', '#ffca55', '#d7343f', '#8fd0e0', '#58ad74'], power = 260) {
  if (calm) return;
  for (let i = 0; i < n && bits.length < 400; i++) { const a = Math.random() * 6.3, v = power * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * .6, s: pick([5, 7, 9]), c: pick(colors), t: 1.3 }); }
}
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; drawSnow(dt);
  if (bits.length || fxDirty) {
    fc.clearRect(0, 0, W, H); fxDirty = bits.length > 0;
    bits = bits.filter(b => (b.t -= dt) > 0 && b.y < H + 20);
    for (const b of bits) { b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; fc.globalAlpha = Math.min(1, b.t * 2); fc.fillStyle = b.c; fc.fillRect(b.x, b.y, b.s, b.s); }
  }
  requestAnimationFrame(loop);
}
let rw; addEventListener('resize', () => { if (innerWidth !== rw || innerHeight > H) { rw = innerWidth; size(); } });
rw = innerWidth; size(); if (!calm) requestAnimationFrame(loop);
const mid = n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- pokeables ---------- */
const POKES = ['HEY! Did I poke YOU?', 'That’s one treat. You owe me one treat.', 'Two treats. I’m counting.', 'I’m not short. You’re just needlessly tall.', 'Don’t touch the hat. The hat is doing a lot of work.', 'WOOF. That was a swear word.', 'I’m telling Gavin. He won’t do anything, but I’m telling him.'];
let pokes = 0;
const woof = () => [0, .16].forEach(t => blip(330, .1, 'sawtooth', 130, t, .07));
kado.onclick = () => { hop(); woof(); say(POKES[pokes++ % POKES.length], pick(['shock', 'shock', 'cool'])); };
tree.onclick = () => { kick(tree, 'shake'); const [x, y] = mid(tree); burst(x, y - 40, 14, ['#fff7ea', '#58ad74']); blip(200, .12, 'triangle', 90); };
moon.onclick = () => { moon.classList.toggle('cool'); blip(moon.classList.contains('cool') ? 880 : 440, .14, 'triangle'); };
$('#stage').addEventListener('pointerdown', e => { if (!e.target.closest('button,#bubble')) { burst(e.clientX, e.clientY, 9, ['#fff7ea', '#8fd0e0'], 150); blip(900 + Math.random() * 500, .05, 'triangle'); } });
document.addEventListener('pointermove', e => {
  const [x, y] = mid(kado); const n = $('.e-normal', kado);
  if (n && e.pointerType === 'mouse') n.style.transform = `translate(${Math.sign(Math.round((e.clientX - x) / 90)) * .6}px, ${Math.sign(Math.round((e.clientY - y) / 90)) * .5}px)`;
});

/* ---------- links: ?open = phones, straight to the present; ?tv = the big screen ---------- */
const MODE = new URLSearchParams(location.search), PHONE = MODE.has('open'), TV = MODE.has('tv');
// Big screen, after the story: a QR code for everyone's phone, and a countdown when the present is clicked.
function board() {
  $('#board')?.remove(); let run = 0;
  const title = el('h1'), sub = el('p', { className: 'sub' }), pic = el('button', { type: 'button', className: 'pic', onclick: () => run ? reset() : count() });
  const reset = () => { run = 0; pic.innerHTML = giftSprite(); pic.className = 'pic'; pic.setAttribute('aria-label', 'Start the countdown'); title.textContent = 'Your present is on your phone!'; sub.textContent = 'Scan this, but don’t open it until Gavin says so.'; };
  async function count() {
    const me = run = Date.now(); pic.setAttribute('aria-label', 'Start again'); sub.textContent = 'Get ready…';
    for (const n of [3, 2, 1]) { title.textContent = n; kick(title, 'beat'); kick(pic, 'hit'); blip(440, .16, 'square', null, 0, .08); await wait(1000); if (run !== me) return; }
    title.textContent = 'OPEN IT!'; kick(title, 'beat'); sub.textContent = 'Keep tapping your present!'; tada(); woof(); pic.innerHTML = arroSprite(); pic.className = 'pic arro';
    for (let i = 0; i < 6; i++) setTimeout(() => { if (run === me) burst(Math.random() * W, H * (.1 + Math.random() * .4), 40, undefined, 380); }, i * 220);
  }
  reset();
  document.body.append(el('section', { id: 'board', 'aria-label': 'Scan to open your present' }, el('div', { 'aria-live': 'polite' }, title, sub), el('div', { className: 'pair' }, pic,
    el('figure', {}, el('img', { src: 'qr-open.svg', alt: 'QR code for your present', width: 400, height: 400 }), el('figcaption', { textContent: 'gavinamosjunior.github.io/kado/?open' })))));
}

/* ---------- scenes ---------- */
const btn = (label, onclick, props = {}) => el('button', { className: 'btn', type: 'button', textContent: label, onclick, ...props });
const show = (...n) => scene.replaceChildren(...n);
let editing = false;
function go(step) {
  toast.classList.remove('on');
  if (editing && step < 6) step = 6;
  editing = false; S.step = step; save(); decorate(); blip(520, .07, 'square', 780); hop();
  document.activeElement?.blur?.(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  SCENES[step]();
}
const firstName = () => S.name.trim().split(/\s+/)[0].slice(0, 18);

const SCENES = [
  function present() {
    document.body.classList.remove('intro'); kado.hidden = false; gift.hidden = true;
    if (PHONE) return unwrap();
    const after = TV ? board : unwrap;
    say('Psst. I have a story for you. It’s one minute. Sit.', 'cute');
    show(btn('Okay, Arro', () => Story.play(after)), el('button', { type: 'button', className: 'quiet', textContent: 'Skip the story', onclick: after }));
    function unwrap() {
    if (S.step !== 0) return;
    scrollTo(0, 0); toast.classList.remove('on'); document.body.classList.add('intro'); kado.hidden = true; bubble.hidden = true; gift.hidden = false; gift.className = '';
    const line = el('p', { className: 'hint', textContent: PHONE ? 'Don’t open it until Gavin says so!' : 'Tap it. You know you want to.' });
    show(el('h1', { className: 'big', textContent: 'Arro brought you a present!' }), line);
    let n = 0;
    gift.onclick = async () => {
      if (n >= 3) return; n++;
      const [x, y] = mid(gift); burst(x, y - 30, 10 + n * 8); blip(180 + n * 90, .12, 'square', 300 + n * 140); kick(gift, 'hit');
      if (n < 3) { gift.classList.add('n' + n); line.textContent = ['Something inside just said “ow”.', 'It’s definitely moving. Once more!'][n - 1]; return; }
      gift.classList.add('open'); tada(); burst(x, y - 40, 60, undefined, 420); navigator.vibrate?.([30, 40, 60]);
      await wait(calm ? 0 : 350);
      document.body.classList.remove('intro'); kado.hidden = false; kick(kado, 'enter'); gift.classList.add('gone'); woof();
      say('SURPRISE! It’s me, Arro! …I ate the real present.', 'shock'); kado.classList.add('wave');
      show(el('p', { className: 'hint', textContent: 'Gavin is deeply sorry. He is simply too important to go shopping.' }), btn('Hi, Arro!', () => { kado.classList.remove('wave'); gift.hidden = true; go(1); }));
    };
    }
  },

  function name() {
    say('Wait. Do I know you? What’s your name?', 'normal');
    const NAGS = [
      [3, 'Three letters in and I’m already bored.'], [4, 'Four. Wow. Take your time.'], [5, 'Oh, there’s more. Great.'], [6, 'Still going. I had a nap planned.'],
      [7, 'Your parents had a lot of free time.'], [8, 'Can I just call you Steve?'], [9, 'This name is longer than me, and I’m a dachshund.'], [10, 'Is this a name or a WiFi password?'],
      [12, 'I’ve had two birthdays since you started.'], [15, 'Is this you or your whole family?'], [20, 'Okay, now you’re just hitting buttons.']];
    let idle, bored = false;
    const next = btn('That’s me', submit, { disabled: !S.name.trim() });
    const input = el('input', { value: S.name, maxLength: 60, placeholder: 'Your name', autocomplete: 'given-name', enterkeyhint: 'done', oninput() {
      S.name = input.value; save(); next.disabled = !S.name.trim(); blip(300 + S.name.length * 35, .05);
      const n = S.name.trim().length; clearTimeout(idle);
      if (n === 3 && !bored) { bored = true; say(NAGS[0][1], 'shock'); }
      if (n) idle = setTimeout(() => { if (S.step !== 1) return; const line = NAGS.filter(([at]) => n >= at).pop()?.[1] || 'That’s it? That’s the whole name?'; if ($('#say').textContent !== line) say(line, 'shock'); }, 1100);
    }, onkeydown(e) { if (e.key === 'Enter' && !e.isComposing) submit(); } });
    function submit() { clearTimeout(idle); S.name = input.value.trim(); if (S.name) go(2); }
    show(el('label', { className: 'tag' }, el('span', { textContent: 'This human is called' }), input), next);
  },

  function who() {
    say(`Oh… it’s you, ${firstName()}. Who are you to Gavin again?`, 'shock');
    const LINES = {
      Mum: 'I love Gavin more than you do, Mum. Sorry. Someone had to say it.', Dad: 'Dad! Dads always say “no dogs”. And yet, look at me. Thriving.', Sister: 'Oh good, a sister. Are you two STILL fighting over who’s Gavin’s favourite?',
      'Brother-in-law': 'A brother-in-law! Gavin has two of you. I can’t tell you apart, sorry.',
      Auntie: 'Another auntie. The other four each said SHE’S Gavin’s favourite. You’re just going to allow that?', Uncle: 'Uncle! Go on, say “wow, Gavin, you’ve grown”. He hasn’t. He stopped years ago. But go on.', Cousin: 'Wait, which one are you again? There’s like ten of you. I’m calling you Cousin 7.', 'Someone else': 'I know everyone Gavin knows. EVERYONE. I don’t know you. Who are you?', Friend: 'A friend? Gavin has those? Prove it. What level?',
    };
    const extra = el('div'), next = btn('Hang it on the tree', () => go(3), { disabled: !S.relation });
    const grid = el('div', { className: 'orns', role: 'group', 'aria-label': 'Who are you to Gavin?' });
    const other = () => {
      const inp = el('input', { maxLength: 60, value: S.orn === 'Someone else' ? S.relation : '', placeholder: 'e.g. the favourite neighbour', enterkeyhint: 'done', oninput() { S.relation = inp.value.trim(); next.disabled = !S.relation; save(); }, onkeydown(e) { if (e.key === 'Enter' && S.relation && !e.isComposing) go(3); } });
      extra.replaceChildren(el('label', { className: 'line' }, el('span', { textContent: 'I am…' }), inp)); return inp;
    };
    const LEVELS = { Friend: ['Choose your friendship level',
      ['Friend', 'Just “friend”? So you’re here for the food. Same.'], ['Best friend', 'Best friend? Funny. I’ve never smelled you before.'],
      ['VERY best friend', 'Ooh, capital letters! Calm down.'], ['BFF', 'BFF?! What is this, 2007?'],
      ['Boyfriend', 'BOYFRIEND?! And all you got is a QR code? Yikes.'], ['Girlfriend', 'GIRLFRIEND?! And he sent the DOG to tell you? Yikes.'],
      ['Secret admirer', 'Secret? You typed your whole name, genius.'], ['Gavin’s favourite', 'Ha. No. Good one, though. I’m writing “unconfirmed”.', 'Gavin’s favourite, unconfirmed'],
    ] };
    // Family Arro knows by name, spelled however they type it
    const KNOWN = [
      ['Sister', /^vanes+a?$/i, 'Vanessa! You and Stefanie can both stop fighting. He loves me more.'],
      ['Sister', /^ste(f|ph)(f?an(ie|i|y|ie))?$/i, 'Stefanie! Sorry, he loves me more than you. Have you seen my ears?'],
      ['Brother-in-law', /^jer+(e|y|i|ie|ry)?$/i, 'Jere! You and Gavin downloaded Baldur’s Gate 3 YEARS ago. Still not finished. I don’t have thumbs and I’d be done by now.'],
      ['Brother-in-law', /^joe?$/i, 'Jo! Thank you for buying Gavin Laitea all the time. Really. I got zero Laitea, but this isn’t about me.'],
    ];
    const greet = key => KNOWN.find(([k, re]) => k === key && re.test(firstName()))?.[2] || LINES[key];
    const levels = key => {
      const [ask, ...list] = LEVELS[key];
      const chips = el('div', { className: 'chips levels', role: 'group', 'aria-label': ask });
      for (const [label, line, real = label, fixed = key === 'Friend' ? real : label] of list) {
        const on = key === 'Friend' && S.relation === real, c = el('button', { type: 'button', textContent: on && key === 'Friend' ? real : label, onclick() {
          S.relation = real; save(); chips.querySelectorAll('button').forEach(n => n.setAttribute('aria-pressed', n === c)); c.textContent = fixed; hop(); woof(); say(line, pick(['shock', 'cool'])); next.disabled = false;
        } }); c.setAttribute('aria-pressed', on); chips.append(c);
      }
      extra.replaceChildren(el('p', { className: 'ask', textContent: ask }), chips);
    };
    for (const key of Object.keys(ORN)) {
      const b = el('button', { type: 'button', html: ornament(key), onclick() {
        S.orn = key; S.relation = key === 'Someone else' ? '' : key; save(); decorate(); kick($('.hung', tree), 'drop'); hop(); say(greet(key), pick(['shock', 'shock', 'cool']));
        const [x, y] = mid(b); burst(x, y, 12); tada();
        grid.querySelectorAll('button').forEach(n => n.setAttribute('aria-pressed', n === b));
        next.disabled = !S.relation; if (key === 'Someone else') other().focus(); else if (LEVELS[key]) { levels(key); extra.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); } else extra.replaceChildren();
      } }, el('span', { textContent: key }));
      b.setAttribute('aria-pressed', S.orn === key); grid.append(b);
    }
    show(grid, extra, next); if (S.orn === 'Someone else') other(); if (LEVELS[S.orn]) levels(S.orn);
  },

  function statement() {
    say('Gavin wrote an excuse. Sorry, a “statement”. Read it. I had to.', 'cool');
    const bar = (secret, react) => el('button', { type: 'button', className: 'redact', textContent: secret, 'aria-label': 'Classified. Tap to peek.', onclick(e) {
      const b = e.currentTarget; if (b.classList.contains('seen')) return; b.classList.add('seen'); b.setAttribute('aria-label', secret); blip(140, .25, 'sawtooth', 70); say(react, 'shock');
    } });
    const memo = el('article', { className: 'memo' }, el('div', { className: 'stamp', textContent: 'TOP SECRET' }),
      el('h1', { textContent: 'From the desk of Gavin' }),
      el('p', { textContent: `Dear ${firstName()},` }),
      el('p', {}, 'Gavin has not had enough time to buy people Christmas presents, because of his very important ', el('b', { textContent: 'government project' }), '. It involves ', bar('nice try', 'Hey. That’s classified. Can you read?'), ' and, on Thursdays, ', el('span', { style: 'white-space:nowrap' }, bar('also no', 'Again? Who raised you?'), '.')),
      el('p', { textContent: 'He would never call himself the busiest and most essential man in the country. Elon Musk said it first. Gavin just smiled, and now Elon and Jensen Huang won’t stop asking him for help. He can’t help it. Too much rizz.' }),
      el('p', { textContent: 'He stayed humble throughout. He also looked incredible. He asked us not to mention it.' }),
      el('p', { className: 'sign', textContent: 'Gavin, a very busy man' }));
    let runs = 0;
    const no = el('button', { type: 'button', className: 'quiet dodge', textContent: 'I do not forgive him', onclick: dodge });
    const T = ['Too slow!', 'Beaten by a dog with four-centimetre legs. Wow.', 'I can do this all day. I don’t have a job.', 'Is your thumb okay? Be honest.'];
    function dodge() {
      if (runs >= 4) return go(4);
      say(T[runs++], 'happy'); blip(700, .12, 'square', 300);
      const lim = Math.max(20, scene.clientWidth / 2 - no.offsetWidth / 2);
      no.style.transform = `translate(${(runs % 2 ? 1 : -1) * lim * (.6 + Math.random() * .4)}px, ${runs * 4}px) rotate(${runs % 2 ? 7 : -7}deg)`;
      if (runs === 4) { no.textContent = 'Fine. I forgive him'; no.style.transform = 'none'; say('Finally. So dramatic. And I bark at leaves.', 'shock'); }
    }
    show(memo, btn('Forgive this busy, busy man', () => go(4)), no);
  },

  function wish() {
    say('What do you want from Gavin? Keep it cheap. I’ve seen his wallet.', 'shock');
    const MOODS = [
      [/\b(car|cars|tesla|house|rumah|mobil|motor|yacht|jet|porsche|ferrari|lambo\w*|villa|island|apartment|diamond\w*|rolex)\b/i, 'cry', 1, 'Oh, well done. Gavin’s wallet just cried.', 'shock'],
      [/\b(i ?phone|mac ?book|ps5|playstation|laptop|air ?pods|ipad|switch|dyson|camera|gucci|chanel|louis|bali|japan|holiday|trip)\b/i, 'meh', 4, 'Excuse me, Your Majesty? Gavin’s wallet just fainted.', 'shock'],
      [/\b(cash|money|uang|duit|million|billion|juta)\b/i, 'cry', 2, 'CASH?! Not even pretending. Gavin’s wallet just left the room.', 'cool'],
      [/\b(socks?|kaos kaki|mug|candles?|chocolates?|coklat|book|snacks?)\b/i, 'ok', 10, 'Ha! Cheap! Gavin’s wallet just did a backflip.', 'shock'],
      [/\b(hugs?|love|time|nothing|cuddles?|peluk)\b/i, 'ok', 10, 'A HUG? Ew. Fine. It’s free, so I’ll allow it.', 'shock'],
    ];
    const DEALS = {
      'A photo of a Tesla': 'It’s a good photo. You can see almost two wheels.',
      'Indomie': 'One packet. Don’t get greedy.',
      'Gavin’s vacation pics': 'There are 400. Most of them are food.',
      'Dimasakin Indomie by Gavin': 'He boils the water himself. A private chef, basically.',
      'A bag full of other bags': 'You already have one at home. Now you’ll have two.',
      'Lunch with Gavin but you pay': 'So you’re buying HIM a present. Interesting.',
      'One sock (left)': 'I have the right one. You’re not getting it.',
      'A screenshot of a bank transfer': 'The screenshot is real. The money isn’t.',
      'A three-second hug from Gavin': 'One. Two. Three. Okay, get off him.',
      'Gavin’s WiFi password': 'Use the neighbour’s. It’s faster.',
    };
    // only for the people who are at the family lunch
    const LUNCH = 'Gavin’s attendance at lunch later';
    const NAMES = Object.keys(DEALS); DEALS[LUNCH] = 'He was coming anyway. Now he’s calling it a present.';
    if (['Mum', 'Dad', 'Sister', 'Brother-in-law'].includes(S.orn)) NAMES.splice(2, 0, LUNCH);
    const wallet = el('div', { className: 'wallet', html: walletSprite() }), meter = el('div', { className: 'meter', 'aria-hidden': 'true' }, ...Array.from({ length: 10 }, () => el('i')));
    const next = btn('Put it in the letter', () => go(5), { disabled: !S.gift.trim() }); let lastMood = '', wasLong = false;
    const read = quiet => {
      const rest = Object.keys(DEALS).reduce((t, d) => t.replaceAll(d, ''), S.gift), hit = MOODS.find(m => m[0].test(rest)), m = hit?.[1] || 'ok', full = hit?.[2] ?? (rest !== S.gift ? 10 : 8);
      wallet.dataset.m = m; [...meter.children].forEach((n, i) => { n.style.background = i < full ? (full < 3 ? '#d7343f' : full < 6 ? '#e09f2c' : '#2f8a5b') : ''; });
      const id = hit ? MOODS.indexOf(hit) + '' : '';
      if (!quiet && id && id !== lastMood) { say(hit[3], hit[4]); hop(); } lastMood = id;
      if (!quiet && !wasLong && S.gift.length > 140) { wasLong = true; say('Is this a wish or a novel? Wrap it up!', 'shock'); }
      next.disabled = !S.gift.trim();
    };
    const ta = el('textarea', { value: S.gift, maxLength: 1000, rows: 3, placeholder: 'I would really love…', oninput() { S.gift = ta.value; save(); read(); grow(); blip(500 + Math.random() * 200, .025, 'triangle'); } });
    const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    const idea = t => el('button', { type: 'button', textContent: t, onclick() { const cur = ta.value.trim(); if (!cur.split(/,\s*/).includes(t)) { ta.value = ((cur ? cur + ', ' : '') + t).slice(0, 1000); ta.dispatchEvent(new Event('input')); } say(DEALS[t], pick(['happy', 'shock'])); hop(); } });
    const deals = el('div', { className: 'chips' }); let at = 0;
    const deal = () => { deals.replaceChildren(...[0, 1, 2].map(i => idea(NAMES[(at + i) % NAMES.length])), el('button', { type: 'button', className: 'more', textContent: 'Show me fancier ones', onclick() { at += 3; deal(); deals.lastChild.focus({ preventScroll: true }); say(pick(['These ARE the fancy ones.', 'Fancier? Who do you think he is, Santa?', 'I asked Gavin. He said “lol”.']), 'cool'); } })); };
    deal();
    show(el('label', { className: 'paper' }, el('span', { textContent: 'Dear Gavin, I want' }), ta),
      el('p', { className: 'ask', textContent: 'Gavin’s top picks. Please, please pick one.' }), deals,
      el('div', { className: 'budget' }, wallet, el('div', {}, meter, el('p', { textContent: 'Please keep in mind that Gavin does not have an unlimited budget. This is his wallet. It has a cough.' }))), next);
    read(true); grow();
  },

  function message() {
    say('Now write Gavin something nice. I’m watching you.', 'angry');
    const next = btn('', () => { clearTimeout(idle); S.message = S.message.trim(); go(6); }); let full = false, idle;
    const label = () => { next.textContent = S.message.trim() ? 'Put the star on top' : 'Skip, he knows I love him'; };
    const ta = el('textarea', { value: S.message, maxLength: 1000, rows: 3, placeholder: 'Merry Christmas! I hope you…', oninput() {
      S.message = ta.value; save(); decorate(); label(); blip(600 + (S.message.length % 12) * 60, .06, 'triangle'); ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px';
      clearTimeout(idle); if (S.message.trim() && S.message.length < 20) idle = setTimeout(() => { if (S.step === 5) say('That’s it? I’m still watching.', 'angry'); }, 2500);
      if (!full && S.message.length > 45) { full = true; say('Hm. Fine. That was actually nice.', 'shock'); hop(); burst(...mid(tree), 24); }
    } });
    label(); show(el('label', { className: 'paper' }, el('span', { textContent: 'My wish for Gavin' }), ta), el('p', { className: 'hint', style: 'margin-top:14px', textContent: 'Kind words, life advice and gentle roasting all welcome.' }), next);
  },

  function launch() {
    burst(...mid(tree), 20);
    say('Okay, I’ll take this to Gavin. He’s busy with Elon Musk and Jensen Huang. Hold the button.', 'shock');
    const row = (k, v, s) => el('li', {}, el('em', { textContent: k }), el('p', { textContent: v }), el('button', { type: 'button', textContent: 'Change', 'aria-label': `Change ${k}`, onclick() { go(s); editing = true; } }));
    const fill = el('b'), text = el('span', { textContent: 'Hold to send it to Gavin' });
    const b = el('button', { type: 'button', className: 'btn hold' }, fill, text);
    let c = 0, down = false, raf = 0, prev = 0, done = false, tick = 0;
    const run = now => {
      const dt = Math.min(.05, (now - prev) / 1000); prev = now; c = Math.max(0, Math.min(1, c + dt * (down ? .8 : -1.4)));
      fill.style.transform = `scaleX(${c})`; b.classList.toggle('hot', c > .5);
      if (down && now - tick > 90) { tick = now; blip(160 + c * 700, .08, 'sawtooth'); }
      if (c >= 1) return fire(); raf = c > 0 || down ? requestAnimationFrame(run) : 0;
    };
    const press = v => { if (done || down === v) return; down = v; text.textContent = v ? 'Keep holding…' : 'Hold to send it to Gavin'; if (!v && c > .1) say('It’s one button. You had one button.', 'shock'); if (v && !raf) { prev = performance.now(); raf = requestAnimationFrame(run); } };
    b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch {} press(true); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => press(false));
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('click', e => { if (e.detail === 0) fire(); }); // keyboard / screen reader
    function fire() { if (done) return; done = true; scrollTo(0, 0); b.disabled = true; text.textContent = 'WHEEEE!'; fly(); }
    show(el('ul', { className: 'recap' }, row('From', `${S.name}, ${S.relation}`, 1), row('Wants', S.gift, 4), row('Wishes', S.message || 'He knows', 5)), b);
  },

  function finale() { finish(); },
];

/* ---------- sending ---------- */
async function send() {
  const { id, name, relation, gift, message } = S;
  for (let i = 0; i < 3; i++) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, name, relation, gift, message }), signal: ctl.signal });
      if (r.ok) return true;
    } catch {} finally { clearTimeout(t); }
    await wait(900 * (i + 1));
  }
  return false;
}
async function fly() {
  const sending = send();
  const s = el('div', { className: 'sleigh' }, el('div', { className: 'rider', html: arroSprite() }), el('div', { className: 'sled', html: sleighSprite() }));
  const [kx, ky] = mid(kado), [mx, my] = mid(moon); document.body.append(s); kado.style.visibility = 'hidden'; bubble.hidden = true;
  if (!calm) {
    blip(120, 1.4, 'sawtooth', 900); const at = (x, y, r, k = 1) => ({ transform: `translate(${x - 85}px, ${y - 90}px) rotate(${r}deg) scale(${k})` });
    const trail = setInterval(() => { const [x, y] = mid(s); burst(x - 40, y + 30, 5, ['#ffca55', '#fff7ea'], 90); }, 50);
    await s.animate([at(kx, ky, 0), at(kx - 20, ky + 8, 8, 1), at(W * .55, H * .42, -24, .9), at(W * .12, H * .24, 12, .75), at(mx - 34, my + 10, -14, .62)], { duration: 2100, easing: 'ease-in', fill: 'forwards' }).finished;
    clearInterval(trail); kick(moon, 'bonk'); moon.classList.add('cool'); burst(mx, my, 60, undefined, 380); blip(90, .4, 'square', 40, 0, .09); navigator.vibrate?.(120);
    await s.animate([at(mx - 34, my + 10, -14, .62), at(mx - 90, my + 60, 200, .6), at(kx, ky, 360, .9)], { duration: 1000, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).finished;
    burst(kx, ky + 30, 40, ['#fff7ea', '#e6dac6'], 300); blip(80, .3, 'triangle', 40, 0, .09);
  }
  s.remove(); kado.style.visibility = '';
  say('Who put a moon there? Anyway. Checking your wish…', 'shock');
  if (await sending) { go(7); return; }
  say('Your internet is terrible. I’m only saying it because nobody else will.', 'shock');
  show(el('p', { className: 'hint', textContent: 'The wish didn’t send. Check your internet, then try again. Nothing you wrote is lost.' }), btn('Relaunch the sleigh', e => { e.target.disabled = true; fly(); }),
    el('button', { type: 'button', className: 'quiet', textContent: 'Send it to Gavin myself', onclick: handDeliver }));
}
// Backup route: the phone's own share sheet (WhatsApp, Messages...), or the clipboard where there isn't one.
async function handDeliver(e) {
  const text = `Christmas letter for Gavin\nFrom: ${S.name} (${S.relation})\nI want: ${S.gift}` + (S.message ? `\nMy wish for you: ${S.message}` : '');
  const b = e.currentTarget;
  try {
    if (navigator.share) { await navigator.share({ text }); go(7); }
    else { await navigator.clipboard.writeText(text); b.textContent = 'Copied! Now paste it to Gavin'; }
  } catch (err) { if (err.name !== 'AbortError') say('Your phone said no. Take a screenshot and show Gavin!', 'shock'); }
}
function finish() {
  save();
  document.body.classList.add('dance'); stretch(true); kick(kado, 'grow'); say('Wish delivered. Keep this receipt. Gavin is a very busy man.', 'happy');
  const facts = receiptFacts(S), who = S.name, dl = el('dl'); for (const [k, v] of facts.rows) dl.append(el('dt', { textContent: k }), el('dd', { textContent: v }));
  const keep = btn('Download my receipt', async () => { blip(700, .1, 'square', 1100); await saveReceipt(await picture, who); say('Frame it. It’s the best photo of me ever taken.', 'shock'); }, { disabled: true });
  const picture = drawReceipt(facts); picture.then(() => { keep.disabled = false; }, () => { keep.textContent = 'Take a screenshot to keep it'; });
  show(el('div', { className: 'slot' }), el('div', { className: 'roll' }, el('article', { className: 'receipt' }, el('h1', { textContent: 'Official gift receipt' }), el('p', { className: 'no', textContent: 'No. ' + facts.no }), dl,
      el('div', { className: 'cash' }, el('strong', { textContent: CASH_IN }), el('p', { textContent: facts.busy })),
      el('p', { className: 'no', textContent: 'Approved by Arro. Paw print pending.' }))), keep,
    btn('MORE CHRISTMAS', () => { storm = Math.min(9, storm + 2); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); for (let i = 0; i < 4; i++) setTimeout(() => burst(Math.random() * W, H * (.15 + Math.random() * .4), 34, undefined, 340), i * 120); tada(); say(pick(['Again? Okay. More.', 'Do I look like a DJ to you?!', 'The government is calling. Ignore it. MORE!', 'I’m sweating. Dogs don’t even sweat.']), pick(['shock', 'shock', 'cool'])); }),
    el('button', { type: 'button', className: 'quiet', textContent: 'Watch Arro’s story again', onclick(e) { const b = e.currentTarget; Story.play(() => b.focus({ preventScroll: true })); } }),
    el('button', { type: 'button', className: 'quiet', style: 'margin-top:4px', textContent: 'Someone else wants a turn', onclick() { S = blank(); toast.classList.remove('on'); storm = 1; save(); document.body.classList.remove('dance'); stretch(false); moon.classList.remove('cool'); decorate(); scrollTo(0, 0); SCENES[0](); } }));
  if (calm) jingle(); else { printer(); jingle(3); }
  const party = setInterval(() => { if (S.step !== 7) return clearInterval(party); if (!document.body.classList.contains('telling')) burst(Math.random() * W, H * .1, 8, undefined, 160); }, 900);
}

/* ---------- start ---------- */
if (!(S.step >= 0 && S.step <= 7)) S = blank();
if (TV) { S = blank(); document.body.classList.add('tv'); navigator.wakeLock?.request('screen').catch(() => {}); }
if (S.step > 0) { kado.hidden = false; gift.hidden = true; }
decorate(); SCENES[S.step]();
