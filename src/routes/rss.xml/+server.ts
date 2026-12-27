import { firstParagraph } from "#lib/markdown.ts";
import { publishedPosts } from "#lib/server/db.ts";
import { escapeXml } from "#lib/server/xml.ts";
import { NAME, ORIGIN } from "#lib/site.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async () => {
  const items = (await publishedPosts()).map(({ slug, title, description, body, publishedOn }) => {
    const url = escapeXml(`${ORIGIN}/writing/${slug}`);
    return `<item>
<title>${escapeXml(title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${new Date(`${publishedOn}T00:00:00Z`).toUTCString()}</pubDate>
<description>${escapeXml(description || firstParagraph(body))}</description>
</item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${NAME}</title>
<link>${ORIGIN}/writing</link>
<description>Writing by ${NAME}</description>
<language>en-AU</language>
<atom:link href="${ORIGIN}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel>
</rss>
`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
};
