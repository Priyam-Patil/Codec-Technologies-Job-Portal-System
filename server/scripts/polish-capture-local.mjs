import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const browser = await chromium.launch({ channel: 'chrome' });
const directory = new URL('../../docs/screenshots/', import.meta.url);
await fs.mkdir(directory, { recursive: true });
const phase = process.argv[2] || 'before';
try {
  for (const [name, viewport] of [['desktop',{width:1440,height:1000}],['tablet',{width:820,height:1180}],['mobile',{width:390,height:844}]]) {
    const page = await browser.newPage({viewport});
    await page.goto('http://127.0.0.1:5176/');
    await page.getByRole('heading', {name:/\d+ opportunities to explore/}).waitFor();
    await page.screenshot({path: fileURLToPath(new URL(`home-${phase}-${name}.png`,directory)),fullPage:true});
    const footer=page.getByRole('contentinfo');
    const lines=(await footer.innerText()).split('\n').map(x=>x.trim()).filter(Boolean);
    if (JSON.stringify(lines)!==JSON.stringify(['InsiderJobs','Designed & Developed by Priyam Patil'])) throw Error('Footer text differs from the approved two lines');
    await footer.screenshot({path:fileURLToPath(new URL(`footer-${phase}-${name}.png`,directory))});
    console.log(`${phase} ${name}: jobs loaded; overflow=${await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)}`);
    await page.close();
  }
} finally { await browser.close(); }
