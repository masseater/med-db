import { JSON_EXTENSION } from "@r_masseater/glossary";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Order,
  Path,
  Schema,
  String as Str,
  pipe,
} from "effect";
import type { PlatformError } from "effect";

import { PersonFile, SongFile, VideoFile } from "./files.ts";
import type { CatalogFiles, WithId } from "./files.ts";
import { catalogProblems } from "./problems.ts";

const taggedError = Schema.TaggedError;

export class CatalogDataError extends taggedError<
  CatalogDataError,
  { readonly brand: unique symbol }
>()("CatalogDataError", { message: Schema.String }, { identifier: "CatalogDataError" }) {}

/** @hime5 med-db.read-data.start */
const START = 0;

/** @hime5 med-db.read-data.min-id */
const MIN_ID = 1;

/** @hime5 med-db.read-data.read-at-once */
const READ_AT_ONCE = 64;

/** @hime5 med-db.read-data.shown-problems */
const SHOWN_PROBLEMS = 20;

type Decode<Row> = (text: string) => Effect.Effect<Row, Schema.SchemaError>;

/** @hime5 med-db.read-data.files */
type Files = FileSystem.FileSystem | Path.Path;

/** @hime5 med-db.read-data.listed */
type Listed = Readonly<{ name: string; id: number }>;

const isCanonicalId = (stem: string, id: number): boolean =>
  Number.isSafeInteger(id) && id >= MIN_ID && String(id) === stem;

const listedOf = (name: string): readonly Listed[] =>
  pipe(
    Option.liftPredicate(name, Str.endsWith(JSON_EXTENSION)),
    Option.map((file) => Str.slice(START, file.length - JSON_EXTENSION.length)(file)),
    Option.map((stem) => ({ stem, id: Number(stem) })),
    Option.filter(({ stem, id }) => isCanonicalId(stem, id)),
    Option.map(({ id }): Listed => ({ name, id })),
    Option.toArray,
  );

const byId = Order.mapInput(Order.Number, ({ id }: Readonly<{ id: number }>) => id);

const readFile = <Row extends object>(
  directory: string,
  decode: Decode<Row>,
): ((listed: Listed) => Effect.Effect<WithId<Row>, CatalogDataError, Files>) =>
  Effect.fn(function* read({
    name,
    id,
  }: Listed): Effect.fn.Return<WithId<Row>, CatalogDataError, Files> {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const file = path.join(directory, name);
    return yield* fs.readFileString(file).pipe(
      Effect.flatMap(decode),
      Effect.mapBoth({
        onFailure: (cause) => CatalogDataError.make({ message: `${file}: ${cause.message}` }),
        onSuccess: (body) => ({ ...body, id }),
      }),
    );
  });

const filesIn = Effect.fn(function* filesIn<Row extends object>(
  directory: string,
  decode: Decode<Row>,
): Effect.fn.Return<readonly WithId<Row>[], CatalogDataError | PlatformError.PlatformError, Files> {
  const fs = yield* FileSystem.FileSystem;
  const names = yield* fs.readDirectory(directory);
  const listed = pipe(names, Arr.flatMap(listedOf));
  const rows = yield* Effect.forEach(listed, readFile(directory, decode), {
    concurrency: READ_AT_ONCE,
  });
  return Arr.sort(rows, byId);
});

const checked = (files: CatalogFiles): Effect.Effect<CatalogFiles, CatalogDataError> => {
  const problems = catalogProblems(files);
  if (Arr.isReadonlyArrayNonEmpty(problems)) {
    const shown = pipe(Arr.take(problems, SHOWN_PROBLEMS), Arr.join("\n"));
    return Effect.fail(
      CatalogDataError.make({
        message: `med-db data has ${problems.length.toString()} problems:\n${shown}`,
      }),
    );
  }
  return Effect.succeed(files);
};

const decodeVideo = Schema.decodeUnknownEffect(Schema.fromJsonString(VideoFile));

const decodeSong = Schema.decodeUnknownEffect(Schema.fromJsonString(SongFile));

const decodePerson = Schema.decodeUnknownEffect(Schema.fromJsonString(PersonFile));

/** @stability experimental */
export const readVideoFiles = Effect.fn(function* readVideoFiles(
  data: string,
): Effect.fn.Return<
  CatalogFiles["videos"],
  CatalogDataError | PlatformError.PlatformError,
  FileSystem.FileSystem | Path.Path
> {
  const path = yield* Path.Path;
  return yield* filesIn(path.join(data, "videos"), decodeVideo);
});

/** @stability experimental */
export const readCatalog = Effect.fn(function* readCatalog(
  data: string,
): Effect.fn.Return<
  CatalogFiles,
  CatalogDataError | PlatformError.PlatformError,
  FileSystem.FileSystem | Path.Path
> {
  const path = yield* Path.Path;
  const files = yield* Effect.all(
    {
      videos: readVideoFiles(data),
      songs: filesIn(path.join(data, "songs"), decodeSong),
      people: filesIn(path.join(data, "people"), decodePerson),
    },
    { concurrency: "unbounded" },
  );
  return yield* checked(files);
});
