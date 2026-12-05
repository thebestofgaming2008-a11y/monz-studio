import { ConvexError } from "convex/values";
import { env, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

export function allowedEmail(email: unknown) {
  const allowed = env.OWNER_GOOGLE_EMAIL?.trim().toLowerCase();
  return (
    !!allowed &&
    typeof email === "string" &&
    email.trim().toLowerCase() === allowed
  );
}
export async function registerGoogleOwner(
  ctx: MutationCtx,
  args: {
    type: string;
    provider: { id: string };
    existingUserId: Id<"users"> | null;
    profile: Record<string, unknown>;
  },
) {
  const p = args.profile;
  if (
    args.type !== "oauth" ||
    args.provider.id !== "google" ||
    p.emailVerified !== true ||
    !allowedEmail(p.email) ||
    typeof p.googleSubject !== "string" ||
    !p.googleSubject
  )
    throw new ConvexError("This Google account is not authorized.");
  const owner = await ctx.db
    .query("workspaceOwner")
    .withIndex("by_key", (q) => q.eq("key", "owner"))
    .unique();
  if (owner) {
    if (
      owner.googleSubject !== p.googleSubject ||
      (args.existingUserId && args.existingUserId !== owner.userId)
    )
      throw new ConvexError(
        "This workspace already belongs to another Google account.",
      );
    return owner.userId;
  }
  // A fresh Google user never inherits a password identity or its old sessions.
  const userId = await ctx.db.insert("users", {
    email: String(p.email).trim().toLowerCase(),
    emailVerificationTime: Date.now(),
    ...(typeof p.name === "string" ? { name: p.name } : {}),
    ...(typeof p.image === "string" ? { image: p.image } : {}),
  });
  await ctx.db.insert("workspaceOwner", {
    key: "owner",
    userId,
    googleSubject: p.googleSubject,
    email: String(p.email).trim().toLowerCase(),
  });
  return userId;
}
export async function assertWorkspaceOwner(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
) {
  const owner = await ctx.db
    .query("workspaceOwner")
    .withIndex("by_key", (q) => q.eq("key", "owner"))
    .unique();
  if (!owner || owner.userId !== userId || !allowedEmail(owner.email))
    throw new ConvexError("This account is not authorized.");
}
