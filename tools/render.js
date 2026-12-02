// render an svg over a background to png for review: node tools/render.js art/x.svg out.png [w] [h] [bg]
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const [f,o,w='1600',h='520',bg='linear-gradient(#06141c,#0f3340)']=process.argv.slice(2);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
const data='data:image/svg+xml;base64,'+fs.readFileSync(f).toString('base64');
await p.setContent(`<body style="margin:0;background:${bg}"><img src="${data}" style="width:${w}px;height:${h}px;display:block"></body>`);
await p.waitForTimeout(300);await p.screenshot({path:o});await b.close();})();
