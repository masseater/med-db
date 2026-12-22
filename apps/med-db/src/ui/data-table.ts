import type { verbatim } from "@r_masseater/plover";
import {
  ColumnHeadings,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Text,
  tones,
} from "@r_masseater/plover/ui";
import { Array as Arr, pipe } from "effect";
import type { Html } from "effect/ui/html";

type LocalizedText = ReturnType<typeof verbatim>;

/**
 * @hime5 med-db.data-table.cell-variant
 * @stability experimental
 */
export type CellVariant = "default" | "count" | "number" | "muted";

/** @stability experimental */
export const Cell = <Msg>(
  html: Html.H<Msg>,
  variant: CellVariant,
): ReturnType<Html.H<Msg>["td"]["attr"]> => {
  if (variant === "count") {
    return Text(TableCell(html, { numeric: true }), { tone: tones().primary, bold: true });
  }
  if (variant === "number") {
    return TableCell(html, { numeric: true });
  }
  if (variant === "muted") {
    return Text(TableCell(html), { quiet: true });
  }
  return TableCell(html);
};

/** @stability experimental */
export type HtmlRow<Msg> = ReturnType<Html.H<Msg>["tr"]["attr"]>;

/** @stability experimental */
export const Row = <Msg>(html: Html.H<Msg>): HtmlRow<Msg> => TableRow(html);

/** @stability experimental */
export const DataTable = <Msg>(
  html: Html.H<Msg>,
  {
    label,
    headings,
    rows,
  }: Readonly<{
    label: LocalizedText;
    headings: readonly LocalizedText[];
    rows: readonly ReturnType<Html.H<Msg>["tr"]["attr"]>[];
  }>,
): ReturnType<Html.H<Msg>["div"]["attr"]> => {
  const columns = pipe(
    headings,
    Arr.map((heading) => ({ key: heading, label: heading })),
  );
  return Table(html, {
    label,
    children: [ColumnHeadings(html, columns), TableBody(html).children(rows)],
  });
};
