import type { SelectOption } from "./select-option";

const renderOption = ({ value, label }: SelectOption) => (
  <option key={value} value={value}>
    {label}
  </option>
);

export const SelectOptions = ({ options }: { readonly options: readonly SelectOption[] }) =>
  [...Map.groupBy(options, ({ group }) => group)].map(([group, members]) =>
    group === undefined ? (
      members.map(renderOption)
    ) : (
      <optgroup key={group} label={group}>
        {members.map(renderOption)}
      </optgroup>
    ),
  );
