import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { SongDetailJson } from "#/catalog-views/index.ts";
import { PUBLISHED, ById } from "#/read-catalog/freshness.ts";

/** @stability experimental */
export class ReadSong extends queryService<ReadSong>()({
  access: publicAccess(),
  args: ById,
  success: Schema.NullOr(SongDetailJson),
  staleTime: PUBLISHED,
}) {}
