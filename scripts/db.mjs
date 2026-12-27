// Runs the cf CLI against the database named in database.json.
//   node scripts/db.mjs migrate [--local]
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PLACEHOLDER = "00000000-0000-4000-8000-000000000000";
const root = new URL("..", import.meta.url);
const { id } = JSON.parse(readFileSync(new URL("database.json", root), "utf8"));

/** Stops the script when it's about to change a live database that doesn't exist yet. */
export function requireDatabase() {
  if (id !== PLACEHOLDER) return;
  console.error("database.json has no real database ID yet. See “Going live” in the README.");
  process.exit(1);
}

/** Runs `cf d1 <command> <database id> <args>`, stopping the script if it fails. */
export function d1(command, args, { local }) {
  if (!local) requireDatabase();
  const result = spawnSync(
    "npx",
    ["--no-install", "cf", "d1", ...command, id, ...args, ...(local ? ["--local"] : [])],
    { cwd: fileURLToPath(root), stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" },
  );
  if (result.status !== 0) {
    console.error(result.stdout, result.stderr);
    process.exit(result.status ?? 1);
  }
  return result.stdout;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] !== "migrate") {
    console.error("Usage: node scripts/db.mjs migrate [--local]");
    process.exit(1);
  }
  const local = process.argv.includes("--local");
  console.log(d1(["migrations", "apply"], [], { local }).trim() || "Nothing to apply");
}
