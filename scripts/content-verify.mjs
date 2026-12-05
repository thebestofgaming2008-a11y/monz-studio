import {chromium} from 'playwright-core';
import {mkdir,writeFile} from 'node:fs/promises';
const out='../outputs/content-qa';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
await page.goto('http://127.0.0.1:4173/scripts/content-qa.html');await page.waitForFunction(()=>window.contentQA);
const entries=await page.evaluate(()=>window.contentQA.entries);const results=[];
for(const entry of entries){const start=errors.length;await page.evaluate(id=>window.contentQA.insert(id),entry.id);await page.waitForTimeout(150);const roundTrip=await page.evaluate(()=>window.contentQA.roundTrip());await page.waitForTimeout(150);await page.evaluate(()=>window.contentQA.preview());await page.waitForTimeout(150);
 const iframe=page.frameLocator('iframe[title="Published output"]');const host=iframe.locator('[data-content-block]');
 await page.waitForFunction(()=>{const el=document.querySelector('iframe[title="Published output"]').contentDocument.querySelector('[data-content-block]');const stage=el?.shadowRoot?.querySelector('.content-stage');return stage?.children.length&&!stage.textContent.includes('Loading block…');},{},{timeout:20000});
 const rendered=await host.evaluate(el=>!el.shadowRoot.querySelector('[data-block-error]'));
 for(const width of [1440,768,390,320]){await page.setViewportSize({width,height:1000});await page.locator('iframe[title="Published output"]').scrollIntoViewIfNeeded();await page.waitForTimeout(150);await page.locator('iframe[title="Published output"]').screenshot({path:`${out}/${entry.id}-${width}.png`});}
 results.push({...entry,roundTrip,rendered,errors:errors.slice(start)});console.log(entry.id,roundTrip,rendered,errors.slice(start));
 await page.setViewportSize({width:1440,height:1000});
}
await page.getByLabel('Project type').selectOption('store');const empty=await page.getByText('No blocks are available for this project type yet.',{exact:false}).isVisible();
await writeFile(`${out}/results.json`,JSON.stringify({results,storeLibraryEmpty:empty,errors},null,2));await browser.close();
if(results.some(r=>!r.roundTrip||!r.rendered||r.errors.length))process.exitCode=1;
