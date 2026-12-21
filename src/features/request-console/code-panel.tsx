"use client";

import { useSyncExternalStore } from "react";
import { CODE_GENERATORS } from "@/generation/code/code-generators";
import type { HttpRequest } from "@/request/http-request";
import { CodeSurface } from "../code-block/code-surface";
import { languagePreference } from "./language-preference";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";
import { SelectField } from "./select-field";

const LANGUAGES = CODE_GENERATORS.map(({ id, label }) => ({ value: id, label }));

export const CodePanel = ({ request }: { readonly request: HttpRequest }) => {
  const { subscribe, read, readOnServer, write } = languagePreference;
  const language = useSyncExternalStore(subscribe, read, readOnServer);
  const generator = CODE_GENERATORS.find(({ id }) => id === language) ?? CODE_GENERATORS[0];
  return (
    <CodeSurface
      label={REQUEST_CONSOLE_COPY.request}
      syntax={generator.syntax}
      code={generator.generate(request)}
      header={
        <SelectField
          label={REQUEST_CONSOLE_COPY.language}
          isLabelHidden
          value={generator.id}
          options={LANGUAGES}
          onChange={write}
        />
      }
    />
  );
};
