import { Button, FilterForm, SearchForm } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";
import { AppRoute } from "#/routes/index.ts";

import { KeywordField, KeywordInput } from "./keyword-input.ts";
import type { Field } from "./keyword-input.ts";

const submit = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["button"]["attr"]> =>
  Button(html, { props: { type: "submit" } }).children(messages.text("search"));

/** @stability experimental */
export const KeywordForm = <Msg>(
  html: Html.H<Msg>,
  { action, label, keyword }: Field & Readonly<{ action: string }>,
): ReturnType<Html.H<Msg>["search"]["attr"]> =>
  html.search.children(
    SearchForm(html, { action }).children(
      KeywordInput(html, { key: keyword, props: { label, given: keyword ?? "" } }),
      submit(html),
    ),
  );

/** @stability experimental */
export const KeywordFilter = <Msg>(
  html: Html.H<Msg>,
  {
    typed,
    submitted,
    ...field
  }: Field & Readonly<{ typed: (keyword: string) => Msg; submitted: Msg }>,
): ReturnType<Html.H<Msg>["search"]["attr"]> =>
  html.search.children(
    FilterForm(html, {
      onSubmit: submitted,
      children: [KeywordField(html, { ...field, typed }), submit(html)],
    }),
  );

/** @stability experimental */
export const SiteSearch = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["search"]["attr"]> =>
  KeywordForm(html, {
    action: AppRoute.print(AppRoute.Search({ search: {} })),
    label: messages.text("searchLabel"),
    keyword: "",
  });
