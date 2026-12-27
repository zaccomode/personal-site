import { allProjects } from "#lib/server/db.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const projects = (await allProjects()).map(({ id, name, kind, status }) => ({
    key: id,
    name,
    kind,
    status,
  }));
  return {
    major: projects.filter(({ kind }) => kind === "major"),
    minor: projects.filter(({ kind }) => kind === "minor"),
  };
};
