import {build} from 'vite';
import react from '@vitejs/plugin-react';
import {readdir,writeFile,readFile,copyFile,mkdir} from 'node:fs/promises';
await build({configFile:false,publicDir:false,define:{'process.env.NODE_ENV':'"production"'},plugins:[react()],build:{outDir:'public/content-runtime',emptyOutDir:true,lib:{entry:'src/contentRuntime.ts',formats:['es'],fileName:()=> 'index.js'},rolldownOptions:{output:{chunkFileNames:'chunks/[name]-[hash].js'}}}});
async function files(dir){let result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const p=`${dir}/${entry.name}`;result.push(...(entry.isDirectory()?await files(p):[p]));}return result;}
await mkdir('public/content-runtime/fixtures',{recursive:true});
await copyFile('public/content-notices/LICENSES.txt','public/content-runtime/LICENSES.txt');
for(const name of await readdir('public/content-fixtures'))await copyFile(`public/content-fixtures/${name}`,`public/content-runtime/fixtures/${name}`);
// Runtime fixtures resolve relative to the exported module, not the hosting origin.
for(const path of await files('public/content-runtime'))if(path.endsWith('.js')){
 let code=await readFile(path,'utf8');code=code.replace(/"\/content-fixtures\/((?:study-\d\.svg|landscape-\d\.jpg))"/g,(_m,name)=>`new URL("${path.includes('/chunks/')?'../':''}fixtures/${name}",import.meta.url).href`);await writeFile(path,code);
}
await writeFile('public/content-runtime/manifest.json',JSON.stringify((await files('public/content-runtime')).map(p=>p.replace('public/','')).filter(p=>!p.endsWith('manifest.json'))));
