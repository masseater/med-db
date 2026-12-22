import { Surface, Text, tones } from "@r_masseater/plover/ui";
import { Option, pipe } from "effect";
import type { Html } from "effect/ui/html";

/** @stability experimental */
export const Note = <Msg>(
  html: Html.H<Msg>,
  text: string | null,
): readonly ReturnType<Html.H<Msg>["p"]["attr"]>[] =>
  pipe(
    Option.fromNullOr(text),
    Option.map((shown) =>
      Text(Surface(html.p, { tone: tones().muted, padding: "sm" }), { size: "sm" }).children(shown),
    ),
    Option.toArray,
  );
