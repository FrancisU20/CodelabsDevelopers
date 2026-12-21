import { CodeBlock } from "../code-block/code-block";
import { useState } from "react";
import { CODE_GENERATORS } from "@/generation/code/code-generators";
import type { HttpRequest } from "@/request/http-request";
import { LabelledSelect } from "./labelled-select";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";

const LANGUAGES = CODE_GENERATORS.map(({ id, label }) => ({ value: id, label }));

export const CodePanel = ({ request }: { readonly request: HttpRequest }) => {
  const [language, setLanguage] = useState(CODE_GENERATORS[0].id);
  const generator = CODE_GENERATORS.find(({ id }) => id === language) ?? CODE_GENERATORS[0];
  return (
    <section aria-label={REQUEST_CONSOLE_COPY.request}>
      <LabelledSelect
        label={REQUEST_CONSOLE_COPY.language}
        value={generator.id}
        options={LANGUAGES}
        onChange={setLanguage}
      />
      <CodeBlock lang={generator.syntax} code={generator.generate(request)} />
    </section>
  );
};
