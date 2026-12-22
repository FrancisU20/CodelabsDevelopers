import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { readCleanUrlCode } from "../lib/read-clean-url-code.ts";

const HOST = "developers.example.com";
const code = readCleanUrlCode(HOST);

const visit = (uri: string, host = HOST, querystring: object = {}) =>
  JSON.parse(
    JSON.stringify(
      runInNewContext(`${code}; handler(event)`, {
        event: { request: { uri, querystring, headers: { host: { value: host } } } },
      }),
    ),
  );

const FILES: Readonly<Record<string, string>> = {
  "/": "/index.html",
  "/invoicing": "/invoicing.html",
  "/invoicing/openapi.json": "/invoicing/openapi.json",
  "/invoicing/v1.2/errores": "/invoicing/v1.2/errores.html",
};

test("handler_CanonicalAddress_ServesItsFile", () => {
  assert.deepEqual(Object.fromEntries(Object.keys(FILES).map((uri) => [uri, visit(uri).uri])), FILES);
});

test("handler_TrailingSlashOrOtherHost_RedirectsToTheCanonicalAddress", () => {
  const locations = [
    visit("/invoicing/", HOST, { escenario: { value: "accepted" } }),
    visit("/invoicing", "d111.cloudfront.net"),
    visit("//example.net/"),
  ].map(({ headers }) => headers.location.value);

  assert.deepEqual(locations, [
    `https://${HOST}/invoicing?escenario=accepted`,
    `https://${HOST}/invoicing`,
    `https://${HOST}/example.net`,
  ]);
});
