import {chromium} from 'playwright-core';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const page=await browser.newPage();
await page.goto('http://127.0.0.1:4173/scripts/content-qa.html');
await page.waitForFunction(()=>window.contentQA);
await page.evaluate(()=>window.contentQA.insert('bencho-ascii-wake'));
await page.evaluate(()=>window.contentQA.preview());
await page.waitForFunction(()=>document.querySelector('iframe[title="Published output"]').contentDocument.querySelector('[data-content-block]')?.shadowRoot?.querySelector('canvas'));
const policy=await page.evaluate(()=>{
 const doc=document.querySelector('iframe[title="Published output"]').contentDocument;
 const s=doc.createElement('script');s.textContent="document.body.dataset.executed='yes'";doc.body.append(s);
 const button=doc.createElement('button');button.setAttribute('onclick',"document.body.dataset.handler='yes'");doc.body.append(button);button.click();
 return doc.querySelector('meta[http-equiv="Content-Security-Policy"]').content;
});
await page.waitForTimeout(300);
const result=await page.evaluate(()=>{const d=document.querySelector('iframe[title="Published output"]').contentDocument;const c=d.querySelector('[data-content-block]').shadowRoot.querySelector('canvas');return {inlineScriptBlocked:!d.body.dataset.executed,eventHandlerBlocked:!d.body.dataset.handler,trustedCanvasMounted:!!c&&c.width>0};});
if(Object.values(result).some(x=>!x))throw Error(JSON.stringify(result));
await writeFile('../outputs/content-qa/security.json',JSON.stringify({policy,...result},null,2));await browser.close();console.log(result);
