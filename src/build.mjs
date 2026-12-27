// Builds every page of the site. Run it with:  node src/build.mjs
import { writeFileSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import series, { compare } from './data/series.mjs';
import topCars from './data/top-cars.mjs';
import { terms, flags, circuits, weekend, quiz, carManual } from './data/guides.mjs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const write = (f, t) => writeFileSync(new URL(f, root), t);
const sources = JSON.parse(read('src/data/sources.json'));
const SITE = 'https://kuzeyfirat44.github.io/racing-manual-v2/';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const termMap = new Map(terms.map((t) => [t[0].toLowerCase(), t]));
// escape text, then turn [[Term|words]] into a glossary link
const text = (s) => esc(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, w) => {
  const hit = termMap.get(t.toLowerCase());
  if (!hit) throw new Error('No glossary entry for ' + t);
  return `<a class="term" href="terms.html#${slug(hit[0])}" data-tip="${esc(hit[2])}">${w || t}</a>`;
});
const bare = (s) => s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, w) => w || t);
const by = Object.fromEntries(series.map((s) => [s.id, s]));
const paint = (s) => `--base:${s.livery.base};--stripe:${s.livery.stripe};--on:${s.ink}`;

// real image sizes, so nothing jumps while the page loads
const webpSize = (f) => {
  const b = readFileSync(new URL(f, root)); const k = b.toString('latin1', 12, 16);
  if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};
const img = (f, alt, cls = '') => { const [w, h] = webpSize(f); return `<img ${cls ? `class="${cls}" ` : ''}src="${f}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">`; };
// the real car for a championship, seen from above
const topCar = (id, cls = 'car', alt = '') => `<img class="${cls}" src="img/top/${id}-small.webp" alt="${alt}" width="345" height="765" decoding="async">`;
const sideCar = (id, lazy) => `<img class="car-side" src="img/top/${id}.webp" alt="${lazy ? '' : esc(topCars[id][0]) + ' seen from above'}" width="1530" height="690"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
const facts = (rows, cls = 'facts') => `<dl class="${cls}">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${text(v)}</dd></div>`).join('')}</dl>`;

const guides = [
  ['car-manual', 'The car manual', 'How a car works, from the engine to the tyres.'],
  ['circuits', 'Circuits', 'Nine famous tracks and what makes each one hard.'],
  ['race-weekend', 'Race weekend', 'Practice, qualifying, the race, flags and penalties.'],
  ['compare', 'Compare cars', 'Put any two cars from the site next to each other.'],
  ['terms', 'Racing terms', `${terms.length} words you will hear, in plain English.`],
  ['quiz', 'Quiz', 'Ten questions. Your score sets your grid position.'],
];
const hash = (f) => createHash('sha1').update(readFileSync(new URL(f, root))).digest('hex').slice(0, 8);

function page({ file, title, desc, main, style = '', cls = '' }) {
  const on = (f) => (f === file ? ' aria-current="page"' : '');
  const full = file === 'index' ? 'The Racing Manual: motorsport for new fans' : `${title} | The Racing Manual`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${file === 'index' ? '' : file + '.html'}">
<meta property="og:image" content="${SITE}img/share.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${SITE}${file === 'index' ? '' : file + '.html'}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="img/icon-180.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem('light');if(t)document.documentElement.dataset.light=t}catch(e){}</script>
<link rel="stylesheet" href="style.css?${hash('style.css')}">
</head>
<body class="${cls}" ${style ? `style="${style}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="index.html"${on('index')}>The Racing Manual</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
  <nav id="menu" aria-label="Main">
    <details class="drop"><summary>Championships</summary>
      <ul>${series.map((s) => `<li><a href="${s.file}.html"${on(s.file)} style="${paint(s)}"><i></i>${s.name}</a></li>`).join('')}</ul>
    </details>
    ${guides.map(([f, n]) => `<a href="${f}.html"${on(f)}>${n}</a>`).join('')}
  </nav>
  <div class="tools">
    <button type="button" id="search-open">Search</button>
    <button type="button" id="light" aria-pressed="false">Night</button>
  </div>
</header>
<main id="main" tabindex="-1">
${main}
</main>
<footer class="foot">
  <p class="foot-name">The Racing Manual</p>
  <p>Made by Kuzey for people who are new to racing. Follow <a href="https://www.instagram.com/kuzeyfiratracing/">@kuzeyfiratracing</a> on Instagram.</p>
  <p>Records are correct as of October 2026. Photos come from Wikimedia Commons under free licences. <a href="sources.html">Sources and photo credits</a></p>
</footer>
<dialog id="search" aria-label="Search">
  <form method="dialog"><input type="search" id="q" placeholder="Driver, car, track or term" aria-label="Search the site" autocomplete="off"><button>Close</button></form>
  <ul id="hits"></ul><p id="hits-note" role="status"></p>
</dialog>
<div id="tip" role="tooltip" hidden></div>
<script src="app.js?${hash('app.js')}" defer></script>
</body>
</html>
`;
  write(file + '.html', html.replace(/<body class="" >/, '<body>'));
}

// ---------- home ----------
const slot = (s) => `<li class="slot" style="${paint(s)}"><a href="${s.file}.html"><span class="box">${topCar(s.id)}</span><span class="slot-name">${s.name}</span></a></li>`;
page({
  file: 'index', cls: 'home', title: 'Home',
  desc: 'A plain-English guide to nine kinds of motor racing: Formula 1, IndyCar, NASCAR, IMSA, WEC and Le Mans, GT3, GT1, Super GT and DTM.',
  main: `
<section class="hero" id="hero">
  <div class="hero-in">
    <div>
      <h1>Nine kinds of racing, explained from the start</h1>
      <p>These are nine real race cars, seen from above and shown at roughly the same scale. Pick one to learn who races it, where, and why people love it.</p>
    </div>
    <div class="start" id="start">
      <div class="gantry" aria-hidden="true">${'<i></i>'.repeat(5)}</div>
      <button type="button" id="react">Test your start</button>
      <p id="react-out" role="status">Five red lights come on. When they go out, react as fast as you can.</p>
    </div>
  </div>
  <ol class="grid">${series.map(slot).join('')}</ol>
</section>

<section class="wrap pick">
  <h2>Which one should you watch first?</h2>
  <table class="picks">
    <thead><tr><th scope="col">If you like</th><th scope="col">Try</th><th scope="col">Start with</th></tr></thead>
    <tbody>${series.map((s) => `<tr><td>${esc(s.like[0].toUpperCase() + s.like.slice(1))}</td><th scope="row"><a href="${s.file}.html" style="${paint(s)}"><i></i>${s.name}</a></th><td>${esc(s.watch)}</td></tr>`).join('')}</tbody>
  </table>
</section>

<section class="manual-band">
  <div class="wrap manual-in">
    <div>
      <h2>New to cars as well?</h2>
      <p>The car manual starts at zero. Find out what the engine, gearbox and tyres do, and why it matters which wheels are driven. Four real cars show how it works.</p>
      <a class="btn" href="car-manual.html">Open the car manual</a>
    </div>
    <div class="manual-cars">${['subaru-brz-gt300', 'mitsubishi-evo-3', 'mazda-mx-5', 'honda-civic-ek9'].map((f, i) => img(`img/cars/${f}.webp`, carManual.cars[i][1])).join('')}</div>
  </div>
</section>

<section class="wrap">
  <h2>Understand what you are watching</h2>
  <ul class="guide-list">${guides.slice(1).map(([f, n, d]) => `<li><a href="${f}.html"><strong>${n}</strong><span>${d}</span></a></li>`).join('')}</ul>
</section>`,
});

// ---------- championships ----------
const carBlock = ([f, make, name, story, rows], s) => `
<article class="machine" id="car-${f}">
  ${img(`img/cars/${f}.webp`, `${make} ${name}`)}
  <div><h3>${esc(make)} ${esc(name)}</h3><p>${text(story)}</p>${facts(rows)}</div>
</article>`;
const driverBlock = ([f, name, country, num, story, wins]) => `
<article class="driver" id="driver-${f}">
  <div class="portrait">${img(`img/people/${f}.webp`, f === 'al-holbert' ? "Al Holbert's Porsche 962" : name)}<span class="num">${num}</span></div>
  <div><h3>${esc(name)}</h3><p class="country">${esc(country)}</p><p>${text(story)}</p><ul>${wins.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>
</article>`;

series.forEach((s, i) => {
  const next = series[(i + 1) % series.length];
  page({
    file: s.file, title: s.name, desc: bare(s.lead), cls: 'series', style: paint(s),
    main: `
<section class="livery">
  <div class="wrap"><h1>${s.name}</h1><p class="full">${esc(s.full)}</p><p class="lead">${text(s.lead)}</p></div>
  <div class="road"><div class="side">${sideCar(s.id)}</div></div>
  <p class="wrap on-road"><strong>${esc(topCars[s.id][0])}</strong> ${esc(topCars[s.id][1])}</p>
</section>
<section class="wrap two">
  <div><h2>At a glance</h2>${facts(s.glance, 'facts wide')}</div>
  <div><h2>How to spot it on TV</h2><ul class="cues">${s.spot.map((x) => `<li>${text(x)}</li>`).join('')}</ul>
  <p class="first"><strong>Watch first</strong> ${esc(s.watch)}</p></div>
</section>
${s.finishes ? `<section class="soft"><div class="wrap"><h2>${s.finishesTitle}</h2><ol class="finishes">${s.finishes.map(([y, gap, t, d]) => `<li><span class="gap">${gap}</span><div><h3>${y}: ${esc(t)}</h3><p>${text(d)}</p></div></li>`).join('')}</ol></div></section>` : ''}
<section class="wrap"><h2>${s.carsTitle}</h2>${s.cars.map((c) => carBlock(c, s)).join('')}</section>
${s.drivers ? `<section class="soft"><div class="wrap"><h2>${s.driversTitle}</h2><div class="drivers">${s.drivers.map(driverBlock).join('')}</div></div></section>` : ''}
<section class="wrap"><h2>How it got here</h2><ol class="history">${s.history.map(([y, t, d]) => `<li><span class="year">${y}</span><div><h3>${esc(t)}</h3><p>${text(d)}</p></div></li>`).join('')}</ol></section>
${s.quote ? `<blockquote class="wrap"><p>"${esc(s.quote[0])}"</p><footer>${esc(s.quote[1])}</footer></blockquote>` : ''}
<a class="next" href="${next.file}.html" style="${paint(next)}"><span class="wrap"><span><small>Next championship</small><strong>${next.name}</strong></span>${sideCar(next.id, true)}</span></a>`,
  });
});

// ---------- car manual ----------
const chassis = `<svg id="chassis" viewBox="-130 -10 260 480" role="img" aria-label="A car seen from above with its wheels, engine and driveshafts">
  <path class="shell" d="M0 0C50 0 82 8 90 40L94 130L90 200V300L95 390L88 440C70 456 40 458 0 458S-70 456-88 440L-95 390L-90 300V200L-94 130L-90 40C-82 8-50 0 0 0Z"/>
  <path class="shell-line" d="M-70 170C-40 154 40 154 70 170L60 212C30 202-30 202-60 212ZM-58 330C-30 338 30 338 58 330L68 368C30 382-30 382-68 368Z"/>
  <path class="shaft front" d="M-78 98H78"/><path class="shaft rear" d="M-78 372H78"/><path class="shaft prop" d="M0 130V372"/>
  <rect class="engine" x="-30" y="44" width="60" height="70" rx="6"/><text class="lab" x="0" y="84">Engine</text>
  <rect class="box2" x="-17" y="118" width="34" height="44" rx="5"/>
  <circle class="diff rear" cx="0" cy="372" r="15"/><circle class="diff front" cx="0" cy="126" r="0"/>
  ${[['fl', -100, 62], ['fr', 76, 62], ['rl', -100, 336], ['rr', 76, 336]].map(([id, x, y]) => `<circle class="load" data-w="${id}" cx="${x + 12}" cy="${y + 36}" r="30"/><rect class="wheel ${id[0] === 'f' ? 'front' : 'rear'}" x="${x}" y="${y}" width="24" height="72" rx="7"/>`).join('')}
</svg>`;
page({
  file: 'car-manual', title: 'The car manual', cls: 'manual',
  desc: 'How a car works, explained from zero: engine, turbo, gearbox, tyres, driven wheels and weight transfer, with four real cars as examples.',
  main: `
<section class="page-head"><div class="wrap"><h1>The car manual</h1><p class="lead">You don't need to know anything about cars to start here. Begin with the wheels, then meet four cars that each do one thing very well.</p></div></section>
<section class="wrap lab-area">
  <div class="lab-car">${chassis}</div>
  <div class="lab-text">
    <h2>Which wheels do the work?</h2>
    <div class="seg" role="group" aria-label="Driven wheels" id="drive"><button type="button" data-v="fwd" aria-pressed="false">Front</button><button type="button" data-v="rwd" aria-pressed="true">Rear</button><button type="button" data-v="awd" aria-pressed="false">All four</button></div>
    <p id="drive-out" role="status"></p>
    <h2>Where does the weight go?</h2>
    <div class="seg" role="group" aria-label="What the car is doing" id="move"><button type="button" data-v="still" aria-pressed="true">Steady</button><button type="button" data-v="brake" aria-pressed="false">Braking</button><button type="button" data-v="go" aria-pressed="false">Speeding up</button><button type="button" data-v="left" aria-pressed="false">Turning left</button><button type="button" data-v="right" aria-pressed="false">Turning right</button></div>
    <p id="move-out" role="status"></p>
  </div>
</section>
<section class="soft"><div class="wrap"><h2>The basics</h2><dl class="basics">${carManual.basics.map(([k, v]) => `<div id="${slug(k)}"><dt>${k}</dt><dd>${text(v)}</dd></div>`).join('')}</dl></div></section>
<section class="wrap"><h2>Four cars, four lessons</h2>${carManual.cars.map(([f, n, lesson, story, rows]) => `<article class="machine" id="car-${f}">${img(`img/cars/${f}.webp`, n)}<div><h3>${lesson}: ${esc(n)}</h3><p>${text(story)}</p>${facts(rows)}</div></article>`).join('')}</section>
<section class="soft"><div class="wrap two">
  <div><h2>Power for every tonne</h2><p>Power alone doesn't make a car quick. What counts is how much weight each horsepower has to move.</p>
  <ul class="bars">${carManual.table.map(([n, hp, kg]) => { const r = Math.round(hp / kg * 1000); return `<li><span>${n}</span><b style="--w:${r / 2.4}%">${r} hp per tonne</b></li>`; }).join('')}</ul>
  <p class="note">Figures are approximate and vary by year and market.</p></div>
  <div><h2>Best of the four at</h2><table class="plain"><thead><tr><th scope="col">Job</th><th scope="col">Winner</th><th scope="col">Runner-up</th></tr></thead><tbody>${carManual.best.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>
</div></section>
<section class="wrap"><h2>Go deeper</h2><div class="folds">${carManual.deeper.map(([k, v]) => `<details id="${slug(k)}"><summary>${k}</summary><p>${text(v)}</p></details>`).join('')}</div></section>
<section class="wrap"><h2>Six more worth knowing</h2><div class="scroll"><table class="plain"><thead><tr><th scope="col">Car</th><th scope="col">Best at</th><th scope="col">Why</th><th scope="col">What you give up</th></tr></thead><tbody>${carManual.more.map((r) => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></div></section>`,
});

// ---------- circuits ----------
page({
  file: 'circuits', title: 'Circuits', desc: 'Nine famous race tracks mapped and explained, from Monaco to Mount Panorama.',
  main: `
<section class="page-head"><div class="wrap"><h1>Circuits</h1><p class="lead">Some are city streets, one is a mountain road and one is an old airfield. Each rewards a different kind of driver.</p>
<ul class="jump">${circuits.map((c) => `<li><a href="#${c[0]}">${c[1]}</a></li>`).join('')}</ul></div></section>
${circuits.map(([f, n, place, len, rows, story, used]) => `<section class="track" id="${f}"><div class="track-map">${img(`img/tracks/${f}.webp`, `Map of ${n}`)}</div>
<div class="track-text"><h2>${n}</h2><p class="country">${place}</p><p>${text(story)}</p>${facts([['Length', len], ...rows])}
<p class="used">Raced by ${used.map((u) => `<a href="${by[u].file}.html" style="${paint(by[u])}"><i></i>${by[u].name}</a>`).join(' ')}</p></div></section>`).join('')}`,
});

// ---------- race weekend ----------
page({
  file: 'race-weekend', title: 'Race weekend', desc: 'How practice, qualifying and the race work in F1, IndyCar, NASCAR and WEC, plus what every flag and penalty means.',
  main: `
<section class="page-head"><div class="wrap"><h1>Race weekend</h1><p class="lead">Practise, qualify, race. Every championship does those three things in that order, and no two do them the same way.</p></div></section>
<section class="wrap"><h2>From practice to points</h2>
<div class="seg pick-col" role="group" aria-label="Championship" id="week">${weekend.cols.map(([id, n], i) => `<button type="button" data-v="${i}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>
<table class="plain week" id="week-table" data-col="0"><thead><tr><td></td>${weekend.cols.map(([id, n]) => `<th scope="col"><a href="${by[id].file}.html" style="${paint(by[id])}"><i></i>${n}</a></th>`).join('')}</tr></thead>
<tbody>${weekend.rows.map(([k, v]) => `<tr><th scope="row">${k}</th>${v.map((x) => `<td>${text(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p class="note">Rules for the 2026 season. They change often, and details can differ between events.</p></section>
<section class="soft"><div class="wrap"><h2>What the flags mean</h2><ul class="flags">${flags.map(([n, c, d]) => `<li id="flag-${slug(n)}"><span class="flag ${c}" aria-hidden="true"></span><div><h3>${n}</h3><p>${d}</p></div></li>`).join('')}</ul></div></section>
<section class="wrap two"><div><h2>Colours on the timing screen</h2><p>Each lap is split into sectors, usually three. The colour tells you how that part of the lap went.</p>
<ul class="sectors"><li class="s-p"><b>Purple</b> Fastest of anyone in the session</li><li class="s-g"><b>Green</b> The driver's own best so far</li><li class="s-y"><b>Yellow</b> Slower than their own best</li></ul></div>
<div><h2>Penalties, mildest first</h2><dl class="pens">${weekend.penalties.map(([k, v]) => `<div><dt>${k}</dt><dd>${text(v)}</dd></div>`).join('')}</dl></div></section>`,
});

// ---------- compare ----------
page({
  file: 'compare', title: 'Compare cars', desc: 'Put any two race cars next to each other, or sort all 25 by power, weight or year.',
  main: `
<section class="page-head"><div class="wrap"><h1>Compare cars</h1><p class="lead">Pick two. They don't have to come from the same series, or even the same half-century.</p></div></section>
<section class="wrap"><div class="duel" id="duel">${[0, 1].map((n) => `<div class="side-pick"><label for="pick-${n}">${n ? 'Second car' : 'First car'}</label><select id="pick-${n}">${series.map((s) => { const cs = compare.map((c, i) => [c, i]).filter(([c]) => c[2] === s.id); return cs.length ? `<optgroup label="${s.name}">${cs.map(([c, i]) => `<option value="${i}">${c[1]}</option>`).join('')}</optgroup>` : ''; }).join('')}</select><img alt="" width="900" height="600"></div>`).join('')}<dl id="duel-out" aria-live="polite"></dl></div></section>
<section class="soft"><div class="wrap"><h2>All ${compare.length} cars</h2><div class="scroll"><table class="plain sortable" id="all"><thead><tr>${[['Car', 1], ['Series', 2], ['Year', 3], ['Engine', 4], ['Power', 5], ['Weight', 7]].map(([n, k]) => `<th scope="col"><button type="button" data-k="${k}">${n}</button></th>`).join('')}</tr></thead><tbody></tbody></table></div>
<p class="note">Power and weight are approximate and changed with the rules. "Not known" means there is no figure we trust.</p></div></section>
<script type="application/json" id="cars-data">${JSON.stringify({ cars: compare, series: Object.fromEntries(series.map((s) => [s.id, [s.name, s.livery.base, s.file]])) })}</script>`,
});

// ---------- terms ----------
const cats = [...new Set(terms.map((t) => t[1]))];
page({
  file: 'terms', title: 'Racing terms', desc: `${terms.length} motorsport terms explained in plain English.`,
  main: `
<section class="page-head"><div class="wrap"><h1>Racing terms</h1><p class="lead">Heard something on the commentary that made no sense? It is probably here.</p>
<div class="find"><label for="find">Find a term</label><input type="search" id="find" autocomplete="off"></div>
<div class="seg wrapit" role="group" aria-label="Topic" id="cats"><button type="button" data-v="" aria-pressed="true">Everything</button>${cats.map((c) => `<button type="button" data-v="${c}" aria-pressed="false">${c}</button>`).join('')}</div></div></section>
<section class="wrap"><p id="find-note" role="status" class="note"></p><dl class="gloss" id="gloss">${[...terms].sort((a, b) => a[0].localeCompare(b[0])).map(([n, c, d]) => `<div id="${slug(n)}" data-c="${c}"><dt>${n}</dt><dd>${text(d)}</dd></div>`).join('')}</dl>
<p>Looking for flags? They are on the <a href="race-weekend.html#flag-green">race weekend</a> page.</p></section>`,
});

// ---------- quiz ----------
const names = { ...Object.fromEntries(series.map((s) => [s.id, s.name])), ...Object.fromEntries(guides.map((g) => [g[0], g[1]])) };
page({
  file: 'quiz', title: 'Quiz', desc: 'Ten questions about motorsport. Your score decides where you start on the grid.',
  main: `
<section class="page-head"><div class="wrap"><h1>Qualifying</h1><p class="lead">Ten questions, and every answer is somewhere on this site. Get them all right and you start from pole.</p></div></section>
<section class="wrap quiz" id="quiz"><noscript>The quiz needs JavaScript to run.</noscript></section>
<script type="application/json" id="quiz-data">${JSON.stringify(quiz.map((q) => [...q, names[q[4]]]))}</script>
<template id="quiz-car">${topCar('f1')}</template><template id="quiz-rival">${topCar('f1', 'car rival')}</template>`,
});

// ---------- sources ----------
page({
  file: 'sources', title: 'Sources and credits', desc: 'Where the facts come from, and who took the photos.',
  main: `
<section class="page-head"><div class="wrap"><h1>Sources and credits</h1><p class="lead">Facts were checked against these pages in October 2026, when most seasons were still running. If something looks out of date, a record has probably been broken since.</p></div></section>
<section class="wrap refs">${sources.refs.map(([h, l]) => `<div><h2>${esc(h)}</h2><ul>${l.map(([n, u]) => `<li><a href="${esc(u)}">${esc(n)}</a></li>`).join('')}</ul></div>`).join('')}</section>
<section class="soft"><div class="wrap"><h2>Photos and maps</h2><p>All ${sources.credits.length} come from Wikimedia Commons. The track maps were recoloured for this site and are shared under the same licences as the originals. The IndyCar, NASCAR, Super GT and DTM cars seen from above are AI-made pictures based on the photos listed here, created with ElevenLabs. The other five cars seen from above were cut out of their photos, turned to face the same way and, where needed, corrected for the camera angle. Small areas hidden by people or reflections on the BMW and the Red Bull were filled in from the other side of the car. Those pictures are shared under the same licences as the originals too.</p>
<div class="scroll"><table class="plain"><thead><tr><th scope="col">Picture</th><th scope="col">By</th><th scope="col">Licence and original</th></tr></thead><tbody>${sources.credits.map(([n, a, l, u]) => `<tr><th scope="row">${esc(n)}</th><td>${esc(a)}</td><td><a href="${esc(u)}">${esc(l)}</a></td></tr>`).join('')}</tbody></table></div>
<p>The typeface is Archivo by Omnibus-Type, used under the SIL Open Font License.</p></div></section>`,
});

page({
  file: '404', title: 'Page not found', desc: 'This page does not exist.', cls: 'lost',
  main: `<section class="page-head"><div class="wrap"><h1>You've gone off the track</h1><p class="lead">There is no page at this address. Head back to <a href="index.html">the starting grid</a> or use the search at the top.</p></div></section>`,
});

// ---------- search index, sitemap ----------
const idx = [
  ...series.map((s) => [s.name, 'Championship', `${s.file}.html`, `${s.full}. ${s.short}`]),
  ...guides.map(([f, n, d]) => [n, 'Guide', `${f}.html`, d]),
  ...series.flatMap((s) => (s.drivers || []).map((d) => [d[1], `Driver, ${s.name}`, `${s.file}.html#driver-${d[0]}`, bare(d[4])])),
  ...series.flatMap((s) => s.cars.map((c) => [`${c[1]} ${c[2]}`, `Car, ${s.name}`, `${s.file}.html#car-${c[0]}`, bare(c[3])])),
  ...carManual.cars.map((c) => [c[1], 'Car manual', `car-manual.html#car-${c[0]}`, bare(c[3])]),
  ...[...carManual.basics, ...carManual.deeper].map((c) => [c[0], 'Car manual', `car-manual.html#${slug(c[0])}`, bare(c[1])]),
  ...circuits.map((c) => [c[1], 'Circuit', `circuits.html#${c[0]}`, bare(c[5])]),
  ...terms.map((t) => [t[0], 'Term', `terms.html#${slug(t[0])}`, bare(t[2])]),
  ...flags.map((f) => [`${f[0]} flag`, 'Flag', `race-weekend.html#flag-${slug(f[0])}`, f[2]]),
];
write('search.json', JSON.stringify(idx));
const all = ['index', ...series.map((s) => s.file), ...guides.map((g) => g[0]), 'sources'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((f) => `<url><loc>${SITE}${f === 'index' ? '' : f + '.html'}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${all.length + 1} pages and ${idx.length} search entries.`);
