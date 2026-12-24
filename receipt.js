// The gift receipt: one set of facts, shown on the page and drawn into a PNG people can keep.
const BUSY = [
  'saving the country before lunch', 'in a meeting about another meeting', 'staring out of a tall window, importantly',
  'walking down a corridor in slow motion', 'on a call where everyone just says “sir”', 'signing things with a very heavy pen',
  'being called “essential” by strangers', 'telling Arro to get off the sofa',
];
const CASH_IN = 'Show this to Gavin to cash in your gift';
const receiptFacts = (S, pct) => ({
  no: 'ARRO-' + S.id.slice(0, 6).toUpperCase(),
  rows: [['Customer', S.name], ['Rank', S.relation], ['Ordered', S.gift.length > 160 ? S.gift.slice(0, 157) + '…' : S.gift], ['Niceness', pct + '%'], ['Arro’s review', '“Smells fine. Talks a lot.”'], ['You pay', 'one belly rub (to Arro)']],
  busy: `He might not get back to you. He is super duper busy ${BUSY[Math.floor(Math.random() * BUSY.length)]}.`,
});

function spriteImage(markup, mood) {
  const n = new DOMParser().parseFromString(markup, 'text/html').querySelector('svg');
  n.querySelectorAll('.eyes').forEach(e => { if (!e.classList.contains('e-' + mood)) e.remove(); });
  const [, , w, h] = n.getAttribute('viewBox').split(' ').map(Number);
  n.setAttribute('viewBox', `-1 -1 ${w + 2} ${h + 1}`); n.setAttribute('width', (w + 2) * 12); n.setAttribute('height', (h + 1) * 12);
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(n));
  return im.decode().then(() => im);
}

async function drawReceipt(facts) {
  const PX = '"Pixelify Sans", monospace', TX = 'Figtree, system-ui, sans-serif';
  await Promise.all([`700 60px ${PX}`, `500 34px ${PX}`, `700 34px ${TX}`, `500 32px ${TX}`].map(f => document.fonts.load(f).catch(() => {})));
  const dog = await spriteImage(arroSprite(30), 'love');
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080;
  const wrap = (text, font, max) => {
    x.font = font; const out = []; let line = '';
    for (const word of text.split(/\s+/)) {
      let w = word;
      while (x.measureText(w).width > max) { // break words that are longer than a whole line
        if (line) { out.push(line); line = ''; }
        let i = [...w].length; while (i > 1 && x.measureText([...w].slice(0, i).join('')).width > max) i--;
        out.push([...w].slice(0, i).join('')); w = [...w].slice(i).join('');
      }
      if (x.measureText(line + ' ' + w).width > max && line) { out.push(line); line = w; } else line = line ? line + ' ' + w : w;
    }
    if (line) out.push(line); return out;
  };
  const L = 130, R = 950, top = 440, valueFont = `700 34px ${TX}`;
  const rows = facts.rows.map(([k, v]) => [k, wrap(v, valueFont, 540)]);
  const cash = wrap(CASH_IN, `700 50px ${PX}`, 700), busy = wrap(facts.busy, `500 32px ${TX}`, 700);
  const rowsH = rows.reduce((a, r) => a + r[1].length * 44 + 20, 0), boxH = cash.length * 56 + busy.length * 42 + 82;
  const end = top + 190 + rowsH + 40 + boxH + 150; c.height = end + 90;
  x.fillStyle = '#123b35'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#fff7ea'; for (let i = 0; i < 120; i++) { const s = [6, 9, 12][i % 3]; x.globalAlpha = i % 4 ? .4 : .9; x.fillRect((i * 397) % 1080, (i * 211) % c.height, s, s); } x.globalAlpha = 1;
  x.textAlign = 'center'; x.font = `700 64px ${PX}`; x.fillText('Long dog. Short patience.', 540, 92);
  // zigzag paper
  x.fillStyle = '#fffdf8'; x.beginPath(); x.moveTo(80, top); x.lineTo(1000, top); x.lineTo(1000, end - 24); for (let i = 1; i <= 40; i++) x.lineTo(1000 - i * 23, i % 2 ? end : end - 24); x.closePath(); x.fill();
  const dw = 940, dh = dw * dog.height / dog.width; x.imageSmoothingEnabled = false; x.drawImage(dog, 70, top - dh + 6, dw, dh);
  let y = top + 88; x.fillStyle = '#2b2320'; x.font = `700 58px ${PX}`; x.fillText('Official gift receipt', 540, y);
  x.fillStyle = '#6d5d52'; x.font = `500 32px ${PX}`; x.fillText('No. ' + facts.no, 540, y += 48);
  const dash = yy => { x.strokeStyle = '#c9b899'; x.lineWidth = 4; x.setLineDash([14, 10]); x.beginPath(); x.moveTo(L, yy); x.lineTo(R, yy); x.stroke(); x.setLineDash([]); };
  dash(y += 26); y += 48;
  for (const [k, lines] of rows) {
    x.textAlign = 'left'; x.fillStyle = '#6d5d52'; x.font = `500 34px ${PX}`; x.fillText(k, L, y);
    x.textAlign = 'right'; x.fillStyle = '#2b2320'; x.font = valueFont; lines.forEach((l, i) => x.fillText(l, R, y + i * 44)); y += lines.length * 44 + 20;
  }
  dash(y - 12); y += 26;
  x.fillStyle = '#c92b38'; x.fillRect(L, y, R - L, boxH); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = `700 50px ${PX}`;
  let t = y + 72; cash.forEach(l => { x.fillText(l, 540, t); t += 56; });
  t += 4; x.font = `500 32px ${TX}`; busy.forEach(l => { x.fillText(l, 540, t); t += 42; });
  x.fillStyle = '#6d5d52'; x.font = `500 32px ${PX}`; x.fillText('Approved by Arro, who demands a snack.', 540, y + boxH + 66);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('no image')), 'image/png'));
}

async function saveReceipt(blob, name) {
  const file = new File([blob], `gift-from-gavin-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'receipt'}.png`, { type: 'image/png' });
  // iPhones save pictures through the share sheet ("Save Image"); everything else downloads directly.
  if ('standalone' in navigator && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
