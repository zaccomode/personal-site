import { allPosts } from "#lib/server/db.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  posts: (await allPosts()).map(({ id, title, status, publishedOn }) => ({
    id,
    title,
    status,
    publishedOn,
  })),
});
