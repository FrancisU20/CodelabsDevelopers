import type { PublicOperation } from "../contract/public-operation";
import type { Guide } from "./guide";

export const explainsOperation = ({ references }: Guide, { id, securitySchemes }: PublicOperation): boolean =>
  references.some(
    (reference) =>
      ("operation" in reference && reference.operation === id) ||
      ("securityScheme" in reference && securitySchemes.includes(reference.securityScheme)),
  );
