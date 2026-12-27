export const LINK_ICONS = ["web", "apple", "android", "github"] as const;
export type LinkIcon = (typeof LINK_ICONS)[number];

export interface ProjectLink {
  label: string;
  url: string;
  icon: LinkIcon;
}

export type Status = "draft" | "published";
export type ProjectKind = "major" | "minor";

export interface Post {
  id: string;
  slug: string;
  title: string;
  description: string;
  body: string;
  status: Status;
  /** YYYY-MM-DD. */
  publishedOn: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  slug: string;
  kind: ProjectKind;
  name: string;
  tagline: string;
  description: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  links: ProjectLink[];
  status: Status;
  updatedAt: string;
}

/** What a project's card shows. */
export type ProjectSummary = Pick<Project, "slug" | "name" | "tagline" | "imageUrl">;
