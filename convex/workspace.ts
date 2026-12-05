import { v, ConvexError } from "convex/values";
import { getAuthUserId, getAuthSessionId } from "@convex-dev/auth/server";
import {
  query,
  mutation,
  action,
  internalQuery,
  internalMutation,
  type QueryCtx,
  type MutationCtx,
} from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import schema from "./schema";
import { internal } from "./_generated/api";
import { publicationIssues } from "../src/publication";
import { assertWorkspaceOwner } from "./ownerAccess";
const kind = v.union(v.literal("clients"), v.literal("contracts"));
const snapshotArgs = {
  id: v.id("sites"),
  project: v.string(),
  revision: v.number(),
  requestId: v.string(),
  checkpoint: v.optional(v.string()),
};

// Internal reads still authorize the calling identity; actions never accept an owner ID.
export const snapshotState = internalQuery({
  args: {
    id: v.id("sites"),
    requestId: v.optional(v.string()),
    snapshotId: v.optional(v.id("snapshots")),
  },
  returns: v.object({
    site: schema.doc("sites"),
    snapshot: v.union(v.null(), schema.doc("snapshots")),
    priorRequest: v.union(v.null(), schema.doc("snapshots")),
  }),
  handler: async (ctx, a) => {
    const site = await ownSite(ctx, a.id);
    const pointer = a.snapshotId || site.activeSnapshot;
    const snapshot = pointer ? await ctx.db.get("snapshots", pointer) : null;
    if (
      pointer &&
      (!snapshot ||
        snapshot.siteId !== site._id ||
        snapshot.owner !== site.owner)
    )
      throw new ConvexError("Snapshot not found.");
    const priorRequest = a.requestId
      ? await ctx.db
          .query("snapshots")
          .withIndex("by_siteId_and_requestId", (q) =>
            q.eq("siteId", a.id).eq("requestId", a.requestId!),
          )
          .unique()
      : null;
    return { site, snapshot, priorRequest };
  },
});

export const commitSnapshot = internalMutation({
  args: {
    id: v.id("sites"),
    storageId: v.id("_storage"),
    digest: v.string(),
    revision: v.number(),
    requestId: v.string(),
    checkpoint: v.optional(v.string()),
  },
  returns: v.object({ revision: v.number(), usedStorage: v.boolean() }),
  handler: async (ctx, a) => {
    const site = await ownSite(ctx, a.id);
    const prior = await ctx.db
      .query("snapshots")
      .withIndex("by_siteId_and_requestId", (q) =>
        q.eq("siteId", a.id).eq("requestId", a.requestId),
      )
      .unique();
    if (prior) {
      if (prior.digest !== a.digest || prior.revision !== a.revision + 1)
        throw new ConvexError(
          "Save request ID was reused for different content.",
        );
      return { revision: prior.revision, usedStorage: false };
    }
    if (site.revision !== a.revision)
      throw new ConvexError(
        "A newer version was saved in another tab. Export your changes, then reload.",
      );
    if (!(await ctx.db.system.get("_storage", a.storageId)))
      throw new ConvexError("Staged snapshot is missing.");
    const revision = site.revision + 1;
    // Preserve the inline draft as a legacy recovery point. Once activeSnapshot is set,
    // it is the only authoritative draft and legacy writes are rejected.
    const snapshotId = await ctx.db.insert("snapshots", {
      owner: site.owner,
      siteId: site._id,
      storageId: a.storageId,
      digest: a.digest,
      requestId: a.requestId,
      revision,
      ...(site.activeSnapshot ? { previous: site.activeSnapshot } : {}),
      ...(a.checkpoint ? { label: text(a.checkpoint, 100) } : {}),
    });
    await ctx.db.patch("sites", site._id, {
      activeSnapshot: snapshotId,
      revision,
      updatedAt: Date.now(),
    });
    return { revision, usedStorage: true };
  },
});

export const saveSnapshot = action({
  args: snapshotArgs,
  returns: v.number(),
  handler: async (ctx, a): Promise<number> => {
    const state = await ctx.runQuery(internal.workspace.snapshotState, {
      id: a.id,
      requestId: a.requestId,
    });
    if (!/^[-\w]{8,100}$/.test(a.requestId))
      throw new ConvexError("Invalid save request ID.");
    validateProject(a.project, 4_000_000);
    const digest = Array.from(
      new Uint8Array(
        await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(a.project),
        ),
      ),
    )
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    if (state.priorRequest) {
      if (
        state.priorRequest.digest !== digest ||
        state.priorRequest.revision !== a.revision + 1
      )
        throw new ConvexError(
          "Save request ID was reused for different content.",
        );
      return state.priorRequest.revision;
    }
    if (state.site.revision !== a.revision)
      throw new ConvexError(
        "A newer version was saved in another tab. Export your changes, then reload.",
      );
    const storageId = await ctx.storage.store(
      new Blob([a.project], { type: "application/json" }),
    );
    let committed = false;
    try {
      const result = await ctx.runMutation(internal.workspace.commitSnapshot, {
        id: a.id,
        storageId,
        digest,
        revision: a.revision,
        requestId: a.requestId,
        checkpoint: a.checkpoint,
      });
      committed = result.usedStorage;
      return result.revision;
    } finally {
      // Never delete an active blob if a commit response was interrupted.
      if (!committed) {
        const after = await ctx.runQuery(internal.workspace.snapshotState, {
          id: a.id,
          requestId: a.requestId,
        });
        if (after.priorRequest?.storageId !== storageId)
          await ctx.storage.delete(storageId);
      }
    }
  },
});

export const readSnapshot = action({
  args: { id: v.id("sites"), snapshotId: v.optional(v.id("snapshots")) },
  returns: v.object({ project: v.string(), revision: v.number() }),
  handler: async (ctx, a): Promise<{ project: string; revision: number }> => {
    const state = await ctx.runQuery(internal.workspace.snapshotState, a);
    if (!state.snapshot)
      return { project: state.site.project, revision: state.site.revision };
    const blob = await ctx.storage.get(state.snapshot.storageId);
    if (!blob)
      throw new ConvexError(
        "Snapshot content is missing. Restore a prior checkpoint.",
      );
    return { project: await blob.text(), revision: state.snapshot.revision };
  },
});

export const snapshotHistory = query({
  args: { id: v.id("sites") },
  returns: v.array(
    v.object({
      id: v.id("snapshots"),
      revision: v.number(),
      label: v.string(),
      createdAt: v.number(),
    }),
  ),
  handler: async (ctx, a) => {
    await ownSite(ctx, a.id);
    const rows = await ctx.db
      .query("snapshots")
      .withIndex("by_siteId_and_revision", (q) => q.eq("siteId", a.id))
      .order("desc")
      .take(100);
    return rows.map((s) => ({
      id: s._id,
      revision: s.revision,
      label: s.label || "Autosave",
      createdAt: s._creationTime,
    }));
  },
});
// Scheduled only after an authorized site deletion. A live site always protects its blobs.
export const deleteRemovedSiteSnapshots = internalMutation({
  args: { id: v.id("sites") },
  returns: v.null(),
  handler: async (ctx, a) => {
    if (await ctx.db.get("sites", a.id)) return null;
    const rows = await ctx.db
      .query("snapshots")
      .withIndex("by_siteId_and_revision", (q) => q.eq("siteId", a.id))
      .take(50);
    for (const row of rows) {
      await ctx.storage.delete(row.storageId);
      await ctx.db.delete("snapshots", row._id);
    }
    if (rows.length === 50)
      await ctx.scheduler.runAfter(
        0,
        internal.workspace.deleteRemovedSiteSnapshots,
        a,
      );
    return null;
  },
});
async function owner(ctx: QueryCtx | MutationCtx) {
  const id = await getAuthUserId(ctx);
  if (!id) throw new ConvexError("Please sign in.");
  await assertWorkspaceOwner(ctx, id);
  const rawSession = await getAuthSessionId(ctx);
  const sessionId = rawSession
    ? ctx.db.normalizeId("authSessions", rawSession)
    : null;
  const session = sessionId
    ? await ctx.db.get("authSessions", sessionId)
    : null;
  if (!session || session.userId !== id)
    throw new ConvexError(
      "This session is no longer authorized. Please sign in again.",
    );
  return id;
}
async function ownSite(ctx: QueryCtx | MutationCtx, id: Id<"sites">) {
  const u = await owner(ctx),
    s = await ctx.db.get("sites", id);
  if (!s || s.owner !== u) throw new ConvexError("Website not found.");
  return s;
}
function text(s: string, max = 200) {
  if (!s.trim() || s.length > max)
    throw new ConvexError("Check required fields and length.");
  return s.trim();
}
function validateProject(s: string, maxBytes = 400000) {
  if (new TextEncoder().encode(s).length > maxBytes)
    throw new ConvexError(
      `Project exceeds the ${maxBytes / 1000} KB development limit. Export a backup and split it into smaller sites.`,
    );
  let p;
  try {
    p = JSON.parse(s);
  } catch {
    throw new ConvexError("Invalid project file.");
  }
  if (
    !p ||
    typeof p !== "object" ||
    !Array.isArray(p.pages) ||
    p.pages.length < 1 ||
    p.pages.length > 50
  )
    throw new ConvexError("Project must contain up to 50 pages.");
  if (
    p.pages.some(
      (page: { id?: unknown }) =>
        !page ||
        typeof page !== "object" ||
        typeof page.id !== "string" ||
        !/^[-\w]{1,100}$/.test(page.id),
    ) ||
    new Set(p.pages.map((page: { id: string }) => page.id)).size !==
      p.pages.length
  )
    throw new ConvexError(
      "Use unique page IDs containing letters, numbers, hyphens or underscores.",
    );
}
export const dashboard = query({
  args: {},
  returns: v.object({
    sites: v.array(schema.doc("sites").omit("project", "published")),
    clients: v.array(schema.doc("records")),
    contracts: v.array(schema.doc("records")),
  }),
  handler: async (ctx) => {
    const u = await owner(ctx);
    const ss = await ctx.db
      .query("sites")
      .withIndex("by_owner", (q) => q.eq("owner", u))
      .order("desc")
      .take(200);
    const clients = await ctx.db
      .query("records")
      .withIndex("by_owner_and_kind", (q) =>
        q.eq("owner", u).eq("kind", "clients"),
      )
      .order("desc")
      .take(200);
    const contracts = await ctx.db
      .query("records")
      .withIndex("by_owner_and_kind", (q) =>
        q.eq("owner", u).eq("kind", "contracts"),
      )
      .order("desc")
      .take(200);
    return {
      sites: ss.map(({ project: _p, published: _h, ...s }) => s),
      clients,
      contracts,
    };
  },
});
export const createSite = mutation({
  args: { name: v.string(), projectType: v.optional(v.union(v.literal("content"), v.literal("store"))) },
  returns: v.id("sites"),
  handler: async (ctx, a) => {
    const u = await owner(ctx);
    if (
      (
        await ctx.db
          .query("sites")
          .withIndex("by_owner", (q) => q.eq("owner", u))
          .take(200)
      ).length >= 200
    )
      throw new ConvexError("Development workspace limit: 200 websites.");
    const name = text(a.name),
      slug =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 48) +
        "-" +
        crypto.randomUUID().slice(0, 8);
    return await ctx.db.insert("sites", {
      projectType: a.projectType ?? "store",
      owner: u,
      name,
      slug,
      description: "",
      project: JSON.stringify({
        pages: [{ id: "home", name: "Home", component: "" }],
      }),
      revision: 0,
      updatedAt: Date.now(),
    });
  },
});
export const getSite = query({
  args: { id: v.id("sites") },
  returns: schema.doc("sites"),
  handler: (ctx, a) => ownSite(ctx, a.id),
});
export const saveSite = mutation({
  args: {
    id: v.id("sites"),
    project: v.string(),
    revision: v.number(),
    checkpoint: v.optional(v.string()),
  },
  returns: v.number(),
  handler: async (ctx, a) => {
    const s = await ownSite(ctx, a.id);
    if (s.activeSnapshot)
      throw new ConvexError(
        "This project uses snapshot storage. Reload the current editor before saving.",
      );
    if (a.revision !== s.revision)
      throw new ConvexError(
        "A newer version was saved in another tab. Export your changes, then reload.",
      );
    validateProject(a.project);
    const revision = s.revision + 1;
    await ctx.db.patch("sites", a.id, {
      project: a.project,
      revision,
      updatedAt: Date.now(),
    });
    if (a.checkpoint) {
      await ctx.db.insert("versions", {
        owner: s.owner,
        siteId: a.id,
        project: a.project,
        revision,
        label: text(a.checkpoint, 100),
      });
      const vs = await ctx.db
        .query("versions")
        .withIndex("by_siteId", (q) => q.eq("siteId", a.id))
        .order("desc")
        .take(31);
      if (vs.length > 30) await ctx.db.delete("versions", vs[30]._id);
    }
    return revision;
  },
});
export const settings = mutation({
  args: { id: v.id("sites"), name: v.string(), description: v.string() },
  returns: v.null(),
  handler: async (ctx, a) => {
    await ownSite(ctx, a.id);
    await ctx.db.patch("sites", a.id, {
      name: text(a.name),
      description: a.description.slice(0, 300),
      updatedAt: Date.now(),
    });
    return null;
  },
});
export const publish = mutation({
  args: { id: v.id("sites"), pages: v.string(), revision: v.number() },
  returns: v.null(),
  handler: async (ctx, a) => {
    const s = await ownSite(ctx, a.id);
    if (s.revision !== a.revision)
      throw new ConvexError("Save the latest revision before publishing.");
    if (new TextEncoder().encode(a.pages).length > 400000)
      throw new ConvexError("Export is too large.");
    const pages = JSON.parse(a.pages);
    if (
      !Array.isArray(pages) ||
      !pages.length ||
      pages.length > 50 ||
      pages.some(
        (p) =>
          typeof p.html !== "string" ||
          typeof p.css !== "string" ||
          typeof p.id !== "string" ||
          typeof p.name !== "string",
      )
    )
      throw new ConvexError("Invalid page export.");
    const issues = publicationIssues(pages);
    if (issues.length) throw new ConvexError(issues.join(" "));
    await ctx.db.patch("sites", a.id, {
      published: a.pages,
      publishedAt: Date.now(),
    });
    return null;
  },
});
export const unpublish = mutation({
  args: { id: v.id("sites") },
  returns: v.null(),
  handler: async (ctx, a) => {
    await ownSite(ctx, a.id);
    await ctx.db.patch("sites", a.id, {
      published: undefined,
      publishedAt: undefined,
    });
    return null;
  },
});
export const publicSite = query({
  args: { slug: v.string() },
  returns: v.union(
    v.null(),
    v.object({ name: v.string(), description: v.string(), pages: v.string() }),
  ),
  handler: async (ctx, a) => {
    const s = await ctx.db
      .query("sites")
      .withIndex("by_slug", (q) => q.eq("slug", a.slug))
      .unique();
    return s?.published
      ? { name: s.name, description: s.description, pages: s.published }
      : null;
  },
});
export const versions = query({
  args: { id: v.id("sites") },
  returns: v.array(schema.doc("versions")),
  handler: async (ctx, a) => {
    await ownSite(ctx, a.id);
    return await ctx.db
      .query("versions")
      .withIndex("by_siteId", (q) => q.eq("siteId", a.id))
      .order("desc")
      .take(30);
  },
});
export const removeSite = mutation({
  args: { id: v.id("sites") },
  returns: v.null(),
  handler: async (ctx, a) => {
    await ownSite(ctx, a.id);
    for (const ver of await ctx.db
      .query("versions")
      .withIndex("by_siteId", (q) => q.eq("siteId", a.id))
      .take(31))
      await ctx.db.delete("versions", ver._id);
    await ctx.db.delete("sites", a.id);
    await ctx.scheduler.runAfter(
      0,
      internal.workspace.deleteRemovedSiteSnapshots,
      { id: a.id },
    );
    return null;
  },
});
export const saveRecord = mutation({
  args: {
    id: v.optional(v.id("records")),
    kind,
    name: v.string(),
    email: v.string(),
    company: v.string(),
    status: v.string(),
    notes: v.string(),
  },
  returns: v.id("records"),
  handler: async (ctx, a) => {
    const u = await owner(ctx);
    text(a.name);
    if (
      a.notes.length > 40000 ||
      a.email.length > 300 ||
      a.company.length > 300 ||
      a.status.length > 40
    )
      throw new ConvexError("Record exceeds supported length.");
    const { id, ...fields } = a;
    if (id) {
      const r = await ctx.db.get("records", id);
      if (!r || r.owner !== u || r.kind !== a.kind)
        throw new ConvexError("Record not found.");
      await ctx.db.patch("records", id, { ...fields, updatedAt: Date.now() });
      return id;
    }
    if (
      (
        await ctx.db
          .query("records")
          .withIndex("by_owner_and_kind", (q) =>
            q.eq("owner", u).eq("kind", a.kind),
          )
          .take(200)
      ).length >= 200
    )
      throw new ConvexError("Development limit: 200 records per tab.");
    return await ctx.db.insert("records", {
      ...fields,
      owner: u,
      updatedAt: Date.now(),
    });
  },
});
export const removeRecord = mutation({
  args: { id: v.id("records") },
  returns: v.null(),
  handler: async (ctx, a) => {
    const u = await owner(ctx);
    const r = await ctx.db.get("records", a.id);
    if (!r || r.owner !== u) throw new ConvexError("Record not found.");
    await ctx.db.delete("records", a.id);
    return null;
  },
});
export const uploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    await owner(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
export const addAsset = mutation({
  args: { storageId: v.id("_storage"), name: v.string() },
  returns: v.id("assets"),
  handler: async (ctx, a) => {
    const u = await owner(ctx),
      meta = await ctx.db.system.get("_storage", a.storageId);
    if (
      !meta ||
      meta.size > 10 * 1024 * 1024 ||
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "application/pdf",
      ].includes(meta.contentType || "")
    )
      throw new ConvexError("Use PNG, JPEG, WebP, GIF or PDF, up to 10 MB.");
    if (
      await ctx.db
        .query("assets")
        .withIndex("by_storageId", (q) => q.eq("storageId", a.storageId))
        .unique()
    )
      throw new ConvexError("File already registered.");
    if (
      (
        await ctx.db
          .query("assets")
          .withIndex("by_owner", (q) => q.eq("owner", u))
          .take(200)
      ).length >= 200
    )
      throw new ConvexError("Development limit: 200 assets.");
    return await ctx.db.insert("assets", {
      owner: u,
      storageId: a.storageId,
      name: text(a.name),
      type: meta.contentType!,
      size: meta.size,
    });
  },
});
export const assets = query({
  args: {},
  returns: v.array(
    v.object({
      id: v.id("assets"),
      name: v.string(),
      type: v.string(),
      size: v.number(),
      url: v.union(v.null(), v.string()),
    }),
  ),
  handler: async (ctx) => {
    const u = await owner(ctx),
      rows = await ctx.db
        .query("assets")
        .withIndex("by_owner", (q) => q.eq("owner", u))
        .order("desc")
        .take(200);
    return await Promise.all(
      rows.map(async (r) => ({
        id: r._id,
        name: r.name,
        type: r.type,
        size: r.size,
        url: await ctx.storage.getUrl(r.storageId),
      })),
    );
  },
});
