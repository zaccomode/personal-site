import { error } from "@sveltejs/kit";
import { firstParagraph, renderMarkdown } from "#lib/markdown.ts";
import { publishedPost } from "#lib/server/db.ts";
import { truncate } from "#lib/text.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const post = await publishedPost(params.slug);
  if (!post) error(404, "Post not found");
  const { slug, title, description, body, publishedOn, updatedAt } = post;
  return {
    post: { slug, title, publishedOn, updatedAt },
    description: description || truncate(firstParagraph(body), 160),
    html: renderMarkdown(body),
  };
};
