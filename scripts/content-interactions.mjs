import {chromium} from 'playwright-core';import{writeFile}from'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const errors=[];const results=[];
for(const touch of [false,true]){
 const context=await browser.newContext({viewport:{width:touch?390:1440,height:900},hasTouch:touch,reducedMotion:'reduce'});const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:4173/scripts/export-qa.html');await page.waitForFunction(()=>[...document.querySelectorAll('[data-content-block]')].every(el=>el.shadowRoot?.querySelector('.content-stage')?.children.length&&!el.shadowRoot.querySelector('.content-stage').textContent.includes('Loading block…')));
 const input=page.getByRole('textbox',{name:'Email',exact:true});await input.fill('qa@example.invalid');if(await input.inputValue()!=='qa@example.invalid')throw Error('Input failed');
 const toggle=page.getByRole('switch',{name:'Liquid toggle'});const initial=await toggle.getAttribute('aria-checked');if(touch)await toggle.tap();else await toggle.press('Space');if(initial===await toggle.getAttribute('aria-checked'))throw Error('Switch failed');
 const compare=page.getByRole('slider',{name:'Image compare'});await compare.scrollIntoViewIfNeeded();const before=Number(await compare.getAttribute('aria-valuenow'));await compare.press('ArrowRight');await page.waitForTimeout(500);if(Number(await compare.getAttribute('aria-valuenow'))<=before)throw Error('Compare keyboard failed');
 const confirm=page.getByRole('button',{name:'Slide to confirm',exact:true});await confirm.press('Enter');await page.getByRole('button',{name:'Confirmed',exact:true}).waitFor();
 const dismiss=page.getByRole('button',{name:/Dismiss/}).first();const label=await dismiss.getAttribute('aria-label');await dismiss.click();await page.waitForTimeout(500);if(await page.getByRole('button',{name:label,exact:true}).count())throw Error('Dismiss failed');
 await page.screenshot({path:`../outputs/content-qa/export-${touch?'touch':'keyboard'}.png`,fullPage:true});results.push({touch,checks:['standalone module rendering','editable input','switch state','keyboard comparison','keyboard confirmation','toast dismiss'],passed:true});await context.close();
}
await writeFile('../outputs/content-qa/interactions.json',JSON.stringify({results,errors},null,2));await browser.close();if(errors.length)process.exitCode=1;
