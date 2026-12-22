import { mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import type { ContractRelease } from "../../scripts/publication/contract-release.ts";
import { resolvePublication } from "../../scripts/publication/resolve-publication.ts";

const BACKEND_COMMIT = "b".repeat(40);
const PORTAL_COMMIT = "a".repeat(40);
const LATEST = "contract-0012-v1.3.0";
const PREVIOUS = "contract-0011-v1.2.0";
const live = { portalCommit: PORTAL_COMMIT, activationSequence: 12, contractSha256: "digest-12", apiVersion: "1.3.0" };

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "publication-"));
});

afterEach(() => rmSync(directory, { recursive: true }));

const release = (tagName: string, isImmutable = true): ContractRelease => ({ tagName, isDraft: false, isImmutable });

const createRegistry = (releases: ContractRelease[], overrides: object = {}) => ({
  listReleases: () => releases,
  readTagCommit: () => BACKEND_COMMIT,
  download: (tagName: string, target: string) => {
    const sequence = Number(tagName.split("-")[1]);
    const manifest = {
      channel: "production",
      apiVersion: "1.3.0",
      activationSequence: sequence,
      backend: { commit: BACKEND_COMMIT },
      contract: { sha256: `digest-${sequence}` },
      ...overrides,
    };
    mkdirSync(target, { recursive: true });
    writeFileSync(join(target, "manifest.json"), JSON.stringify(manifest));
  },
});

const resolve = (
  releases = [release(PREVIOUS), release("v9.9.9", false), release(LATEST)],
  current: typeof live | null = live,
  overrides: object = {},
) => resolvePublication({ registry: createRegistry(releases, overrides), live: current, portalCommit: PORTAL_COMMIT, directory });

it.each([
  ["NoContractYet", [release("v1.0.0")], null, "none"],
  ["SamePublication", undefined, live, "none"],
  ["FirstPublication", undefined, null, "publish"],
  ["NewPortalCommit", undefined, { ...live, portalCommit: "c".repeat(40) }, "publish"],
])("resolvePublication_%s_DecidesTheAction", (_name, releases, current, action) => {
  expect(resolve(releases, current)).toBe(action);
});

it("resolvePublication_Rollback_DownloadsThePublishedAndRestoredContracts", () => {
  const current = { ...live, activationSequence: 11, contractSha256: "digest-11" };
  const releases = [release(LATEST), release(PREVIOUS), release("contract-0010-v1.1.0")];

  expect(resolve(releases, current, { rollbackOf: 10 })).toBe("publish");
  expect(readdirSync(directory).toSorted()).toEqual(["candidate", "published", "restored"]);
});

it.each([
  { name: "MutableRelease", releases: [release(LATEST, false)], message: /not immutable/ },
  { name: "RepeatedSequence", releases: [release(LATEST), release("contract-0012-v1.3.1")], message: /more than one/ },
  { name: "OlderThanLive", releases: [release(PREVIOUS)], message: /older than the live/ },
  { name: "ChangedContent", current: { ...live, contractSha256: "other" }, message: /different content/ },
  { name: "PreviewChannel", overrides: { channel: "preview" }, message: /cannot be published/ },
  { name: "OtherCommit", overrides: { backend: { commit: "other" } }, message: /another backend commit/ },
])("resolvePublication_$name_IsRejected", ({ releases, current, overrides, message }) => {
  expect(() => resolve(releases, current, overrides)).toThrow(message);
});
