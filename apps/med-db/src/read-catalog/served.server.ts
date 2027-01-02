import { Effect } from "effect";

import { CatalogData } from "#/catalog/index.server.ts";

/** @hime5 med-db.served.server.by-id */
export type ById = Readonly<{ id: number }>;

export const served = Effect.fn(function* served<Args, Found>(
  read: (args: Args) => Effect.Effect<Found, never, CatalogData>,
): Effect.fn.Return<(args: Args) => Effect.Effect<Found>, never, CatalogData> {
  const catalog = yield* CatalogData;
  return (args: Args): Effect.Effect<Found> =>
    read(args).pipe(Effect.provideService(CatalogData, catalog));
});
