import { publicAccess, queryService } from "@r_masseater/plover";

import { VideoSummariesJson } from "#/catalog-views/index.ts";
import { PUBLISHED } from "#/read-catalog/freshness.ts";

/** @hime5 med-db.read-videos.most-videos */
const MOST_VIDEOS = 50_000;

/** @stability experimental */
export class ReadVideos extends queryService<ReadVideos>()({
  access: publicAccess(),
  success: VideoSummariesJson,
  maxItems: MOST_VIDEOS,
  staleTime: PUBLISHED,
}) {}
