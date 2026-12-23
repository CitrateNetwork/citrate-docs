import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { exportJWK, generateKeyPair, SignJWT, type JWK, type JWTPayload } from "jose";
import { employeeAccess } from "@/lib/auth/employee";
import { ID_COOKIE, PKCE_STATE_COOKIE, PKCE_VERIFIER_COOKIE } from "@/lib/auth/cookies";
import { verifySession } from "@/lib/auth/session";
import { GET as login } from "@/app/api/auth/login/route";
import { GET as callback } from "@/app/api/auth/callback/route";

const request = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => request.headers }));

const origin = "https://docs.citrate.ai";
const issuer = "https://auth.citrate.ai";
const client = "citrate-atlas";
const callbackUrl = origin + "/api/auth/callback";
const now = Math.floor(Date.now() / 1000);
let signingKey: CryptoKey;
let jwk: JWK;

beforeAll(async () => {
  const keys = await generateKeyPair("RS256");
  signingKey = keys.privateKey;
  jwk = await exportJWK(keys.publicKey);
});
beforeEach(() => {
  request.headers = new Headers();
  vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "oidc");
  vi.stubEnv("OIDC_CLIENT_ID", client);
  vi.stubEnv("OIDC_AUDIENCE", client);
  vi.stubEnv("OIDC_ISSUER", issuer);
  vi.stubEnv("OIDC_JWKS_URL", issuer + "/jwks");
  vi.stubEnv("OIDC_AUTH_ENDPOINT", issuer + "/auth");
  vi.stubEnv("OIDC_TOKEN_ENDPOINT", issuer + "/token");
  vi.stubEnv("OIDC_REDIRECT_URI", callbackUrl);
  vi.stubEnv("OIDC_SCOPES", undefined);
  vi.stubGlobal("fetch", async (url: string | URL) => {
    expect(String(url)).toBe(issuer + "/jwks");
    return Response.json({ keys: [{ ...jwk, alg: "RS256", kid: "test" }] });
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function sign(claims: JWTPayload = {}, key = signingKey) {
  const token = await new SignJWT({
    iss: issuer, aud: client, sub: "member", iat: now, exp: now + 3600,
    email: "developer@citrate.ai", email_verified: true, ...claims,
  }).setProtectedHeader({ alg: "RS256", kid: "test" }).sign(key);
  request.headers.set("cookie", ID_COOKIE + "=" + token);
  return token;
}

describe("employee access via signed Citrate Identity profile", () => {
  it.each(["member@citrate.ai", "Dev.Two+ops@GETCITRATE.AI", "Zoë@citrate.ai"])("accepts %s without granting a docs tier", async email => {
    await sign({ email });
    expect(await employeeAccess()).toBe("granted");
    const docs = await verifySession(new Request(origin, { headers: request.headers }));
    expect(docs.authenticated).toBe(true);
    expect(docs.entitlement?.tier).toBe("public");
  });

  it.each([
    "member@sub.citrate.ai", "member@citrate.ai.example", "member@fakegetcitrate.ai",
    "member@getcitrate.ai.", "a@example.net@citrate.ai", "@citrate.ai", ".a@citrate.ai",
    "a..b@citrate.ai", "a @citrate.ai", "a@citrate.ai\n", "member@cıtrate.ai", "a@citrateXai",
  ])("denies ambiguous or unapproved address %j", async email => {
    await sign({ email });
    expect(await employeeAccess()).toBe("denied");
  });

  it.each([
    { email: undefined }, { email: ["a@citrate.ai"] },
    { email_verified: false }, { email_verified: "true" }, { email_verified: undefined },
    { sub: "" }, { sub: " " }, { aud: [client, "other"] }, { azp: "other" },
  ])("rejects invalid profile %j", async claims => {
    await sign(claims);
    expect(await employeeAccess()).toBe("denied");
  });

  it.each([
    { iss: "https://elsewhere.example" }, { aud: "other" },
    { sub: undefined }, { iat: undefined }, { exp: undefined },
    { iat: now - 3700 }, { iat: now + 600 }, { exp: now - 60 },
  ])("rejects invalid session %j", async claims => {
    await sign(claims);
    expect(await employeeAccess()).toBe("anonymous");
  });

  it("does not trust a signature from a different key or an unsigned fixture", async () => {
    await sign({}, (await generateKeyPair("RS256")).privateKey);
    expect(await employeeAccess()).toBe("anonymous");
    const unsigned = Buffer.from(JSON.stringify({ sub: "u", email: "a@citrate.ai", email_verified: true })).toString("base64url");
    request.headers.set("cookie", ID_COOKIE + "=" + unsigned);
    expect(await employeeAccess()).toBe("anonymous");
  });

  it("rejects duplicate ID cookies and ignores viewer and bearer headers", async () => {
    const token = await sign();
    request.headers.set("cookie", ID_COOKIE + "=" + token + "; " + ID_COOKIE + "=other");
    expect(await employeeAccess()).toBe("denied");
    request.headers.delete("cookie");
    request.headers.set("x-codex-dev-viewer", "admin");
    request.headers.set("authorization", "Bearer " + token);
    expect(await employeeAccess()).toBe("anonymous");
  });

  it.each([
    ["OIDC_CLIENT_ID", "another"], ["OIDC_AUDIENCE", ""],
    ["OIDC_ISSUER", "https://staging.example"], ["OIDC_JWKS_URL", "https://staging.example/jwks"],
    ["NEXT_PUBLIC_AUTH_MODE", "mock"],
  ])("rejects alternate or missing %s", async (name, value) => {
    await sign();
    vi.stubEnv(name, value);
    vi.stubEnv("ALLOW_MOCK_AUTH", "1");
    expect(await employeeAccess()).toBe("denied");
  });
});

describe("team sign-in uses the registered PKCE flow", () => {
  it("keeps the preview callback and PKCE cookies on the same registered origin", async () => {
    vi.stubEnv("ALMANAC_STORE_MODE", "private-blob");
    const atlas = "https://citrate-atlas.vercel.app";
    vi.stubEnv("OIDC_REDIRECT_URI", atlas + "/api/auth/callback");
    vi.stubEnv("OIDC_SCOPES", "openid profile");
    const start = await login(new Request(atlas + "/api/auth/login?almanac=1"));
    const authorize = new URL(start.headers.get("location")!);
    expect(authorize.searchParams.get("redirect_uri")).toBe(atlas + "/api/auth/callback");
    expect(authorize.searchParams.get("scope")).toBe("openid profile");
    const state = authorize.searchParams.get("state")!;
    const cookie = start.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
    const exchange = vi.fn();
    vi.stubGlobal("fetch", exchange);
    expect((await login(new Request(origin + "/api/auth/login"))).status).toBe(503);
    expect((await callback(new Request(callbackUrl + "?code=code&state=" + state, { headers: { cookie } }))).status).toBe(400);
    expect(exchange).not.toHaveBeenCalled();
  });

  it.each([
    ["?almanac=1&returnTo=https://other.example", "/ecosystem?view=team"],
    ["", "/"], ["?almanac=https://other.example", "/"],
  ])("returns only to the fixed destination for %j", async (query, destination) => {
    const start = await login(new Request(origin + "/api/auth/login" + query));
    expect(start.status).toBe(302);
    const authorize = new URL(start.headers.get("location")!);
    expect(authorize.origin + authorize.pathname).toBe(issuer + "/auth");
    expect(authorize.searchParams.get("scope")?.split(" ")).toContain("profile");
    expect(authorize.searchParams.get("code_challenge_method")).toBe("S256");
    const cookie = start.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
    const state = authorize.searchParams.get("state")!;
    expect(cookie).toContain(PKCE_VERIFIER_COOKIE + "=");
    expect(cookie).toContain(PKCE_STATE_COOKIE + "=" + state);
    const exchange = vi.fn(async () => Response.json({ id_token: "test-id-token" }));
    vi.stubGlobal("fetch", exchange);
    const finish = (value: string) => callback(new Request(callbackUrl + "?code=code&state=" + value, { headers: { cookie } }));
    expect((await finish("almanac." + state)).status).toBe(400);
    expect(exchange).not.toHaveBeenCalled();
    const redirect = await finish(state);
    expect(exchange).toHaveBeenCalledOnce();
    expect(redirect.status).toBe(302);
    expect(redirect.headers.get("location")).toBe(destination);
    expect(redirect.headers.get("cache-control")).toContain("no-store");
    expect(redirect.headers.get("set-cookie")).toContain(ID_COOKIE + "=test-id-token");
  });

  it.each([
    ["OIDC_REDIRECT_URI", "https://example.com/api/auth/callback"],
    ["OIDC_SCOPES", "openid"], ["OIDC_ISSUER", ""],
    ["OIDC_AUTH_ENDPOINT", "https://other.example/auth"], ["OIDC_TOKEN_ENDPOINT", ""],
  ])("refuses team login if %s is incompatible", async (name, value) => {
    vi.stubEnv(name, value);
    const start = await login(new Request(origin + "/api/auth/login?almanac=1"));
    expect(start.status).toBe(503);
    expect(start.headers.has("location")).toBe(false);
  });
});
