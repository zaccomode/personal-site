import { error } from "@sveltejs/kit";
import { renderMarkdown } from "#lib/markdown.ts";
import { publishedProject } from "#lib/server/db.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const project = await publishedProject(params.slug);
  if (!project) error(404, "Project not found");
  const { slug, kind, name, tagline, description, body, imageUrl, imageAlt, links } = project;
  return {
    project: { slug, kind, name, tagline, description, imageUrl, imageAlt, links },
    html: renderMarkdown(body),
  };
};
