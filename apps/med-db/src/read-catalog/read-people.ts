import { publicAccess, queryService } from "@r_masseater/plover";

import { PersonSummariesJson } from "#/catalog-views/index.ts";
import { PUBLISHED } from "#/read-catalog/freshness.ts";

/** @hime5 med-db.read-people.most-people */
const MOST_PEOPLE = 5000;

/** @stability experimental */
export class ReadPeople extends queryService<ReadPeople>()({
  access: publicAccess(),
  success: PersonSummariesJson,
  maxItems: MOST_PEOPLE,
  staleTime: PUBLISHED,
}) {}
