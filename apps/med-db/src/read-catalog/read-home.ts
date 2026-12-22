import { publicAccess, queryService } from "@r_masseater/plover";

import { HomeDataJson } from "#/catalog-views/index.ts";
import { PUBLISHED } from "#/read-catalog/freshness.ts";

/** @stability experimental */
export class ReadHome extends queryService<ReadHome>()({
  access: publicAccess(),
  success: HomeDataJson,
  staleTime: PUBLISHED,
}) {}
