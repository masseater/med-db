import { formatNumber } from "@r_masseater/plover";
import type { verbatim } from "@r_masseater/plover";
import { Badge, Heading, Stack, tones } from "@r_masseater/plover/ui";
import { Array as Arr, Option, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

type LocalizedText = ReturnType<typeof verbatim>;

/** @stability experimental */
export const SectionHeading = <Msg>(
  html: Html.H<Msg>,
  { title, count }: Readonly<{ title: LocalizedText; count?: number }>,
): ReturnType<Html.H<Msg>["h1" | "h2" | "h3" | "h4" | "h5" | "h6"]["attr"]> =>
  Heading(html, { level: 2, size: "md" }).children(
    title,
    pipe(
      Option.fromUndefinedOr(count),
      Option.map((shown) =>
        Badge(html.span, { tone: tones().secondary }).children(formatNumber(shown)),
      ),
      Option.toArray,
    ),
  );

/**
 * @hime5 med-db.section-heading.titled-heading
 * @stability experimental
 */
export type TitledHeading = Readonly<{ title: LocalizedText; count?: number }>;

/** @stability experimental */
export const Titled = <Msg>(
  html: Html.H<Msg>,
  heading: TitledHeading,
  content: View.Input<Msg>,
): ReturnType<Html.H<Msg>["section"]["attr"]> =>
  Stack(html.section, { gap: "md" }).children(SectionHeading(html, heading), content);

/** @stability experimental */
export const TitledWhenAny = <Msg, Item>(
  html: Html.H<Msg>,
  {
    title,
    items,
    content,
  }: Readonly<{
    title: LocalizedText;
    items: readonly Item[];
    content: (items: Arr.NonEmptyReadonlyArray<Item>) => View.Input<Msg>;
  }>,
): readonly ReturnType<Html.H<Msg>["section"]["attr"]>[] =>
  Arr.match(items, {
    onEmpty: () => [],
    onNonEmpty: (found) => [Titled(html, { title, count: found.length }, content(found))],
  });
