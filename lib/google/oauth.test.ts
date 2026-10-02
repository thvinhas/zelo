import { describe, expect, it, vi } from "vitest";
import { isAllowedEmail, isTokenFresh, ReauthRequiredError, refreshAccessToken } from "./oauth";

describe("isTokenFresh", () => {
  it("is fresh with more than 60s left", () => expect(isTokenFresh(1000, 900)).toBe(true));
  it("is stale within 60s of expiry", () => expect(isTokenFresh(1000, 950)).toBe(false));
  it("is stale without an expiry", () => expect(isTokenFresh(null, 0)).toBe(false));
});

describe("isAllowedEmail", () => {
  it("matches case-insensitively", () => expect(isAllowedEmail("Eu@Gmail.com", "eu@gmail.com")).toBe(true));
  it("denies other emails", () => expect(isAllowedEmail("x@gmail.com", "eu@gmail.com")).toBe(false));
  it("denies everything when not configured", () => expect(isAllowedEmail("eu@gmail.com", "")).toBe(false));
});

describe("refreshAccessToken", () => {
  it("posts to the token endpoint and returns the new token", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ access_token: "new", expires_in: 3600 }), { status: 200 }),
    );
    const r = await refreshAccessToken({ refreshToken: "rt", clientId: "id", clientSecret: "s", nowSec: 100, fetchImpl });
    expect(r).toEqual({ accessToken: "new", expiresAt: 3700, refreshToken: null });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://oauth2.googleapis.com/token");
    expect(String(init.body)).toContain("grant_type=refresh_token");
    expect(String(init.body)).toContain("refresh_token=rt");
  });

  it("throws ReauthRequiredError when Google rejects the refresh token", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response('{"error":"invalid_grant"}', { status: 400 }));
    await expect(
      refreshAccessToken({ refreshToken: "rt", clientId: "id", clientSecret: "s", nowSec: 0, fetchImpl }),
    ).rejects.toBeInstanceOf(ReauthRequiredError);
  });

  it("throws ReauthRequiredError without a refresh token", async () => {
    await expect(
      refreshAccessToken({ refreshToken: null, clientId: "id", clientSecret: "s", nowSec: 0, fetchImpl: vi.fn() }),
    ).rejects.toBeInstanceOf(ReauthRequiredError);
  });
});
