import type { InferEnv, UnwrapConfig } from "cf/config";
import type config from "../../../cloudflare.config.ts";

type WorkerEnv = InferEnv<UnwrapConfig<typeof config>["worker"]>;

declare global {
  namespace Cloudflare {
    interface Env extends WorkerEnv {
      /** A secret: an upload token for the cdn project. Uploads are off without it. */
      CDN_TOKEN?: string;
    }
  }
}
