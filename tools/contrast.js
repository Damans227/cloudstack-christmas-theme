// Flags visible text whose contrast against its real background is below WCAG AA.
// Usage: node tools/contrast.js [--dark]
const { chromium } = require('playwright')
const { URL, login } = require('./session')
const dark = process.argv.includes('--dark')
const pages = ['#/dashboard', '#/vm', '#/guestnetwork', '#/zone', '#/event', '#/computeoffering', '#/account']

const audit = () => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] === undefined ? 1 : v[3] } }
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4) }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 })
  const bgOf = (el) => {
    const layers = []
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor)
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break }
    }
    let base = { r: 255, g: 255, b: 255, a: 1 }
    for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base)
    return base
  }
  const out = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  while (walker.nextNode()) {
    const t = walker.currentNode; const el = t.parentElement
    if (!el || seen.has(el) || !t.textContent.trim()) continue
    seen.add(el)
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el)
    if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || +cs.opacity === 0 || r.bottom < 0 || r.top > innerHeight) continue
    if (el.closest('[aria-hidden="true"], .ant-select-selection-placeholder, input, textarea, .ant-btn[disabled], .ant-select-disabled, .ant-tabs-tab-disabled')) continue
    const fg = parse(cs.color); if (!fg) continue
    const bg = bgOf(el); const f = blend(fg, bg)
    const L1 = lum(f); const L2 = lum(bg)
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)
    const size = parseFloat(cs.fontSize); const bold = +cs.fontWeight >= 600
    const need = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5
    if (ratio < need) out.push(`${ratio.toFixed(2)} < ${need}  "${t.textContent.trim().slice(0, 40)}"  ${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 2).join('.')}  fg=${cs.color} bg=rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})`)
  }
  return out
}

;(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  const report = (name, rows) => { console.log(`\n== ${name}: ${rows.length} low-contrast`); rows.slice(0, 25).forEach(r => console.log('  ' + r)) }
  await login(p, { dark, onLogin: async () => report('login', await p.evaluate(audit)) })
  for (const pg of pages) { await p.goto(URL + pg); await p.waitForTimeout(3500); report(pg, await p.evaluate(audit)) }
  await b.close()
})()
