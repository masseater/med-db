import type { verbatim } from "@r_masseater/plover";
import { Button, FilterForm, Input, SearchForm } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";
import { AppRoute } from "#/routes/index.ts";

/** @hime5 med-db.keyword-form.name */
const NAME = "keyword";

/** @hime5 med-db.keyword-form.field */
type Field = Readonly<{ label: ReturnType<typeof verbatim>; keyword: string | undefined }>;

const keywordInput = <Msg>(
  html: Html.H<Msg>,
  { label, keyword, typed }: Field & Readonly<{ typed?: (keyword: string) => Msg }>,
): Html.H<Msg>["input"] =>
  Input(html, {
    label,
    kind: "search",
    autocomplete: "off",
    name: NAME,
    value: keyword ?? "",
    placeholder: label,
    onUpdate: typed,
  }).attrs({
    enterkeyhint: "search",
    autocorrect: "off",
    autocapitalize: "none",
    spellcheck: "false",
  });

const submit = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["button"]["attr"]> =>
  Button(html, { props: { type: "submit" } }).children(messages.text("search"));

/** @stability experimental */
export const KeywordForm = <Msg>(
  html: Html.H<Msg>,
  { action, label, keyword }: Field & Readonly<{ action: string }>,
): ReturnType<Html.H<Msg>["search"]["attr"]> =>
  html.search.children(
    SearchForm(html, { action }).children(
      keywordInput(html, { label, keyword }).key(keyword ?? ""),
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
      children: [keywordInput(html, { ...field, typed }), submit(html)],
    }),
  );

/** @stability experimental */
export const SiteSearch = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["search"]["attr"]> =>
  KeywordForm(html, {
    action: AppRoute.print(AppRoute.Search({ search: {} })),
    label: messages.text("searchLabel"),
    keyword: "",
  });
