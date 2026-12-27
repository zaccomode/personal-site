/**
 * Verifies the Cloudflare Access JWT in `Cf-Access-Jwt-Assertion`: the RS256
 * signature against the team's published keys (matched by `kid`), the
 * audience, the issuer and the expiry. Access in front of /admin is not
 * enough on its own: a request that reaches the Worker another way has no
 * valid JWT and is refused.
 */

interface AccessKeys {
  keys: (JsonWebKey & { kid?: string })[];
}

interface JwtHeader {
  alg?: string;
  kid?: string;
}

interface JwtPayload {
  aud?: string | string[];
  iss?: string;
  exp?: number;
  nbf?: number;
  email?: string;
}

export interface AccessConfig {
  teamDomain: string;
  aud: string;
  /** Fetches the team's keys; replaced in tests. */
  fetchKeys?: (teamDomain: string) => Promise<AccessKeys>;
  now?: number;
}

const KEY_TTL_MS = 60 * 60 * 1000;
let keyCache: { teamDomain: string; keys: AccessKeys; fetchedAt: number } | null = null;

async function fetchAccessKeys(teamDomain: string): Promise<AccessKeys> {
  const res = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`Fetching Access keys failed: ${res.status}`);
  return res.json();
}

async function getKeys(config: AccessConfig, forceRefresh: boolean): Promise<AccessKeys> {
  const now = Date.now();
  if (
    !forceRefresh &&
    keyCache?.teamDomain === config.teamDomain &&
    now - keyCache.fetchedAt < KEY_TTL_MS
  ) {
    return keyCache.keys;
  }
  const keys = await (config.fetchKeys ?? fetchAccessKeys)(config.teamDomain);
  keyCache = { teamDomain: config.teamDomain, keys, fetchedAt: now };
  return keys;
}

/** Test hook: forget cached keys. */
export function resetAccessKeyCache() {
  keyCache = null;
}

function base64UrlDecode(segment: string): Uint8Array<ArrayBuffer> {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function decodeJson<T>(segment: string): T {
  return JSON.parse(new TextDecoder().decode(base64UrlDecode(segment))) as T;
}

/** Returns the signed-in email if the JWT is valid, or null. */
export async function verifyAccessJwt(
  jwt: string,
  config: AccessConfig,
): Promise<{ email: string | null } | null> {
  if (!config.teamDomain || !config.aud) return null;
  const parts = jwt.split(".");
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, signaturePart] = parts as [string, string, string];

  let header: JwtHeader;
  let payload: JwtPayload;
  try {
    header = decodeJson<JwtHeader>(headerPart);
    payload = decodeJson<JwtPayload>(payloadPart);
  } catch {
    return null;
  }
  if (header.alg !== "RS256" || !header.kid) return null;

  // Access rotates its keys: on an unknown kid, refetch once before refusing.
  let jwk = (await getKeys(config, false)).keys.find((key) => key.kid === header.kid);
  jwk ??= (await getKeys(config, true)).keys.find((key) => key.kid === header.kid);
  if (!jwk) return null;

  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const signed = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    base64UrlDecode(signaturePart),
    signed,
  );
  if (!valid) return null;

  const nowSeconds = Math.floor((config.now ?? Date.now()) / 1000);
  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audiences.includes(config.aud)) return null;
  if (payload.iss !== `https://${config.teamDomain}`) return null;
  if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) return null;
  if (typeof payload.nbf === "number" && payload.nbf > nowSeconds + 60) return null;

  return { email: payload.email ?? null };
}
