import Link from "fumadocs-core/link";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";

export const NextStep = ({ url }: { readonly url: string | undefined }) =>
  url === undefined ? null : (
    <Link href={url} className="inline-block px-1 text-sm font-medium text-brand-text underline underline-offset-4">
      {REQUEST_CONSOLE_COPY.next}
    </Link>
  );
