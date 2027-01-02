import { Badge, Text, tones } from "@r_masseater/plover/ui";
import type { Html } from "effect/ui/html";

/** @stability experimental */
export const PillItem = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["li"]["attr"]> =>
  Text(Badge(html.li, { tone: tones().secondary }), { bold: true });
