// Runs inside the page before screenshots or recording.
// Swaps private IPs and any words listed in SCRUB_WORDS (comma separated) for neutral text.
module.exports = (words) => {
  const rules = [[/\b10\.(\d+)\.(\d+)\.(\d+)\b/g, '192.168.$2.$3']]
  ;(words || []).forEach(w => rules.push([new RegExp(w + '[\\w-]*', 'gi'), 'demo']))
  const fix = (node) => {
    if (node.nodeType === 3) {
      let t = node.nodeValue; const o = t
      for (const [re, to] of rules) t = t.replace(re, to)
      if (t !== o) node.nodeValue = t
    } else if (node.childNodes) node.childNodes.forEach(fix)
  }
  const start = () => {
    fix(document.body)
    new MutationObserver(ms => ms.forEach(m => { m.addedNodes.forEach(fix); if (m.type === 'characterData') fix(m.target) }))
      .observe(document.body, { childList: true, subtree: true, characterData: true })
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start)
}
