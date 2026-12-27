import { ORIGIN } from "#lib/site.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = () =>
  new Response(`User-agent: *\nDisallow: /admin\n\nSitemap: ${ORIGIN}/sitemap.xml\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
