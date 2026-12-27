import { env } from "cloudflare:workers";
import type { Post, Project, ProjectKind, ProjectLink } from "#lib/types.ts";

interface PostRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  body: string;
  status: Post["status"];
  published_on: string;
  updated_at: string;
}

interface ProjectRow {
  id: string;
  slug: string;
  kind: ProjectKind;
  name: string;
  tagline: string;
  description: string;
  body: string;
  image_url: string;
  image_alt: string;
  links: string;
  status: Project["status"];
  updated_at: string;
}

const toPost = ({ published_on, updated_at, ...row }: PostRow): Post => ({
  ...row,
  publishedOn: published_on,
  updatedAt: updated_at,
});

const toProject = ({ image_url, image_alt, updated_at, links, ...row }: ProjectRow): Project => ({
  ...row,
  imageUrl: image_url,
  imageAlt: image_alt,
  updatedAt: updated_at,
  links: JSON.parse(links) as ProjectLink[],
});

const POST = "id, slug, title, description, body, status, published_on, updated_at";
const PROJECT =
  "id, slug, kind, name, tagline, description, body, image_url, image_alt, links, status, updated_at";

/** Thrown when a save would give two posts, or two projects, the same address. */
export class SlugTakenError extends Error {}

/** Runs a write, turning a broken UNIQUE (slug) constraint into SlugTakenError. */
async function write(statement: D1PreparedStatement): Promise<D1Result> {
  try {
    return await statement.run();
  } catch (cause) {
    if (cause instanceof Error && /UNIQUE constraint failed: \w+\.slug/.test(cause.message)) {
      throw new SlugTakenError("That address is already in use", { cause });
    }
    throw cause;
  }
}

// --- Writing ----------------------------------------------------------------

export async function publishedPosts(): Promise<Post[]> {
  const { results } = await env.DB.prepare(
    `SELECT ${POST} FROM posts WHERE status = 'published' ORDER BY published_on DESC, created_at DESC`,
  ).run<PostRow>();
  return results.map(toPost);
}

export async function publishedPost(slug: string): Promise<Post | null> {
  const row = await env.DB.prepare(
    `SELECT ${POST} FROM posts WHERE slug = ? AND status = 'published'`,
  )
    .bind(slug)
    .first<PostRow>();
  return row && toPost(row);
}

export async function allPosts(): Promise<Post[]> {
  const { results } = await env.DB.prepare(
    `SELECT ${POST} FROM posts ORDER BY status = 'published', published_on DESC, created_at DESC`,
  ).run<PostRow>();
  return results.map(toPost);
}

export async function postById(id: string): Promise<Post | null> {
  const row = await env.DB.prepare(`SELECT ${POST} FROM posts WHERE id = ?`)
    .bind(id)
    .first<PostRow>();
  return row && toPost(row);
}

export type PostInput = Omit<Post, "id" | "updatedAt">;

/** Creates a post, or updates the one with this id. Returns its id, or null if it's gone. */
export async function savePost(id: string | null, post: PostInput): Promise<string | null> {
  const now = new Date().toISOString();
  const values = [
    post.slug,
    post.title,
    post.description,
    post.body,
    post.status,
    post.publishedOn,
  ];
  if (id) {
    const { meta } = await write(
      env.DB.prepare(
        `UPDATE posts SET slug = ?, title = ?, description = ?, body = ?, status = ?,
           published_on = ?, updated_at = ? WHERE id = ?`,
      ).bind(...values, now, id),
    );
    return meta.changes ? id : null;
  }
  const newId = crypto.randomUUID();
  await write(
    env.DB.prepare(
      `INSERT INTO posts (slug, title, description, body, status, published_on, updated_at, created_at, id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(...values, now, now, newId),
  );
  return newId;
}

export const deletePost = (id: string) =>
  env.DB.prepare("DELETE FROM posts WHERE id = ?").bind(id).run();

// --- Projects ---------------------------------------------------------------

export async function publishedProjects(kind?: ProjectKind): Promise<Project[]> {
  const { results } = await env.DB.prepare(
    `SELECT ${PROJECT} FROM projects WHERE status = 'published' AND (?1 IS NULL OR kind = ?1)
     ORDER BY kind, position, created_at`,
  )
    .bind(kind ?? null)
    .run<ProjectRow>();
  return results.map(toProject);
}

export async function publishedProject(slug: string): Promise<Project | null> {
  const row = await env.DB.prepare(
    `SELECT ${PROJECT} FROM projects WHERE slug = ? AND status = 'published'`,
  )
    .bind(slug)
    .first<ProjectRow>();
  return row && toProject(row);
}

export async function allProjects(): Promise<Project[]> {
  const { results } = await env.DB.prepare(
    `SELECT ${PROJECT} FROM projects ORDER BY kind, position, created_at`,
  ).run<ProjectRow>();
  return results.map(toProject);
}

export async function projectById(id: string): Promise<Project | null> {
  const row = await env.DB.prepare(`SELECT ${PROJECT} FROM projects WHERE id = ?`)
    .bind(id)
    .first<ProjectRow>();
  return row && toProject(row);
}

export type ProjectInput = Omit<Project, "id" | "updatedAt">;

/** Creates a project at the end of its list, or updates the one with this id. */
export async function saveProject(
  id: string | null,
  project: ProjectInput,
): Promise<string | null> {
  const now = new Date().toISOString();
  const values = [
    project.slug,
    project.kind,
    project.name,
    project.tagline,
    project.description,
    project.body,
    project.imageUrl,
    project.imageAlt,
    JSON.stringify(project.links),
    project.status,
  ];
  if (id) {
    const { meta } = await write(
      env.DB.prepare(
        `UPDATE projects SET slug = ?, kind = ?, name = ?, tagline = ?, description = ?, body = ?,
           image_url = ?, image_alt = ?, links = ?, status = ?, updated_at = ? WHERE id = ?`,
      ).bind(...values, now, id),
    );
    return meta.changes ? id : null;
  }
  const newId = crypto.randomUUID();
  await write(
    env.DB.prepare(
      `INSERT INTO projects (slug, kind, name, tagline, description, body, image_url, image_alt,
         links, status, updated_at, created_at, id, position)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13,
         (SELECT coalesce(max(position), -1) + 1 FROM projects WHERE kind = ?2))`,
    ).bind(...values, now, now, newId),
  );
  return newId;
}

export const deleteProject = (id: string) =>
  env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();

/** Puts projects in the order of these ids. */
export async function orderProjects(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const update = env.DB.prepare("UPDATE projects SET position = ? WHERE id = ?");
  await env.DB.batch(ids.map((id, position) => update.bind(position, id)));
}
