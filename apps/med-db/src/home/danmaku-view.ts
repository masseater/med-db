import { verbatim } from "@r_masseater/plover";
import { Cluster, Marquee, Stack, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Option, pipe } from "effect";
import type { Html } from "effect/ui/html";

import { danmakuLanes } from "#/home/danmaku.ts";
import type { Comment, Lane } from "#/home/danmaku.ts";

type MarqueeSpeed = NonNullable<NonNullable<Parameters<typeof Marquee>[1]>["speed"]>;

/** @hime5 med-db.danmaku.speeds */
const SPEEDS: readonly MarqueeSpeed[] = ["normal", "fast", "slow"];

/** @hime5 med-db.danmaku.copies */
const COPIES = ["first", "second"] as const;

const speedOf = (lane: number): MarqueeSpeed =>
  Option.getOrElse(Arr.get(SPEEDS, lane % SPEEDS.length), () => "normal" as const);

const comment = <Msg>(
  html: Html.H<Msg>,
  { key, text, color }: Comment,
): ReturnType<Html.H<Msg>["span"]["attr"]> =>
  Text(html.span, {
    ...Option.match(color, { onNone: () => ({}), onSome: (tone) => ({ tone }) }),
    size: "lg",
    bold: true,
  })
    .key(key)
    .attr("translate", "no")
    .children(verbatim(text));

const comments = <Msg>(
  html: Html.H<Msg>,
  lane: readonly Comment[],
): ReturnType<Html.H<Msg>["span"]["attr"]> =>
  Cluster(html.span, { gap: "xl", nowrap: true }).children(
    pipe(
      lane,
      Arr.map((found) => comment(html, found)),
    ),
  );

const laneOf = <Msg>(
  html: Html.H<Msg>,
  { lane, index, playing }: Readonly<{ lane: Lane; index: number; playing: boolean }>,
): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  Marquee(html.div, { speed: speedOf(index), paused: !playing })
    .key(lane.key)
    .children(
      pipe(
        COPIES,
        Arr.map((copy) => comments(html, lane.comments).key(copy)),
      ),
    );

/** @stability experimental */
export const Danmaku = <Msg>(
  html: Html.H<Msg>,
  { songTitles, playing }: Readonly<{ songTitles: readonly string[]; playing: boolean }>,
): ReturnType<Html.H<Msg>["div"]["attr"]> =>
  Stack(html.div, { gap: "xl", padding: "lg" })
    .attr("aria-hidden", "true")
    .children(
      pipe(
        danmakuLanes(songTitles),
        Arr.map((lane, index) => laneOf(html, { lane, index, playing })),
      ),
    );
