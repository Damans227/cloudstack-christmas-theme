// Records a short walkthrough of the theme. CS_URL=http://host:8080/client/ node tools/record.js
const { chromium } = require('playwright')
const fs = require('fs')
const scrub = require('./scrub')
const URL = process.env.CS_URL
if (!URL) { console.error('Set CS_URL to the CloudStack UI address'); process.exit(1) }
;(async () => {
  fs.mkdirSync('rec', { recursive: true })
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: 'rec', size: { width: 1440, height: 900 } } })
  await ctx.addInitScript(scrub, (process.env.SCRUB_WORDS || '').split(',').filter(Boolean))
  const p = await ctx.newPage()
  const w = (ms) => p.waitForTimeout(ms)
  // smooth zoom on a point or an element, then back out
  const zoomTo = async (target, scale, hold) => {
    let x, y
    if (typeof target === 'string') {
      const r = await p.locator(target).first().boundingBox()
      x = r.x + r.width / 2; y = r.y + r.height / 2
    } else [x, y] = target
    await p.evaluate(([x, y, s]) => {
      const h = document.documentElement
      h.style.transition = 'transform 1.1s cubic-bezier(.45,0,.2,1)'
      h.style.transformOrigin = `${x}px ${y}px`
      h.style.transform = `scale(${s})`
    }, [x, y, scale])
    await w(1100 + hold)
    await p.evaluate(() => { document.documentElement.style.transform = 'scale(1)' })
    await w(1200)
    await p.evaluate(() => { const h = document.documentElement; h.style.transition = ''; h.style.transform = '' })
  }
  // hide popups with a style rule; removing them from the page breaks the UI
  const dismiss = () => p.addStyleTag({ content: '.ant-notification, .button-clear-notification { display: none !important; }' })

  // login page
  await p.goto(URL); await p.waitForSelector('#form_item_username'); await w(1200); await dismiss()
  await w(2500)
  await zoomTo([720, 40], 2.4, 2000)
  await zoomTo('.user-layout-container', 1.5, 1800)
  await zoomTo([230, 650], 2.2, 2200)
  await p.click('#form_item_username'); await p.keyboard.type(process.env.CS_USER || 'admin', { delay: 90 })
  await p.click('#form_item_password'); await p.keyboard.type(process.env.CS_PASS || 'password', { delay: 90 })
  await w(400); await p.click('.login-button')

  // dashboard
  await p.waitForSelector('.dashboard-card'); await dismiss(); await w(3000)
  await zoomTo([128, 34], 3, 7200)
  await zoomTo([800, 80], 2.2, 2500)
  await zoomTo('.dashboard-card >> nth=1', 1.7, 2600)
  await p.mouse.move(800, 500); await p.mouse.wheel(0, 380); await w(2200); await p.mouse.wheel(0, -380); await w(1200)

  // lists, details, forms
  await p.goto(URL + '#/vm'); await w(3500)
  await p.click('.ant-table-tbody a >> nth=0'); await w(3500)
  await p.goto(URL + '#/guestnetwork'); await w(3000)
  await p.click('text=Add Network'); await w(2000)
  await zoomTo('.ant-modal-header', 2, 1800)
  await p.keyboard.press('Escape'); await w(1000)
  await p.goto(URL + '#/this-page-does-not-exist'); await w(2000)
  await zoomTo('.exception img, img[src*="data:image"] >> nth=0', 1.8, 2000)

  // dark mode
  await p.goto(URL + '#/dashboard'); await p.waitForSelector('.dashboard-card'); await w(2000)
  await p.click('.handler-container button'); await w(1300)
  await p.locator('input[name="themeGroup"][value="dark"]').check({ force: true }); await w(1300)
  await p.click('.handler-container button').catch(() => {}); await w(4000)
  await zoomTo([128, 34], 2.6, 4200)
  await p.goto(URL + '#/vm'); await w(3500)
  const video = p.video(); await ctx.close(); await b.close()
  fs.renameSync(await video.path(), 'rec/walkthrough.webm')
  console.log('saved rec/walkthrough.webm')
})()
