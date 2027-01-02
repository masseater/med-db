import { hrefOf, verbatim } from "@r_masseater/plover";
import {
  Badge,
  Band,
  Cluster,
  Link,
  NavigationLinks,
  Sticky,
  Text,
  tones,
  Visible,
} from "@r_masseater/plover/ui";
import { Array as Arr, Predicate, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { SITE_NAME } from "#/config/index.ts";
import { messages } from "#/messages.ts";
import { AppRoute } from "#/routes/index.ts";
import type { AppRouteType } from "#/routes/index.ts";
import { SiteSearch } from "#/ui/index.ts";

type LocalizedText = ReturnType<typeof verbatim>;

/** @hime5 med-db.site-header.play-mark */
const PLAY_MARK = "▶";

/** @hime5 med-db.site-header.nav-item */
type NavItem = Readonly<{
  tags: readonly AppRouteType["_tag"][];
  label: LocalizedText;
  route: AppRouteType;
}>;

const navItems = (): readonly NavItem[] => [
  {
    tags: ["Videos", "Video"],
    label: messages.text("videosTitle"),
    route: AppRoute.Videos({ search: {} }),
  },
  {
    tags: ["Songs", "Song"],
    label: messages.text("songsTitle"),
    route: AppRoute.Songs({ search: {} }),
  },
  {
    tags: ["People", "Person"],
    label: messages.text("peopleTitle"),
    route: AppRoute.People({ search: {} }),
  },
];

const logo = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["a"]["attr"]> => {
  const mark = Badge(html.span, { tone: tones().primary })
    .attr("aria-hidden", "true")
    .children(PLAY_MARK);
  const name = Text(html.span, { display: true, size: "lg" }).children(verbatim(SITE_NAME));
  return Link(html, { href: "/", quiet: true })
    .attr("aria-label", messages.text("toTop"))
    .children(Cluster(html.span, { gap: "sm", nowrap: true }).children(mark, name));
};

const isActive = ({ tags }: NavItem, route: AppRouteType): boolean =>
  pipe(
    tags,
    Arr.some((tag) => Predicate.isTagged(route, tag)),
  );

const nav = <Msg>(html: Html.H<Msg>, route: AppRouteType): View.Child<Msg> =>
  NavigationLinks(html, {
    view: (links) => {
      const items = pipe(
        navItems(),
        Arr.map((item) => {
          const link = links
            .link({
              element: html.a.attr("href", hrefOf(AppRoute, item.route)),
              active: isActive(item, route),
            })
            .children(item.label);
          return links.item(html.li).key(item.label).children(link);
        }),
      );
      return Text(links.root(html.nav), { size: "sm", bold: true })
        .attr("aria-label", messages.text("lists"))
        .children(links.list(html.ul).children(items));
    },
  });

const search = <Msg>(
  html: Html.H<Msg>,
  route: AppRouteType,
): ReturnType<Html.H<Msg>["search"]["attr"]> => {
  const form = SiteSearch(html);
  if (Predicate.isTagged(route, "Home")) {
    return Visible(form, { from: "sm" });
  }
  return form;
};

/** @stability experimental */
export const SiteHeader = <Msg>(
  html: Html.H<Msg>,
  route: AppRouteType,
): ReturnType<Html.H<Msg>["header"]["attr"]> =>
  Sticky(Band(html.header), { offset: "none" }).children(
    Cluster(html.div, { gap: "lg" }).children(logo(html), nav(html, route)),
    search(html, route),
  );

/** @stability experimental */
export const SiteFooter = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["footer"]["attr"]> =>
  Text(Band(html.footer, { edge: "start" }), { quiet: true, size: "sm" }).children(
    verbatim(SITE_NAME),
  );
