import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

// The schema is normally optional, but Convex Auth
// requires indexes defined on `authTables`.
// The schema provides more precise TypeScript types.
export default defineSchema({
  ...authTables,
  workspaceOwner: defineTable({
    key: v.literal("owner"),
    userId: v.id("users"),
    googleSubject: v.string(),
    email: v.string(),
  }).index("by_key", ["key"]),
  sites: defineTable({
    projectType: v.optional(v.union(v.literal("content"), v.literal("store"))),
    owner: v.id("users"),
    name: v.string(),
    slug: v.string(),
    description: v.string(),
    project: v.string(),
    activeSnapshot: v.optional(v.id("snapshots")),
    revision: v.number(),
    updatedAt: v.number(),
    publishedAt: v.optional(v.number()),
    published: v.optional(v.string()),
  })
    .index("by_owner", ["owner"])
    .index("by_slug", ["slug"]),
  records: defineTable({
    owner: v.id("users"),
    kind: v.union(v.literal("clients"), v.literal("contracts")),
    name: v.string(),
    email: v.string(),
    company: v.string(),
    status: v.string(),
    notes: v.string(),
    updatedAt: v.number(),
  }).index("by_owner_and_kind", ["owner", "kind"]),
  snapshots: defineTable({
    owner: v.id("users"),
    siteId: v.id("sites"),
    storageId: v.id("_storage"),
    requestId: v.string(),
    digest: v.string(),
    revision: v.number(),
    previous: v.optional(v.id("snapshots")),
    label: v.optional(v.string()),
  })
    .index("by_siteId_and_revision", ["siteId", "revision"])
    .index("by_siteId_and_requestId", ["siteId", "requestId"]),
  versions: defineTable({
    owner: v.id("users"),
    siteId: v.id("sites"),
    project: v.string(),
    label: v.string(),
    revision: v.number(),
  }).index("by_siteId", ["siteId"]),
  assets: defineTable({
    owner: v.id("users"),
    storageId: v.id("_storage"),
    name: v.string(),
    type: v.string(),
    size: v.number(),
  })
    .index("by_owner", ["owner"])
    .index("by_storageId", ["storageId"]),
});
