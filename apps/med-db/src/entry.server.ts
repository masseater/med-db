import { server } from "@r_masseater/plover/worker";

import { catalogLayer } from "#/catalog/index.server.ts";

/**
 * @hime5 med-db.entry.server.worker
 * @stability experimental
 */
export const worker = server({ layer: catalogLayer });
