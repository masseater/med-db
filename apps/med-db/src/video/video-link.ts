import { hrefOf, verbatim } from "@r_masseater/plover";
import { Link } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { AppRoute } from "#/routes/index.ts";

/** @stability experimental */
export const videoHref = (id: number): ReturnType<typeof hrefOf<typeof AppRoute>> =>
  hrefOf(AppRoute, AppRoute.Video({ params: { id } }));

/** @stability experimental */
export const VideoLink = <Msg>(
  html: Html.H<Msg>,
  { id, title }: Readonly<{ id: number; title: string }>,
): ReturnType<Html.H<Msg>["a"]["attr"]> =>
  Link(html, { href: videoHref(id), quiet: true })
    .attr("translate", "no")
    .children(verbatim(title));
