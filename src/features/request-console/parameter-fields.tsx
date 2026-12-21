import { useId } from "react";
import type { OperationParameter } from "@/contract/operation-parameter";
import type { RequestDraft } from "@/request/request-draft";
import { variableName } from "@/request/variable-name";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";

type ParameterFieldsProps = {
  readonly parameters: readonly OperationParameter[];
  readonly draft: RequestDraft;
  readonly onChange: (name: string, value: string) => void;
};

export const ParameterFields = ({ parameters, draft, onChange }: ParameterFieldsProps) => {
  const prefix = useId();
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">{REQUEST_CONSOLE_COPY.parameters}</legend>
      {parameters.map(({ name, required }) => (
        <div key={name} className="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-3">
          <label htmlFor={`${prefix}-${name}`} className="truncate font-mono text-xs">
            {name}
          </label>
          <input
            id={`${prefix}-${name}`}
            value={draft.parameters[name] ?? ""}
            placeholder={required ? variableName(name) : ""}
            autoComplete="off"
            onChange={({ target }) => onChange(name, target.value)}
            className="rounded-md border bg-fd-background px-2 py-1.5 font-mono text-xs"
          />
        </div>
      ))}
    </fieldset>
  );
};
