// Shared login helper for the screenshot and contrast tools.
const URL = process.env.CS_URL
if (!URL) { console.error('Set CS_URL to the CloudStack UI address, for example http://my-cloud:8080/client/'); process.exit(1) }
async function login (p, { dark = false, onLogin } = {}) {
  await p.goto(URL); await p.waitForSelector('#form_item_username'); await p.waitForTimeout(2500)
  if (onLogin) await onLogin()
  await p.fill('#form_item_username', process.env.CS_USER || 'admin')
  await p.fill('#form_item_password', process.env.CS_PASS || 'password')
  await p.keyboard.press('Enter'); await p.waitForSelector('.dashboard-card', { timeout: 30000 })
  await p.reload(); await p.waitForSelector('.dashboard-card'); await p.waitForTimeout(1500)
  const isDark = await p.evaluate(() => document.body.classList.contains('dark-mode'))
  if (dark !== isDark) {
    await p.click('.handler-container button')
    await p.waitForTimeout(800)
    await p.locator(`input[name="themeGroup"][value="${dark ? 'dark' : 'light'}"]`).check({ force: true })
    await p.waitForTimeout(800)
    await p.click('.drawer .mask, .ant-drawer-mask, .handler-container button').catch(() => {})
    await p.waitForTimeout(800)
  }
}
module.exports = { URL, login }
