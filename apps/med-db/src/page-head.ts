import { verbatim } from "@r_masseater/plover";
import type { pages } from "@r_masseater/plover";

import { SITE_NAME } from "#/config/index.ts";
import { messages } from "#/messages.ts";
import type { AppRouteType } from "#/routes/index.ts";

type LocalizedText = ReturnType<typeof verbatim>;

type PageHead = ReturnType<ReturnType<typeof pages>["headOf"]>;

/** @stability experimental */
export const titled =
  (title: () => LocalizedText, description: () => LocalizedText) => (): PageHead => ({
    title: title(),
    description: description(),
  });

/** @stability experimental */
export const siteName = (): LocalizedText => verbatim(SITE_NAME);

/** @stability experimental */
export const siteDescription = (): LocalizedText => messages.text("siteDescription");

/** @stability experimental */
export const numbered =
  (label: () => LocalizedText) =>
  (route: Readonly<{ params: Readonly<{ id: number }> }> & AppRouteType): PageHead => ({
    title: messages.text("numbered", { label: label(), id: route.params.id }),
    description: siteDescription(),
  });
