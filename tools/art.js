// Generates the theme's SVG art into art/. Deterministic, so rebuilds are stable.
const fs = require('fs')
const path = require('path')
const P = require('./palette')

const OUT = path.join(__dirname, '..', 'art')
fs.mkdirSync(OUT, { recursive: true })

let seed = 20261225
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
const r1 = (n) => Math.round(n)
const ri = (n) => Math.round(n)
const svg = (w, h, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${extra}>${body}</svg>`
const write = (name, s) => fs.writeFileSync(path.join(OUT, name), s)

// ---------- snow tiles ----------
function snowTile (size, count, rMin, rMax, opMin, opMax) {
  // flakes grouped into three brightness levels keeps the file small
  const groups = ['', '', '']
  for (let i = 0; i < count; i++) {
    const x = ri(rnd() * size); const y = ri(rnd() * size)
    const r = Math.round((rMin + rnd() * (rMax - rMin)) * 2) / 2
    const g = i % 3
    groups[g] += `<circle cx="${x}" cy="${y}" r="${r}"/>`
    // wrap flakes that cross the tile edge so the tile repeats seamlessly
    if (y < rMax) groups[g] += `<circle cx="${x}" cy="${y + size}" r="${r}"/>`
    if (y > size - rMax) groups[g] += `<circle cx="${x}" cy="${y - size}" r="${r}"/>`
  }
  const op = (k) => Math.round((opMin + (opMax - opMin) * k / 2) * 10) / 10
  return svg(size, size, `<g fill="#fff">${groups.map((c, k) => `<g fill-opacity="${op(k)}">${c}</g>`).join('')}</g>`)
}
write('snow-far.svg', snowTile(400, 46, 1, 2, 0.5, 0.9))
write('snow-mid.svg', snowTile(520, 26, 1.8, 3.2, 0.65, 1))
write('snow-near.svg', snowTile(700, 16, 3, 4.6, 0.7, 1))
write('frost-far.svg', snowTile(400, 30, 1.5, 2.6, 0.85, 1).replace('<g fill="#fff">', '<g fill="#fff" stroke="#9db6c4" stroke-width=".7">'))
write('frost-mid.svg', snowTile(520, 16, 2.4, 3.8, 0.9, 1).replace('<g fill="#fff">', '<g fill="#fff" stroke="#9db6c4" stroke-width=".7">'))

// ---------- star field ----------
{
  let c = ''
  for (let i = 0; i < 34; i++) {
    const x = ri(rnd() * 800); const y = ri(rnd() * 500)
    const r = Math.round((0.5 + rnd() * 0.9) * 2) / 2
    c += `<circle cx="${x}" cy="${y}" r="${r}" fill-opacity="${Math.round((0.25 + rnd() * 0.6) * 10) / 10}"/>`
  }
  // a few four-point sparkles
  const sparkle = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-6C.6-1 1-.6 6 0 1 .6.6 1 0 6-.6 1-1 .6-6 0-1-.6-.6-1 0-6Z"/>`
  c += sparkle(120, 80, 0.9) + sparkle(610, 140, 0.7) + sparkle(380, 40, 0.6) + sparkle(720, 330, 0.5) + sparkle(60, 300, 0.55)
  write('stars.svg', svg(800, 500, `<g fill="#fff6dc">${c}</g>`))
}

// ---------- tree builder ----------
function tree (cx, base, h, opt = {}) {
  const tiers = opt.tiers || 4
  const w = opt.w || h * 0.62
  const dark = opt.dark || P.pine800
  const mid = opt.mid || P.pine600
  const light = opt.light || P.pine500
  const snowy = opt.snow !== false
  const id = 't' + Math.floor(rnd() * 1e9).toString(36)
  const top = base - h
  let out = ''
  // trunk
  const tw = Math.max(4, w * 0.09)
  out += `<rect x="${r1(cx - tw / 2)}" y="${r1(base - h * 0.08)}" width="${r1(tw)}" height="${r1(h * 0.1)}" fill="#3b2a20"/>`
  const tierGeo = []
  for (let i = 0; i < tiers; i++) {
    const tFrac = i === 0 ? 0 : (i / tiers) * 0.78
    const bFrac = 0.34 + (i / (tiers - 1 || 1)) * (0.92 - 0.34)
    const yt = top + h * tFrac
    const yb = top + h * bFrac
    const hw = (w / 2) * (0.38 + 0.62 * bFrac)
    tierGeo.push({ yt, yb, hw })
  }
  // draw bottom tier first so upper tiers overlap it
  for (let i = tiers - 1; i >= 0; i--) {
    const { yt, yb, hw } = tierGeo[i]
    const bumps = 3 + i
    const bw = (hw * 2) / bumps
    const sag = Math.min(9, h * 0.028)
    let d = `M${r1(cx)},${r1(yt)} Q${r1(cx + hw * 0.32)},${r1(yt + (yb - yt) * 0.58)} ${r1(cx + hw)},${r1(yb)}`
    let edge = '' // scalloped bottom from right to left
    for (let b = 0; b < bumps; b++) {
      const x0 = cx + hw - b * bw; const x1 = x0 - bw
      edge += ` Q${r1((x0 + x1) / 2)},${r1(yb + sag)} ${r1(x1)},${r1(yb)}`
    }
    d += edge + ` Q${r1(cx - hw * 0.32)},${r1(yt + (yb - yt) * 0.58)} ${r1(cx)},${r1(yt)}Z`
    out += `<clipPath id="${id}${i}"><path d="${d}"/></clipPath>`
    out += `<g clip-path="url(#${id}${i})">`
    out += `<rect x="${r1(cx - hw - 2)}" y="${r1(yt - 2)}" width="${r1(hw * 2 + 4)}" height="${r1(yb - yt + sag + 4)}" fill="${mid}"/>`
    out += `<path d="M${r1(cx)},${r1(yt)} L${r1(cx + hw + 4)},${r1(yb + sag + 2)} L${r1(cx + hw * 0.05)},${r1(yb + sag + 2)}Z" fill="${dark}"/>`
    out += `<path d="M${r1(cx)},${r1(yt)} L${r1(cx - hw * 0.55)},${r1(yb + sag)} L${r1(cx - hw * 0.25)},${r1(yb + sag)}Z" fill="${light}" fill-opacity=".55"/>`
    if (snowy) {
      // snow resting on the branch tips, leaving a green rim below
      const lift = Math.max(2.5, (yb - yt) * 0.1)
      const depth = Math.max(3, (yb - yt) * 0.17)
      let s = `M${r1(cx + hw + 2)},${r1(yb - lift)}`
      for (let b = 0; b < bumps; b++) {
        const x0 = cx + hw - b * bw; const x1 = x0 - bw
        s += ` Q${r1((x0 + x1) / 2)},${r1(yb + sag - lift)} ${r1(x1)},${r1(yb - lift)}`
      }
      // wavy upper edge back to the right
      const waves = bumps * 2
      for (let k = 0; k <= waves; k++) {
        const x = cx - hw + (k / waves) * hw * 2
        const y = yb - lift - depth * (0.55 + 0.45 * Math.sin(k * 1.7 + i))
        s += ` L${r1(x)},${r1(y)}`
      }
      s += 'Z'
      out += `<path d="${s}" fill="${P.snow}"/>`
    }
    out += '</g>'
  }
  return { svg: out, tiers: tierGeo, top, w }
}

// ---------- decorated hero tree ----------
function heroTree (cx, base, h) {
  const t = tree(cx, base, h, { tiers: 5, w: h * 0.66, dark: P.pine900, mid: P.pine700, light: P.pine500 })
  let out = t.svg
  // gold bead garlands draped across tiers
  t.tiers.forEach((g, i) => {
    if (i === 0) return
    const y0 = g.yt + (g.yb - g.yt) * 0.42
    const hw = g.hw * 0.72
    const x0 = cx - hw; const x1 = cx + hw * 0.92
    const y1 = y0 + (g.yb - g.yt) * 0.22
    const midx = (x0 + x1) / 2; const midy = Math.max(y0, y1) + (g.yb - g.yt) * 0.22
    out += `<path d="M${r1(x0)},${r1(y0)} Q${r1(midx)},${r1(midy)} ${r1(x1)},${r1(y1)}" fill="none" stroke="${P.gold400}" stroke-width="1.6" stroke-dasharray="0.1 5" stroke-linecap="round" stroke-opacity=".95"/>`
  })
  // ornaments: one round-capped path per colour keeps the file small
  const colors = [P.berry500, P.gold500, P.berry600, P.cream, P.gold400]
  const orn = colors.map(() => ''); let shine = ''
  let k = 0
  t.tiers.forEach((g, i) => {
    const n = 2 + i
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n
      const x = ri(cx - g.hw * 0.78 + f * g.hw * 1.56)
      const y = ri(g.yb - 4 - rnd() * 8)
      orn[k++ % colors.length] += `M${x} ${y}h0`
      shine += `M${x - 2} ${y - 2}h0`
    }
  })
  out += orn.map((d, i) => `<path d="${d}" stroke="${colors[i]}" stroke-width="9" stroke-linecap="round"/>`).join('')
  out += `<path d="${shine}" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`
  // twinkling fairy lights, three groups that blink in turn
  const lights = ['', '', '']
  t.tiers.forEach((g, i) => {
    const n = 3 + i * 2
    for (let j = 0; j < n; j++) {
      const x = ri(cx - g.hw * 0.85 + rnd() * g.hw * 1.7)
      const y = ri(g.yt + (g.yb - g.yt) * (0.3 + rnd() * 0.55))
      lights[(j + i) % 3] += `M${x} ${y}h0`
    }
  })
  out += `<g stroke="#fff3c4" stroke-width="3" stroke-linecap="round" filter="url(#glow)">${lights.map((d, i) => `<path class="tw${i}" d="${d}"/>`).join('')}</g>`
  // star
  const sy = t.top - 4
  out += `<g transform="translate(${r1(cx)} ${r1(sy)})"><circle r="26" fill="url(#starGlow)" class="pulse"/>` +
    `<path d="M0,-15 4.4,-4.8 15.2,-4.6 6.6,2.2 9.6,12.6 0,6.6 -9.6,12.6 -6.6,2.2 -15.2,-4.6 -4.4,-4.8Z" fill="${P.gold400}" stroke="${P.gold600}" stroke-width="1"/>` +
    `<path d="M0,-15 4.4,-4.8 0,0Z M15.2,-4.6 6.6,2.2 0,0Z M9.6,12.6 0,6.6 0,0Z" fill="#fff" fill-opacity=".28"/></g>`
  return out
}

// ---------- gift box ----------
function gift (x, y, w, h, body, ribbon, opt = {}) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${body}"/>`
  o += `<rect x="${x + w * 0.62}" y="${y}" width="${w * 0.38}" height="${h}" rx="2" fill="#000" fill-opacity=".14"/>`
  o += `<rect x="${x - 3}" y="${y}" width="${w + 6}" height="${Math.max(5, h * 0.2)}" rx="2" fill="${body}"/>`
  o += `<rect x="${x - 3}" y="${y + Math.max(5, h * 0.2) - 2}" width="${w + 6}" height="2.5" fill="#000" fill-opacity=".18"/>`
  o += `<rect x="${x + w / 2 - 4}" y="${y}" width="8" height="${h}" fill="${ribbon}"/>`
  if (opt.bow) {
    const bx = x + w / 2; const by = y
    o += `<path d="M${bx},${by} C${bx - 22},${by - 20} ${bx - 26},${by + 2} ${bx},${by}Z M${bx},${by} C${bx + 22},${by - 20} ${bx + 26},${by + 2} ${bx},${by}Z" fill="${ribbon}" stroke="#000" stroke-opacity=".12"/>`
    o += `<path d="M${bx - 2},${by} l-8,14 M${bx + 2},${by} l8,14" stroke="${ribbon}" stroke-width="4" stroke-linecap="round"/>`
    o += `<circle cx="${bx}" cy="${by}" r="4" fill="${ribbon}"/>`
  }
  return o
}

// ---------- cabin ----------
function cabin (x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<rect x="62" y="-12" width="14" height="34" fill="#5a3527"/><rect x="59" y="-16" width="20" height="7" rx="2" fill="#fff"/>` +
    `<g class="smoke" fill="#fff" fill-opacity=".35"><circle cx="70" cy="-30" r="7"/><circle cx="78" cy="-46" r="9"/><circle cx="72" cy="-64" r="11"/></g>` +
    `<rect x="0" y="28" width="110" height="62" fill="#6e3f2c"/>` +
    `<g stroke="#4f2c1f" stroke-width="2"><path d="M0 42h110M0 56h110M0 70h110M0 84h110"/></g>` +
    `<path d="M-14 32 55 -14 124 32Z" fill="#3f2218"/>` +
    `<path d="M-18 34 55 -20 128 34 120 36 C100 26 90 40 70 30 C55 24 45 38 25 30 C10 26 0 38 -10 36Z" fill="#fff"/>` +
    `<rect class="win" x="14" y="48" width="24" height="22" rx="2" fill="${P.windowGlow}"/>` +
    `<path d="M26 48v22M14 59h24" stroke="#6e3f2c" stroke-width="2.5"/>` +
    `<rect x="62" y="50" width="26" height="40" rx="2" fill="#4a2a1d"/>` +
    `<circle cx="75" cy="64" r="8" fill="none" stroke="${P.pine500}" stroke-width="4"/><circle cx="75" cy="57" r="2.4" fill="${P.berry500}"/>` +
    `<path d="M-6 90h122" stroke="#fff" stroke-width="10" stroke-linecap="round"/>` +
    '</g>'
}

// ---------- snowman ----------
function snowman (x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">` +
    '<ellipse cx="0" cy="38" rx="30" ry="6" fill="#c8d9e3" fill-opacity=".6"/>' +
    '<circle cx="0" cy="18" r="22" fill="#fff"/><path d="M8 4a22 22 0 0 1 0 30" fill="none" stroke="#dfeaf0" stroke-width="6"/>' +
    '<circle cx="0" cy="-14" r="15" fill="#fff"/>' +
    `<path d="M-14 -4 Q0 4 14 -4 L15 1 Q0 9 -15 1Z" fill="${P.berry500}"/><path d="M8 0 l4 18 -7 -2Z" fill="${P.berry600}"/>` +
    '<circle cx="-5" cy="-17" r="1.8" fill="#1d1d1d"/><circle cx="5" cy="-17" r="1.8" fill="#1d1d1d"/>' +
    '<path d="M0-13 l12 3 -12 1Z" fill="#e07b2a"/>' +
    `<rect x="-11" y="-38" width="22" height="18" rx="2" fill="#1f2a2e"/><rect x="-16" y="-22" width="32" height="4" rx="2" fill="#1f2a2e"/><rect x="-11" y="-27" width="22" height="4" fill="${P.berry500}"/>` +
    '<circle cx="0" cy="12" r="2" fill="#1f2a2e"/><circle cx="0" cy="22" r="2" fill="#1f2a2e"/>' +
    '<path d="M-20 10 -40 -6 M-34 -1 -42 -2 M20 10 40 -4" stroke="#5a3527" stroke-width="2.5" stroke-linecap="round"/>' +
    '</g>'
}

// reusable tree symbols drawn at unit height 200 with base at y=0
function treeSymbols (prefix) {
  return `<symbol id="${prefix}f" overflow="visible">${tree(0, 0, 200, { tiers: 3, dark: '#2c4f57', mid: '#3a6068', light: '#4f7880' }).svg}</symbol>` +
    `<symbol id="${prefix}m" overflow="visible">${tree(0, 0, 200, { tiers: 4 }).svg}</symbol>` +
    `<symbol id="${prefix}n" overflow="visible">${tree(0, 0, 200, { tiers: 5, dark: P.pine900, mid: P.pine700, light: P.pine500 }).svg}</symbol>`
}
const use = (id, x, base, h) => `<use href="#${id}" transform="translate(${Math.round(x)} ${Math.round(base)}) scale(${Math.round(h) / 200})"/>`

// ---------- login scene ----------
{
  const W = 1600; const H = 520
  let s = '<defs>' +
    '<filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    `<radialGradient id="starGlow"><stop offset="0" stop-color="${P.gold300}" stop-opacity=".75"/><stop offset="1" stop-color="${P.gold300}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="winGlow"><stop offset="0" stop-color="${P.windowGlow}" stop-opacity=".55"/><stop offset="1" stop-color="${P.windowGlow}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fbac4"/><stop offset="1" stop-color="#6f8f9c"/></linearGradient>` +
    `<linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eff3"/><stop offset="1" stop-color="#c2d4dd"/></linearGradient>` +
    `<linearGradient id="hillNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3edf2"/></linearGradient>` +
    '<style>' +
    '.tw0{animation:tw 2.8s ease-in-out infinite}.tw1{animation:tw 3.6s ease-in-out .9s infinite}.tw2{animation:tw 3.1s ease-in-out 1.7s infinite}' +
    '@keyframes tw{0%,100%{opacity:1}50%{opacity:.25}}' +
    '.pulse{animation:pl 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes pl{0%,100%{opacity:.9;transform:scale(1)}50%{opacity:.55;transform:scale(.86)}}' +
    '.win{animation:fl 5s ease-in-out infinite}@keyframes fl{0%,100%{opacity:1}40%{opacity:.86}60%{opacity:.95}}' +
    '.smoke circle{animation:sm 7s ease-out infinite;transform-box:fill-box;transform-origin:center}.smoke circle:nth-child(2){animation-delay:2.3s}.smoke circle:nth-child(3){animation-delay:4.6s}' +
    '@keyframes sm{0%{opacity:0;transform:translate(0,14px) scale(.5)}30%{opacity:.6}100%{opacity:0;transform:translate(10px,-26px) scale(1.4)}}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}}' +
    '</style>' + treeSymbols('s') + '</defs>'

  // far hills with a distant tree line
  s += `<path d="M0 300 C180 250 330 262 520 292 C700 320 860 258 1060 266 C1260 274 1420 236 1600 258 V520 H0Z" fill="url(#hillFar)" fill-opacity=".55"/>`
  let far = ''
  for (let i = 0; i < 18; i++) {
    const x = rnd() * W
    const y = 285 + Math.sin(x / 210) * 14 + rnd() * 10
    const h = 26 + rnd() * 30
    far += use('sf', x, y, h)
  }
  s += `<g opacity=".7">${far}</g>`

  // mid hill
  s += `<path d="M0 372 C210 330 400 340 600 362 C820 386 980 330 1200 324 C1380 320 1500 340 1600 334 V520 H0Z" fill="url(#hillMid)"/>`
  let midTrees = ''
  const midSpots = [[80, 372, 120], [150, 366, 92], [420, 352, 84], [1110, 334, 100], [1180, 330, 72], [1480, 340, 118], [1545, 344, 86], [1020, 346, 66]]
  midSpots.forEach(([x, y, h]) => { midTrees += use('sm', x, y, h) })
  s += midTrees
  // cabin on the mid hill, right side
  s += '<ellipse cx="1290" cy="318" rx="46" ry="34" fill="url(#winGlow)" fill-opacity=".7"/>'
  s += cabin(1258, 248, 1.05)

  // near snowbank
  s += `<path d="M0 430 C160 404 300 412 470 428 C640 444 760 420 900 424 C1080 430 1220 410 1400 418 C1500 422 1560 430 1600 428 V520 H0Z" fill="url(#hillNear)"/>`

  // hero tree group (left)
  s += '<ellipse cx="262" cy="432" rx="150" ry="16" fill="#c8d9e3" fill-opacity=".6"/>'
  s += heroTree(262, 436, 330)
  // gifts stacked like a cloud stack
  s += gift(352, 398, 64, 36, P.berry600, P.gold400)
  s += gift(360, 368, 48, 30, P.pine600, P.cream)
  s += gift(370, 342, 30, 26, P.gold500, P.berry600, { bow: true })
  s += gift(150, 408, 50, 28, P.gold500, P.berry600, { bow: true })
  s += gift(110, 416, 34, 20, P.cream, P.pine600)

  // right foreground trees and snowman
  s += use('sn', 1450, 458, 190)
  s += use('sn', 1540, 470, 140)
  s += snowman(1335, 412, 1.25)

  // front lip of snow
  s += `<path d="M0 486 C200 470 380 478 560 490 C760 502 980 478 1180 484 C1380 490 1500 478 1600 482 V520 H0Z" fill="#fff"/>`
  write('login-scene.svg', svg(W, H, s, 'preserveAspectRatio="xMidYMax slice"'))
}

module.exports = { tree, gift, snowman, cabin, heroTree, svg, P }

// ---------- garland with lights (repeat-x tile) ----------
{
  const W = 256; const H = 50
  const cols = [P.pine800, P.pine700, P.pine600, P.pine500]
  const segs = cols.map(() => '')
  const pt = (t) => { const x = t * W; const y = 4 + Math.sin(t * Math.PI) * 20; return [x, y] }
  for (let i = 0; i <= 150; i++) {
    const t = i / 150; const [x, y] = pt(t)
    const a = rnd() * Math.PI * 2; const len = 6 + rnd() * 5
    segs[i % 4] += `M${ri(x)} ${ri(y)}l${ri(Math.cos(a) * len)} ${ri(Math.sin(a) * len * 0.7)}`
  }
  const needles = segs.map((d, i) => `<path d="${d}" stroke="${cols[i]}"/>`).join('')
  const bulbColors = [P.berry500, P.gold400, '#3fae7a', P.cream, P.berry400]
  let bulbs = ''
  const n = 5
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n; const [x, y] = pt(t)
    const c = bulbColors[i % bulbColors.length]
    bulbs += `<g transform="translate(${r1(x)} ${r1(y + 4)})"><path d="M0-4v6" stroke="#1d2b26" stroke-width="1.4"/><rect x="-2.6" y="1" width="5.2" height="4" rx="1" fill="${P.gold600}"/>` +
      `<circle class="b${i % 3}" cy="11" r="9" fill="${c}" fill-opacity=".28"/><ellipse class="c${i % 3}" cy="11" rx="4.2" ry="6" fill="${c}"/><ellipse cx="-1.4" cy="9" rx="1.2" ry="2" fill="#fff" fill-opacity=".6"/></g>`
  }
  const st = '<style>.b0,.c0{animation:k 3s ease-in-out infinite}.b1,.c1{animation:k 3s ease-in-out 1s infinite}.b2,.c2{animation:k 3s ease-in-out 2s infinite}.b0,.b1,.b2{animation-name:g}' +
    '@keyframes k{0%,100%{opacity:1}50%{opacity:.55}}@keyframes g{0%,100%{opacity:1}50%{opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>'
  write('garland.svg', svg(W, H, `${st}<g stroke-width="2.4" stroke-linecap="round" fill="none">${needles}</g>${bulbs}`))
}

// ---------- holly sprig ----------
write('holly.svg', svg(64, 48,
  `<path d="M32 30C26 22 14 22 6 26c4 2 3 6 0 8 6 0 8 4 7 8 4-4 8-3 10 0 0-5 4-7 9-12Z" fill="${P.pine600}"/>` +
  `<path d="M32 30C36 20 48 16 58 18c-3 3-1 6 2 7-6 2-7 6-5 10-5-3-8-1-10 2-1-5-6-6-13-7Z" fill="${P.pine500}"/>` +
  `<path d="M32 30 10 31M32 30l22-7" stroke="${P.pine800}" stroke-width="1" fill="none" stroke-opacity=".6"/>` +
  `<circle cx="30" cy="31" r="5" fill="${P.berry500}"/><circle cx="37" cy="33" r="4.4" fill="${P.berry600}"/><circle cx="33" cy="26" r="4.2" fill="${P.berry400}"/>` +
  '<circle cx="28.6" cy="29.4" r="1.4" fill="#fff" fill-opacity=".6"/><circle cx="31.8" cy="24.6" r="1.2" fill="#fff" fill-opacity=".6"/>'))

// ---------- santa hat ----------
write('hat.svg', svg(64, 56,
  `<path d="M8 40C10 20 24 6 40 8c10 1 16 10 18 22-4-6-9-9-14-8 2 6 2 12 0 18Z" fill="${P.berry500}"/>` +
  `<path d="M40 8c10 1 16 10 18 22-4-6-9-9-14-8C42 16 41 12 40 8Z" fill="${P.berry700}" fill-opacity=".55"/>` +
  `<path d="M22 22c4-6 10-10 16-11" stroke="#fff" stroke-opacity=".22" stroke-width="3" fill="none" stroke-linecap="round"/>` +
  '<rect x="2" y="38" width="48" height="13" rx="6.5" fill="#fff"/><rect x="2" y="44" width="48" height="7" rx="3.5" fill="#dfeaf0"/>' +
  '<circle cx="57" cy="32" r="6.5" fill="#fff"/><circle cx="59" cy="34" r="3" fill="#dfeaf0"/>'))

// ---------- snowflake ----------
{
  let arm = 'M0 0V-20M0-7l-5-5M0-7l5-5M0-14l-4-4M0-14l4-4'
  let d = ''
  for (let i = 0; i < 6; i++) d += `<path d="${arm}" transform="rotate(${i * 60})"/>`
  write('snowflake.svg', svg(48, 48, `<g transform="translate(24 24)" fill="none" stroke="#c9a24a" stroke-width="2.6" stroke-linecap="round">${d}<circle r="3" fill="#c9a24a" stroke="none"/></g>`))
  write('snowflake-white.svg', svg(96, 96, `<g transform="translate(30 34) scale(.55)" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="2.4" stroke-linecap="round">${d}</g><g transform="translate(76 78) scale(.32)" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2.4" stroke-linecap="round">${d}</g>`))
}

// ---------- ribbon bow ----------
write('bow.svg', svg(120, 70,
  `<path d="M60 30C40 4 8 2 10 22c2 16 30 16 50 8Z" fill="${P.berry500}"/><path d="M60 30C80 4 112 2 110 22c-2 16-30 16-50 8Z" fill="${P.berry500}"/>` +
  `<path d="M60 30C44 14 22 10 18 20c8-4 24 0 42 10Z M60 30c16-16 38-20 42-10-8-4-24 0-42 10Z" fill="${P.berry700}" fill-opacity=".5"/>` +
  `<path d="M54 32 36 66l10-3 6 7 8-36Z M66 32l18 34-10-3-6 7-8-36Z" fill="${P.berry600}"/>` +
  `<rect x="50" y="22" width="20" height="18" rx="7" fill="${P.berry600}"/><rect x="54" y="25" width="7" height="5" rx="2.5" fill="#fff" fill-opacity=".25"/>`))

// ---------- snow drift cap (repeat-x) ----------
write('drift.svg', svg(120, 16,
  '<path d="M0 6C10 0 20 2 28 5s14 0 22-3 20 2 26 5 16 1 24-2 16-1 20 1V16H0Z" fill="#fff"/>' +
  '<path d="M0 12c14-3 26 0 40 0s28-4 44-2 24 2 36-1v7H0Z" fill="#e9f1f5"/>', 'preserveAspectRatio="none"'))

// ---------- small gift for empty states ----------
write('gift.svg', svg(96, 90, gift(14, 34, 68, 50, P.berry500, P.gold400, { bow: true }).replace(/(\d+)\.(\d{2,})/g, (m) => r1(+m))))

// ---------- logo panel frame: snow on top, holly, twinkling sparkles ----------
{
  const W = 256; const H = 64
  const sp = (x, y, s, cls) => `<path class="${cls}" transform="translate(${x} ${y}) scale(${s})" d="M0-6C.6-1 1-.6 6 0 1 .6.6 1 0 6-.6 1-1 .6-6 0-1-.6-.6-1 0-6Z"/>`
  const holly = `<g transform="translate(226 30) scale(.46)">` +
    `<path d="M32 30C26 22 14 22 6 26c4 2 3 6 0 8 6 0 8 4 7 8 4-4 8-3 10 0 0-5 4-7 9-12Z" fill="${P.pine600}"/>` +
    `<path d="M32 30C36 20 48 16 58 18c-3 3-1 6 2 7-6 2-7 6-5 10-5-3-8-1-10 2-1-5-6-6-13-7Z" fill="${P.pine500}"/>` +
    `<circle cx="30" cy="31" r="5" fill="${P.berry500}"/><circle cx="37" cy="33" r="4.4" fill="${P.berry600}"/><circle cx="33" cy="26" r="4.2" fill="${P.berry400}"/>` +
    '<circle cx="28.6" cy="29.4" r="1.4" fill="#fff" fill-opacity=".6"/></g>'
  // a deeper, lumpy drift with a thin shadow line so it reads on a light panel
  let top = 'M0 0H256V7'; let shade = ''
  const lumps = [[244, 9], [228, 6], [212, 10], [194, 7], [176, 9], [158, 6], [140, 10], [120, 7], [102, 9], [84, 6], [64, 10], [44, 7], [26, 9], [10, 6], [0, 8]]
  let prev = [256, 9]
  lumps.forEach(([x, y]) => { top += `Q${(prev[0] + x) / 2} ${Math.max(prev[1], y) + 4} ${x} ${y}`; prev = [x, y] })
  top += 'Z'
  const drift = `<path d="${top}" fill="#d4e1e9" transform="translate(0 2)"/><path d="${top}" fill="#fff"/>`
  const st = '<style>.s0{animation:t 2.6s ease-in-out infinite}.s1{animation:t 3.4s ease-in-out .8s infinite}.s2{animation:t 3s ease-in-out 1.6s infinite}' +
    '@keyframes t{0%,100%{opacity:.15;transform-box:fill-box;transform-origin:center}50%{opacity:1}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>'
  write('logo-frame.svg', svg(W, H, st + drift + holly + `<g fill="${P.gold500}">${sp(14, 34, 1, 's0')}${sp(24, 50, .6, 's2')}${sp(244, 24, .6, 's1')}</g>`))
}

// ---------- crystal snowflakes (repeat tile) ----------
{
  const S = 600
  // one six-armed crystal, outlined so it reads on light and dark backgrounds
  const arm = 'M0 0V-15M0-6l-4.6-4.6M0-6l4.6-4.6M0-10.6l-3-3M0-10.6l3-3'
  let arms = ''
  for (let i = 0; i < 6; i++) arms += `<path d="${arm}" transform="rotate(${i * 60})"/>`
  const sym = `<symbol id="f" overflow="visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#6f93aa" stroke-opacity=".75" stroke-width="2.8">${arms}</g><g stroke="#fff" stroke-width="1.4">${arms}</g></g><circle r="2" fill="#fff" stroke="#7f9fb4" stroke-opacity=".6" stroke-width=".8"/></symbol>`
  let uses = ''
  // even spread: one flake per cell of a 3x3 grid, jittered
  for (let i = 0; i < 6; i++) {
    const x = ri((i % 3) * 200 + 30 + rnd() * 140); const y = ri(Math.floor(i / 3) * 300 + 20 + rnd() * 260)
    const s = Math.round((0.7 + rnd() * 0.5) * 100) / 100
    const rot = ri(rnd() * 60)
    const u = (yy) => `<use href="#f" transform="translate(${x} ${yy}) rotate(${rot}) scale(${s})"/>`
    uses += u(y)
    if (y < 22) uses += u(y + S)
    if (y > S - 22) uses += u(y - S)
  }
  write('flakes.svg', svg(S, S, `<defs>${sym}</defs>${uses}`))
}

// ---------- sparkle that flashes at the end of the logo shine ----------
write('sparkle.svg', svg(40, 40, `<path d="M20 0C21.5 13 27 18.5 40 20 27 21.5 21.5 27 20 40 18.5 27 13 21.5 0 20 13 18.5 18.5 13 20 0Z" fill="${P.gold400}"/><path d="M20 8C20.8 16 24 19.2 32 20 24 20.8 20.8 24 20 32 19.2 24 16 20.8 8 20 16 19.2 19.2 16 20 8Z" fill="#fff8e1"/>`))
