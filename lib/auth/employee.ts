import "server-only";
import { headers } from "next/headers";
import { ID_COOKIE } from "./cookies";
import { resolveServerAuthMode, verifyOidcIdToken } from "./session";

const ISSUER = "https://auth.citrate.ai";
const CLIENT = "citrate-atlas";
export const TEAM_STATE_PREFIX = "almanac.";

// A private federation view trusts only the real Atlas registration. A development
// issuer or fixture tier must never grant it access, even on staging.
function trustsAtlas() {
  return resolveServerAuthMode() === "oidc" &&
    process.env.OIDC_ISSUER === ISSUER &&
    process.env.OIDC_JWKS_URL === `${ISSUER}/jwks` &&
    process.env.OIDC_CLIENT_ID === CLIENT &&
    process.env.OIDC_AUDIENCE === CLIENT;
}

export function teamLoginAvailable(origin: string, scope: string): boolean {
  const scopes = scope.split(/\s+/);
  return trustsAtlas() &&
    process.env.OIDC_AUTH_ENDPOINT === `${ISSUER}/auth` &&
    process.env.OIDC_TOKEN_ENDPOINT === `${ISSUER}/token` &&
    process.env.OIDC_REDIRECT_URI === `${origin}/api/auth/callback` &&
    scopes.includes("openid") && scopes.includes("profile");
}

// Plain dot-atom addresses only. Reject whitespace, multiple @ signs, domain
// suffixes, subdomains and display names rather than trying to normalize them.
function employeeAddress(email: unknown) {
  if (typeof email !== "string") return false;
  const parts = email.split("@");
  if (parts.length !== 2 || Buffer.byteLength(parts[0]) > 64) return false;
  return /^(?:getcitrate|citrate)\.ai$/i.test(parts[1]) &&
    parts[0].split(".").every(part => /^[\p{L}\p{M}\p{N}!#$%&'*+/=?^_`{|}~-]+$/u.test(part));
}

/** Data source: the signed, short-lived ID token issued by Citrate Identity.
 * The profile scope carries both email claims. Never infer staff access from
 * the docs tier, KYC status, a viewer header, or an unsigned session. */
export async function employeeAccess(): Promise<"granted" | "anonymous" | "denied"> {
  const cookie = (await headers()).get("cookie");
  const ids = cookie?.split(";").map(entry => entry.trim())
    .filter(entry => entry.startsWith(`${ID_COOKIE}=`));
  if (!ids?.length) return "anonymous";
  if (ids.length !== 1 || !trustsAtlas()) return "denied";
  try {
    const token = ids[0].slice(ID_COOKIE.length + 1);
    const data = await verifyOidcIdToken(token, {
      algorithms: ["RS256"], requiredClaims: ["sub", "iat", "exp"], maxTokenAge: 3600,
    });
    const audience = Array.isArray(data.aud) ? data.aud : [data.aud];
    if (typeof data.sub !== "string" || !data.sub.trim() ||
      audience.length !== 1 || audience[0] !== CLIENT ||
      (data.azp !== undefined && data.azp !== CLIENT)) return "denied";
    return data.email_verified === true && employeeAddress(data.email) ? "granted" : "denied";
  } catch {
    // Expired or unverifiable credentials can start a new login.
    return "anonymous";
  }
}
