import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});
page.on('pageerror',console.log);page.on('console',async message=>{if(message.type()==='error')console.log('console',message.text(),await Promise.all(message.args().map(arg=>arg.evaluate(e=>({type:e?.type,constructor:e?.constructor?.name,target:e?.target?.src||e?.target?.href,stack:e?.stack})))));});
await page.goto('http://127.0.0.1:4173/scripts/before.html');await page.getByRole('button',{name:'Add',exact:true}).click();await page.waitForTimeout(1000);await page.screenshot({path:'../outputs/content-qa/editor-before-baseline.png'});await browser.close();
