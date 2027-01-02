import { fileURLToPath } from "node:url";

import { Array as Arr, Config, Console, Effect, Layer, Schema, String as Str, pipe } from "effect";
import { Command } from "effect/cli";

import { Niconico, liveNiconico } from "#/read-comments/nico/index.ts";
import type { NicoError } from "#/read-comments/nico/index.ts";
import { partLessVideos } from "#/read-comments/part-less-videos/index.ts";
import type { Video } from "#/read-comments/part-less-videos/index.ts";
import { candidatesOf } from "#/read-comments/tracklist/index.ts";
import type { Candidate, NicoComment } from "#/read-comments/tracklist/index.ts";

/** @hime5 med-db.read-comments.comment-tracklists-command.from-start */
const FROM_START = 0;

/** @hime5 med-db.read-comments.comment-tracklists-command.unheard */
const UNHEARD = 0;

/** @hime5 med-db.read-comments.comment-tracklists-command.every-video */
const EVERY_VIDEO = 1;

/** @hime5 med-db.read-comments.comment-tracklists-command.default-delay-ms */
const DEFAULT_DELAY_MS = 1500;

/** @hime5 med-db.read-comments.comment-tracklists-command.data-directory */
const DATA_DIRECTORY = fileURLToPath(new URL("../../data", import.meta.url));

/** @hime5 med-db.read-comments.comment-tracklists-command.failures-shown */
const FAILURES_SHOWN = 5;

/** @hime5 med-db.read-comments.comment-tracklists-command.outcome */
type Outcome = Readonly<{
  id: number;
  videoId: string;
  comments: number;
  candidates: readonly Candidate[];
  error: string;
}>;

/** @hime5 med-db.read-comments.comment-tracklists-command.summary */
type Summary = Readonly<{
  read: number;
  failed: number;
  withTracklist: number;
  failures: readonly Pick<Outcome, "videoId" | "error">[];
}>;

/** @hime5 med-db.read-comments.comment-tracklists-command.settings */
const settings = Config.all({
  offset: Config.Number("OFFSET").pipe(Config.withDefault(FROM_START)),
  stride: Config.Number("STRIDE").pipe(Config.withDefault(EVERY_VIDEO)),
  limit: Config.Number("LIMIT"),
  delayMs: Config.Number("DELAY_MS").pipe(Config.withDefault(DEFAULT_DELAY_MS)),
});

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const printJson = (value: unknown): Effect.Effect<void> =>
  encodeJson(value).pipe(Effect.flatMap(Console.log), Effect.orDie);

const heard = (video: Video, comments: readonly NicoComment[]): Outcome => ({
  ...video,
  comments: comments.length,
  candidates: candidatesOf(comments),
  error: "",
});

const missed = (video: Video, { message }: NicoError): Outcome => ({
  ...video,
  comments: UNHEARD,
  candidates: [],
  error: message,
});

const read = (
  niconico: Niconico["Service"],
  delayMs: number,
  video: Video,
): Effect.Effect<Outcome> =>
  niconico.comments(video.videoId).pipe(
    Effect.match({
      onSuccess: (comments) => heard(video, comments),
      onFailure: (error) => missed(video, error),
    }),
    Effect.tap(printJson),
    Effect.tap(() => Effect.sleep(delayMs)),
  );

const chosenOf = (
  all: readonly Video[],
  { offset, stride, limit }: Readonly<{ offset: number; stride: number; limit: number }>,
): readonly Video[] =>
  pipe(all, Arr.chunksOf(stride), Arr.map(Arr.headNonEmpty), Arr.drop(offset), Arr.take(limit));

const summaryOf = (outcomes: readonly Outcome[]): Summary => {
  const failed = pipe(
    outcomes,
    Arr.filter(({ error }) => Str.isNonEmpty(error)),
  );
  const listed = pipe(
    outcomes,
    Arr.filter(({ candidates }) => Arr.isReadonlyArrayNonEmpty(candidates)),
  );
  return {
    read: outcomes.length,
    failed: failed.length,
    withTracklist: listed.length,
    failures: pipe(
      failed,
      Arr.take(FAILURES_SHOWN),
      Arr.map(({ videoId, error }) => ({ videoId, error })),
    ),
  };
};

/** @hime5 med-db.read-comments.comment-tracklists-command.run */
const run = Effect.gen(function* run() {
  const niconico = yield* Niconico;
  const config = yield* settings;
  const all = yield* partLessVideos(DATA_DIRECTORY);
  const chosen = chosenOf(all, config);
  yield* Console.log(
    `${all.length.toString()} videos without parts, reading ${chosen.length.toString()}`,
  );
  const outcomes = yield* Effect.forEach(chosen, (video) => read(niconico, config.delayMs, video), {
    concurrency: 1,
  });
  yield* printJson({ summary: summaryOf(outcomes) });
});

/**
 * @hime5 med-db.read-comments.comment-tracklists-command.command
 * @internal
 */
export const command = Command.make("comment-tracklists", {}, () =>
  Layer.build(liveNiconico).pipe(
    Effect.flatMap((context) => Effect.provideContext(run, context)),
    Effect.scoped,
  ),
);
