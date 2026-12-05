import { Modal, Empty } from "./ui";
import { errorText, field } from "./utils";
import { lazy, Suspense, useState, useRef, useEffect, type FormEvent } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import {
  LayoutDashboard,
  Users,
  FileText,
  Globe2,
  Plus,
  ArrowUpRight,
  LogOut,
  Search,
  Pencil,
  Trash2,
  Check,
  Loader2,
} from "lucide-react";
import { api } from "../convex/_generated/api";
import type { Id, Doc } from "../convex/_generated/dataModel";
const Editor = lazy(() => import("./Editor"));
const StorefrontQa = import.meta.env.DEV
  ? lazy(() => import("./storefront/StorefrontQa"))
  : null;
import { documentHtml } from "./export";

function Login() {
  const { signIn } = useAuthActions();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit() {
    setBusy(true);
    setError("");
    try {
      await signIn("google", { redirectTo: "/" });
    } catch {
      setError(
        "Google sign-in could not be completed. Only the workspace owner's Google account can sign in.",
      );
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <div className="auth-story">
        <div className="wordmark">
          <span>M</span> Monz Studio
        </div>
        <div>
          <p className="eyebrow">YOUR IDEAS. YOUR WORKSPACE.</p>
          <h1>
            A home for everything
            <br />
            you’re building.
          </h1>
          <p>
            Create websites, shape every detail, and keep your client work
            together.
          </p>
          <div className="auth-features">
            <span>
              <Check size={16} /> Visual website editor
            </span>
            <span>
              <Check size={16} /> Private cloud workspace
            </span>
            <span>
              <Check size={16} /> Version history
            </span>
          </div>
        </div>
        <small>Monz Studio · Development workspace</small>
      </div>
      <section className="auth-card">
        <h2>Welcome back</h2>
        <p>Sign in to your private workspace.</p>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <button className="wide" disabled={busy} onClick={() => void submit()}>
          {busy ? (
            <Loader2 className="spin" size={18} />
          ) : (
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.89-1.74 2.98-4.3 2.98-7.36Z"
              />
              <path
                fill="#34A853"
                d="M12 22c2.7 0 4.96-.9 6.61-2.41l-3.23-2.51c-.9.6-2.04.97-3.38.97-2.6 0-4.81-1.76-5.6-4.12H3.06v2.59A10 10 0 0 0 12 22Z"
              />
              <path
                fill="#FBBC05"
                d="M6.4 13.93a6 6 0 0 1 0-3.86V7.48H3.06a10 10 0 0 0 0 9.04l3.34-2.59Z"
              />
              <path
                fill="#EA4335"
                d="M12 5.95c1.47 0 2.79.51 3.82 1.51l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.48l3.34 2.59C7.19 7.71 9.4 5.95 12 5.95Z"
              />
            </svg>
          )}
          {busy ? "Connecting to Google…" : "Continue with Google"}
        </button>
        <p style={{ fontSize: 12, marginTop: 20 }}>
          Access is restricted to the workspace owner.
        </p>
      </section>
    </main>
  );
}
const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "clients", label: "Clients", icon: Users },
  { id: "contracts", label: "Contracts", icon: FileText },
  { id: "websites", label: "Websites", icon: Globe2 },
];
type RecordKind = "clients" | "contracts";
function Workspace() {
  const data = useQuery(api.workspace.dashboard);
  const { signOut } = useAuthActions();
  const [tab, setTab] = useState("overview"),
    [site, setSite] = useState<Id<"sites"> | null>(null),
    [filter, setFilter] = useState(""),
    [create, setCreate] = useState(false),
    [record, setRecord] = useState<Partial<Doc<"records">> | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const createSite = useMutation(api.workspace.createSite),
    saveRecord = useMutation(api.workspace.saveRecord),
    removeRecord = useMutation(api.workspace.removeRecord),
    removeSite = useMutation(api.workspace.removeSite);
  if (site)
    return (
      <Suspense fallback={<div className="loading">Opening editor…</div>}>
        <Editor id={site} onBack={() => setSite(null)} />
      </Suspense>
    );
  const kind = tab as RecordKind;
  async function createWebsite(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const f = new FormData(e.currentTarget);
      const id = await createSite({ name: field(f, "name"), projectType: field(f,"projectType") === "store" ? "store" : "content" });
      setCreate(false);
      setSite(id);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }
  async function saveContact(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      await saveRecord({
        id: record?._id,
        kind,
        name: field(f, "name"),
        email: field(f, "email"),
        company: field(f, "company"),
        status: field(f, "status"),
        notes: field(f, "notes"),
      });
      setRecord(null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }
  const allSites = data?.sites || [],
    records = data?.[kind] || [];
  const filtered = records.filter((r) =>
    `${r.name} ${r.company} ${r.email} ${r.status}`
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="wordmark" href="#">
          <span>M</span> Monz Studio
        </a>
        <p className="eyebrow">WORKSPACE</p>
        <nav>
          {tabs.map((t) => (
            <button
              className={tab === t.id ? "active" : ""}
              onClick={() => {
                setTab(t.id);
                setFilter("");
                setError("");
              }}
              key={t.id}
            >
              <t.icon size={18} />
              {t.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="environment">
            <i /> Development
          </div>
          <button className="text-btn" onClick={() => void signOut()}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <main className="dashboard">
        <div className="breadcrumb">
          Workspace <span>/</span> {tabs.find((t) => t.id === tab)?.label}
        </div>
        <header className="page-header">
          <div>
            <p className="eyebrow">MONZ STUDIO</p>
            <h1>
              {tab === "overview"
                ? "Your workspace, at a glance."
                : tabs.find((t) => t.id === tab)?.label}
            </h1>
            <p>
              {tab === "overview"
                ? "A clear view of what you’ve created."
                : tab === "websites"
                  ? "Create, edit, and publish your websites."
                  : tab === "clients"
                    ? "Keep your client relationships in one place."
                    : "Your agreements, documents, and their status."}
            </p>
          </div>
          {tab !== "overview" && (
            <button
              className="primary"
              onClick={() => {
                setError("");
                if (tab === "websites") setCreate(true);
                else setRecord({});
              }}
            >
              <Plus size={17} />
              {tab === "websites"
                ? "Create website"
                : tab === "clients"
                  ? "Add client"
                  : "Add contract"}
            </button>
          )}
        </header>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        {!data ? (
          <div className="loading">
            <Loader2 className="spin" /> Loading workspace…
          </div>
        ) : tab === "overview" ? (
          <>
            <div className="metric-grid">
              {[
                ["Websites", allSites.length, Globe2],
                [
                  "Published",
                  allSites.filter((s) => s.publishedAt).length,
                  ArrowUpRight,
                ],
                ["Clients", data.clients.length, Users],
                ["Contracts", data.contracts.length, FileText],
              ].map(([label, value, Icon]) => {
                const I = Icon as typeof Globe2;
                return (
                  <section className="metric" key={String(label)}>
                    <div>
                      <span>{String(label)}</span>
                      <I size={19} />
                    </div>
                    <strong>{String(value)}</strong>
                    <small>In your workspace</small>
                  </section>
                );
              })}
            </div>
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Website activity</h2>
                  <p>Your most recently updated websites.</p>
                </div>
                <button onClick={() => setTab("websites")}>
                  View websites <ArrowUpRight size={16} />
                </button>
              </div>
              {!allSites.length ? (
                <Empty
                  title="Your first website starts here"
                  body="Create a website to start designing. Your activity will appear here."
                  action={
                    <button className="primary" onClick={() => setCreate(true)}>
                      <Plus size={16} />
                      Create website
                    </button>
                  }
                />
              ) : (
                allSites
                  .slice()
                  .sort((a, b) => b.updatedAt - a.updatedAt)
                  .slice(0, 5)
                  .map((s) => (
                    <button
                      className="activity-row"
                      key={s._id}
                      onClick={() => setSite(s._id)}
                    >
                      <div className="site-icon">
                        <Globe2 size={20} />
                      </div>
                      <div>
                        <strong>{s.name}</strong>
                        <small>{new Date(s.updatedAt).toLocaleString()}</small>
                      </div>
                      <span
                        className={"badge " + (s.publishedAt ? "green" : "")}
                      >
                        {s.publishedAt ? "Published" : "Draft"}
                      </span>
                      <ArrowUpRight size={18} />
                    </button>
                  ))
              )}
            </section>
          </>
        ) : (
          <section className="panel">
            <div className="table-toolbar">
              <div className="search">
                <Search size={17} />
                <input
                  placeholder={`Search ${tab}…`}
                  aria-label={`Search ${tab}`}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </div>
              <span>
                {tab === "websites" ? allSites.length : records.length} {tab}
              </span>
            </div>
            {tab === "websites" ? (
              !allSites.length ? (
                <Empty
                  title="No websites yet"
                  body="Start with a blank canvas. Add sections and make it your own."
                />
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Website</th>
                        <th>Status</th>
                        <th>Last updated</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allSites
                        .filter((s) =>
                          s.name.toLowerCase().includes(filter.toLowerCase()),
                        )
                        .map((s) => (
                          <tr key={s._id}>
                            <td>
                              <strong>{s.name}</strong>
                              <small>
                                {s.publishedAt
                                  ? `/s/${s.slug}`
                                  : "Not published"}
                              </small>
                            </td>
                            <td>
                              <span
                                className={
                                  "badge " + (s.publishedAt ? "green" : "")
                                }
                              >
                                {s.publishedAt ? "Published" : "Draft"}
                              </span>
                            </td>
                            <td>
                              {new Date(s.updatedAt).toLocaleDateString()}
                            </td>
                            <td>
                              <div className="row-actions">
                                <button onClick={() => setSite(s._id)}>
                                  Open editor <ArrowUpRight size={14} />
                                </button>
                                {s.publishedAt && (
                                  <a
                                    href={`/s/${s.slug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="button"
                                  >
                                    View
                                  </a>
                                )}
                                <button
                                  className="icon"
                                  aria-label={`Delete ${s.name}`}
                                  onClick={async () => {
                                    if (
                                      confirm(
                                        `Delete “${s.name}” and its saved versions? Export a backup first.`,
                                      )
                                    )
                                      try {
                                        await removeSite({ id: s._id });
                                      } catch (e) {
                                        setError(errorText(e));
                                      }
                                  }}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : !filtered.length ? (
              <Empty
                title={records.length ? "No matching records" : `No ${tab} yet`}
                body={
                  records.length
                    ? "Try another search."
                    : `Add your first ${tab === "clients" ? "client" : "contract"} to get started.`
                }
              />
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>{tab === "clients" ? "Client" : "Contract"}</th>
                      <th>
                        {tab === "clients" ? "Email" : "Client / company"}
                      </th>
                      <th>Status</th>
                      <th>Updated</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r._id}>
                        <td>
                          <strong>{r.name}</strong>
                          <small>{tab === "clients" ? r.company : ""}</small>
                        </td>
                        <td>
                          {(tab === "clients" ? r.email : r.company) || "—"}
                        </td>
                        <td>
                          <span className="badge">{r.status}</span>
                        </td>
                        <td>{new Date(r.updatedAt).toLocaleDateString()}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              aria-label={`Edit ${r.name}`}
                              className="icon"
                              onClick={() => setRecord(r)}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              aria-label={`Delete ${r.name}`}
                              className="icon"
                              onClick={async () => {
                                if (confirm(`Delete “${r.name}”?`))
                                  try {
                                    await removeRecord({ id: r._id });
                                  } catch (e) {
                                    setError(errorText(e));
                                  }
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
      {create && (
        <Modal title="Create website" onClose={() => setCreate(false)}>
          <form onSubmit={createWebsite}>
            <fieldset className="project-type-options"><legend>What are you building?</legend>
              <label><input type="radio" name="projectType" value="content" defaultChecked /><strong>Content Site</strong><span>For landing pages, business sites, portfolios and blogs.</span></label>
              <label><input type="radio" name="projectType" value="store" /><strong>Online Store</strong><span>For sites that sell products.</span></label>
            </fieldset>
            <label>
              Website name
              <input
                name="name"
                required
                maxLength={200}
                autoFocus
                placeholder="Name your website"
              />
            </label>
            <p className="muted">
              You’ll start with a blank Home page. Nothing is published until
              you choose to publish.
            </p>
            {error && <div className="error">{error}</div>}
            <button className="primary" disabled={busy}>
              Create website
            </button>
          </form>
        </Modal>
      )}
      {record && (
        <Modal
          title={`${record._id ? "Edit" : "Add"} ${tab === "clients" ? "client" : "contract"}`}
          onClose={() => setRecord(null)}
        >
          <form onSubmit={saveContact}>
            <label>
              {tab === "clients" ? "Client name" : "Contract title"}
              <input
                name="name"
                defaultValue={record.name}
                required
                maxLength={200}
              />
            </label>
            <div className="form-grid">
              <label>
                {tab === "clients" ? "Company" : "Client / company"}
                <input
                  name="company"
                  defaultValue={record.company}
                  maxLength={300}
                />
              </label>
              <label>
                Email
                <input type="email" name="email" defaultValue={record.email} />
              </label>
            </div>
            <label>
              Status
              <select
                name="status"
                defaultValue={
                  record.status || (tab === "clients" ? "Active" : "Draft")
                }
              >
                {(tab === "clients"
                  ? ["Active", "Lead", "Archived"]
                  : ["Draft", "In review", "Signed", "Archived"]
                ).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              {tab === "clients" ? "Notes" : "Agreement text / document link"}
              <textarea
                rows={7}
                name="notes"
                defaultValue={record.notes}
                maxLength={40000}
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button className="primary" disabled={busy}>
              Save {tab === "clients" ? "client" : "contract"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
function PublicSite() {
  const dispose = useRef<()=>void>(()=>{});
  useEffect(()=>()=>dispose.current(),[]);
  const path = window.location.pathname.split("/");
  const site = useQuery(api.workspace.publicSite, { slug: path[2] });
  if (site === undefined)
    return <div className="loading">Loading website…</div>;
  if (site === null)
    return (
      <Empty
        title="Website unavailable"
        body="This website has not been published or was taken offline."
      />
    );
  const pages = JSON.parse(site.pages) as {
    id: string;
    name: string;
    html: string;
    css: string;
  }[];
  const page =
    pages.find((p) => p.id === decodeURIComponent(path[3] || "")) ||
    (path[3] ? pages.find((p) => p.id.endsWith("-not-found")) : undefined) ||
    pages[0];
  return (
    <iframe
      title={site.name}
      className="public-frame"
      sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation-by-user-activation"
      onLoad={async e=>{const doc=e.currentTarget.contentDocument;dispose.current();if(doc){const {mountContentDocument}=await import('./contentBlocks');if(doc.defaultView && doc.body.isConnected)dispose.current=mountContentDocument(doc);}}}
      srcDoc={documentHtml(
        page,
        site.name,
        site.description,
        Object.fromEntries(
          pages.map((p) => [p.id, `/s/${path[2]}/${encodeURIComponent(p.id)}`]),
        ),
        "_top",
        true,
      )}
    />
  );
}
export default function App() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const localQa =
    import.meta.env.DEV &&
    ["127.0.0.1", "localhost"].includes(window.location.hostname) &&
    new URLSearchParams(window.location.search).has("storefront-qa");
  if (localQa && StorefrontQa)
    return (
      <Suspense fallback={<div className="loading">Rendering storefront QA…</div>}>
        <StorefrontQa />
      </Suspense>
    );
  if (window.location.pathname.startsWith("/s/")) return <PublicSite />;
  if (isLoading)
    return (
      <div className="loading">
        <Loader2 className="spin" /> Opening workspace…
      </div>
    );
  return isAuthenticated ? <Workspace /> : <Login />;
}
