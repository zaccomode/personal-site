import { publishedPosts, publishedProjects } from "#lib/server/db.ts";
import { escapeXml } from "#lib/server/xml.ts";
import { ORIGIN } from "#lib/site.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async () => {
  const [posts, projects] = await Promise.all([publishedPosts(), publishedProjects()]);
  const pages: { path: string; updatedAt?: string }[] = [
    { path: "/" },
    { path: "/minor-projects" },
    { path: "/writing" },
    ...posts.map(({ slug, updatedAt }) => ({ path: `/writing/${slug}`, updatedAt })),
    ...projects.map(({ slug, updatedAt }) => ({ path: `/projects/${slug}`, updatedAt })),
  ];
  const urls = pages.map(
    ({ path, updatedAt }) =>
      `<url><loc>${escapeXml(ORIGIN + path)}</loc>${updatedAt ? `<lastmod>${updatedAt}</lastmod>` : ""}</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
