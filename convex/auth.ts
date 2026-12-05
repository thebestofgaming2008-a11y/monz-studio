import { convexAuth } from "@convex-dev/auth/server";
import Google from "@auth/core/providers/google";
import { registerGoogleOwner, assertWorkspaceOwner } from "./ownerAccess";
import type { MutationCtx } from "./_generated/server";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Google({
      authorization: {
        params: { prompt: "select_account", scope: "openid email profile" },
      },
      profile(profile) {
        return {
          id: profile.sub,
          googleSubject: profile.sub,
          email: profile.email,
          emailVerified: profile.email_verified === true,
          name: profile.name,
          image: profile.picture,
        };
      },
    }),
  ],
  callbacks: {
    createOrUpdateUser: (ctx: MutationCtx, args) =>
      registerGoogleOwner(ctx, args),
    beforeSessionCreation: (ctx: MutationCtx, { userId }) =>
      assertWorkspaceOwner(ctx, userId),
  },
});
