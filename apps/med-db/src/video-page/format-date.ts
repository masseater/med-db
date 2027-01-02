import { formatDateTime } from "@r_masseater/plover";
import type { verbatim } from "@r_masseater/plover";
import { DateTime, Option } from "effect";

type LocalizedText = ReturnType<typeof verbatim>;

/** @stability experimental */
export const formatDate = (value: string | null): Option.Option<LocalizedText> =>
  Option.fromNullOr(value).pipe(
    Option.flatMap((input) => DateTime.make(input)),
    Option.map((utc) => formatDateTime(utc, { timeZone: "UTC", dateStyle: "long" })),
  );
