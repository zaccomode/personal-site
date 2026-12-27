import { env } from "cloudflare:workers";
import { dev } from "$app/env";
import type { Handle } from "@sveltejs/kit/hooks";
import { ORIGIN } from "#lib/site.ts";
import { verifyAccessJwt } from "#lib/server/access.ts";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function refuse(status: number, message: string) {
  return new Response(message, {
    status,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

/**
 * The owner, signed in through Cloudflare Access. Access sits in front of
 * /admin, but its token is checked here too, so a request that reaches the
 * Worker another way is still refused.
 */
async function signIn(request: Request, url: URL): Promise<App.Locals["owner"] | Response> {
  const site = request.headers.get("Sec-Fetch-Site");
  if (!SAFE_METHODS.has(request.method) && site !== null && site !== "same-origin") {
    return refuse(403, "Cross-site requests can't change anything");
  }
  if (dev && url.hostname === "localhost") return { email: null };
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    return refuse(503, "Sign-in isn't set up yet");
  }
  const jwt = request.headers.get("Cf-Access-Jwt-Assertion");
  const identity =
    jwt &&
    (await verifyAccessJwt(jwt, { teamDomain: env.ACCESS_TEAM_DOMAIN, aud: env.ACCESS_AUD }));
  return identity || refuse(403, "Not signed in");
}

export const handle: Handle = async ({ event, resolve }) => {
  const { url, request, route } = event;

  // One address for the public site, so search engines don't see two copies.
  if (url.hostname === "isaacshea.com") {
    return new Response(null, {
      status: 301,
      headers: { Location: `${ORIGIN}${url.pathname}${url.search}` },
    });
  }

  const isAdmin = route.id?.startsWith("/admin") || /^\/admin(\/|$)/i.test(url.pathname);
  if (isAdmin) {
    const owner = await signIn(request, url);
    if (owner instanceof Response) return owner;
    event.locals.owner = owner;
  }

  const response = await resolve(event);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-Frame-Options", "DENY");
  if (isAdmin) response.headers.set("Cache-Control", "private, no-store");
  // Only the public pages at the public address belong in search results.
  if (isAdmin || url.origin !== ORIGIN) response.headers.set("X-Robots-Tag", "noindex");
  return response;
};
