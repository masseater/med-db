import { fileURLToPath } from "node:url";

import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { alchemyTasks, deployCheckedBy, servesPage } from "@r_masseater/cloudflare-site/run-tasks";
import { plover } from "@r_masseater/plover/vite";
import { ManagedRuntime, Option } from "effect";
import { defineConfig } from "vite-plus";
import type { UserConfig } from "vite-plus";

import { SEARCH_INDEX_ORIGIN, SITE_NAME, SITE_ORIGIN } from "./src/config/index.ts";
import { theme } from "./src/theme.ts";
import { catalogData } from "./src/vite/index.ts";

/** @hime5 med-db.vite.config.catalog-folder */
const CATALOG_FOLDER = fileURLToPath(new URL("./data", import.meta.url));

/** @hime5 med-db.vite.config.catalog */
const catalog = await ManagedRuntime.make(nodeServices).runPromise(catalogData(CATALOG_FOLDER));

/** @hime5 med-db.vite.config.app-config */
const appConfig: UserConfig = {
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
    catalog,
    plover({
      name: SITE_NAME,
      theme,
      visibility: {
        origin: SITE_ORIGIN,
        image: "/icon-512.png",
        indexed: Option.isSome(SEARCH_INDEX_ORIGIN),
        routes: [
          "/",
          "/people",
          "/people/:id",
          "/search",
          "/songs",
          "/songs/:id",
          "/videos",
          "/videos/:id",
        ],
      },
      sampling: { browser: 0.1 },
      optOut: { login: "Everyone reads the public catalog without an account" },
    }),
  ],
};

export default defineConfig(appConfig);
