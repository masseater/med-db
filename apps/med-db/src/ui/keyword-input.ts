import { verbatim } from "@r_masseater/plover";
import { Input } from "@r_masseater/plover/ui";
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

type LocalizedText = ReturnType<typeof verbatim>;

/** @hime5 med-db.keyword-input.name */
const NAME = "keyword";

/**
 * @hime5 med-db.keyword-input.field
 * @stability experimental
 */
export type Field = Readonly<{ label: LocalizedText; keyword: string | undefined }>;

/** @stability experimental */
export const KeywordField = <Msg>(
  html: Html.H<Msg>,
  { label, keyword, typed }: Field & Readonly<{ typed: (keyword: string) => Msg }>,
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

/** @hime5 med-db.keyword-input.keyword-message */
const KeywordMessage = UiSchema.TaggedEnum({ TypedKeyword: { keyword: Schema.String } });

/**
 * @hime5 med-db.keyword-input.keyword-input
 * @stability experimental
 */
export const KeywordInput = Html.component({
  name: "KeywordInput",
  props: Schema.Struct({ label: Schema.String, given: Schema.String }),
  model: Schema.Struct({ keyword: Schema.String }),
  message: KeywordMessage,
}).make({
  init: ({ props }) => ({ keyword: props.given }),
  update: { TypedKeyword: (step, { keyword }) => step.evolve({ keyword }) },
  view: (html, { keyword }) =>
    KeywordField(html, {
      label: verbatim(html.props.label),
      keyword,
      typed: (typed) => KeywordMessage.TypedKeyword({ keyword: typed }),
    }),
});
