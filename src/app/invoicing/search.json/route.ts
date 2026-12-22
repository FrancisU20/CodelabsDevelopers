import { createFromSource } from "fumadocs-core/search/server";
import { createSearchEntry } from "@/composition/search-index";
import { source } from "@/composition/source";

export const dynamic = "force-static";

export const { staticGET: GET } = createFromSource(source, { buildIndex: createSearchEntry });
