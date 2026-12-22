import { Heading } from "fumadocs-ui/components/heading";
import type { ReferenceEntry } from "../reference-list/reference-entry";
import { ReferenceList } from "../reference-list/reference-list";

type ReferenceSectionProps = {
  readonly id: string;
  readonly title: string;
  readonly entries: readonly ReferenceEntry[];
};

export const ReferenceSection = ({ id, title, entries }: ReferenceSectionProps) =>
  entries.length === 0 ? null : (
    <section aria-labelledby={id}>
      <Heading as="h2" id={id} className="mt-10 mb-3">
        {title}
      </Heading>
      <ReferenceList entries={entries} />
    </section>
  );
