import { Array as Arr, Schema, String as Str, pipe } from "effect";

/** @hime5 med-db.files.below-ids */
const BELOW_IDS = 0;

/** @hime5 med-db.files.video-start */
const VIDEO_START = 0;

/** @hime5 med-db.files.id */
const Id = Schema.Int.check(Schema.isGreaterThan(BELOW_IDS));

/** @hime5 med-db.files.html-escapes */
const HTML_ESCAPES = ["&amp;", "&lt;", "&gt;", "&quot;", "&apos;", "&nbsp;", "&#"];

const hasNoEscape = (text: string): boolean =>
  !pipe(
    HTML_ESCAPES,
    Arr.some((escape) => Str.includes(escape)(text)),
  );

/** @hime5 med-db.files.plain-text */
const PlainText = Schema.NonEmptyString.check(
  Schema.makeFilter(hasNoEscape, { expected: "the characters themselves, not HTML escapes" }),
);

/** @hime5 med-db.files.text */
const Text = Schema.optionalKey(PlainText);

/** @hime5 med-db.files.seconds */
const Seconds = Schema.optionalKey(Schema.Finite.check(Schema.isGreaterThanOrEqualTo(VIDEO_START)));

/** @hime5 med-db.files.video-kinds */
export const VIDEO_KINDS = ["medley", "collab", "single", "other"] as const;

/** @hime5 med-db.files.video-kind-label */
export const VIDEO_KIND_LABEL: Readonly<Record<(typeof VIDEO_KINDS)[number], string>> = {
  medley: "メドレー",
  collab: "合作",
  single: "単品",
  other: "その他",
};

/** @hime5 med-db.files.staff-roles-by-name */
export const STAFF_ROLE = {
  audio: "audio",
  video: "video",
  other: "other",
} as const;

export const STAFF_ROLES = [STAFF_ROLE.audio, STAFF_ROLE.video, STAFF_ROLE.other] as const;

/** @hime5 med-db.files.staff-file */
const StaffFile = Schema.Struct({ person: Id, role: Schema.Literals(STAFF_ROLES) });

/** @hime5 med-db.files.part-file */
const PartFile = Schema.Struct({
  song: Schema.optionalKey(Id),
  refVideo: Schema.optionalKey(Id),
  label: Text,
  bpm: Text,
  bars: Text,
  startSec: Seconds,
  endSec: Seconds,
  note: Text,
  comment: Text,
  staff: StaffFile.pipe(Schema.Array, Schema.optionalKey),
});

/** @hime5 med-db.files.video-file */
export const VideoFile = Schema.Struct({
  title: PlainText,
  kind: Schema.Literals(VIDEO_KINDS),
  videoId: Text,
  url: Schema.NonEmptyString,
  uploader: Text,
  publishedAt: Text,
  thumbnailUrl: Text,
  comment: Text,
  partsOrdered: Schema.optionalKey(Schema.Literal(true)),
  parts: PartFile.pipe(Schema.Array, Schema.optionalKey),
});

/** @hime5 med-db.files.fact */
const Fact = Schema.Struct({ name: PlainText, value: PlainText });

/** @hime5 med-db.files.aliases */
const Aliases = PlainText.pipe(Schema.Array, Schema.optionalKey);

/** @hime5 med-db.files.song-file */
export const SongFile = Schema.Struct({
  title: PlainText,
  artist: Text,
  url: Text,
  genre: Text,
  note: Text,
  aliases: Aliases,
  facts: Fact.pipe(Schema.Array, Schema.optionalKey),
});

/** @hime5 med-db.files.person-file */
export const PersonFile = Schema.Struct({ name: PlainText, aliases: Aliases });

export type WithId<File> = File & Readonly<{ id: number }>;

/** @hime5 med-db.files.catalog-files */
export interface CatalogFiles {
  readonly videos: readonly WithId<typeof VideoFile.Type>[];
  readonly songs: readonly WithId<typeof SongFile.Type>[];
  readonly people: readonly WithId<typeof PersonFile.Type>[];
}

export type VideoKind = (typeof VIDEO_KINDS)[number];

export type StaffRole = (typeof STAFF_ROLES)[number];
