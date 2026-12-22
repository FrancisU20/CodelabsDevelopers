import type { source } from "./source";

export type PortalPage = ReturnType<typeof source.getPages>[number];
