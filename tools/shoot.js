// Screenshots key screens of a CloudStack UI with the theme applied.
// CS_URL=http://host:8080/client/ node tools/shoot.js [outdir] [--dark]
const { chromium } = require('playwright')
const { URL, login } = require('./session')
const out = process.argv[2] || 'shots'
const dark = process.argv.includes('--dark')
const only = (process.env.ONLY || '').split(',').filter(Boolean)
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', e => errs.push(e.message))
  const snap = async (name, wait = 2500) => { if (only.length && !only.includes(name)) return; await p.waitForTimeout(wait); await p.screenshot({ path: `${out}/${name}${dark ? '-dark' : ''}.png` }) }
  await login(p, { dark, onLogin: () => snap('login', 1000) })
  await snap('dashboard', 4000)
  await p.goto(URL + '#/vm'); await snap('vm-list', 4000)
  await p.click('.ant-table-tbody a >> nth=0').catch(() => {}); await snap('vm-detail', 4000)
  await p.goto(URL + '#/vm'); await p.waitForTimeout(3000)
  await p.click('text=Add Instance').catch(() => {}); await snap('deploy', 5000)
  await p.goto(URL + '#/guestnetwork'); await p.waitForTimeout(3000)
  await p.click('text=Add Network').catch(() => {}); await snap('modal', 3000)
  await p.goto(URL + '#/nothing-here'); await snap('404', 2500)
  await p.goto(URL + '#/zone'); await snap('zones', 3500)
  await b.close()
  if (errs.length) console.log('page errors:', errs.slice(0, 5))
})()
