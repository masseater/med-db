import { shownList } from "@r_masseater/plover";
import type { verbatim } from "@r_masseater/plover";
import { Stack } from "@r_masseater/plover/ui";
import type { AsyncResult } from "effect/reactivity";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { ListMessage } from "#/browse-list/index.ts";
import { messages } from "#/messages.ts";
import { revealed } from "#/revealed.ts";

import { KeywordFilter } from "./keyword-form.ts";
import { MoreRows } from "./more-rows.ts";

type LocalizedText = ReturnType<typeof verbatim>;

/** @stability experimental */
export type ListMsg = typeof ListMessage.Type;

/** @stability experimental */
export type Listed<Item, Failure> = Readonly<{
  label: LocalizedText;
  keyword: string | undefined;
  result: AsyncResult.AsyncResult<readonly Item[], Failure>;
  filter: (items: readonly Item[]) => readonly Item[];
  shown: number;
  render: (items: readonly Item[]) => View.Input<ListMsg>;
}>;

const typed = (keyword: string): ListMsg => ListMessage.TypedKeyword({ keyword });

/** @stability experimental */
export const ListSearch = (
  html: Html.H<ListMsg>,
  { label, keyword }: Readonly<{ label: LocalizedText; keyword: string | undefined }>,
): ReturnType<Html.H<ListMsg>["div"]["attr"]> =>
  html.div.children(
    KeywordFilter(html, { label, keyword, typed, submitted: ListMessage.SubmittedKeyword() }),
  );

/** @stability experimental */
export const ListResults = <Item, Failure>(
  html: Html.H<ListMsg>,
  { result, filter, shown, render }: Omit<Listed<Item, Failure>, "label" | "keyword">,
): View.Content<ListMsg> =>
  shownList(html, result, {
    empty: messages.text("none"),
    ready: (items): ReturnType<Html.H<ListMsg>["div"]["attr"]> => {
      const revealedRows = revealed(filter(items), shown);
      const more = MoreRows(html, {
        shown,
        hasMore: revealedRows.hasMore,
        reached: ListMessage.ReachedEnd(),
      });
      return Stack(html.div, { gap: "lg" }).children(render(revealedRows.shown), more);
    },
  });

/** @stability experimental */
export const FilteredList = <Item, Failure>(
  html: Html.H<ListMsg>,
  listed: Listed<Item, Failure>,
): View.Children<ListMsg, never> => [ListSearch(html, listed), ListResults(html, listed)];
