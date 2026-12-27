import { z } from "zod";
import { LINK_ICONS } from "#lib/types.ts";

const webUrl = z.url({ protocol: /^https?$/, error: "Enter a full web address" });
const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens")
  .max(100);
/** What the editors call each field, where it differs from its name. */
const FIELD_NAMES: Record<string, string> = {
  slug: "Address",
  publishedOn: "Date",
  body: "Text",
  imageUrl: "Image",
  imageAlt: "Image description",
};

const status = z.enum(["draft", "published"]);

export const postSchema = z.object({
  title: z.string().trim().min(1, "Add a title").max(200),
  slug,
  description: z.string().trim().max(500),
  body: z.string().max(500_000),
  status,
  publishedOn: z.iso.date("Choose a date"),
});

export const projectSchema = z.object({
  name: z.string().trim().min(1, "Add a name").max(100),
  slug,
  kind: z.enum(["major", "minor"]),
  tagline: z.string().trim().min(1, "Add a tagline").max(200),
  description: z.string().trim().max(1000),
  body: z.string().max(500_000),
  // Locally imported content uses paths under /content/images.
  imageUrl: z.union([z.literal(""), webUrl, z.string().startsWith("/content/images/")]),
  imageAlt: z.string().trim().max(500),
  links: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Give every link a label").max(50),
        url: webUrl,
        icon: z.enum(LINK_ICONS),
      }),
    )
    .max(5),
  status,
});

/**
 * Reads the JSON the editor sends in a form's `data` field. Returns the first
 * problem as a message when it isn't valid.
 */
export function parseData<T>(
  schema: z.ZodType<T>,
  form: FormData,
): { data: T } | { message: string } {
  let input: unknown;
  try {
    input = JSON.parse(String(form.get("data")));
  } catch {
    return { message: "The form couldn't be read. Try again." };
  }
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data };
  const issue = result.error.issues[0];
  const name = String(issue?.path[0] ?? "form");
  const field = FIELD_NAMES[name] ?? name[0]?.toUpperCase() + name.slice(1);
  return { message: `${field}: ${issue?.message ?? "not valid"}` };
}
