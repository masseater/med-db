import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { VideoDetailJson } from "#/catalog-views/index.ts";
import { PUBLISHED, ById } from "#/read-catalog/freshness.ts";

/** @stability experimental */
export class ReadVideo extends queryService<ReadVideo>()({
  access: publicAccess(),
  args: ById,
  success: Schema.NullOr(VideoDetailJson),
  staleTime: PUBLISHED,
}) {}
