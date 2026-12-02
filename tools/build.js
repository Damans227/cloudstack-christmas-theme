// Builds dist/christmas.css and dist/theme.json with every asset inlined.
const fs = require('fs')
const path = require('path')
const { optimize } = require('svgo')
const { transform } = require('lightningcss')

const ROOT = path.join(__dirname, '..')
const LIMIT = 65535

const svgData = (name) => {
  const raw = fs.readFileSync(path.join(ROOT, 'art', name), 'utf8')
  const min = optimize(raw, {
    multipass: true,
    plugins: [{ name: 'preset-default', params: { overrides: { inlineStyles: false, minifyStyles: false, cleanupIds: false, removeUnknownsAndDefaults: false } } }]
  }).data
  // keep the svg readable inside a CSS url(): swap quotes and escape only what must be escaped
  const enc = min.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ')
  return 'data:image/svg+xml,' + enc
}

let css = fs.readFileSync(path.join(ROOT, 'src', 'theme.css'), 'utf8')
// each picture is stored once as a custom property and referenced everywhere it is used
const used = new Set()
css = css.replace(/url\("asset:([\w.-]+)"\)/g, (_, n) => { used.add(n); return `var(--xa-${n.replace('.svg', '')})` })
css = ':root{' + [...used].map(n => `--xa-${n.replace('.svg', '')}:url("${svgData(n)}");`).join('') + '}' + css
const { code } = transform({ filename: 'theme.css', code: Buffer.from(css), minify: true, targets: { chrome: 105 << 16 } })
const outCss = '/* CloudStack Christmas theme | https://github.com/damans227/cloudstack-christmas-theme | Apache-2.0 */' + code.toString()

const json = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'theme.json'), 'utf8'))
const walk = (o) => {
  for (const k of Object.keys(o)) {
    if (typeof o[k] === 'string') o[k] = o[k].replace(/asset:([\w.-]+)/g, (_, n) => {
      const raw = optimize(fs.readFileSync(path.join(ROOT, 'art', n), 'utf8'), { multipass: true, plugins: [{ name: 'preset-default', params: { overrides: { inlineStyles: false, minifyStyles: false } } }] }).data
      return 'data:image/svg+xml;base64,' + Buffer.from(raw).toString('base64')
    })
    else if (o[k] && typeof o[k] === 'object') walk(o[k])
  }
}
walk(json)
const outJson = JSON.stringify(json)

fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'dist', 'christmas.css'), outCss)
fs.writeFileSync(path.join(ROOT, 'dist', 'theme.json'), outJson)
const report = (n, s) => console.log(`${n}: ${s.length} bytes (${Math.round(s.length / LIMIT * 100)}% of the 64 KB limit)`)
report('christmas.css', outCss); report('theme.json', outJson)
if (outCss.length > LIMIT || outJson.length > LIMIT) { console.error('Over the CloudStack size limit'); process.exit(1) }
