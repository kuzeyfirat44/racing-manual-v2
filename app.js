const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const segment = (id, fn) => { const box = $(id); if (!box) return; box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('button', box).forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); }); };

// ---------- top bar ----------
const menuBtn = $('.menu-btn'), menu = $('#menu'), drop = $('.drop');
const setMenu = (open) => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); drop.open = open; };
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setMenu(false); else if (!e.target.closest('.drop') && !menu.classList.contains('open')) drop.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (drop.open || menu.classList.contains('open'))) { setMenu(false); (menuBtn.offsetParent ? menuBtn : $('summary', drop)).focus(); } });

const light = $('#light'), html = document.documentElement;
const showLight = () => { const n = html.dataset.light === 'night'; light.textContent = n ? 'Day' : 'Night'; light.setAttribute('aria-label', n ? 'Switch to day colours' : 'Switch to night colours'); light.removeAttribute('aria-pressed'); };
light.addEventListener('click', () => { html.dataset.light = html.dataset.light === 'night' ? 'day' : 'night'; store.set('light', html.dataset.light); showLight(); });
showLight();

// ---------- search ----------
{
  const box = $('#search'), q = $('#q'), hits = $('#hits'), note = $('#hits-note');
  let data, sel = 0;
  const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pick = (i) => { const a = $$('a', hits); if (!a.length) return; sel = (i + a.length) % a.length; a.forEach((x, n) => x.classList.toggle('sel', n === sel)); a[sel].scrollIntoView({ block: 'nearest' }); };
  const run = () => {
    const words = fold(q.value).split(/\s+/).filter(Boolean);
    hits.replaceChildren();
    if (!words.length) { note.textContent = 'Try Senna, Le Mans, slipstream or turbo.'; return; }
    if (!data) { note.textContent = 'Loading.'; return; }
    const found = data.map((d) => {
      const t = fold(d[0]), rest = fold(d[1] + ' ' + d[3]); let score = 0;
      for (const w of words) { if (t.startsWith(w)) score += 9; else if (t.includes(w)) score += 6; else if (rest.includes(w)) score += 1; else return null; }
      return [score, d];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 12);
    hits.append(...found.map(([, d]) => el('li', {}, el('a', { href: d[2] }, el('strong', { textContent: d[0] }), el('span', { textContent: d[1] }), el('small', { textContent: d[3] })))));
    note.textContent = found.length ? '' : `Nothing found for "${q.value.trim()}". Try a shorter word.`;
    pick(0);
  };
  const open = () => {
    if (box.open) return;
    setMenu(false); box.showModal(); q.select(); run();
    if (!data) fetch('search.json').then((r) => r.json()).then((d) => { data = d; run(); }).catch(() => { note.textContent = 'Search could not load. Check your connection and try again.'; });
  };
  $('#search-open').addEventListener('click', open);
  q.addEventListener('input', run);
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pick(sel + (e.key === 'ArrowDown' ? 1 : -1)); }
    if (e.key === 'Enter') { e.preventDefault(); $$('a', hits)[sel]?.click(); }
  });
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('a')) box.close(); });
  document.addEventListener('keydown', (e) => { if ((e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) || ((e.ctrlKey || e.metaKey) && e.key === 'k')) { e.preventDefault(); open(); } });
}

// ---------- glossary tips ----------
{
  const tip = $('#tip');
  const show = (a) => {
    tip.textContent = a.dataset.tip; tip.hidden = false; a.setAttribute('aria-describedby', 'tip');
    const r = a.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(12, Math.min(r.left, html.clientWidth - w - 12)) + scrollX + 'px';
    tip.style.top = (r.bottom + h + 12 > innerHeight ? r.top - h - 8 : r.bottom + 8) + scrollY + 'px';
  };
  const hide = () => { tip.hidden = true; };
  $$('.term').forEach((a) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(a); }); a.addEventListener('pointerleave', hide); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) show(a); }); a.addEventListener('blur', hide); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}

// ---------- home: reaction test ----------
if ($('#react')) {
  const btn = $('#react'), out = $('#react-out'), lamps = $$('.gantry i'), hero = $('#hero');
  let state = 'idle', timers = [], t0 = 0;
  const lampsOff = () => lamps.forEach((l) => l.classList.remove('on'));
  const reset = (label) => { timers.forEach(clearTimeout); timers = []; state = 'idle'; btn.textContent = label; };
  const press = () => {
    if (state === 'idle') {
      state = 'arming'; hero.classList.remove('go'); lampsOff(); btn.textContent = 'Wait for lights out'; out.textContent = 'Get ready. Press when they all go out.';
      lamps.forEach((l, i) => timers.push(setTimeout(() => l.classList.add('on'), 700 * (i + 1))));
      timers.push(setTimeout(() => { lampsOff(); state = 'go'; btn.textContent = 'Go!'; requestAnimationFrame((t) => { t0 = performance.now(); }); t0 = performance.now(); }, 3500 + 600 + Math.random() * 2400));
    } else if (state === 'arming') {
      lampsOff(); reset('Try again'); out.textContent = 'Jump start! You moved before the lights went out. In a race that means a penalty.';
    } else {
      const ms = Math.round(performance.now() - t0);
      if (ms < 100) { reset('Try again'); out.textContent = 'Nobody reacts that fast, so that was a lucky guess. It does not count.'; return; }
      const best = Math.min(ms, +store.get('best-start') || Infinity);
      store.set('best-start', best); reset('Try again'); hero.classList.add('go');
      const say = ms < 200 ? 'As quick as an F1 driver.' : ms < 270 ? 'Very sharp. F1 drivers are around 0.2.' : ms < 400 ? 'Good. F1 drivers are around 0.2.' : 'The field has gone. F1 drivers are around 0.2.';
      out.replaceChildren(el('b', { textContent: (ms / 1000).toFixed(3) + ' s' }), ` ${say} Your best is ${(best / 1000).toFixed(3)}.`);
      setTimeout(() => hero.classList.remove('go'), 1800);
    }
  };
  // react on press, not release, so the time is fair
  btn.addEventListener('pointerdown', (e) => { if (e.button === 0) press(); });
  btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } });
  btn.addEventListener('click', (e) => { if (e.detail === 0 && e.pointerType === '') press(); });
}

// ---------- car manual ----------
if ($('#chassis')) {
  const svg = $('#chassis');
  const drive = {
    fwd: 'The front wheels pull the car and steer it. It is simple, light and safe in the wet. Ask too much of the front tyres at once and the car runs wide. The Honda Civic Type R works this way.',
    rwd: 'The rear wheels push while the front wheels steer, so each pair has one job. It feels balanced, but too much power in a corner can make the back slide. The Mazda MX-5 and Subaru BRZ work this way.',
    awd: 'Power goes to all four tyres, so there is grip in rain, snow and gravel. The extra parts add weight. The Lancer Evolution works this way.',
  };
  const move = {
    still: [1, 1, 1, 1, 'At a steady speed the weight is shared evenly. The bigger the circle, the harder that tyre is pressed into the road.'],
    brake: [1.4, 1.4, .6, .6, 'Weight moves forward. The front tyres grip harder and do most of the stopping. The rear goes light, which is why cars can spin under braking.'],
    go: [.65, .65, 1.35, 1.35, 'Weight moves back onto the rear tyres. That helps a rear-wheel-drive car and works against a front-wheel-drive one.'],
    left: [.65, 1.35, .65, 1.35, 'The car leans to the outside, so in a left turn the right-hand tyres carry most of the load.'],
    right: [1.35, .65, 1.35, .65, 'The car leans to the outside, so in a right turn the left-hand tyres carry most of the load.'],
  };
  const setDrive = (v) => { svg.dataset.drive = v; $('#drive-out').textContent = drive[v]; };
  const setMove = (v) => { ['fl', 'fr', 'rl', 'rr'].forEach((w, i) => { $(`[data-w="${w}"]`, svg).style.transform = `scale(${move[v][i]})`; }); $('#move-out').textContent = move[v][4]; };
  segment('#drive', setDrive); segment('#move', setMove); setDrive('rwd'); setMove('still');
}

// ---------- race weekend ----------
segment('#week', (v) => { $('#week-table').dataset.col = v; });

// ---------- terms ----------
if ($('#gloss')) {
  const rows = $$('#gloss > div'), find = $('#find'), note = $('#find-note'); let cat = '';
  const run = () => {
    const q = find.value.trim().toLowerCase(); let n = 0;
    rows.forEach((r) => { const ok = (!cat || r.dataset.c === cat) && (!q || r.textContent.toLowerCase().includes(q)); r.hidden = !ok; n += ok; });
    note.textContent = n ? (n === rows.length ? `${n} terms, A to Z` : `Showing ${n} of ${rows.length} terms`) : 'No term matches that. Try a shorter word, or choose Everything.';
  };
  segment('#cats', (v) => { cat = v; run(); }); find.addEventListener('input', run); run();
}

// ---------- compare ----------
if ($('#duel')) {
  const { cars, series } = JSON.parse($('#cars-data').textContent);
  const picks = [$('#pick-0'), $('#pick-1')], out = $('#duel-out');
  const wanted = new URLSearchParams(location.search);
  const find = (k, d) => { const i = cars.findIndex((c) => c[0] === (wanted.get(k) || d)); return i < 0 ? 0 : i; };
  picks[0].value = find('a', 'mercedes-w11'); picks[1].value = find('b', 'nascar-next-gen');
  const row = (name, a, b, max, unit, lowWins) => {
    const cell = (c, v, label) => { const d = el('dd', { textContent: v ? `${label}${unit}` : 'Not known' }); if (v && max) { const bar = el('i'); bar.style.setProperty('--w', v / max * 100 + '%'); bar.style.setProperty('--c', series[c[2]][1]); d.append(bar); } return d; };
    return el('div', { className: 'stat' }, el('dt', { textContent: name }), cell(...a), cell(...b));
  };
  const draw = () => {
    const [a, b] = picks.map((p) => cars[p.value]);
    [a, b].forEach((c, i) => { const im = $$('#duel img')[i]; im.src = `img/cars/${c[0]}.webp`; im.alt = c[1]; });
    const kg = (c) => [c, c[7], (c[7] || 0).toLocaleString('en-GB')];
    out.replaceChildren(row('Series', [a, 1, series[a[2]][0]], [b, 1, series[b[2]][0]], 0, ''), row('Year', [a, 1, a[3]], [b, 1, b[3]], 0, ''), row('Engine', [a, 1, a[4]], [b, 1, b[4]], 0, ''), row('Power', [a, a[5], a[6]], [b, b[5], b[6]], 1000, ' hp'), row('Weight', kg(a), kg(b), 1500, ' kg'));
    history.replaceState(null, '', `?a=${a[0]}&b=${b[0]}`);
  };
  picks.forEach((p) => p.addEventListener('change', draw)); draw();

  const body = $('#all tbody'); let key = 5, dir = -1;
  const list = () => {
    const val = (c) => (key === 2 ? series[c[2]][0] : c[key]);
    const sorted = [...cars].sort((x, y) => { const a = val(x), b = val(y); if (a === null || b === null) return (a === null) - (b === null); return (typeof a === 'number' ? a - b : a.localeCompare(b)) * dir; });
    body.replaceChildren(...sorted.map((c) => el('tr', {}, el('th', { scope: 'row' }, c[1]), el('td', {}, el('a', { href: series[c[2]][2] + '.html#car-' + c[0], textContent: series[c[2]][0] })), ...[c[3], c[4], c[5] ? c[6] + ' hp' : 'Not known', c[7] ? c[7].toLocaleString('en-GB') + ' kg' : 'Not known'].map((t) => el('td', { textContent: t })))));
    $$('#all thead th').forEach((th) => { if (+$('button', th).dataset.k === key) th.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
  };
  $('#all thead').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k; dir = k === key ? -dir : [3, 5].includes(k) ? -1 : 1; key = k; list(); });
  list();
}

// ---------- quiz ----------
if ($('#quiz')) {
  const all = JSON.parse($('#quiz-data').textContent), box = $('#quiz');
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let set, log;
  const laps = (now) => { const w = el('div', { className: 'laps', role: 'img' }); w.setAttribute('aria-label', `Question ${Math.min(now + 1, 10)} of 10`); w.append(...set.map((_, i) => el('i', { className: i < log.length ? (log[i] ? 'ok' : 'no') : i === now ? 'now' : '' }))); return w; };
  const ask = (n) => {
    const [q, opts, right, why] = set[n], head = el('h2', { textContent: q, tabIndex: -1 }), list = el('div', { className: 'answers' }), fb = el('p', { className: 'why' }), next = el('button', { className: 'btn', type: 'button', hidden: true, textContent: n === 9 ? 'See your grid position' : 'Next question' });
    fb.setAttribute('role', 'status');
    list.append(...opts.map((o, i) => { const b = el('button', { type: 'button', textContent: o }); b.addEventListener('click', () => {
      log.push(i === right); $$('button', list).forEach((x, k) => { x.disabled = true; if (k === right) x.className = 'right'; }); if (i !== right) b.className = 'wrong';
      fb.textContent = (i === right ? 'Correct. ' : `Not this time. The answer is ${opts[right]}. `) + why; $('.laps', box).replaceWith(laps(n)); next.hidden = false; next.focus({ preventScroll: true }); }); return b; }));
    next.addEventListener('click', () => (n === 9 ? finish() : ask(n + 1)));
    box.replaceChildren(laps(n), head, list, fb, next); if (n) head.focus({ preventScroll: true });
  };
  const finish = () => {
    const score = log.filter(Boolean).length, pos = 11 - score, best = Math.min(pos, +store.get('best-grid') || 99); store.set('best-grid', best);
    const grid = el('ol', { className: 'qgrid' }); grid.setAttribute('aria-hidden', 'true');
    const from = Math.max(1, (pos % 2 ? pos : pos - 1) - 2);
    for (let p = from; p < from + 6; p++) { const li = el('li', {}, `P${p}`); li.append($(p === pos ? '#quiz-car' : '#quiz-rival').content.cloneNode(true)); grid.append(li); }
    const say = score === 10 ? 'Pole position. A perfect lap.' : score >= 7 ? 'Right at the front. You know your racing.' : score >= 4 ? 'Midfield, with a race ahead of you.' : 'Starting at the back. Plenty of room to move up.';
    const again = el('button', { className: 'btn', type: 'button', textContent: 'Qualify again' }); again.addEventListener('click', start);
    const missed = set.filter((_, i) => !log[i]);
    const head = el('h2', { textContent: say, tabIndex: -1 });
    const left = el('div', {}, el('p', { className: 'pos', textContent: 'P' + pos }), head, el('p', { textContent: `${score} out of 10 correct. Your best grid position is P${best}.` }), again);
    if (missed.length) left.append(el('div', { className: 'review' }, el('h3', { textContent: 'Worth another look' }), el('ul', {}, ...missed.map((m) => el('li', {}, `${m[0]} `, el('strong', { textContent: m[1][m[2]] + '. ' }), el('a', { href: m[4] + '.html', textContent: 'Read ' + m[5] }))))));
    box.replaceChildren(el('div', { className: 'result' }, left, grid)); head.focus({ preventScroll: true }); box.scrollIntoView({ block: 'start' });
  };
  const start = () => { set = mix(all).slice(0, 10); log = []; ask(0); };
  start();
}
