import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const results=[];
for(const width of [1440,1024,768,390,320]){
const p=await b.newPage({viewport:{width,height:900},hasTouch:width<700,reducedMotion:'reduce'});p.setDefaultTimeout(6000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://127.0.0.1:4173/scripts/builder-workspace-qa.html');await p.waitForTimeout(1200);
assert.equal(await p.locator('iframe.gjs-frame').count(),3);
await p.screenshot({path:`../outputs/content-qa/frames-${width}-all.png`});
await p.getByRole('button',{name:/^Phone/}).click();
await p.waitForTimeout(500);const phone=p.frameLocator('iframe[title="Phone design frame"]');await phone.getByRole('heading',{name:'Your website',exact:true}).click();
assert.equal(await p.evaluate(()=>window.qaEditor.getDevice()),'Mobile');
await p.evaluate(()=>{const e=window.qaEditor;const h=e.getSelected();h.components('Shared across frames');});
for(const title of ['Desktop','Tablet','Phone'])assert.equal(await p.frameLocator(`iframe[title="${title} design frame"]`).getByRole('heading').innerText(),'Shared across frames');
await p.getByRole('button',{name:'Spacing grid',exact:true}).click();assert.equal(await phone.locator('html').getAttribute('data-design-grid'),'true');
await phone.getByRole('heading').click();if(width<=1000)await p.getByRole('button',{name:'Properties',exact:true}).click();
await p.getByRole('button',{name:'Design',exact:true}).click();await p.screenshot({path:'../outputs/content-qa/debug-layout.png'});console.log(await p.locator('.selection-heading').innerText(),await p.evaluate(()=>window.qaEditor.getSelected()?.getName()));await p.getByLabel('Gap',{exact:true}).selectOption('16px');
assert.match(await p.evaluate(()=>window.qaEditor.getCss()),/max-width: 767px/);
if(width<=1000)await p.getByRole('button',{name:'Pages & blocks',exact:true}).click();
await p.locator('.editor-nav').getByRole('button',{name:'Sections',exact:true}).click();await p.getByRole('button',{name:/Expand Section/}).click();
await p.screenshot({path:`../outputs/content-qa/frames-${width}-layers.png`});
const before=await p.evaluate(()=>JSON.stringify(window.qaEditor.getProjectData()));
const stored=JSON.parse(before);assert.equal(stored.pages[0].frames.length,1);assert(!before.includes('monzFormat'));assert(!before.includes('design-grid'));
await p.evaluate(()=>{const e=window.qaEditor;window.qaSnapshot=e.getProjectData();e.loadProjectData(window.qaSnapshot);});await p.waitForTimeout(600);
assert.equal(await p.locator('iframe.gjs-frame').count(),3);
if(width<=1000)await p.getByRole('button',{name:'Canvas',exact:true}).click();assert.equal(await p.frameLocator('iframe[title="Phone design frame"]').getByRole('heading').innerText(),'Shared across frames');
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
results.push({width,sharedEdit:true,mobileRule:true,singleStoredFrame:true,reload:true,errors});await p.close();}
await writeFile('../outputs/content-qa/design-canvas-results.json',JSON.stringify(results,null,2));await b.close();console.log(results);





