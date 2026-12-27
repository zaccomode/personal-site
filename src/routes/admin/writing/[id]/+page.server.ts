import { error, fail, redirect } from "@sveltejs/kit";
import { SlugTakenError, deletePost, postById, savePost } from "#lib/server/db.ts";
import { parseData, postSchema } from "#lib/server/schemas.ts";
import { today } from "#lib/text.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  if (params.id === "new") {
    return {
      id: null,
      post: {
        slug: "",
        title: "",
        description: "",
        body: "",
        status: "draft" as const,
        publishedOn: today(),
      },
    };
  }
  const found = await postById(params.id);
  if (!found) error(404, "Post not found");
  const { id, updatedAt: _, ...post } = found;
  return { id, post };
};

export const actions: Actions = {
  save: async ({ params, request }) => {
    const parsed = parseData(postSchema, await request.formData());
    if ("message" in parsed) return fail(400, { message: parsed.message });
    const isNew = params.id === "new";
    let id: string | null;
    try {
      id = await savePost(isNew ? null : params.id, parsed.data);
    } catch (cause) {
      if (cause instanceof SlugTakenError) return fail(409, { message: cause.message });
      throw cause;
    }
    if (!id) return fail(404, { message: "This post has been deleted" });
    if (isNew) redirect(303, `/admin/writing/${id}`);
  },
  delete: async ({ params }) => {
    await deletePost(params.id);
    redirect(303, "/admin/writing");
  },
};
