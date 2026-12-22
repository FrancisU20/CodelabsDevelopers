import type { PortalPage } from "./portal-page";

export type PageOf<Kind extends PortalPage["type"]> = Extract<PortalPage, { type: Kind }>;
