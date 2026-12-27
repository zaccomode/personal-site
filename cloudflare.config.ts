import { bindings, defineConfig } from "cf/config";
import database from "./database.json" with { type: "json" };

const config = defineConfig({
  accountId: "de6c16aec67f961c8b9c27e8591417ad",
  worker: {
    name: "personal-site",
    compatibilityDate: "2026-12-01",
    // The trial address. The live hostnames still belong to the old Cloudflare
    // Pages project: see "Going live" in the README before adding them.
    workersDev: true,
    // domains: ["www.isaacshea.com", "isaacshea.com"],
    observability: { enabled: true },
    env: {
      // Writing and projects. The scripts read the same ID.
      DB: bindings.d1({ id: database.id, name: database.name }),
      // The Cloudflare Access application in front of /admin. While ACCESS_AUD
      // is empty, /admin refuses every request.
      ACCESS_TEAM_DOMAIN: bindings.text<string>("zaccomode.cloudflareaccess.com"),
      ACCESS_AUD: bindings.text<string>(
        "fb6edd70d0e18a91d299c3c45e538b337e8016013ccb34821d6fb4698aa33615",
      ),
      // Where the signed-in area stores images: the cdn project's API.
      CDN_API: bindings.text<string>("https://media.isaacshea.com/api"),
      CDN_BUCKET: bindings.text<string>("personal-site"),
    },
  },
});

export default config;
