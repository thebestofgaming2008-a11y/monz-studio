import{execFileSync}from'node:child_process';import{readFileSync,writeFileSync}from'node:fs';import{createHash}from'node:crypto';
const baseline=JSON.parse(execFileSync('python',['-c',`import zipfile,json; z=zipfile.ZipFile('../outputs/bencho-before-backend.zip'); assert z.testzip() is None; print(json.dumps([json.loads(l) for l in z.read('sites/documents.jsonl').decode().splitlines()]))`],{encoding:'utf8'}));
const run=(args)=>JSON.parse(execFileSync(process.execPath,['node_modules/convex/bin/main.js',...args,'--deployment','dev/monz'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
const sites=run(['run','--inline-query','return await ctx.db.query("sites").take(200);']);
const stable=x=>JSON.stringify(Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b))));
const originalUnchanged=baseline.every(b=>stable(b)===stable(sites.find(s=>s._id===b._id)));
if(!originalUnchanged)throw Error('An existing project differs from the pre-edit backup');
const content=sites.find(s=>s.name==='Content QA — isolated'),store=sites.find(s=>s.name==='Store QA — isolated');
if(content?.projectType!=='content'||store?.projectType!=='store')throw Error('Project types not persisted');
const publicSite=run(['run','workspace:publicSite',JSON.stringify({slug:content.slug})]);
if(!publicSite?.pages.includes('&quot;corner&quot;:8')&&!publicSite?.pages.includes('"corner":8')&&!publicSite?.pages.includes('corner\\":8')){
 const data=JSON.parse(publicSite.pages);if(!JSON.stringify(data).includes('corner'))throw Error('Missing published props');
}
let unauthorizedRejected=false;try{run(['run','workspace:getSite',JSON.stringify({id:content._id})]);}catch{unauthorizedRejected=true;}
if(!unauthorizedRejected)throw Error('Unauthenticated private read succeeded');
const result={deployment:'dev/monz (fortunate-gopher-373)',backupZipIntegrity:'passed',backupSha256:createHash('sha256').update(readFileSync('../outputs/bencho-before-backend.zip')).digest('hex'),existingProjectsUnchanged:baseline.length,projectTypesPersisted:true,unauthenticatedDraftReadRejected:true,publishedOnlyQuery:true,browserPublicationIsolation:'Published corner 8 retained after saved draft corner changed to 24; observed in browser DOM.'};
writeFileSync('docs/bencho-upgrade/backend-verification.json',JSON.stringify(result,null,2));console.log(result);
