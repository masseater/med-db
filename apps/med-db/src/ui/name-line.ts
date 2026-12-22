import { formatList, verbatim } from "@r_masseater/plover";
import { Text } from "@r_masseater/plover/ui";
import { Array as Arr, Option, pipe } from "effect";
import type { Html } from "effect/ui/html";

type LocalizedText = ReturnType<typeof verbatim>;

/** @stability experimental */
export const NameLine = <Msg>(
  html: Html.H<Msg>,
  names: readonly string[],
  sentence: (listed: LocalizedText) => LocalizedText,
): readonly ReturnType<Html.H<Msg>["p"]["attr"]>[] =>
  pipe(
    Option.liftPredicate(names, Arr.isReadonlyArrayNonEmpty),
    Option.map((shown) =>
      pipe(
        shown,
        Arr.map((name) => verbatim(name)),
        (listed) => formatList(listed),
        sentence,
      ),
    ),
    Option.map((text) => Text(html.p, { quiet: true, size: "sm" }).children(text)),
    Option.toArray,
  );
