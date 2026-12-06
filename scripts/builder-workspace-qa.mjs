import {chromium} from 'playwright-core';
import {writeFile} from 'node:fs/promises';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const results=[];
for(const width of [1440,1024,768,390,320]){
const p=await b.newPage({viewport:{width,height:900},hasTouch:width<700,reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.goto('http://127.0.0.1:4173/scripts/builder-workspace-qa.html');const dock=p.getByRole('navigation',{name:'Builder workspace'});await dock.waitFor();await p.waitForTimeout(1500);
await p.screenshot({path:`../outputs/content-qa/workspace-${width}-canvas.png`});
for(const name of ['Pages','Outline','Add','Edit','Canvas']){if(width<700)await dock.getByRole('button',{name,exact:true}).tap();else await dock.getByRole('button',{name,exact:true}).press('Enter');await p.waitForTimeout(150);if(name==='Add'){await p.getByRole('searchbox',{name:'Find a block'}).fill('label');await p.waitForTimeout(1500);await p.screenshot({path:`../outputs/content-qa/workspace-${width}-library.png`});}if(name==='Edit')await p.screenshot({path:`../outputs/content-qa/workspace-${width}-inspector.png`});}
const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);results.push({width,overflow,errors});await p.close();}
await writeFile('../outputs/content-qa/workspace-results.json',JSON.stringify(results,null,2));await b.close();console.log(results);


