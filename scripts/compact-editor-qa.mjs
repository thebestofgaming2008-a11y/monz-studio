import {chromium} from 'playwright-core';
import {writeFile} from 'node:fs/promises';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const results=[];
for(const width of [1440,1024,768,390,320]){
const p=await b.newPage({viewport:{width,height:900},hasTouch:width<700,reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.goto('http://127.0.0.1:4173/scripts/builder-workspace-qa.html');await p.locator('.editor-nav').waitFor({state:'attached'});await p.waitForTimeout(1000);
await p.screenshot({path:`../outputs/content-qa/compact-${width}-canvas.png`});
if(width<=1000)await p.getByRole('button',{name:'Pages & blocks',exact:true}).click();
await p.locator('.editor-nav').getByRole('button',{name:'Add',exact:true}).click();
await p.getByRole('searchbox',{name:'Find a block'}).fill('label');await p.waitForTimeout(800);
await p.screenshot({path:`../outputs/content-qa/compact-${width}-library.png`});
await p.getByRole('button',{name:'Preview Label input',exact:true}).click();
await p.getByRole('dialog',{name:'Label input'}).getByRole('spinbutton',{name:'Corner',exact:true}).fill('8');
await p.screenshot({path:`../outputs/content-qa/compact-${width}-preview.png`});
await p.getByRole('button',{name:'Insert block at page end',exact:true}).click();
if(width<=1000)await p.getByRole('button',{name:'Properties',exact:true}).click();
const corner=await p.getByRole('spinbutton',{name:'Corner',exact:true}).inputValue();if(corner!=='8')throw Error('Settings lost');
await p.screenshot({path:`../outputs/content-qa/compact-${width}-inspector.png`});
const layout=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,left:!!document.querySelector('.editor-left').getClientRects().length,right:!!document.querySelector('.editor-right').getClientRects().length,background:getComputedStyle(document.querySelector('.editor-header')).backgroundColor}));
if(layout.overflow||errors.length||(width>1000&&(!layout.left||!layout.right)))throw Error(JSON.stringify({width,layout,errors}));results.push({width,...layout,corner,errors});await p.close();}
await writeFile('../outputs/content-qa/compact-results.json',JSON.stringify(results,null,2));await b.close();console.log(results);

