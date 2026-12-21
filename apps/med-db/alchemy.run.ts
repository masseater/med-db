import { sampledStackProps } from "@r_masseater/cloudflare-site/traced-providers";
import { website } from "@r_masseater/plover/stack";
import { Stack } from "alchemy";
import { Effect } from "effect";

import { APP_NAME, requireAppPrefix } from "./src/app-name.ts";
import { SITE_HOST } from "./src/config/index.ts";

/** @hime5 med-db.alchemy.run.sampling */
const SAMPLING = { traceSampleRate: 0.1, logSampleRate: 0.1 };

export default Stack(
  APP_NAME,
  sampledStackProps(SAMPLING),
  Effect.gen(function* stack() {
    const { url } = yield* website("Web", {
      limits: { cpuMs: 1000 },
      domain: SITE_HOST,
      workersDev: false,
    });
    yield* requireAppPrefix;
    return { url };
  }),
);
