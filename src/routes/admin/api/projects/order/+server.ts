import { z } from "zod";
import { orderProjects } from "#lib/server/db.ts";
import type { RequestHandler } from "./$types";

const schema = z.object({ ids: z.array(z.uuid()).max(500) });

export const PUT: RequestHandler = async ({ request }) => {
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success) return Response.json({ message: "Not a list of projects" }, { status: 400 });
  await orderProjects(result.data.ids);
  return new Response(null, { status: 204 });
};
