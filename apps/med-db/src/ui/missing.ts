import { Link, Stack, Text, tones } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";
import { AppRoute } from "#/routes/index.ts";

import { PageTitle } from "./page-title.ts";

/** @hime5 med-db.missing.home */
const HOME = AppRoute.print(AppRoute.Home());

/** @hime5 med-db.missing.link-tone */
const LINK_TONE = tones().primary;

/** @stability experimental */
export const Missing = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  Stack(html.div, { gap: "lg" }).children(
    PageTitle(html, {
      title: messages.text("missingTitle"),
      description: messages.text("missingDescription"),
    }),
    Text(Link(html, { href: HOME, tone: LINK_TONE }), { bold: true }).children(
      messages.text("backHome"),
    ),
  );
