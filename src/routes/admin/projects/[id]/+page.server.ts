import { error, fail, redirect } from "@sveltejs/kit";
import { SlugTakenError, deleteProject, projectById, saveProject } from "#lib/server/db.ts";
import { parseData, projectSchema } from "#lib/server/schemas.ts";
import type { ProjectInput } from "#lib/server/db.ts";
import type { Actions, PageServerLoad } from "./$types";

const EMPTY: ProjectInput = {
  slug: "",
  kind: "major",
  name: "",
  tagline: "",
  description: "",
  body: "",
  imageUrl: "",
  imageAlt: "",
  links: [],
  status: "draft",
};

export const load: PageServerLoad = async ({ params }) => {
  if (params.id === "new") return { id: null, project: EMPTY };
  const found = await projectById(params.id);
  if (!found) error(404, "Project not found");
  const { id, updatedAt: _, ...project } = found;
  return { id, project };
};

export const actions: Actions = {
  save: async ({ params, request }) => {
    const parsed = parseData(projectSchema, await request.formData());
    if ("message" in parsed) return fail(400, { message: parsed.message });
    const isNew = params.id === "new";
    let id: string | null;
    try {
      id = await saveProject(isNew ? null : params.id, parsed.data);
    } catch (cause) {
      if (cause instanceof SlugTakenError) return fail(409, { message: cause.message });
      throw cause;
    }
    if (!id) return fail(404, { message: "This project has been deleted" });
    if (isNew) redirect(303, `/admin/projects/${id}`);
  },
  delete: async ({ params }) => {
    await deleteProject(params.id);
    redirect(303, "/admin/projects");
  },
};
