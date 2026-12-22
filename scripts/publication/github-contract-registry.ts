import { execFileSync } from "node:child_process";
import type { ContractRegistry } from "./contract-registry.ts";
import type { ContractRelease } from "./contract-release.ts";

const RELEASE_LIMIT = "500";

const runGitHub = (...parameters: string[]): string => execFileSync("gh", parameters, { encoding: "utf8" }).trim();

export const githubContractRegistry = (repository: string): ContractRegistry => ({
  listReleases: () =>
    JSON.parse(
      runGitHub("release", "list", "--repo", repository, "--limit", RELEASE_LIMIT, "--json", "tagName,isDraft,isImmutable"),
    ) as ContractRelease[],
  readTagCommit: (tagName) => runGitHub("api", `repos/${repository}/commits/${tagName}`, "--jq", ".sha"),
  download: (tagName, directory) => {
    runGitHub("release", "download", tagName, "--repo", repository, "--dir", directory, "--pattern", "*.json");
  },
});
