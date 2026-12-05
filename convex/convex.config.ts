import { defineApp } from "convex/server";
import { v } from "convex/values";
export default defineApp({
  env: { OWNER_GOOGLE_EMAIL: v.optional(v.string()) },
});
