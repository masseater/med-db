import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { PersonDetailJson } from "#/catalog-views/index.ts";
import { PUBLISHED, ById } from "#/read-catalog/freshness.ts";

/** @stability experimental */
export class ReadPerson extends queryService<ReadPerson>()({
  access: publicAccess(),
  args: ById,
  success: Schema.NullOr(PersonDetailJson),
  staleTime: PUBLISHED,
}) {}
