import { Badge, Button, Frame, Overlay, tones } from "@r_masseater/plover/ui";
import { Option } from "effect";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";
import { ThumbnailImage, VideoThumbnail, embedUrl } from "#/video/index.ts";

/** @hime5 med-db.video-player.autoplay */
const AUTOPLAY = "autoplay=1";

/** @hime5 med-db.video-player.badge-tone */
const BADGE_TONE = tones().primary;

/**
 * @hime5 med-db.video-player.playable
 * @stability experimental
 */
export type Playable = Readonly<{
  title: string;
  videoId: string | null;
  url: string;
  thumbnailUrl: string | null;
}>;

const facade = <Msg>(
  html: Html.H<Msg>,
  { video, play }: Readonly<{ video: Playable; play: Msg }>,
): ReturnType<Html.H<Msg>["button"]["attr"]> =>
  Frame(Button(html, { onPress: play }), { ratio: "video" })
    .attr("aria-label", messages.text("playVideo", { title: video.title }))
    .children(
      ...ThumbnailImage(html, { src: video.thumbnailUrl, priority: "high" }),
      Overlay(html.span, { at: "fill" })
        .attr("aria-hidden", "true")
        .children(Badge(html.span, { tone: BADGE_TONE }).children("▶")),
    );

const player = <Msg>(
  html: Html.H<Msg>,
  { video, src }: Readonly<{ video: Playable; src: string }>,
): ReturnType<Html.H<Msg>["iframe"]["attr"]> =>
  Frame(html.iframe, { ratio: "video" }).attrs({
    src: `${src}?${AUTOPLAY}`,
    title: messages.text("videoPlayer", { title: video.title }),
    allow: "autoplay; fullscreen; picture-in-picture; focus-without-user-activation 'none'",
    sandbox: "allow-scripts allow-popups allow-presentation",
  });

/** @stability experimental */
export const VideoPlayer = <Msg>(
  html: Html.H<Msg>,
  { video, playing, play }: Readonly<{ video: Playable; playing: boolean; play: Msg }>,
):
  | ReturnType<Html.H<Msg>["button"]["attr"]>
  | ReturnType<Html.H<Msg>["iframe"]["attr"]>
  | ReturnType<Html.H<Msg>["span"]["attr"]> =>
  Option.match(embedUrl(video), {
    onNone: (): ReturnType<Html.H<Msg>["span"]["attr"]> =>
      VideoThumbnail(html, { src: video.thumbnailUrl, priority: "high" }),
    onSome: (
      src,
    ): ReturnType<Html.H<Msg>["button"]["attr"]> | ReturnType<Html.H<Msg>["iframe"]["attr"]> =>
      Option.match(
        Option.liftPredicate(src, () => playing),
        {
          onNone: () => facade(html, { video, play }),
          onSome: (found) => player(html, { video, src: found }),
        },
      ),
  });
