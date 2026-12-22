import type { PublicOperation } from "@/contract/public-operation";
import { explainsOperation } from "@/editorial/explains-operation";
import { readGuides } from "@/editorial/read-guides";
import type { GuideLink } from "@/features/api-reference/guide-link";
import { source } from "./source";

const GUIDES_DIRECTORY = "content/invoicing";

const guides = readGuides(GUIDES_DIRECTORY);

export const findRelatedGuides = async (operation: PublicOperation): Promise<GuideLink[]> =>
  (await guides)
    .filter((guide) => explainsOperation(guide, operation))
    .flatMap(({ name }) => {
      const page = source.getPage([name]);
      return page === undefined ? [] : [{ title: page.data.title ?? name, url: page.url }];
    });
