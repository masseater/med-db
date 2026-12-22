import type { verbatim } from "@r_masseater/plover";
import { List, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Option, pipe } from "effect";
import type { Html } from "effect/ui/html";

type LocalizedText = ReturnType<typeof verbatim>;

/** @stability experimental */
export const Facts = <Msg>(
  html: Html.H<Msg>,
  values: readonly Option.Option<LocalizedText>[],
): readonly ReturnType<Html.H<Msg>["ul"]["attr"]>[] =>
  pipe(
    Arr.getSomes(values),
    Option.liftPredicate(Arr.isReadonlyArrayNonEmpty),
    Option.map((facts) =>
      Text(List(html.ul, { inline: true, divided: true, gap: "sm" }), { quiet: true }).children(
        pipe(
          facts,
          Arr.map((fact) => html.li.key(fact).children(fact)),
        ),
      ),
    ),
    Option.toArray,
  );
