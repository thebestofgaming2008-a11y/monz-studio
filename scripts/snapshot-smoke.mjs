import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
const cli='node_modules/convex/bin/main.js';
const run=(args)=>{const output=execFileSync(process.execPath,[cli,...args,'--deployment','dev/monz'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim(); return output ? JSON.parse(output) : null;};
const owner=run(['run','--inline-query','const row = await ctx.db.query("workspaceOwner").first(); const session = row ? await ctx.db.query("authSessions").withIndex("userId", q => q.eq("userId", row.userId)).order("desc").first() : null; return row && session ? {userId:row.userId,email:row.email,sessionId:session._id} : null;']);
if(owner?.email!=='thebestofgaming2008@gmail.com')throw Error('Unexpected owner; no mutations performed.');
const identity=JSON.stringify({subject:owner.userId+'|'+owner.sessionId});
const call=(name,args)=>run(['run',name,JSON.stringify(args),'--identity',identity]);
const digest=(v)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const baseline=run(['run','--inline-query','return await ctx.db.query("sites").take(200);']);
let id;
const report={deployment:'fortunate-gopher-373',timestamp:new Date().toISOString(),authTest:'CLI identity simulation; not browser OAuth',checks:[]};
try {
 id=call('workspace:createSite',{name:'QA snapshot protocol '+Date.now()});
 const project=JSON.stringify({pages:[{id:'home',name:'Home',component:'<h1>Isolated snapshot smoke test</h1>'}]});
 const request={id,project,revision:0,requestId:'smoke-'+Date.now(),checkpoint:'Smoke test'};
 if(call('workspace:saveSnapshot',request)!==1)throw Error('Wrong saved revision');
 if(call('workspace:saveSnapshot',request)!==1)throw Error('Retry was not idempotent');
 const restored=call('workspace:readSnapshot',{id});
 if(restored.project!==project || restored.revision!==1)throw Error('Snapshot round trip failed');
 report.checks.push('snapshot write/read exact match','idempotent retry retained revision 1');
 let denied=false;
 try {run(['run','workspace:readSnapshot',JSON.stringify({id})]);}catch {denied=true;}
 if(!denied)throw Error('Unauthenticated draft read succeeded');
 report.checks.push('unauthenticated read rejected');
 const site=call('workspace:getSite',{id});
 if(run(['run','workspace:publicSite',JSON.stringify({slug:site.slug})])!==null)throw Error('Private draft became public');
 report.checks.push('private snapshot absent from public rendering');
} finally {
 if(id)call('workspace:removeSite',{id});
 const after=run(['run','--inline-query','return await ctx.db.query("sites").take(200);']);
 report.existingSitesUnchanged=digest(baseline)===digest(after);
 if(!report.existingSitesUnchanged)throw Error('Existing site data changed');
 report.checks.push('temporary site deleted','existing sites unchanged');
 writeFileSync('docs/storefront-upgrade/snapshot-smoke.json',JSON.stringify(report,null,2));
}
console.log(JSON.stringify(report,null,2));


