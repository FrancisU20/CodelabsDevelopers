import type { ContractBundle } from "../../contract/contract-bundle";
import type { PublicOperation } from "../../contract/public-operation";
import type { ContractRule } from "../contract-rule";

const isProtected = ({ document }: ContractBundle, { path, method }: PublicOperation): boolean => {
  const requirements = document.paths[path]?.[method]?.security ?? [];
  const schemes = document.components?.securitySchemes ?? {};
  return (
    requirements.length > 0 &&
    requirements.every((requirement) =>
      Object.entries(requirement).some(([name, scopes]) => {
        const declared = schemes[name]?.flows?.clientCredentials?.scopes ?? {};
        return scopes.length > 0 && scopes.every((scope) => scope in declared);
      }),
    )
  );
};

export const operationSecurity: ContractRule = {
  id: "operation-security",
  isBlocking: true,
  inspect: (candidate) =>
    candidate.operations
      .filter((operation) => !isProtected(candidate, operation))
      .map(({ id }) => `${id} does not require a declared scope`),
};
