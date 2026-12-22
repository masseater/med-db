import { fileURLToPath } from "node:url";

import { alchemyTasks, deployCheckedBy, servesPage } from "@r_masseater/cloudflare-site/run-tasks";
import { plover } from "@r_masseater/plover/vite";
import { defineConfig } from "vite-plus";
import type { UserConfig } from "vite-plus";

import { SITE_ORIGIN } from "./src/config/index.ts";
import { catalogData } from "./src/vite/index.ts";

/** @hime5 med-db.vite.config.app-config */
const appConfig: UserConfig = {
  msch: {
    devDependencies: {
      "plover reads the OpenTelemetry packages as optional peers": { use: ["instrumentation"] },
      "plover renders the pages at build time in Miniflare": { dependencies: ["miniflare"] },
    },
    fallow: {
      ignoreExports: [{ file: "virtual-*.d.ts", exports: ["data"] }],
    },
  },
  run: {
    tasks: {
      ...alchemyTasks(),
      "comment-tracklists": { command: "node bin/comment-tracklists.ts", cache: false },
      "deploy:production": deployCheckedBy({
        stage: "production",
        checks: [
          servesPage({ url: `${SITE_ORIGIN}/`, marker: 'property="og:title"' }),
          servesPage({ url: `${SITE_ORIGIN}/videos`, marker: 'property="og:title"' }),
          servesPage({ url: `${SITE_ORIGIN}/videos/1`, marker: 'property="og:title"' }),
        ],
      }),
    },
  },
  test: { isolate: false, include: ["src/**/*.test.{ts,tsx}"] },
  plugins: [
    catalogData(fileURLToPath(new URL("./data", import.meta.url))),
    plover({ browserSampleRate: 0.1 }),
  ],
};

export default defineConfig(appConfig);
