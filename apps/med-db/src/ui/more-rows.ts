import { NearEnd } from "@r_masseater/plover";
import type { HtmlElement } from "@r_masseater/plover/ui";
import { Option, pipe } from "effect";
import { Mount } from "effect/ui";
import type { Html } from "effect/ui/html";

/** @stability experimental */
export const MoreRows = <Msg>(
  html: Html.H<Msg>,
  { shown, hasMore, reached }: Readonly<{ shown: number; hasMore: boolean; reached: Msg }>,
): readonly HtmlElement<Msg, "div">[] =>
  pipe(
    Option.liftPredicate(html, () => hasMore),
    Option.map((found) =>
      found.div
        .key(`more-${shown.toString()}`)
        .attr("aria-hidden", "true")
        .onMount(NearEnd().pipe(Mount.map(() => reached))),
    ),
    Option.toArray,
  );
