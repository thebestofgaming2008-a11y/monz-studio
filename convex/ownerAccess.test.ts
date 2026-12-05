/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import schema from "./schema";
import { registerGoogleOwner, assertWorkspaceOwner } from "./ownerAccess";
const modules = import.meta.glob("./**/*.ts");
const args = {
  type: "oauth",
  provider: { id: "google" },
  existingUserId: null,
  profile: {
    email: "owner@example.invalid",
    emailVerified: true,
    googleSubject: "google-owner-123",
    name: "Owner",
  },
};
beforeEach(() => vi.stubEnv("OWNER_GOOGLE_EMAIL", "owner@example.invalid"));
afterEach(() => vi.unstubAllEnvs());
describe("Single Google owner", () => {
  it("rejects unset configuration, other emails, unverified emails and non-Google login before creating users", async () => {
    const t = convexTest(schema, modules);
    for (const change of [
      { profile: { ...args.profile, email: "other@example.invalid" } },
      { profile: { ...args.profile, emailVerified: false } },
      { provider: { id: "password" }, type: "credentials" },
    ])
      await expect(
        t.run((ctx) => registerGoogleOwner(ctx, { ...args, ...change })),
      ).rejects.toThrow("not authorized");
    vi.stubEnv("OWNER_GOOGLE_EMAIL", "");
    await expect(
      t.run((ctx) => registerGoogleOwner(ctx, args)),
    ).rejects.toThrow("not authorized");
    expect(await t.run((ctx) => ctx.db.query("users").take(2))).toHaveLength(0);
  });
  it("creates one owner and reuses it on subsequent logins", async () => {
    const t = convexTest(schema, modules);
    const id = await t.run((ctx) => registerGoogleOwner(ctx, args));
    expect(
      await t.run((ctx) =>
        registerGoogleOwner(ctx, { ...args, existingUserId: id }),
      ),
    ).toBe(id);
    expect(await t.run((ctx) => ctx.db.query("users").take(2))).toHaveLength(1);
    expect(
      await t.run((ctx) => ctx.db.query("workspaceOwner").take(2)),
    ).toHaveLength(1);
  });
  it("pins the Google subject even when another account claims the allowed email", async () => {
    const t = convexTest(schema, modules);
    await t.run((ctx) => registerGoogleOwner(ctx, args));
    await expect(
      t.run((ctx) =>
        registerGoogleOwner(ctx, {
          ...args,
          profile: { ...args.profile, googleSubject: "different-sub" },
        }),
      ),
    ).rejects.toThrow("another Google account");
  });
  it("does not give legacy password identities access, even with the same email", async () => {
    const t = convexTest(schema, modules);
    const legacy = await t.run((ctx) =>
      ctx.db.insert("users", { email: args.profile.email }),
    );
    const id = await t.run((ctx) => registerGoogleOwner(ctx, args));
    expect(id).not.toBe(legacy);
    await expect(
      t.run((ctx) => assertWorkspaceOwner(ctx, legacy)),
    ).rejects.toThrow("not authorized");
    await t.run((ctx) => assertWorkspaceOwner(ctx, id));
  });
});
