import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { db } from "@/lib/db";
import { updateGoogleTokens } from "@/lib/db/queries";
import { accounts, sessions, users, verificationTokens } from "@/lib/db/schema";
import { isAllowedEmail } from "@/lib/google/oauth";

const GOOGLE_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/calendar.app.created",
].join(" ");

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers: [
    Google({
      authorization: { params: { scope: GOOGLE_SCOPES, access_type: "offline", prompt: "consent" } },
    }),
  ],
  pages: { signIn: "/login" },
  callbacks: {
    signIn({ user }) {
      return isAllowedEmail(user.email, process.env.ALLOWED_EMAIL);
    },
    session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
  events: {
    // The adapter stores tokens only on the first link; keep them fresh on every login.
    async signIn({ account }) {
      if (account?.provider === "google" && account.access_token) {
        await updateGoogleTokens(account.providerAccountId, {
          access_token: account.access_token,
          expires_at: account.expires_at ?? null,
          refresh_token: account.refresh_token ?? null,
          scope: account.scope ?? null,
        });
      }
    },
  },
});
