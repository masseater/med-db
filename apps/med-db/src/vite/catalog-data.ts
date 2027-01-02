import { hrefOf } from "@r_masseater/plover";
import { Array as Arr, Effect, Option, Record as Rec, Schema, String as Str, pipe } from "effect";
import type { FileSystem, Path } from "effect";
import type { Plugin } from "vite-plus";

import { summariesOf } from "#/catalog-views/index.ts";
import { CatalogDataError, catalogOf, readCatalog } from "#/catalog/index.ts";
import type { CatalogFiles } from "#/catalog/index.ts";
import { AppRoute } from "#/routes/index.ts";

/** @hime5 med-db.catalog-data.prefix */
const PREFIX = "virtual:med-db/";

/** @hime5 med-db.catalog-data.resolved */
const RESOLVED = "\0virtual:med-db/";

/** @hime5 med-db.catalog-data.server-only */
const SERVER_ONLY = ["catalog", "pages"];

type PageHref = ReturnType<typeof hrefOf<typeof AppRoute>>;

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const moduleOf = (value: unknown): Effect.Effect<string, Schema.SchemaError> =>
  encodeJson(value).pipe(
    Effect.flatMap(encodeJson),
    Effect.map((source) => `export const data = JSON.parse(${source});`),
  );

const pagesOf = ({ videos, songs, people }: CatalogFiles): readonly PageHref[] =>
  pipe(
    [
      AppRoute.Videos({ search: {} }),
      AppRoute.Songs({ search: {} }),
      AppRoute.People({ search: {} }),
      AppRoute.Search({ search: {} }),
      ...pipe(
        videos,
        Arr.map(({ id }) => AppRoute.Video({ params: { id } })),
      ),
      ...pipe(
        songs,
        Arr.map(({ id }) => AppRoute.Song({ params: { id } })),
      ),
      ...pipe(
        people,
        Arr.map(({ id }) => AppRoute.Person({ params: { id } })),
      ),
    ],
    Arr.map((route) => hrefOf(AppRoute, route)),
  );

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

const sourceOf = Effect.fn(function* sourceOf<Failure, Services>(
  files: Effect.Effect<CatalogFiles, Failure, Services>,
  name: string,
  environment: string,
): Effect.fn.Return<string, CatalogDataError | Failure | Schema.SchemaError, Services> {
  if (environment === "client" && Arr.contains(SERVER_ONLY, name)) {
    return yield* moduleOf([]);
  }
  const read = yield* files;
  const content = yield* contentOf(name, read);
  return yield* moduleOf(content);
});

/** @stability experimental */
export const catalogData = Effect.fn(function* catalogData(
  data: string,
): Effect.fn.Return<Plugin, never, FileSystem.FileSystem | Path.Path> {
  const context = yield* Effect.context<FileSystem.FileSystem | Path.Path>();
  const files = yield* Effect.cached(readCatalog(data));
  const run = Effect.runPromiseWith(context);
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
        Option.map((name) => run(sourceOf(files, name, environment))),
        Option.getOrNull,
      );
    },
  };
});
