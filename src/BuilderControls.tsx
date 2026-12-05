// Controlled editor adaptations of the free MIT Bencho components.
import { GlassDock } from '../vendor/bencho/blocks/dock/GlassDock';
import { LabelInput } from '../vendor/bencho/blocks/label-input/LabelInput';
import '../vendor/bencho/blocks/dock/GlassDock.css';
import '../vendor/bencho/blocks/label-input/LabelInput.css';
import {File,Layers3,Monitor,Plus,SlidersHorizontal} from 'lucide-react';
const items=[{key:'Pages',label:'Pages',Icon:File},{key:'Layers',label:'Outline',Icon:Layers3},{key:'Canvas',label:'Canvas',Icon:Monitor},{key:'Insert',label:'Add',Icon:Plus},{key:'Properties',label:'Edit',Icon:SlidersHorizontal}];
export function BuilderDock({value,onChange}:{value:string;onChange:(value:string)=>void}){
 return <div className="builder-dock"><GlassDock items={items} value={value} onValueChange={onChange} persistentLabels labels={false} navigationLabel="Builder workspace" magnify={1.08} lift={2}/></div>;
}
export function BuilderSearch({value,onChange}:{value:string;onChange:(value:string)=>void}){
 return <div className="builder-search"><LabelInput label="Find a block" inputType="search" value={value} onValueChange={onChange} corner={14}/></div>;
}
