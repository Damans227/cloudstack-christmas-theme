const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const files=process.argv.slice(3);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:500}});
const cells=files.map(f=>`<div style="text-align:center;font:12px sans-serif"><img style="height:${f.includes('garland')||f.includes('drift')?'60px':'110px'};background:${f.includes('white')?'#0f3d30':'transparent'}" src="data:image/svg+xml;base64,${fs.readFileSync(f).toString('base64')}"><br>${f}</div>`).join('');
await p.setContent(`<body style="margin:20px;background:#f4eddd;display:flex;flex-wrap:wrap;gap:30px;align-items:end">${cells}</body>`);
await p.waitForTimeout(300);await p.screenshot({path:process.argv[2],fullPage:true});await b.close();})();
