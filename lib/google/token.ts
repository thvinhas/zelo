import { getGoogleAccount, updateGoogleTokens } from "@/lib/db/queries";
import { isTokenFresh, ReauthRequiredError, refreshAccessToken } from "./oauth";

export async function getGoogleAccessToken(userId: string): Promise<string> {
  const account = await getGoogleAccount(userId);
  if (!account?.access_token) throw new ReauthRequiredError();

  const nowSec = Math.floor(Date.now() / 1000);
  if (isTokenFresh(account.expires_at, nowSec)) return account.access_token;

  const refreshed = await refreshAccessToken({
    refreshToken: account.refresh_token,
    clientId: process.env.AUTH_GOOGLE_ID!,
    clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    nowSec,
  });
  await updateGoogleTokens(account.providerAccountId, {
    access_token: refreshed.accessToken,
    expires_at: refreshed.expiresAt,
    refresh_token: refreshed.refreshToken,
  });
  return refreshed.accessToken;
}
