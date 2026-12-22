import { useId } from "react";
import type { SelectOption } from "./select-option";
import { SelectOptions } from "./select-options";

type SelectFieldProps = {
  readonly label: string;
  readonly isLabelHidden?: boolean;
  readonly value: string;
  readonly options: readonly SelectOption[];
  readonly onChange: (value: string) => void;
};

export const SelectField = ({ label, isLabelHidden = false, value, options, onChange }: SelectFieldProps) => {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={isLabelHidden ? "sr-only" : "mb-1.5 block text-sm font-medium"}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={({ target }) => onChange(target.value)}
        className="min-h-9 w-full rounded-md border bg-fd-background px-2.5 text-sm text-fd-foreground"
      >
        <SelectOptions options={options} />
      </select>
    </div>
  );
};
