// Race cars drawn from above. 1 unit = 1 cm, nose at the top, so every car on
// the site is to the same scale. Each shape is drawn as a right half and mirrored.
// (the halves overlap by a hair so no seam shows down the middle)
const both = (inner) => `<g transform="translate(-.5)">${inner}</g><g transform="translate(.5) scale(-1 1)">${inner}</g>`;
const clip = (id, d) => `<clipPath id="${id}"><path d="${d}"/><path d="${d}" transform="scale(-1 1)"/></clipPath>`;
const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const tyre = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#15171a"/><path d="M${x + w / 2} ${y + 8}v${h - 16}" stroke="#3a3f45" stroke-width="2"/>`;
const GLASS = '#1b2127', DARK = '#23282d';

let uid = 0;
const roundel = (y, num, r = 27) => `<circle cx="0" cy="${y}" r="${r}" fill="#fff"/><text x="0" y="${y + r * 0.37}" text-anchor="middle" font-family="Archivo Variable, Arial, sans-serif" font-weight="800" font-size="${r * 1.05}" fill="#14171a">${num}</text>`;

function openWheel({ base, stripe, num, L, indy }) {
  const id = 'c' + uid++;
  const pod = indy
    ? 'M0 6C9 6 12 22 14 62L22 160L26 208L58 222C72 228 76 250 76 290L74 372C70 398 40 412 28 436L16 486H0Z'
    : 'M0 8C8 8 11 22 12 62L19 158L25 206L62 214C76 218 79 240 77 272C74 330 48 384 30 428C21 454 15 490 13 522H0Z';
  const rear = L - 118;
  return `
  ${both(`
    <path d="M14 104L72 122M16 150L72 128M18 ${rear + 8}L62 ${rear + 34}M16 ${rear + 58}L62 ${rear + 40}" stroke="${DARK}" stroke-width="5"/>
    ${p(indy ? 'M22 214L84 246L86 404L60 424L20 430Z' : 'M22 206L82 236L82 418L46 440L18 440Z', DARK)}
    ${tyre(68, 88, indy ? 28 : 30, indy ? 68 : 72)}
    ${tyre(indy ? 62 : 59, rear, indy ? 37 : 39, 72)}
    ${p(indy ? 'M0 22L88 14L95 18V56L86 56L84 40L0 46Z' : 'M0 20C30 20 62 28 88 42L95 46V76H86L83 62C60 50 30 46 0 48Z', base)}
    ${p(indy ? 'M0 50L82 45V54L0 60Z' : 'M0 52C30 51 58 56 80 68L79 77C56 65 30 60 0 61Z', stripe)}
  `)}
  ${clip(id, pod)}
  ${both(p(pod, base))}
  <g clip-path="url(#${id})"><path d="M-9 0H9V${L}H-9Z" fill="${stripe}"/>${both(p('M50 200L90 200V420L62 420C74 340 70 270 50 200Z', stripe))}</g>
  ${indy
    ? `<ellipse cx="0" cy="216" rx="25" ry="42" fill="${GLASS}"/><path d="M-25 212C-22 160 22 160 25 212" fill="#5d6a75" opacity=".85"/><path d="M0 172V206" stroke="${DARK}" stroke-width="4"/>`
    : `<path d="M-19 192C-14 176 14 176 19 192L21 246C12 262-12 262-21 246Z" fill="${GLASS}"/>`}
  <circle cx="0" cy="${indy ? 228 : 226}" r="13" fill="${stripe}"/><path d="M-10 ${indy ? 222 : 220}A12 12 0 0 1 10 ${indy ? 222 : 220}" stroke="#14171a" stroke-width="5" fill="none"/>
  ${indy ? '' : `<path d="M0 180V206M-19 248C-25 206-12 190 0 190S25 206 19 248" stroke="${DARK}" stroke-width="6" fill="none"/>`}
  ${roundel(306, num, 24)}
  ${both(p(`M0 ${L - 40}H47V${L - 2}H0Z`, DARK) + p(`M0 ${L - 34}H43V${L - 16}H0Z`, base) + p(`M43 ${L - 46}H49V${L}H43Z`, stripe))}`;
}

function prototype({ base, stripe, num, L, gtp }) {
  const id = 'c' + uid++;
  const body = `M0 0C46 0 78 4 90 20C98 36 99 70 98 130C97 170 88 186 87 226L88 316C96 334 99 360 99 404L97 ${L - 26}L0 ${L - 18}Z`;
  return `
  ${both(tyre(74, 66, 27, 72) + tyre(72, L - 152, 29, 74))}
  ${clip(id, body)}
  ${both(p(body, base))}
  <g clip-path="url(#${id})">
    <path d="M-14 0H14V${L}H-14Z" fill="${stripe}"/>
    ${both(p(gtp ? `M99 210L52 330V${L}H99Z` : `M99 0H70L88 200V${L}H99Z`, stripe))}
    ${both(p('M36 44C54 40 60 60 58 98L52 156C46 164 40 160 36 150Z', DARK))}
    ${both(p('M50 290L80 300L78 390L54 398Z', 'rgba(0,0,0,.22)'))}
  </g>
  ${both(p('M74 12C86 16 92 26 93 44L82 40C80 28 78 20 70 14Z', '#fff'))}
  ${p('M0 158C30 158 45 178 46 214L42 292C30 322 12 332 0 332S-30 322-42 292L-46 214C-45 178-30 158 0 158Z', GLASS)}
  ${p('M0 214C22 214 34 218 36 224L32 292C22 314 10 320 0 320S-22 314-32 292L-36 224C-34 218-22 214 0 214Z', base)}
  ${roundel(262, num, 24)}
  <path d="M0 316V${L - 40}" stroke="${DARK}" stroke-width="6"/>
  ${both(p(`M0 ${L - 34}H93V${L - 4}H0Z`, DARK) + p(`M0 ${L - 28}H88V${L - 12}H0Z`, stripe) + p(`M90 ${L - 42}H96V${L}H90Z`, base))}`;
}

const patterns = {
  twin: (c, L) => both(p(`M10 0H32V${L}H10Z`, c)),
  centre: (c, L) => p(`M-30 0H30V${L}H-30Z`, c),
  sides: (c, L) => both(p(`M110 0H74L82 ${L * 0.45}L62 ${L}H110Z`, c)),
  slash: (c, L) => p(`M-110 150L110 20V76L-110 206ZM-110 ${L - 70}L110 ${L - 200}V${L - 90}L-110 ${L + 40}Z`, c),
  bands: (c, L) => p(`M-110 0H110V34H-110ZM-110 52H110V70H-110ZM-110 ${L - 110}H110V${L - 60}H-110Z`, c),
};
function gt({ base, stripe, num, L, wide = 0, longtail, wing = true, box, pat = 'twin' }) {
  const id = 'c' + uid++;
  const w = 94 + wide;
  const body = box
    ? `M0 4C50 4 78 8 88 22L${w} 60L${w - 4} 150V320L${w} 390L90 ${L - 14}C80 ${L - 6} 40 ${L - 4} 0 ${L - 4}Z`
    : `M0 4C44 4 74 14 ${w - 8} 44C${w} 66 ${w + 2} 104 ${w} 138C${w - 4} 160 ${w - 9} 176 ${w - 9} 200L${w - 8} ${L - 172}C${w} ${L - 150} ${w + 3} ${L - 120} ${w + 2} ${L - 88}L${w - 6} ${L - 22}C70 ${L - 8} 40 ${L - 8} 0 ${L - 8}Z`;
  const g = longtail ? 118 : box ? 164 : 150; // where the windscreen starts
  return `
  ${both(p(`M0 0H${w - 10}L${w - 2} 30H0Z`, DARK) + tyre(w - 22, 62, 25, 68) + tyre(w - 23, L - 142, 27, 70))}
  ${clip(id, body)}
  ${both(p(body, base))}
  <g clip-path="url(#${id})">
    ${patterns[pat](stripe, L)}
    ${box ? '' : both(p('M42 62L62 70L58 104L44 98Z', 'rgba(0,0,0,.35)'))}
    ${both(`<path d="M20 ${g - 8}L74 ${g + 6}" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`)}
  </g>
  ${both(p(`M${w - 26} 22C${w - 14} 30 ${w - 8} 42 ${w - 6} 58L${w - 20} 52C${w - 22} 40 ${w - 28} 32 ${w - 34} 26Z`, '#fff'))}
  ${both(p(`M${w - 12} ${g + 20}L${w + 10} ${g + 16}V${g + 30}L${w - 10} ${g + 32}Z`, stripe))}
  ${both(p(`M0 ${g}C34 ${g} 62 ${g + 6} 76 ${g + 16}L68 ${g + 56}C44 ${g + 48} 20 ${g + 46} 0 ${g + 46}Z`, GLASS))}
  ${both(p(`M79 ${g + 26}L72 ${g + 62}V${g + 142}L79 ${g + 162}Z`, GLASS))}
  ${both(p(`M0 ${g + 142}C24 ${g + 142} 46 ${g + 142} 66 ${g + 138}L72 ${g + 176}C46 ${g + 188} 22 ${g + 190} 0 ${g + 190}Z`, GLASS))}
  ${roundel(g + 95, num, 28)}
  ${wing
    ? both(p(`M30 ${L - 44}H40V${L - 20}H30Z`, DARK) + p(`M0 ${L - 28}H92V${L}H0Z`, DARK) + p(`M0 ${L - 23}H88V${L - 7}H0Z`, stripe))
    : both(p(`M0 ${L - 16}H88V${L - 2}H0Z`, DARK))}`;
}

const kinds = { f1: openWheel, indy: openWheel, hypercar: prototype, gtp: prototype, gt, gt1: gt, gt500: gt, dtm: gt, stock: gt };
const spec = {
  f1: { L: 540 }, indy: { L: 512, indy: true }, hypercar: { L: 500 }, gtp: { L: 510, gtp: true },
  gt: { L: 462 }, gt1: { L: 492, longtail: true, wide: 2, pat: 'centre' }, gt500: { L: 472, wide: 5, pat: 'slash' }, dtm: { L: 470, wide: 3, pat: 'bands' },
  stock: { L: 491, wing: false, box: true, wide: 4, pat: 'sides' },
};

// box: every car sits in the same 224 x 560 frame, so relative sizes stay true
export function car(kind, livery, { cls = '', title = '' } = {}) {
  const s = spec[kind];
  return `<svg class="car ${cls}" viewBox="-112 -8 224 560" ${title ? `role="img" aria-label="${title}"` : 'aria-hidden="true"'}>${kinds[kind]({ ...s, ...livery })}</svg>`;
}
// lying on its side with the nose to the right, for the painted headers
export function carSide(kind, livery) {
  const s = spec[kind];
  return `<svg class="car-side" viewBox="0 0 ${s.L + 8} 224" aria-hidden="true"><g transform="translate(${s.L + 4} 112) rotate(90)">${kinds[kind]({ ...s, ...livery })}</g></svg>`;
}
export const lengthOf = (kind) => spec[kind].L;
