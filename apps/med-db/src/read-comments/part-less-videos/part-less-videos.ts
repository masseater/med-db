import { Array as Arr, Effect, Option, pipe } from "effect";
import type { FileSystem, Path, PlatformError } from "effect";

import { readVideoFiles } from "#/catalog/index.ts";
import type { CatalogDataError } from "#/catalog/index.ts";

/** @hime5 med-db.read-comments.part-less-videos.video */
export type Video = Readonly<{ id: number; videoId: string }>;

/** @hime5 med-db.read-comments.part-less-videos.niconico-key */
const NICONICO_KEY = /^(?:sm|nm|so)\d+$/u;

const hasNoParts = (parts: readonly unknown[] | undefined): boolean =>
  pipe(Option.fromUndefinedOr(parts), Option.filter(Arr.isReadonlyArrayNonEmpty), Option.isNone);

/** @stability experimental */
export const partLessVideos = (
  data: string,
): Effect.Effect<
  readonly Video[],
  CatalogDataError | PlatformError.PlatformError,
  FileSystem.FileSystem | Path.Path
> =>
  readVideoFiles(data).pipe(
    Effect.map(
      Arr.flatMap(({ id, videoId, parts }) =>
        pipe(
          Arr.fromNullishOr(videoId),
          Arr.filter((key) => hasNoParts(parts) && NICONICO_KEY.test(key)),
          Arr.map((key): Video => ({ id, videoId: key })),
        ),
      ),
    ),
  );
