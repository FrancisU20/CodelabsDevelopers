import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { ContractManifest } from "../../src/contract/contract-manifest.ts";
import type { ContractSource } from "../../src/contract/contract-source.ts";
import type { JsonObject } from "../../src/contract/json-object.ts";
import type { OpenApiDocument } from "../../src/contract/openapi/openapi-document.ts";

const PROVISIONAL = new URL("../../contract/provisional/", import.meta.url);

const readJson = <Content>(file: string): Content =>
  JSON.parse(readFileSync(new URL(file, PROVISIONAL), "utf8")) as Content;

export const readProvisionalDocument = (): OpenApiDocument => readJson("openapi.json");

export const createContractFiles = (document: object, overrides: Partial<ContractManifest> = {}) => {
  const bytes = new TextEncoder().encode(JSON.stringify(document));
  const manifest = {
    ...readJson<ContractManifest>("manifest.json"),
    ...overrides,
    contract: {
      file: "openapi.json",
      sha256: createHash("sha256").update(bytes).digest("hex"),
      bytes: bytes.byteLength,
    },
  };
  return { manifest: JSON.stringify(manifest), document: bytes };
};

export const PRODUCTION_ORIGIN: Partial<ContractManifest> = {
  channel: "production",
  backend: { ...readJson<ContractManifest>("manifest.json").backend, ref: "refs/heads/master" },
};

export const createSource = (document: object, overrides?: Partial<ContractManifest>): ContractSource => ({
  read: async () => createContractFiles(document, overrides),
});

export const ADDED_FIELD = "costCenter";
export const ADDED_OPERATION = "getServiceNotice";
export const ADDED_HEADER = "Notice-Window";
const ADDED_ERROR = "NOTICE_LIMITED";
export const ADDED_ERROR_TITLE = "Límite de avisos";
const NOTICE = "Aviso de prueba";

const withAddedField = (schemas: JsonObject): JsonObject => {
  const invoice = schemas.InvoiceRequest as JsonObject;
  const properties = { ...(invoice.properties as JsonObject), [ADDED_FIELD]: { type: "string", description: NOTICE } };
  return { ...schemas, InvoiceRequest: { ...invoice, properties } };
};

const addedOperation = {
  operationId: ADDED_OPERATION,
  summary: "Consultar aviso de servicio",
  deprecated: true,
  tags: ["emisores"],
  security: [{ oauth: ["invoicing/documents.read"] }],
  "x-codelabs-availability": "preview",
  "x-codelabs-scenarios": [{ id: "notice", title: NOTICE, status: 200, example: "notice" }],
  responses: {
    401: { description: "Token no válido" },
    403: { description: "Permiso insuficiente" },
    429: {
      description: "Demasiadas solicitudes",
      headers: { [ADDED_HEADER]: { description: NOTICE, schema: { type: "string" } } },
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/Error" },
          examples: { limited: { summary: ADDED_ERROR_TITLE, value: { code: ADDED_ERROR } } },
        },
      },
    },
    200: {
      description: NOTICE,
      content: {
        "application/json": {
          schema: { type: "object", properties: { notice: { type: "string" } } },
          examples: { notice: { summary: NOTICE, value: { notice: NOTICE } } },
        },
      },
    },
  },
} as const;

export const createExtendedDocument = (): OpenApiDocument => {
  const document = readProvisionalDocument();
  return {
    ...document,
    paths: { ...document.paths, "/v1/service-notice": { get: addedOperation } },
    components: { ...document.components, schemas: withAddedField(document.components?.schemas ?? {}) },
  };
};
