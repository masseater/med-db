import { hrefOf, verbatim } from "@r_masseater/plover";
import { Link } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { AppRoute } from "#/routes/index.ts";

/** @stability experimental */
export const SongLink = <Msg>(
  html: Html.H<Msg>,
  { id, title }: Readonly<{ id: number; title: string }>,
): ReturnType<Html.H<Msg>["a"]["attr"]> =>
  Link(html, { href: hrefOf(AppRoute, AppRoute.Song({ params: { id } })), quiet: true })
    .attr("translate", "no")
    .children(verbatim(title));
