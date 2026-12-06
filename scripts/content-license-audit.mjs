import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),seen=new Set(),entries=[];let notices=await readFile('vendor/bencho/LICENSE','utf8');
async function visit(name){if(seen.has(name))return;seen.add(name);let dir;try{dir=dirname(require.resolve(`${name}/package.json`));}catch{dir=dirname(require.resolve(name));while(true){try{const p=JSON.parse(await readFile(join(dir,'package.json'),'utf8'));if(p.name===name)break;}catch{}const next=dirname(dir);if(next===dir)throw Error(`Missing package ${name}`);dir=next;}}
 const p=JSON.parse(await readFile(join(dir,'package.json'),'utf8'));const licenses=(await readdir(dir)).filter(n=>/^(licen[sc]e|copying|notice)/i.test(n));
 entries.push({name,version:p.version,license:p.license,source:p.repository,notices:licenses});
 notices+=`\n\n## ${name}@${p.version} (${p.license})\n`;
 for(const file of licenses){try{notices+=await readFile(join(dir,file),'utf8');}catch{}}
 for(const dep of Object.keys(p.dependencies||{}))await visit(dep);
}
for(const name of ['react','react-dom','framer-motion','lucide-react','liquid-gooey','three','@outpacelabs/avatars','@phosphor-icons/react'])await visit(name);
await mkdir('docs/bencho-upgrade',{recursive:true});await mkdir('public/content-notices',{recursive:true});
await writeFile('docs/bencho-upgrade/dependency-licenses.json',JSON.stringify(entries,null,2));
notices+='\n\n'+await readFile('public/content-notices/PHOTOGRAPHY.txt','utf8');
await writeFile('public/content-notices/LICENSES.txt',notices);
await writeFile('docs/bencho-upgrade/ASSETS.md',`# Content library provenance\n\nSource: https://github.com/cabralorenzo/bencho/tree/2702ce8f983519794a9268bb61abd8c282b66fa7/blocks\n\n43 free folders, MIT, copyright 2026 Lorenzo Cabra. Original LICENSE and THIRD_PARTY.md retained in vendor/bencho. MIT permits modification, builder bundling, reusable presets, commercial client sites and export with notices. Pro code, the brand/goat, site photos and separate sounds directory are excluded.\n\nFour individually reviewed Unsplash landscape photos replace the geometric demo artwork. Source, author, license and five distribution uses are recorded in stock-assets.json; credits ship with export notices. Legacy SVGs remain for saved references only. Embedded upstream drawn SVG fixtures retain the upstream MIT notice. The original Helvetica/Arial system stack is used by editor chrome; no font files are copied. Source examples are interactive utilities, not backend integrations.\n\nDependency inventory: dependency-licenses.json. Exact license texts: public/content-notices/LICENSES.txt; included in HTML ZIP exports and deployed at /content-notices/LICENSES.txt.\n`);
console.log(entries.map(x=>`${x.name}@${x.version}: ${x.license}`).join('\n'));
