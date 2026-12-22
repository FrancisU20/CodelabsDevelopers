import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { expect, it } from "vitest";

const RECORDING_AWS = '#!/usr/bin/env bash\necho "$*" >> "$AWS_CALLS"\necho INVALIDATION\n';

const recordCalls = (): string[] => {
  const directory = mkdtempSync(join(tmpdir(), "upload-"));
  const calls = join(directory, "calls.txt");
  ["index.html", "404.html", "release.json"].forEach((file) => writeFileSync(join(directory, file), ""));
  writeFileSync(join(directory, "aws"), RECORDING_AWS);
  chmodSync(join(directory, "aws"), 0o755);
  execFileSync("scripts/publication/upload-site.sh", [directory], {
    env: {
      ...process.env,
      PATH: [directory, process.env.PATH].join(delimiter),
      AWS_CALLS: calls,
      SITE_BUCKET: "bucket",
      DISTRIBUTION_ID: "DISTRIBUTION",
    },
  });
  const recorded = readFileSync(calls, "utf8").trim().split("\n");
  rmSync(directory, { recursive: true });
  return recorded;
};

it("uploadSite_NewVersion_KeepsOldAssetsAndDeletesStalePagesOnlyAfterUploading", () => {
  const calls = recordCalls();
  const [assets = "", pages = "", cleanup = "", invalidation = ""] = calls;

  expect(assets).toContain("s3://bucket/_next/static --only-show-errors --cache-control public,max-age=31536000,immutable");
  expect([assets, pages].join()).not.toContain("--delete");
  expect(cleanup).toContain("--exclude _next/static/* --exclude release.json");
  expect(cleanup).toContain("--delete");
  expect(invalidation).toContain("create-invalidation");
});
