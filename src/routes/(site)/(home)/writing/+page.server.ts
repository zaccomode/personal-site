import { firstParagraph } from "#lib/markdown.ts";
import { publishedPosts } from "#lib/server/db.ts";
import { truncate } from "#lib/text.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  posts: (await publishedPosts()).map(({ slug, title, description, body }) => ({
    slug,
    title,
    // The card shows four lines, so it never needs more than this.
    text: truncate(description || firstParagraph(body), 300),
  })),
});
