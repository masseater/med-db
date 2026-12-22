import { Badge, PageHeader, Stack, Text, tones } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

/** @stability experimental */
export const PageTitle = <Msg>(
  html: Html.H<Msg>,
  { title, description }: Readonly<{ title: string; description: string }>,
): ReturnType<Html.H<Msg>["header"]["attr"]> =>
  PageHeader(html, {
    title: [title],
    children: [Text(html.p, { quiet: true }).children(description)],
  });

/** @stability experimental */
export const PageRows = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  Stack(html.div, { gap: "lg" });

/** @stability experimental */
export const PageSections = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  Stack(html.div, { gap: "xl" });

/** @stability experimental */
export const PillItem = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["li"]["attr"]> =>
  Text(Badge(html.li, { tone: tones().secondary }), { bold: true });
