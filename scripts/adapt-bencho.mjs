import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
// Original local artwork. No upstream site photography is downloaded.
await mkdir('public/content-fixtures',{recursive:true});
for(let i=0;i<4;i++){
 const colors=[['#eee8df','#bc8665'],['#e1e9e4','#638a77'],['#e6e5f1','#82779f'],['#e9edf0','#5d8397']][i];
 await writeFile(`public/content-fixtures/study-${i}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="${colors[0]}"/><circle cx="400" cy="390" r="220" fill="${colors[1]}"/><path d="M0 800L800 560V1000H0Z" fill="#25282a"/><rect x="190" y="180" width="110" height="640" rx="55" fill="#fff" opacity=".55"/></svg>`);
}
const replacements={'/lab/mount.jpg':'/content-fixtures/study-0.svg','/lab/flower.jpg':'/content-fixtures/study-1.svg','/lab/scratch-mountain.jpg':'/content-fixtures/study-2.svg','/lab/butterfly.jpg':'/content-fixtures/study-3.svg','/blocks/xray-2.jpg':'/content-fixtures/study-0.svg','/blocks/yak.jpg':'/content-fixtures/study-1.svg','/crowd/four.jpg':'/content-fixtures/study-2.svg','/crowd/one.jpg':'/content-fixtures/study-3.svg'};
for(const folder of (await readdir('vendor/bencho/blocks',{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name))for(const file of await readdir(`vendor/bencho/blocks/${folder}`))if(file.endsWith('.tsx')){
 const path=`vendor/bencho/blocks/${folder}/${file}`;let text=await readFile(path,'utf8');
 for(const [from,to]of Object.entries(replacements))text=text.replaceAll(from,to);
 if(folder==='label-input'&&!text.includes('aria-label={label}'))text=text.replace('<input','<input aria-label={label}');
 if(folder==='slide-confirm'&&!text.includes("onKeyDown={(e)=>"))text=text.replace('className="sld-grip"','className="sld-grip"\n          onKeyDown={(e)=>{if((e.key===\'Enter\'||e.key===\' \')&&!done){e.preventDefault();finish();}}}');
 if(folder==='toast-stack'){
  const copy={'Payment declined':'Action needed','Try another card.':'Try this notification control.','"Retry"':'"Try again"','Kai joined your bench':'A useful detail','They can comment and copy.':'Your notification message goes here.','brand-kit.zip uploaded':'Ready to continue','Saved to Launch week.':'Dismiss this message to continue.','Storage is 92% full':'Take a moment','Exports pause at the limit.':'Review the details before continuing.','Block saved':'All set','Swipe deck is in Favourites.':'This message can be customized.','Payment complete':'Ready to continue','Your card was charged.':'You can dismiss this message.'};
  for(const [from,to]of Object.entries(copy))text=text.replaceAll(from,to);
 }
 await writeFile(path,text);
}
console.log('Replaced excluded photo paths with four original local SVG studies.');
// Reapply controlled editor bindings after importing the pinned upstream source.
const dockSource=await readFile('vendor/bencho/blocks/dock/GlassDock.tsx','utf8');
if(!dockSource.includes('navigationLabel')){
 const {execFileSync}=await import('node:child_process');
 execFileSync('git',['apply','--ignore-whitespace','scripts/bencho-editor-controls.patch']);
}
// Preserve workspace controls, stock fixture substitutions and responsive input geometry.
if(!(await readFile('vendor/bencho/blocks/label-input/LabelInput.tsx','utf8')).includes('width = 280')){
 const {execFileSync}=await import('node:child_process');
 execFileSync('git',['apply','--ignore-whitespace','scripts/bencho-workspace-adaptations.patch']);
}
