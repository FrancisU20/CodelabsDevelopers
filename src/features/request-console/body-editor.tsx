import { useId } from "react";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";

type BodyEditorProps = { readonly value: string; readonly onChange: (value: string) => void };

const VISIBLE_ROWS = 12;

export const BodyEditor = ({ value, onChange }: BodyEditorProps) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {REQUEST_CONSOLE_COPY.body}
      </label>
      <textarea
        id={id}
        value={value}
        rows={VISIBLE_ROWS}
        spellCheck={false}
        onChange={({ target }) => onChange(target.value)}
        className="w-full resize-y rounded-md border bg-fd-background p-3 font-mono text-xs"
      />
    </div>
  );
};
