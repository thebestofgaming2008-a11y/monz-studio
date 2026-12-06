// Read-only baseline visual fixture. No backend requests, saves or publishing.
import {createRoot} from 'react-dom/client';
import {ConvexProvider} from 'convex/react';
import {getFunctionName} from 'convex/server';
import Editor from '../src/Editor';
import '../src/index.css';
import '../src/workspaceRefresh.css';
document.documentElement.dataset.theme = 'dark';
const site={_id:'visual-fixture',projectType:'content',name:'Design review',revision:0,slug:'visual-fixture',description:'',project:JSON.stringify({pages:[{id:'home',name:'Home',component:'<section><h1>Your website</h1><p>Add your content here.</p></section>'}]})};
const client={watchQuery(q){return {onUpdate:()=>()=>{},localQueryResult:()=>getFunctionName(q)==='workspace:getSite'?site:[],localQueryLogs:()=>[],journal:()=>undefined};},action:()=>Promise.reject(Error('Read-only fixture')),mutation:()=>Promise.reject(Error('Read-only fixture')),query:()=>Promise.resolve([])};
createRoot(document.getElementById('root')).render(<ConvexProvider client={client}><Editor id={site._id} onBack={()=>{}}/></ConvexProvider>);


import grapesjs from 'grapesjs';
Object.defineProperty(window,'qaEditor',{get:()=>grapesjs.editors[grapesjs.editors.length-1]});
