import type { hrefOf } from "@r_masseater/plover";

import type { AppRoute } from "#/routes/index.ts";

type PageHref = ReturnType<typeof hrefOf<typeof AppRoute>>;

export declare const data: readonly Exclude<
  PageHref,
  `${string}?${string}` | `${string}#${string}`
>[];
