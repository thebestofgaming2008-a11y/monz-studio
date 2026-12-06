// Controlled editor adaptations of the free MIT Bencho components.
import { useEffect, useRef, useState } from "react";
import { GlassDock } from "../vendor/bencho/blocks/dock/GlassDock";
import { LabelInput } from "../vendor/bencho/blocks/label-input/LabelInput";
import "../vendor/bencho/blocks/dock/GlassDock.css";
import "../vendor/bencho/blocks/label-input/LabelInput.css";
import {
  Image,
  Type,
  Code,
  File,
  Layers3,
  Monitor,
  Tablet,
  Smartphone,
  ArrowLeft,
  Plus,
  SlidersHorizontal,
  LayoutDashboard,
  Users,
  FileText,
  Globe2,
} from "lucide-react";
import { Toggle } from "../vendor/bencho/blocks/liq-toggle/Toggle";
import "../vendor/bencho/blocks/liq-toggle/Toggle.css";
const items = [
  { key: "Pages", label: "Pages", Icon: File },
  { key: "Layers", label: "Outline", Icon: Layers3 },
  { key: "Canvas", label: "Canvas", Icon: Monitor },
  { key: "Insert", label: "Add", Icon: Plus },
  { key: "Properties", label: "Edit", Icon: SlidersHorizontal },
];
const previewItems = [
  { key: "Desktop", label: "Desktop", Icon: Monitor },
  { key: "Tablet", label: "Tablet", Icon: Tablet },
  { key: "Mobile", label: "Phone", Icon: Smartphone },
];
export function PreviewDock({
  value,
  onChange,
  onReturn,
}: {
  value: string;
  onChange: (value: string) => void;
  onReturn: () => void;
}) {
  return (
    <div className="preview-device-dock">
      <button onClick={onReturn} aria-label="Return to editor">
        <ArrowLeft size={17} />
        Return
      </button>
      <GlassDock
        items={previewItems}
        value={value}
        onValueChange={onChange}
        navigationLabel="Preview devices"
        magnify={1.08}
        lift={2}
      />
    </div>
  );
}
export function BuilderDock({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="builder-dock">
      <GlassDock
        items={items}
        value={value}
        onValueChange={onChange}
        persistentLabels
        labels={false}
        navigationLabel="Builder workspace"
        magnify={1.08}
        lift={2}
      />
    </div>
  );
}
export function BuilderSearch({
  value,
  onChange,
  label = "Find a block",
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(280);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry.contentRect.width)),
    );
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="builder-search" ref={host}>
      <LabelInput
        width={width}
        label={label}
        inputType="search"
        value={value}
        onValueChange={onChange}
        corner={14}
      />
    </div>
  );
}
export function BuilderToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <div className="builder-toggle">
      <Toggle checked={checked} onCheckedChange={onChange} label={label} />
    </div>
  );
}
const workspaceItems = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "websites", label: "Websites", Icon: Globe2 },
  { key: "clients", label: "Clients", Icon: Users },
  { key: "contracts", label: "Contracts", Icon: FileText },
];
export function WorkspaceDock({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="workspace-dock">
      <GlassDock
        items={workspaceItems}
        value={value}
        onValueChange={onChange}
        persistentLabels
        labels={false}
        navigationLabel="Workspace navigation"
        magnify={1.08}
        lift={2}
      />
    </div>
  );
}

const panelItems = [
  { key: "Pages", label: "Pages", Icon: File },
  { key: "Layers", label: "Layers", Icon: Layers3 },
  { key: "Assets", label: "Assets", Icon: Image },
];
const inspectorItems = [
  { key: "Content", label: "Content", Icon: Type },
  { key: "Design", label: "Design", Icon: SlidersHorizontal },
  { key: "Advanced", label: "Advanced", Icon: Code },
];
export function EditorPanelNav({
  value,
  onChange,
  inspector = false,
}: {
  value: string;
  onChange: (value: string) => void;
  inspector?: boolean;
}) {
  return (
    <div className="editor-panel-dock">
      <GlassDock
        items={inspector ? inspectorItems : panelItems}
        value={value}
        onValueChange={onChange}
        persistentLabels
        labels={false}
        navigationLabel={inspector ? "Element settings" : "Project panels"}
        magnify={1.06}
        lift={1}
      />
    </div>
  );
}
