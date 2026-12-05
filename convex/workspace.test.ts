/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import schema from "./schema";
import { api, internal } from "./_generated/api";
const modules = import.meta.glob("./**/*.ts");
const project = JSON.stringify({
  pages: [{ id: "home", name: "Home", component: "<h1>Owned content</h1>" }],
});
beforeEach(() => vi.stubEnv("OWNER_GOOGLE_EMAIL", "one@example.invalid"));
afterEach(() => vi.unstubAllEnvs());
async function setup() {
  const t = convexTest(schema, modules);
  const [a, b] = await t.run(async (ctx) => [
    await ctx.db.insert("users", { email: "one@example.invalid" }),
    await ctx.db.insert("users", { email: "two@example.invalid" }),
  ]);
  await t.run((ctx) =>
    ctx.db.insert("workspaceOwner", {
      key: "owner",
      userId: a,
      email: "one@example.invalid",
      googleSubject: "owner-sub",
    }),
  );
  const [sessionA, sessionB] = await t.run(async (ctx) => [
    await ctx.db.insert("authSessions", {
      userId: a,
      expirationTime: Date.now() + 3600000,
    }),
    await ctx.db.insert("authSessions", {
      userId: b,
      expirationTime: Date.now() + 3600000,
    }),
  ]);
  return {
    t,
    one: t.withIdentity({ subject: a + "|" + sessionA }),
    two: t.withIdentity({ subject: b + "|" + sessionB }),
    userA: a,
    sessionA,
    sessionB,
  };
}
describe("Private workspace and publishing", () => {
  it('persists both project types and keeps legacy creation compatible',async()=>{
    const {one,two}=await setup();
    for(const projectType of ['content','store'] as const){
      const id=await one.mutation(api.workspace.createSite,{name:'Isolated type test',projectType});
      expect((await one.query(api.workspace.getSite,{id}))?.projectType).toBe(projectType);
      await expect(two.query(api.workspace.getSite,{id})).rejects.toThrow();
    }
    const id=await one.mutation(api.workspace.createSite,{name:'Legacy caller'});
    expect((await one.query(api.workspace.getSite,{id}))?.projectType).toBe('store');
  });
  it("rejects revoked sessions and a forged owner identity paired with another user's session", async () => {
    const { t, one, userA, sessionA, sessionB } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Sessions",
    });
    const forged = t.withIdentity({ subject: userA + "|" + sessionB });
    await expect(forged.query(api.workspace.getSite, { id })).rejects.toThrow(
      "session is no longer authorized",
    );
    await t.run((ctx) => ctx.db.delete("authSessions", sessionA));
    await expect(one.query(api.workspace.getSite, { id })).rejects.toThrow(
      "session is no longer authorized",
    );
    await expect(
      one.action(api.workspace.readSnapshot, { id }),
    ).rejects.toThrow("session is no longer authorized");
    await expect(
      one.action(api.workspace.saveSnapshot, {
        id,
        project,
        revision: 0,
        requestId: "revoked-save",
      }),
    ).rejects.toThrow("session is no longer authorized");
  });
  it("rejects unresolved publication content on the backend and preserves the previous published version", async () => {
    const { one, t } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Publication",
    });
    const s = await one.query(api.workspace.getSite, { id });
    const pages = JSON.stringify([
      { id: "home", name: "Home", html: "<h1>Public content</h1>", css: "" },
    ]);
    await one.mutation(api.workspace.publish, { id, pages, revision: 0 });
    for (const marker of [
      'data-theme-review="required"',
      'data-commerce-slot="price"',
      'data-media-required="true"',
      'data-link-review="required"',
    ]) {
      await expect(
        one.mutation(api.workspace.publish, {
          id,
          revision: 0,
          pages: JSON.stringify([
            {
              id: "home",
              name: "Home",
              html: `<div ${marker}>Unresolved</div>`,
              css: "",
            },
          ]),
        }),
      ).rejects.toThrow();
      expect(
        (await t.query(api.workspace.publicSite, { slug: s.slug }))?.pages,
      ).toBe(pages);
    }
  });
  it("migrates atomically, keeps legacy recovery content, and reconciles retried save acknowledgements", async () => {
    const { one, t } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Snapshot test",
    });
    const before = await one.query(api.workspace.getSite, { id });
    const request = {
      id,
      project,
      revision: 0,
      requestId: "request-first",
      checkpoint: "First snapshot",
    };
    expect(await one.action(api.workspace.saveSnapshot, request)).toBe(1);
    expect(await one.action(api.workspace.saveSnapshot, request)).toBe(1);
    expect(await one.action(api.workspace.readSnapshot, { id })).toEqual({
      project,
      revision: 1,
    });
    const current = await one.query(api.workspace.getSite, { id });
    expect(current.project).toBe(before.project);
    expect(current.activeSnapshot).toBeTruthy();
    expect(await one.query(api.workspace.snapshotHistory, { id })).toHaveLength(
      1,
    );
    expect(
      await t.query(api.workspace.publicSite, { slug: before.slug }),
    ).toBeNull();
    await expect(
      one.mutation(api.workspace.saveSite, { id, project, revision: 1 }),
    ).rejects.toThrow("snapshot storage");
    await expect(
      one.action(api.workspace.saveSnapshot, {
        ...request,
        project: project.replace("Owned", "Changed"),
      }),
    ).rejects.toThrow("reused");
  });
  it("denies private snapshot reads, histories, and writes to unauthenticated and non-owner callers", async () => {
    const { one, two, t } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Private",
    });
    await one.action(api.workspace.saveSnapshot, {
      id,
      project,
      revision: 0,
      requestId: "private-first",
    });
    for (const caller of [two, t]) {
      await expect(
        caller.action(api.workspace.readSnapshot, { id }),
      ).rejects.toThrow();
      await expect(
        caller.query(api.workspace.snapshotHistory, { id }),
      ).rejects.toThrow();
      await expect(
        caller.action(api.workspace.saveSnapshot, {
          id,
          project,
          revision: 1,
          requestId: "unauthorized",
        }),
      ).rejects.toThrow();
    }
    const other = await one.mutation(api.workspace.createSite, {
      name: "Another",
    });
    const s = await one.query(api.workspace.getSite, { id });
    await expect(
      one.action(api.workspace.readSnapshot, {
        id: other,
        snapshotId: s.activeSnapshot!,
      }),
    ).rejects.toThrow("not found");
  });
  it("retains active content on validation failure, stale commit, and interrupted staging", async () => {
    const { one, t } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Failures",
    });
    await one.action(api.workspace.saveSnapshot, {
      id,
      project,
      revision: 0,
      requestId: "valid-first",
    });
    const current = await one.query(api.workspace.getSite, { id });
    await expect(
      one.action(api.workspace.saveSnapshot, {
        id,
        project: JSON.stringify({ pages: [null] }),
        revision: 1,
        requestId: "invalid-page",
      }),
    ).rejects.toThrow("unique page IDs");
    await expect(
      one.action(api.workspace.saveSnapshot, {
        id,
        project,
        revision: 0,
        requestId: "stale-request",
      }),
    ).rejects.toThrow("newer version");
    // Upload completed but the action was interrupted before reference commit.
    const staged = await t.run((ctx) => ctx.storage.store(new Blob([project])));
    expect(
      (await one.query(api.workspace.getSite, { id })).activeSnapshot,
    ).toBe(current.activeSnapshot);
    await expect(
      one.mutation(internal.workspace.commitSnapshot, {
        id,
        storageId: staged,
        digest: "test",
        revision: 0,
        requestId: "staged-stale",
      }),
    ).rejects.toThrow("newer version");
    expect(await one.action(api.workspace.readSnapshot, { id })).toEqual({
      project,
      revision: 1,
    });
    await t.run((ctx) => ctx.storage.delete(staged));
  });
  it("supports larger snapshots, preserves the 50-page limit, and restores prior content as a new revision", async () => {
    const { one } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Restore",
    });
    await one.action(api.workspace.saveSnapshot, {
      id,
      project,
      revision: 0,
      requestId: "restore-first",
    });
    const initial = (await one.query(api.workspace.getSite, { id }))
      .activeSnapshot!;
    const larger = JSON.stringify({
      pages: [{ id: "home", component: "x".repeat(450000) }],
    });
    await one.action(api.workspace.saveSnapshot, {
      id,
      project: larger,
      revision: 1,
      requestId: "larger-second",
    });
    const prior = await one.action(api.workspace.readSnapshot, {
      id,
      snapshotId: initial,
    });
    await one.action(api.workspace.saveSnapshot, {
      id,
      project: prior.project,
      revision: 2,
      requestId: "restore-third",
      checkpoint: "Restored",
    });
    expect(await one.action(api.workspace.readSnapshot, { id })).toEqual({
      project,
      revision: 3,
    });
    const tooMany = JSON.stringify({
      pages: Array.from({ length: 51 }, (_, i) => ({ id: `p${i}` })),
    });
    await expect(
      one.action(api.workspace.saveSnapshot, {
        id,
        project: tooMany,
        revision: 3,
        requestId: "too-many-pages",
      }),
    ).rejects.toThrow("50 pages");
  });
  it("starts empty and rejects unauthenticated access", async () => {
    const { t, one } = await setup();
    expect(await one.query(api.workspace.dashboard, {})).toEqual({
      sites: [],
      clients: [],
      contracts: [],
    });
    await expect(t.query(api.workspace.dashboard, {})).rejects.toThrow(
      "Please sign in",
    );
  });
  it("isolates sites, records and versions between owners", async () => {
    const { one, two } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Website",
    });
    await expect(two.query(api.workspace.getSite, { id })).rejects.toThrow(
      "not authorized",
    );
    await expect(
      two.mutation(api.workspace.saveSite, { id, project, revision: 0 }),
    ).rejects.toThrow("not authorized");
    await expect(
      two.mutation(api.workspace.removeSite, { id }),
    ).rejects.toThrow("not authorized");
    await expect(two.query(api.workspace.versions, { id })).rejects.toThrow(
      "not authorized",
    );
    const rid = await one.mutation(api.workspace.saveRecord, {
      kind: "clients",
      name: "Client",
      email: "",
      company: "",
      status: "Active",
      notes: "",
    });
    await expect(
      two.mutation(api.workspace.removeRecord, { id: rid }),
    ).rejects.toThrow("not authorized");
    await expect(two.query(api.workspace.dashboard, {})).rejects.toThrow(
      "not authorized",
    );
  });
  it("protects newer saves from stale writes and retains restore points", async () => {
    const { one } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Website",
    });
    expect(
      await one.mutation(api.workspace.saveSite, {
        id,
        project,
        revision: 0,
        checkpoint: "First",
      }),
    ).toBe(1);
    await expect(
      one.mutation(api.workspace.saveSite, { id, project, revision: 0 }),
    ).rejects.toThrow("newer version");
    expect((await one.query(api.workspace.versions, { id }))[0].project).toBe(
      project,
    );
  });
  it("exposes only explicitly published snapshots and supports unpublishing", async () => {
    const { one, t, two } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Website",
    });
    const s = await one.query(api.workspace.getSite, { id });
    expect(
      await t.query(api.workspace.publicSite, { slug: s.slug }),
    ).toBeNull();
    const pages = JSON.stringify([
      { id: "home", name: "Home", html: "<h1>Public</h1>", css: "" },
    ]);
    await expect(
      two.mutation(api.workspace.publish, { id, pages, revision: 0 }),
    ).rejects.toThrow("not authorized");
    await one.mutation(api.workspace.publish, { id, pages, revision: 0 });
    await one.mutation(api.workspace.saveSite, { id, project, revision: 0 });
    const pub = await t.query(api.workspace.publicSite, { slug: s.slug });
    expect(pub?.pages).toBe(pages);
    expect(pub).not.toHaveProperty("owner");
    expect(pub).not.toHaveProperty("project");
    await expect(
      one.mutation(api.workspace.publish, { id, pages, revision: 0 }),
    ).rejects.toThrow("latest revision");
    await one.mutation(api.workspace.unpublish, { id });
    expect(
      await t.query(api.workspace.publicSite, { slug: s.slug }),
    ).toBeNull();
  });
  it("bounds history and deletes dependent versions", async () => {
    const { one, t } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Website",
    });
    for (let revision = 0; revision < 32; revision++)
      await one.mutation(api.workspace.saveSite, {
        id,
        project,
        revision,
        checkpoint: "Saved",
      });
    expect(await one.query(api.workspace.versions, { id })).toHaveLength(30);
    await one.mutation(api.workspace.removeSite, { id });
    expect(
      await t.run((ctx) => ctx.db.query("versions").take(40)),
    ).toHaveLength(0);
  });
  it("rejects invalid and oversized documents", async () => {
    const { one } = await setup();
    const id = await one.mutation(api.workspace.createSite, {
      name: "Website",
    });
    await expect(
      one.mutation(api.workspace.saveSite, { id, project: "{}", revision: 0 }),
    ).rejects.toThrow("pages");
    await expect(
      one.mutation(api.workspace.saveSite, {
        id,
        project: "x".repeat(400001),
        revision: 0,
      }),
    ).rejects.toThrow("limit");
  });
});
