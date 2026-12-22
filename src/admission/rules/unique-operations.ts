import type { ContractRule } from "../contract-rule";

export const uniqueOperations: ContractRule = {
  id: "unique-operations",
  isBlocking: true,
  inspect: ({ operations }) => {
    const ids = operations.map(({ id }) => id);
    return ids.filter((id, index) => ids.indexOf(id) !== index).map((id) => `${id} is declared more than once`);
  },
};
