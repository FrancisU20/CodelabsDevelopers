import Link from "fumadocs-core/link";
import type { GuideLink } from "./guide-link";

const LABEL = "Guías relacionadas";

export const RelatedGuides = ({ guides }: { readonly guides: readonly GuideLink[] }) =>
  guides.length === 0 ? null : (
    <nav aria-label={LABEL} className="not-prose text-sm">
      <p className="text-fd-muted-foreground">{LABEL}</p>
      <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
        {guides.map(({ title, url }) => (
          <li key={url}>
            <Link href={url} className="font-medium text-brand-text underline underline-offset-4">
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
