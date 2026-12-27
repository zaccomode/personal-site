import { publishedProjects } from "#lib/server/db.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  projects: (await publishedProjects("minor")).map(({ slug, name, tagline }) => ({
    slug,
    name,
    tagline,
  })),
});
