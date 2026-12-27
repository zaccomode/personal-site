import { expect, it } from "vitest";
import { parseData, postSchema, projectSchema } from "#lib/server/schemas.ts";

const form = (data: unknown) => {
  const formData = new FormData();
  formData.set("data", JSON.stringify(data));
  return formData;
};

const post = {
  title: "Title",
  slug: "a-title",
  description: "",
  body: "Text",
  status: "draft",
  publishedOn: "2026-12-27",
};

const project = {
  name: "Name",
  slug: "name",
  kind: "major",
  tagline: "Tagline",
  description: "",
  body: "",
  imageUrl: "https://cdn.isaacshea.com/a.png#900x500",
  imageAlt: "",
  links: [{ label: "Visit", url: "https://example.com", icon: "web" }],
  status: "published",
};

it("accepts what the editors send", () => {
  expect(parseData(postSchema, form(post))).toEqual({ data: post });
  expect(parseData(projectSchema, form(project))).toEqual({ data: project });
});

it.each(["", "Has Capitals", "a/b", "../admin", "-a", "a--b"])("rejects the address %j", (slug) => {
  expect(parseData(postSchema, form({ ...post, slug }))).toEqual({
    message: "Address: Use lowercase letters, numbers and single hyphens",
  });
});

it("rejects links that aren't web addresses", () => {
  const links = [{ label: "Bad", url: "javascript:alert(1)", icon: "web" }];
  expect(parseData(projectSchema, form({ ...project, links }))).toEqual({
    message: "Links: Enter a full web address",
  });
});

it("rejects a form with no data", () => {
  expect(parseData(postSchema, new FormData())).toHaveProperty("message");
});
