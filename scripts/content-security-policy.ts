import { createHash } from "node:crypto";

const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g;
const CHARSET = /<meta charSet="utf-8"\/?>/i;
const DATA_SCRIPT = /type="application\//;

const hashScript = (script: string): string => `'sha256-${createHash("sha256").update(script).digest("base64")}'`;

const listHashes = (html: string): string[] => [
  ...new Set(
    [...html.matchAll(INLINE_SCRIPT)].flatMap(([, attributes = "", script = ""]) =>
      DATA_SCRIPT.test(attributes) ? [] : [hashScript(script)],
    ),
  ),
];

export const createPolicy = (html: string): string =>
  [
    "default-src 'none'",
    ["script-src 'self'", ...listHashes(html)].join(" "),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");

export const applyPolicy = (html: string): string => {
  if (!CHARSET.test(html)) throw new Error("The page has no charset declaration");
  return html.replace(
    CHARSET,
    (charset) => `${charset}<meta http-equiv="Content-Security-Policy" content="${createPolicy(html)}"/>`,
  );
};
