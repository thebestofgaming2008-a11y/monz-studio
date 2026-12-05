import { readdir, readFile, mkdir, cp, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
const source = resolve('../work-bencho-source');
const target = resolve('vendor/bencho');
await mkdir(target, { recursive: true });
for (const name of ['blocks', 'LICENSE', 'THIRD_PARTY.md', 'tokens.css'])
  await cp(join(source, name), join(target, name), { recursive: true });
const groups = {
  Media: ['carousel','image-accordion','image-compare','aspect','sound','voice-note','seek','step-player','time-scrubber'],
  'Forms & Controls': ['label-input','one-time-code','picker','magnet-select','signature','slide-confirm','liq-toggle','wake-slider','rolling-counter','palette','checklist'],
  Navigation: ['dock','liq-create','action-node'],
  Feedback: ['toast-stack','generate','context-meter','stacked-bars','like','emoji-reactions','pull'],
};
const inventory = [];
for (const folder of (await readdir(join(target,'blocks'), {withFileTypes:true})).filter(x=>x.isDirectory())) {
  const files = await readdir(join(target,'blocks',folder.name));
  const readme = await readFile(join(target,'blocks',folder.name,'README.md'),'utf8');
  const match = readme.match(/import \{ (\w+) \} from "\.\/(\w+)"/);
  if (!match) throw new Error(`Missing component mapping: ${folder.name}`);
  inventory.push({id:`bencho-${folder.name}`,version:1,sourceFolder:folder.name,component:match[1],module:`${match[2]}.tsx`,name:readme.match(/^# (.+)/m)?.[1],description:readme.split('\n').filter(x=>x.trim())[1],availability:['content'],category:Object.entries(groups).find(([,ids])=>ids.includes(folder.name))?.[0] || 'Interactive',kind:'utility',styles:files.filter(x=>x.endsWith('.css')),properties:readme.split('\n').filter(x=>x.startsWith('| `')),status:'imported-unverified'});
}
if(inventory.length!==43) throw new Error(`Expected 43 blocks, got ${inventory.length}`);
await writeFile(join(target,'inventory.json'),JSON.stringify({commit:'2702ce8f983519794a9268bb61abd8c282b66fa7',blocks:inventory},null,2));
console.log(`Imported ${inventory.length}/43 source folders with notices and component mappings. No sound-library directory imported.`);
await import('./adapt-bencho.mjs');
