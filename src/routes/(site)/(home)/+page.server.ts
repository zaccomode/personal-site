import { publishedProjects } from "#lib/server/db.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  projects: (await publishedProjects("major")).map(({ slug, name, tagline, imageUrl }) => ({
    slug,
    name,
    tagline,
    imageUrl,
  })),
});
