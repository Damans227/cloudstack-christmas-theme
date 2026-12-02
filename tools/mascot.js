// Error page illustrations with an original mascot: a small cloud in a Santa hat and scarf.
const fs = require('fs')
const path = require('path')
const P = require('./palette')
const OUT = path.join(__dirname, '..', 'art')
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">${body}</svg>`

// cloud body centred on (0,0), about 150 wide
const CLOUD = 'M-62 30C-84 30-92 6-78-8c-6-22 14-40 34-32 6-22 36-30 52-14 18-14 46-6 50 16 22-2 36 20 26 38 12 16 0 32-16 30Z'

function face (mood) {
  const eyes = {
    calm: '<ellipse cx="-16" cy="2" rx="4.2" ry="5.4" fill="#22302c"/><ellipse cx="16" cy="2" rx="4.2" ry="5.4" fill="#22302c"/><circle cx="-14.6" cy="0" r="1.5" fill="#fff"/><circle cx="17.4" cy="0" r="1.5" fill="#fff"/>',
    look: '<ellipse cx="-12" cy="0" rx="4.2" ry="5.4" fill="#22302c"/><ellipse cx="20" cy="0" rx="4.2" ry="5.4" fill="#22302c"/><circle cx="-10.4" cy="-2" r="1.5" fill="#fff"/><circle cx="21.6" cy="-2" r="1.5" fill="#fff"/>',
    dizzy: '<path d="M-21-3l10 10M-11-3l-10 10M11-3l10 10M21-3l-10 10" stroke="#22302c" stroke-width="3" stroke-linecap="round"/>'
  }[mood]
  const mouth = {
    calm: '<path d="M-7 14q7 7 14 0" fill="none" stroke="#22302c" stroke-width="2.6" stroke-linecap="round"/>',
    look: '<ellipse cx="4" cy="16" rx="4" ry="4.6" fill="#22302c"/>',
    dizzy: '<path d="M-9 17q4.5-5 9 0t9 0" fill="none" stroke="#22302c" stroke-width="2.6" stroke-linecap="round"/>'
  }[mood]
  return eyes + mouth + '<ellipse cx="-27" cy="12" rx="6" ry="3.6" fill="#f2a1a8" fill-opacity=".7"/><ellipse cx="29" cy="12" rx="6" ry="3.6" fill="#f2a1a8" fill-opacity=".7"/>'
}

function mascot (mood, tilt = 0) {
  return `<g transform="rotate(${tilt})">` +
    `<path d="${CLOUD}" fill="#fff" stroke="#cfdde6" stroke-width="2.5"/>` +
    '<path d="M-66 22c14 6 40 8 60 4" fill="none" stroke="#e3ecf1" stroke-width="6" stroke-linecap="round"/>' +
    face(mood) +
    // scarf
    `<path d="M-46 30c22 8 60 8 84-2l2 10c-26 10-62 10-88 2Z" fill="${P.berry500}"/>` +
    `<path d="M22 34l6 30 12-4-4-28Z" fill="${P.berry600}"/><path d="M26 54l12-4M24 46l12-4" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>` +
    // hat
    `<g transform="translate(-34 -76) rotate(-10)"><path d="M0 40C4 16 22 0 42 4c14 3 22 16 22 34-6-10-14-14-20-12 3 6 3 10 0 14Z" fill="${P.berry500}"/>` +
    `<path d="M42 4c14 3 22 16 22 34-6-10-14-14-20-12C44 18 44 10 42 4Z" fill="${P.berry700}" fill-opacity=".5"/>` +
    '<rect x="-6" y="36" width="58" height="14" rx="7" fill="#fff" stroke="#dfeaf0" stroke-width="2"/><circle cx="64" cy="40" r="8" fill="#fff" stroke="#dfeaf0" stroke-width="2"/></g>' +
    '</g>'
}

const ground = `<ellipse cx="128" cy="214" rx="96" ry="14" fill="#dfeaf0"/><path d="M36 214c20-10 50-12 92-10s72 2 92 10c-30 8-154 8-184 0Z" fill="#fff"/>`
const flakes = '<g fill="#cfdde6"><circle cx="30" cy="40" r="3"/><circle cx="222" cy="58" r="2.4"/><circle cx="58" cy="118" r="2"/><circle cx="206" cy="132" r="3"/><circle cx="110" cy="22" r="2"/><circle cx="174" cy="30" r="2.6"/></g>'

// 404: lost, holding a map, footprints fading into the snow
fs.writeFileSync(path.join(OUT, 'error-404.svg'), svg(
  flakes + ground +
  '<g fill="#cfdde6"><ellipse cx="60" cy="222" rx="5" ry="2.6"/><ellipse cx="78" cy="216" rx="5" ry="2.6" fill-opacity=".7"/><ellipse cx="94" cy="223" rx="5" ry="2.6" fill-opacity=".45"/></g>' +
  `<g transform="translate(124 132)">${mascot('look', -4)}</g>` +
  `<g transform="translate(164 150) rotate(10)"><path d="M0 0l18-6 18 6 18-6v38l-18 6-18-6-18 6Z" fill="${P.ivory}" stroke="${P.gold600}" stroke-width="2"/><path d="M18-6v38M36 0v38" stroke="${P.gold600}" stroke-width="1.5"/><path d="M6 24c8-12 18 0 26-10s14-4 16-12" fill="none" stroke="${P.berry500}" stroke-width="2" stroke-dasharray="3 3"/><path d="M44 8l4 4m0-4l-4 4" stroke="${P.berry600}" stroke-width="2"/></g>` +
  `<text x="186" y="74" font-family="Georgia,serif" font-size="38" font-weight="700" fill="${P.gold500}">?</text>`
))

// 403: holding the naughty-or-nice list with a padlock
fs.writeFileSync(path.join(OUT, 'error-403.svg'), svg(
  flakes + ground +
  `<g transform="translate(118 128)">${mascot('calm', 3)}</g>` +
  `<g transform="translate(150 118) rotate(8)"><rect x="0" y="0" width="56" height="78" rx="4" fill="${P.cream}" stroke="${P.gold600}" stroke-width="2"/>` +
  `<rect x="-4" y="-6" width="64" height="10" rx="5" fill="${P.ivory}" stroke="${P.gold600}" stroke-width="2"/><rect x="-4" y="74" width="64" height="10" rx="5" fill="${P.ivory}" stroke="${P.gold600}" stroke-width="2"/>` +
  `<g stroke="${P.pine600}" stroke-width="2.4" stroke-linecap="round"><path d="M10 14h36M10 24h28M10 34h32"/></g>` +
  `<g transform="translate(28 54)"><path d="M-8-4v-6a8 8 0 0 1 16 0v6" fill="none" stroke="${P.gold600}" stroke-width="3"/><rect x="-11" y="-5" width="22" height="18" rx="3" fill="${P.gold500}"/><circle cy="3" r="2.6" fill="${P.pine900}"/></g></g>`
))

// 500: tangled in a string of lights
{
  const cord = 'M40 176C70 120 110 210 140 150S200 100 216 170 150 220 110 190 60 140 96 110'
  let bulbs = ''
  const pts = [[58, 150, P.berry500], [92, 178, P.gold400], [126, 168, '#3fae7a'], [160, 118, P.berry400], [204, 140, P.gold400], [176, 196, P.berry500], [122, 196, '#3fae7a'], [74, 124, P.gold400]]
  pts.forEach(([x, y, c], i) => { bulbs += `<g transform="translate(${x} ${y}) rotate(${i * 47})"><rect x="-3" y="-9" width="6" height="5" rx="1" fill="${P.gold600}"/><ellipse cy="2" rx="5" ry="7" fill="${c}"/>${i === 4 ? '' : `<ellipse cx="-1.5" cy="0" rx="1.3" ry="2.2" fill="#fff" fill-opacity=".6"/>`}</g>` })
  fs.writeFileSync(path.join(OUT, 'error-500.svg'), svg(
    flakes + ground +
    `<g transform="translate(128 124)">${mascot('dizzy', -6)}</g>` +
    `<path d="${cord}" fill="none" stroke="${P.pine800}" stroke-width="2.6" stroke-linecap="round"/>` + bulbs +
    `<g transform="translate(204 140)" stroke="${P.gold500}" stroke-width="2.4" stroke-linecap="round"><path d="M10-6l8-6M12 4h10M8 12l6 8"/></g>` +
    '<path d="M168 66c4 6 4 10 0 12-4-2-4-6 0-12Z" fill="#8fc3e8"/>'
  ))
}
