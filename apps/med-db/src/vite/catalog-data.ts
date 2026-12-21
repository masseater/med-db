import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { Array as Arr, Effect, Option, Record as Rec, Schema, String as Str, pipe } from "effect";
import type { Plugin } from "vite-plus";

import { summariesOf } from "#/catalog-views/index.ts";
import { CatalogDataError, catalogOf, readCatalog } from "#/catalog/index.ts";
import type { CatalogFiles } from "#/catalog/index.ts";

/** @hime5 med-db.catalog-data.prefix */
const PREFIX = "virtual:med-db/";

/** @hime5 med-db.catalog-data.resolved */
const RESOLVED = "\0virtual:med-db/";

/** @hime5 med-db.catalog-data.server-only */
const SERVER_ONLY = ["catalog", "pages"];

/** @hime5 med-db.catalog-data.list-pages */
const LIST_PAGES = ["/videos", "/songs", "/people", "/search"];

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const moduleOf = (value: unknown): Effect.Effect<string, Schema.SchemaError> =>
  encodeJson(value).pipe(
    Effect.flatMap(encodeJson),
    Effect.map((source) => `export const data = JSON.parse(${source});`),
  );

const idsOf = (rows: readonly Readonly<{ id: number }>[], route: string): readonly string[] =>
  pipe(
    rows,
    Arr.map(({ id }) => `${route}/${id.toString()}`),
  );

const pagesOf = (files: CatalogFiles): readonly string[] => [
  ...LIST_PAGES,
  ...idsOf(files.videos, "/videos"),
  ...idsOf(files.songs, "/songs"),
  ...idsOf(files.people, "/people"),
];

const contentOf = (name: string, files: CatalogFiles): Effect.Effect<unknown, CatalogDataError> => {
  const lists = summariesOf(catalogOf(files));
  const contents: Readonly<Record<string, () => unknown>> = {
    catalog: () => files,
    pages: () => pagesOf(files),
    videos: () => lists.videos,
    songs: () => lists.songs,
    people: () => lists.people,
  };
  return pipe(
    Rec.get(contents, name),
    Option.map((content) => content()),
    Effect.fromOption,
    Effect.mapError(() => CatalogDataError.make({ message: `med-db has no module ${name}.` })),
  );
};

const nameOf = (id: string): Option.Option<string> =>
  pipe(Option.liftPredicate(id, Str.startsWith(RESOLVED)), Option.map(Str.replace(RESOLVED, "")));

const sourceOf = (
  catalog: Promise<CatalogFiles>,
  name: string,
  environment: string,
): Promise<string> => {
  if (environment === "client" && Arr.contains(SERVER_ONLY, name)) {
    return Effect.runPromise(moduleOf([]));
  }
  return Effect.runPromise(
    Effect.promise(() => catalog).pipe(
      Effect.flatMap((files) => contentOf(name, files)),
      Effect.flatMap(moduleOf),
    ),
  );
};

/** @stability experimental */
export const catalogData = (data: string): Plugin => {
  const loaded = new Map<string, Promise<CatalogFiles>>();
  const catalog = (): Promise<CatalogFiles> => {
    const found = Option.fromUndefinedOr(loaded.get(data));
    return Option.getOrElse(found, () => {
      const reading = Effect.runPromise(readCatalog(data).pipe(Effect.provide(nodeServices)));
      loaded.set(data, reading);
      return reading;
    });
  };
  return {
    name: "med-db-catalog",
    enforce: "pre",
    resolveId(source): string | null {
      return pipe(
        Option.liftPredicate(source, Str.startsWith(PREFIX)),
        Option.map((found) => `${RESOLVED}${Str.replace(PREFIX, "")(found)}`),
        Option.getOrNull,
      );
    },
    load(id): Promise<string> | null {
      const environment = this.environment.name;
      return pipe(
        nameOf(id),
        Option.map((name) => sourceOf(catalog(), name, environment)),
        Option.getOrNull,
      );
    },
  };
};
