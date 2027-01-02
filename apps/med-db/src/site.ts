import type { pages } from "@r_masseater/plover";

import { messages } from "#/messages.ts";

type PageHead = ReturnType<ReturnType<typeof pages>["headOf"]>;

/** @stability experimental */
export const missingHead = (): PageHead => ({
  title: messages.text("missingTitle"),
  description: messages.text("missingDescription"),
});
