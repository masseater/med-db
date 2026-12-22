import { page } from "@r_masseater/plover";
import type { pages } from "@r_masseater/plover";

import { messages } from "#/messages.ts";
import { PersonPage } from "#/person-page/index.ts";
import { AppRoute } from "#/routes/index.ts";
import { SongPage } from "#/song-page/index.ts";
import { VideoPage } from "#/video-page/index.ts";

import { numbered } from "./page-head.ts";

/**
 * @hime5 med-db.detail-pages.detail-pages
 * @stability experimental
 */
export const detailPages: Pick<
  Parameters<typeof pages<typeof AppRoute, "private">>[1]["pages"],
  "Video" | "Song" | "Person"
> = {
  Video: page(VideoPage, {
    props: (route) => ({ route }),
    key: AppRoute.printPath,
    head: numbered(() => messages.text("videosTitle")),
  }),
  Song: page(SongPage, {
    props: (route) => ({ route }),
    key: AppRoute.printPath,
    head: numbered(() => messages.text("songsTitle")),
  }),
  Person: page(PersonPage, {
    props: (route) => ({ route }),
    key: AppRoute.printPath,
    head: numbered(() => messages.text("peopleTitle")),
  }),
};
