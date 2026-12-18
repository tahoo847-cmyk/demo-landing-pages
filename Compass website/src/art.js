// Illustrated placeholder scenes. Each is drawn as SVG so the page works without photography;
// swap any [data-art] element for a <picture> once licensed images are supplied.
const svg = (vb, body) => `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
const grad = (id, stops, v = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const waves = (y0, n, w, col, op) => Array.from({ length: n }, (_, i) => {
  const y = y0 + i ** 1.7 * 2.2, x = (i * 271) % w, l = 30 + i * 9;
  return `<path d="M${x} ${y} q${l / 2} -${1 + i * .1} ${l} 0 M${(x + w / 2) % w} ${y + 4} q${l / 3} -1 ${l * .7} 0" stroke="${col}" stroke-opacity="${(op + i * .01).toFixed(2)}" fill="none"/>`;
}).join('');
const yacht = (x, y, s, c = '#f2f4f3') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 L230 0 L214 26 L22 30Z" fill="${c}"/><path d="M22 30 L214 26 L230 0 L238 0 L220 30Z" fill="#9fb0bb"/><path d="M40 0 L66 -28 L178 -28 L196 0Z" fill="#e2e8eb"/><path d="M76 -40 L160 -40 L170 -28 L70 -28Z" fill="#d3dce1"/><path d="M76 -20 L170 -20 L176 -10 L70 -10Z" fill="#203a50"/></g>`;

export const ART = {
  portrait: () => svg('0 0 800 1000', `<defs>${grad('pg', [[0, '#1f4a6a'], [1, '#0a2034']])}${grad('pl', [[0, '#e7bfae', .55], [1, '#e7bfae', 0]], false)}</defs>
    <rect width="800" height="1000" fill="url(#pg)"/><rect width="800" height="1000" fill="url(#pl)"/>
    <rect x="0" y="640" width="800" height="360" fill="#0b2236"/>
    <circle cx="400" cy="420" r="110" fill="#2c5675"/><path d="M180 1000 C190 760 290 600 400 600 C510 600 610 760 620 1000Z" fill="#2c5675"/>
    <path d="M330 640 L400 760 L470 640" fill="none" stroke="#e8eef1" stroke-width="6"/>`),
  deck: () => svg('0 0 600 600', `<defs>${grad('dk', [[0, '#c39a74'], [1, '#6e4a30']])}</defs><rect width="600" height="600" fill="url(#dk)"/>
    ${Array.from({ length: 14 }, (_, i) => `<line x1="${i * 46}" y1="0" x2="${i * 46 - 120}" y2="600" stroke="#4d321f" stroke-opacity=".5" stroke-width="2"/>`).join('')}
    <path d="M60 520 Q300 330 560 120" stroke="#e8eef1" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="430" cy="230" r="22" fill="#e8eef1"/><circle cx="430" cy="230" r="9" fill="#9fb0bb"/>`),
  travel: () => svg('0 0 800 1000', `<defs>${grad('tg', [[0, '#7fb7cf'], [.55, '#e9d8c6'], [1, '#f5e9dc']])}${grad('ts', [[0, '#2f8fa3'], [1, '#0f4b63']])}</defs>
    <rect width="800" height="1000" fill="url(#tg)"/><circle cx="560" cy="420" r="70" fill="#fff6ec" opacity=".9"/>
    <path d="M0 520 C160 470 300 500 420 512 C560 524 680 470 800 480 L800 560 L0 560Z" fill="#7d93a3" opacity=".5"/>
    <rect y="540" width="800" height="460" fill="url(#ts)"/>${waves(560, 18, 800, '#d9f0f5', .2)}
    <g fill="#1d3a2b"><path d="M90 1000 C100 820 120 700 150 600" stroke="#3d2a1c" stroke-width="10" fill="none"/>
    <path d="M150 600 C100 580 40 600 10 640 C70 610 120 612 150 606Z M150 600 C190 560 260 560 300 590 C240 580 190 590 150 604Z M150 600 C120 540 140 490 180 470 C160 520 160 560 152 600Z M150 600 C110 560 60 520 30 530 C80 540 120 570 148 604Z"/></g>
    <g transform="translate(380 830)"><rect x="-120" y="0" width="300" height="16" fill="#f2f4f3"/><rect x="-100" y="16" width="10" height="80" fill="#c9b49c"/><rect x="150" y="16" width="10" height="80" fill="#c9b49c"/><rect x="-80" y="-120" width="220" height="120" fill="#f5efe6"/><path d="M-110 -120 L30 -190 L170 -120Z" fill="#c9b49c"/><rect x="-50" y="-90" width="50" height="60" fill="#2b5876"/><rect x="40" y="-90" width="70" height="60" fill="#2b5876"/></g>`),
  marine: () => svg('0 0 1100 760', `<defs>${grad('mg', [[0, '#a7c7d8'], [.6, '#e6e6e0']])}${grad('ms', [[0, '#2b6a86'], [1, '#082a3e']])}</defs>
    <rect width="1100" height="760" fill="url(#mg)"/><path d="M0 380 C200 350 320 372 500 366 C700 360 860 330 1100 350 L1100 400 L0 400Z" fill="#8ea6b4" opacity=".55"/>
    <rect y="396" width="1100" height="364" fill="url(#ms)"/>${waves(410, 22, 1100, '#d6edf4', .18)}
    <path d="M120 600 C380 560 560 540 760 520" stroke="#f2f4f3" stroke-opacity=".7" stroke-width="4" fill="none"/>
    <path d="M140 620 C380 590 560 570 760 540" stroke="#f2f4f3" stroke-opacity=".35" stroke-width="2" fill="none"/>
    <g transform="translate(700 470)"><path d="M0 40 L260 40 L236 62 L28 66Z" fill="#f2f4f3"/><path d="M40 40 L80 6 L200 6 L222 40Z" fill="#dfe6ea"/><path d="M90 12 L196 12 L206 26 L84 26Z" fill="#1b3448"/>
    <line x1="60" y1="66" x2="46" y2="100" stroke="#e8eef1" stroke-width="5"/><line x1="210" y1="64" x2="224" y2="100" stroke="#e8eef1" stroke-width="5"/><rect x="30" y="98" width="210" height="5" rx="2" fill="#e8eef1"/></g>
    ${yacht(150, 380, .45, '#e8eef1')}`),
  air: () => svg('0 0 1100 620', `<defs>${grad('ag', [[0, '#3f79a3'], [.7, '#b9d6e3'], [1, '#f2e6da']])}</defs>
    <rect width="1100" height="620" fill="url(#ag)"/>
    <g fill="#fff" opacity=".85"><ellipse cx="180" cy="470" rx="260" ry="46"/><ellipse cx="900" cy="500" rx="320" ry="52"/><ellipse cx="560" cy="560" rx="420" ry="60"/></g>
    <g fill="#fff" opacity=".5"><ellipse cx="760" cy="150" rx="200" ry="22"/><ellipse cx="240" cy="120" rx="160" ry="18"/></g>
    <g transform="translate(560 280)"><ellipse rx="150" ry="26" fill="#f2f4f3"/><path d="M-60 -18 Q0 -46 70 -18Z" fill="#1b3448"/><rect x="-300" y="-6" width="600" height="10" rx="5" fill="#dfe6ea"/>
    ${[-270, -140, 140, 270].map(x => `<rect x="${x - 4}" y="-26" width="8" height="22" fill="#9fb0bb"/><ellipse cx="${x}" cy="-28" rx="46" ry="5" fill="#081726" opacity=".55"/>`).join('')}
    <path d="M150 0 L190 -40 L200 -40 L176 6Z" fill="#dfe6ea"/></g>`),
  haze: () => svg('0 0 1600 900', `<defs>${grad('hz', [[0, '#050f1a'], [.6, '#123049'], [1, '#050f1a']])}</defs><rect width="1600" height="900" fill="url(#hz)"/>
    <path d="M0 560 C300 520 600 548 900 536 C1200 524 1400 540 1600 530" stroke="#8fc9c4" stroke-opacity=".25" fill="none"/>${waves(580, 20, 1600, '#8fc9c4', .06)}`),
  charter: () => svg('0 0 1600 1000', `<defs>${grad('cg', [[0, '#14324a'], [.55, '#8b7f86'], [1, '#e2b9a3']])}${grad('cs', [[0, '#3c5d73'], [1, '#071b2a']])}</defs>
    <rect width="1600" height="1000" fill="url(#cg)"/><circle cx="420" cy="560" r="60" fill="#ffe5d0" opacity=".85"/>
    <rect y="580" width="1600" height="420" fill="url(#cs)"/>${waves(600, 22, 1600, '#f1d8c8', .15)}
    <g transform="translate(560 470)"><path d="M0 110 L820 110 L780 160 L50 168Z" fill="#f2f4f3"/><path d="M50 168 L780 160 L820 110 L840 110 L790 168Z" fill="#9fb0bb"/>
    <path d="M80 110 L140 40 L700 40 L740 110Z" fill="#e6ecef"/><path d="M160 54 L690 54 L708 80 L146 80Z" fill="#1b3448"/><path d="M220 40 L270 -10 L600 -10 L640 40Z" fill="#dbe3e7"/><path d="M290 0 L590 0 L604 22 L278 22Z" fill="#1b3448"/><rect x="420" y="-60" width="10" height="50" fill="#dbe3e7"/></g>`),
  pipeline: () => svg('0 0 1600 1000', `<defs>${grad('pg2', [[0, '#c9d8e0'], [.55, '#eef0ec']])}${grad('ps', [[0, '#2f6f8a'], [1, '#08283b']])}</defs>
    <rect width="1600" height="1000" fill="url(#pg2)"/><rect y="560" width="1600" height="440" fill="url(#ps)"/>${waves(580, 22, 1600, '#e3f2f6', .18)}
    <path d="M0 820 C400 760 800 700 1150 640" stroke="#fff" stroke-opacity=".7" stroke-width="6" fill="none"/>
    <g transform="translate(1040 520)"><path d="M0 60 L380 60 L344 92 L40 98Z" fill="#f2f4f3"/><path d="M60 60 L120 14 L300 14 L330 60Z" fill="#dfe6ea"/><path d="M134 22 L296 22 L310 42 L122 42Z" fill="#1b3448"/>
    <line x1="80" y1="98" x2="62" y2="150" stroke="#e8eef1" stroke-width="7"/><line x1="310" y1="96" x2="330" y2="150" stroke="#e8eef1" stroke-width="7"/><rect x="40" y="148" width="320" height="7" fill="#e8eef1"/></g>`),
  bookings: () => svg('0 0 1600 1000', `<defs>${grad('bg', [[0, '#e9e4d8'], [1, '#d6cfbf']])}</defs><rect width="1600" height="1000" fill="url(#bg)"/>
    <g stroke="#c4bba8">${Array.from({ length: 21 }, (_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="1000"/>`).join('')}${Array.from({ length: 13 }, (_, i) => `<line x1="0" y1="${i * 80}" x2="1600" y2="${i * 80}"/>`).join('')}</g>
    <path d="M140 820 C420 760 520 520 800 540 S1180 360 1460 220" fill="none" stroke="#e0492f" stroke-width="6"/>
    ${[[140, 820], [520, 600], [800, 540], [1130, 420], [1460, 220]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#081726"/><circle cx="${x}" cy="${y}" r="6" fill="#e9e4d8"/>`).join('')}
    <g transform="translate(1180 640)"><circle r="150" fill="none" stroke="#081726" stroke-width="3"/><circle r="110" fill="none" stroke="#081726" stroke-dasharray="3 10"/><path d="M0 -130 L18 0 L0 18 L-18 0Z" fill="#e0492f"/><path d="M0 130 L18 0 L0 -18 L-18 0Z" fill="#081726"/></g>`),
  night: () => svg('0 0 1600 1000', `<defs>${grad('ng', [[0, '#030a12'], [.55, '#0b2236'], [.72, '#2b4f69'], [1, '#050f1a']])}</defs><rect width="1600" height="1000" fill="url(#ng)"/>
    ${Array.from({ length: 140 }, (_, i) => `<circle cx="${(i * 173) % 1600}" cy="${(i * 97) % 640}" r="${i % 7 ? .9 : 1.8}" fill="#f2f4f3" opacity="${(.25 + (i % 6) / 10).toFixed(2)}"/>`).join('')}
    <rect y="700" width="1600" height="300" fill="#061524"/><path d="M0 700 L1600 700" stroke="#8fc9c4" stroke-opacity=".35"/>
    ${waves(714, 22, 1600, '#9cc4d6', .08)}
    <g transform="translate(1180 690)"><rect x="-4" y="-70" width="8" height="70" fill="#d6dee3"/><circle cy="-76" r="6" fill="#fff1c9"/><path d="M0 -76 L-900 -150 L-900 -10Z" fill="#fff1c9" opacity=".06"/></g>`)
};

export function paintArt(root = document) {
  root.querySelectorAll('[data-art]').forEach(el => { const f = ART[el.dataset.art]; if (f && !el.firstChild) el.innerHTML = f(); });
}
