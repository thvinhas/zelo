export class ReauthRequiredError extends Error {
  constructor(message = "Login do Google expirou") {
    super(message);
    this.name = "ReauthRequiredError";
  }
}

export function isTokenFresh(expiresAt: number | null, nowSec: number): boolean {
  return expiresAt != null && expiresAt - 60 > nowSec;
}

export function isAllowedEmail(email: string | null | undefined, allowed: string | undefined): boolean {
  if (!email || !allowed) return false;
  return email.trim().toLowerCase() === allowed.trim().toLowerCase();
}

export async function refreshAccessToken(p: {
  refreshToken: string | null;
  clientId: string;
  clientSecret: string;
  nowSec: number;
  fetchImpl?: typeof fetch;
}): Promise<{ accessToken: string; expiresAt: number; refreshToken: string | null }> {
  if (!p.refreshToken) throw new ReauthRequiredError();
  const fetchImpl = p.fetchImpl ?? fetch;
  const res = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: p.clientId,
      client_secret: p.clientSecret,
      refresh_token: p.refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new ReauthRequiredError();
  const body = (await res.json()) as { access_token: string; expires_in: number; refresh_token?: string };
  return {
    accessToken: body.access_token,
    expiresAt: p.nowSec + body.expires_in,
    refreshToken: body.refresh_token ?? null,
  };
}
